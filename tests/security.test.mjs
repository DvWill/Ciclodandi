import { Readable } from 'node:stream';
import assert from 'node:assert/strict';
import test from 'node:test';

import { createAdminSession } from '../lib/admin-auth.js';
import { createCustomerSession } from '../lib/customer-auth.js';
import { getBody, isAdminRequest, setApiHeaders } from '../lib/http.js';
import { hashPassword, verifyPassword } from '../lib/passwords.js';
import { resetRateLimits } from '../lib/rate-limit.js';
import { sanitizeRichText } from '../lib/security.js';
import { normalizeProductPayload } from '../lib/products-repository.js';
import { calculateShippingQuote, normalizeCep } from '../lib/shipping.js';

function snapshotEnv() {
  return { ...process.env };
}

function restoreEnv(snapshot) {
  process.env = { ...snapshot };
  resetRateLimits();
}

function fakeResponse() {
  const headers = {};
  return {
    headers,
    setHeader(name, value) {
      headers[name.toLowerCase()] = value;
    }
  };
}

test('CORS only reflects configured allowed origins', () => {
  const env = snapshotEnv();
  try {
    process.env.ALLOWED_ORIGINS = 'https://loja.example';
    process.env.NODE_ENV = 'production';

    const blocked = fakeResponse();
    setApiHeaders(blocked, { headers: { origin: 'https://evil.example' } });
    assert.equal(blocked.headers['access-control-allow-origin'], undefined);

    const allowed = fakeResponse();
    setApiHeaders(allowed, { headers: { origin: 'https://loja.example' } });
    assert.equal(allowed.headers['access-control-allow-origin'], 'https://loja.example');
  } finally {
    restoreEnv(env);
  }
});

test('ADMIN_TOKEN is not accepted as direct API credential unless explicitly enabled', () => {
  const env = snapshotEnv();
  try {
    process.env.ADMIN_TOKEN = 'a'.repeat(40);
    delete process.env.ALLOW_LEGACY_ADMIN_TOKEN;
    const request = { headers: { authorization: `Bearer ${process.env.ADMIN_TOKEN}` } };
    assert.equal(isAdminRequest(request), false);

    process.env.ALLOW_LEGACY_ADMIN_TOKEN = '1';
    assert.equal(isAdminRequest(request), true);
  } finally {
    restoreEnv(env);
  }
});

test('signed admin sessions remain valid with strong server secret', () => {
  const env = snapshotEnv();
  try {
    process.env.ADMIN_TOKEN = 'b'.repeat(40);
    const token = createAdminSession({ email: 'admin@example.com', role: 'admin', name: 'Admin' });
    assert.equal(isAdminRequest({ headers: { authorization: `Bearer ${token}` } }), true);
  } finally {
    restoreEnv(env);
  }
});

test('customer session refuses missing weak server secret', () => {
  const env = snapshotEnv();
  try {
    delete process.env.CUSTOMER_SESSION_SECRET;
    assert.throws(() => createCustomerSession({ id: 'cliente-1', email: 'a@b.com' }), /Configuracao/);
  } finally {
    restoreEnv(env);
  }
});

test('password hashes verify without storing plaintext', () => {
  const hash = hashPassword('SenhaForte123');
  assert.equal(hash.startsWith('scrypt:v1:'), true);
  assert.equal(verifyPassword('SenhaForte123', hash), true);
  assert.equal(verifyPassword('senha-errada', hash), false);
});

test('rich text sanitizer removes scripts, events and javascript links', () => {
  const clean = sanitizeRichText('<p onclick="x()">Oi <strong>ok</strong><script>alert(1)</script><a href="javascript:alert(1)">x</a><a href="/safe">safe</a></p>');
  assert.match(clean, /<strong>ok<\/strong>/);
  assert.doesNotMatch(clean, /script|onclick|javascript:/i);
  assert.match(clean, /href="\/safe"/);
});

test('product payload is sanitized and rejects unsafe media source', () => {
  const product = normalizeProductPayload({
    name: 'Produto Seguro',
    sku: 'SAFE-001',
    price: 100,
    descriptionHtml: '<p>ok</p><img src=x onerror=alert(1)><script>alert(1)</script>',
    media: [{ src: 'assets/images/products/moto-eletrica-azul.jpg', name: 'Foto' }]
  });

  assert.equal(product.descriptionHtml.includes('<script'), false);
  assert.equal(product.descriptionHtml.includes('onerror'), false);
  assert.equal(product.media[0].src, 'assets/images/products/moto-eletrica-azul.jpg');

  assert.throws(() => normalizeProductPayload({
    name: 'Produto Ruim',
    sku: 'BAD-001',
    price: 100,
    media: [{ src: 'javascript:alert(1)', name: 'Ataque' }]
  }), /origem invalida/);
});

test('JSON body parser enforces explicit payload limit', async () => {
  const request = Readable.from([Buffer.from('{"a":"12345"}')]);
  request.method = 'POST';
  request.headers = { 'content-type': 'application/json' };
  await assert.rejects(() => getBody(request, { limitBytes: 4 }), /Payload excede/);
});

test('shipping quote normalizes CEP and calculates regional delivery', async () => {
  const env = snapshotEnv();
  try {
    process.env.SHIPPING_FREE_THRESHOLD = '999999';
    assert.equal(normalizeCep('01001-000'), '01001000');

    const quote = await calculateShippingQuote({
      cep: '01001-000',
      items: [{ id: '1', qty: 1 }],
      lookupCep: false
    });

    assert.equal(quote.address.state, 'SP');
    assert.equal(quote.cepFormatted, '01001-000');
    assert.equal(quote.freeShipping, false);
    assert.equal(quote.price > 0, true);
    assert.equal(quote.total, quote.subtotal + quote.price);
  } finally {
    restoreEnv(env);
  }
});
