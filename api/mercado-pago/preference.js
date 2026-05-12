import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { getBody, getClientIp, sendError, sendJson, setApiHeaders } from '../../lib/http.js';
import { getProductById } from '../../lib/products-repository.js';
import { assertRateLimit } from '../../lib/rate-limit.js';
import {
  cleanString,
  createHttpError,
  getTrustedSiteOrigin,
  normalizeEmail,
  normalizeIdentifier,
  normalizePhone,
  numberInRange
} from '../../lib/security.js';
import { calculateShippingQuote } from '../../lib/shipping.js';

const MERCADO_PAGO_PREFERENCES_URL = 'https://api.mercadopago.com/checkout/preferences';

function getAccessToken() {
  return process.env.MERCADO_PAGO_ACCESS_TOKEN || process.env.MP_ACCESS_TOKEN || '';
}

function normalizeCheckoutItem(item) {
  const id = normalizeIdentifier(item?.id || item?.productId || '', { field: 'id do produto' });
  const qty = numberInRange(item?.qty || item?.quantity || 1, {
    field: 'quantidade',
    min: 1,
    max: 20,
    integer: true,
    fallback: 1
  });
  return { id, qty };
}

function normalizeCheckoutItems(items) {
  if (!Array.isArray(items) || !items.length) {
    throw createHttpError(400, 'Informe ao menos um produto para pagamento.');
  }
  if (items.length > 20) {
    throw createHttpError(400, 'Carrinho excede o limite de itens.');
  }

  const merged = new Map();
  items.map(normalizeCheckoutItem).forEach((item) => {
    const current = merged.get(item.id) || 0;
    merged.set(item.id, Math.min(20, current + item.qty));
  });

  return [...merged.entries()].map(([id, qty]) => ({ id, qty }));
}

function normalizeWebhookUrl(value) {
  if (!value) return '';
  try {
    const url = new URL(String(value));
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.username = '';
    url.password = '';
    return url.toString();
  } catch (error) {
    return '';
  }
}

async function readSeedProducts() {
  const file = path.join(process.cwd(), 'data', 'products.json');
  const raw = await fs.readFile(file, 'utf8');
  const products = JSON.parse(raw);
  return Array.isArray(products) ? products : [];
}

async function findCatalogProduct(id) {
  try {
    const product = await getProductById(id);
    if (product) return product;
  } catch (error) {
    if (!/DATABASE_URL/i.test(error.message || '')) throw error;
  }

  const products = await readSeedProducts();
  return products.find((product) => String(product.id) === String(id) && product.active !== false) || null;
}

function toMercadoPagoItem(product, qty) {
  return {
    id: String(product.id),
    title: cleanString(product.name || 'Produto Ciclodandi', { field: 'nome do produto', max: 256 }),
    quantity: qty,
    currency_id: 'BRL',
    unit_price: Number(product.price || 0)
  };
}

function toPayer(customer = {}) {
  const payer = {};
  if (customer.email) payer.email = normalizeEmail(customer.email, { required: false });
  if (customer.name) payer.name = cleanString(customer.name, { field: 'nome do cliente', max: 120 });
  if (customer.phone) {
    payer.phone = {
      number: normalizePhone(customer.phone).replace(/\D/g, '')
    };
  }
  return payer;
}

export default async function handler(request, response) {
  setApiHeaders(response, request);

  if (request.method === 'OPTIONS') {
    return response.status(204).end();
  }

  if (request.method !== 'POST') {
    return sendJson(response, 405, { ok: false, error: 'Metodo nao permitido.' });
  }

  const accessToken = getAccessToken();
  if (!accessToken) {
    return sendJson(response, 500, {
      ok: false,
      error: 'Pagamento indisponivel: credencial do Mercado Pago nao configurada.'
    });
  }

  try {
    assertRateLimit(`checkout:${getClientIp(request)}`, { limit: 30, windowMs: 10 * 60 * 1000 });
    const body = await getBody(request);
    const checkoutItems = normalizeCheckoutItems(body.items);

    const products = await Promise.all(checkoutItems.map(async (item) => {
      const product = await findCatalogProduct(item.id);
      if (!product) throw createHttpError(404, `Produto ${item.id} nao encontrado.`);
      if (!Number(product.price) || Number(product.price) <= 0) {
        throw createHttpError(400, `Produto ${product.name || item.id} esta sem preco valido.`);
      }
      return { product, qty: item.qty };
    }));

    const origin = getTrustedSiteOrigin(request);
    if (!origin) throw createHttpError(500, 'Origem publica da loja nao configurada.');

    const externalReference = `ciclodandi-${crypto.randomUUID()}`;
    const payer = toPayer(body.customer);
    const shippingCep = body.shipping?.cep || body.cep || body.postalCode || '';
    const shippingQuote = shippingCep
      ? await calculateShippingQuote({ cep: shippingCep, items: checkoutItems })
      : null;
    const preferenceItems = products.map(({ product, qty }) => toMercadoPagoItem(product, qty));
    if (shippingQuote && shippingQuote.price > 0) {
      preferenceItems.push({
        id: 'frete',
        title: cleanString(`Frete ${shippingQuote.cepFormatted}`, { field: 'frete', max: 256 }),
        quantity: 1,
        currency_id: 'BRL',
        unit_price: Number(shippingQuote.price)
      });
    }

    const preference = {
      items: preferenceItems,
      payer,
      back_urls: {
        success: `${origin}/?payment=success`,
        failure: `${origin}/?payment=failure`,
        pending: `${origin}/?payment=pending`
      },
      auto_return: 'approved',
      external_reference: externalReference,
      statement_descriptor: 'CICLODANDI',
      metadata: {
        source: 'ciclodandi-site',
        customer_email: payer.email || '',
        items: products.map(({ product, qty }) => ({ id: String(product.id), qty })),
        shipping: shippingQuote ? {
          cep: shippingQuote.cep,
          price: shippingQuote.price,
          deadline_days: shippingQuote.deadlineDays,
          free_shipping: shippingQuote.freeShipping
        } : null
      }
    };

    const webhookUrl = normalizeWebhookUrl(process.env.MERCADO_PAGO_WEBHOOK_URL);
    if (webhookUrl) {
      preference.notification_url = webhookUrl;
    }

    const mercadoPagoResponse = await fetch(MERCADO_PAGO_PREFERENCES_URL, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
        Accept: 'application/json'
      },
      body: JSON.stringify(preference)
    });

    const payload = await mercadoPagoResponse.json().catch(() => ({}));
    if (!mercadoPagoResponse.ok) {
      console.error('mercado_pago_preference_failed', {
        status: mercadoPagoResponse.status,
        error: payload.error || payload.message || null
      });
      return sendJson(response, mercadoPagoResponse.status, {
        ok: false,
        error: 'Nao foi possivel criar a preferencia no Mercado Pago.'
      });
    }

    const preferSandbox = accessToken.startsWith('TEST-') || process.env.MERCADO_PAGO_SANDBOX === '1';
    const checkoutUrl = preferSandbox
      ? (payload.sandbox_init_point || payload.init_point)
      : (payload.init_point || payload.sandbox_init_point);

    return sendJson(response, 200, {
      ok: true,
      preferenceId: payload.id,
      externalReference,
      initPoint: payload.init_point,
      sandboxInitPoint: payload.sandbox_init_point,
      checkoutUrl
    });
  } catch (error) {
    return sendError(response, error, 'Erro ao preparar pagamento.');
  }
}
