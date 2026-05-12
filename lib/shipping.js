import fs from 'node:fs/promises';
import path from 'node:path';
import { getProductById } from './products-repository.js';
import { createHttpError, normalizeIdentifier, numberInRange } from './security.js';

const DEFAULT_FREE_SHIPPING_THRESHOLD = 2000;
const DEFAULT_ORIGIN_STATE = 'SP';
const VIA_CEP_TIMEOUT_MS = 3000;

const CEP_STATE_RANGES = [
  { state: 'SP', min: 1000, max: 19999 },
  { state: 'RJ', min: 20000, max: 28999 },
  { state: 'ES', min: 29000, max: 29999 },
  { state: 'MG', min: 30000, max: 39999 },
  { state: 'BA', min: 40000, max: 48999 },
  { state: 'SE', min: 49000, max: 49999 },
  { state: 'PE', min: 50000, max: 56999 },
  { state: 'AL', min: 57000, max: 57999 },
  { state: 'PB', min: 58000, max: 58999 },
  { state: 'RN', min: 59000, max: 59999 },
  { state: 'CE', min: 60000, max: 63999 },
  { state: 'PI', min: 64000, max: 64999 },
  { state: 'MA', min: 65000, max: 65999 },
  { state: 'PA', min: 66000, max: 68899 },
  { state: 'AP', min: 68900, max: 68999 },
  { state: 'AM', min: 69000, max: 69299 },
  { state: 'RR', min: 69300, max: 69399 },
  { state: 'AM', min: 69400, max: 69899 },
  { state: 'AC', min: 69900, max: 69999 },
  { state: 'DF', min: 70000, max: 72799 },
  { state: 'GO', min: 72800, max: 72999 },
  { state: 'DF', min: 73000, max: 73699 },
  { state: 'GO', min: 73700, max: 76799 },
  { state: 'RO', min: 76800, max: 76999 },
  { state: 'TO', min: 77000, max: 77999 },
  { state: 'MT', min: 78000, max: 78899 },
  { state: 'RO', min: 78900, max: 78999 },
  { state: 'MS', min: 79000, max: 79999 },
  { state: 'PR', min: 80000, max: 87999 },
  { state: 'SC', min: 88000, max: 89999 },
  { state: 'RS', min: 90000, max: 99999 }
];

const STATE_REGIONS = {
  AC: 'norte',
  AL: 'nordeste',
  AM: 'norte',
  AP: 'norte',
  BA: 'nordeste',
  CE: 'nordeste',
  DF: 'centro-oeste',
  ES: 'sudeste',
  GO: 'centro-oeste',
  MA: 'nordeste',
  MG: 'sudeste',
  MS: 'centro-oeste',
  MT: 'centro-oeste',
  PA: 'norte',
  PB: 'nordeste',
  PE: 'nordeste',
  PI: 'nordeste',
  PR: 'sul',
  RJ: 'sudeste',
  RN: 'nordeste',
  RO: 'norte',
  RR: 'norte',
  RS: 'sul',
  SC: 'sul',
  SE: 'nordeste',
  SP: 'sudeste',
  TO: 'norte'
};

const SHIPPING_ZONES = {
  local: { label: 'SP e regiao', base: 49, additional: 22, deadlineDays: '2 a 5' },
  sudeste: { label: 'Sudeste', base: 79, additional: 32, deadlineDays: '4 a 8' },
  sul: { label: 'Sul', base: 109, additional: 42, deadlineDays: '5 a 10' },
  'centro-oeste': { label: 'Centro-Oeste', base: 119, additional: 48, deadlineDays: '6 a 12' },
  nordeste: { label: 'Nordeste', base: 149, additional: 58, deadlineDays: '8 a 15' },
  norte: { label: 'Norte', base: 189, additional: 68, deadlineDays: '10 a 18' }
};

export function normalizeCep(value) {
  const cep = String(value || '').replace(/\D/g, '');
  if (!/^\d{8}$/.test(cep)) {
    throw createHttpError(400, 'Informe um CEP valido com 8 numeros.');
  }
  return cep;
}

export function formatCep(cep) {
  const digits = normalizeCep(cep);
  return `${digits.slice(0, 5)}-${digits.slice(5)}`;
}

export function getStateFromCep(cep) {
  const digits = normalizeCep(cep);
  const prefix = Number(digits.slice(0, 5));
  const range = CEP_STATE_RANGES.find((item) => prefix >= item.min && prefix <= item.max);
  return range ? range.state : '';
}

function getFreeShippingThreshold() {
  const value = Number(process.env.SHIPPING_FREE_THRESHOLD || DEFAULT_FREE_SHIPPING_THRESHOLD);
  return Number.isFinite(value) && value > 0 ? value : 0;
}

function getOriginState() {
  const state = String(process.env.SHIPPING_ORIGIN_STATE || DEFAULT_ORIGIN_STATE).trim().toUpperCase();
  return STATE_REGIONS[state] ? state : DEFAULT_ORIGIN_STATE;
}

function normalizeShippingItem(item) {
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

export function normalizeShippingItems(items) {
  if (!Array.isArray(items) || !items.length) {
    throw createHttpError(400, 'Informe ao menos um produto para calcular o frete.');
  }

  const merged = new Map();
  items.map(normalizeShippingItem).forEach((item) => {
    const current = merged.get(item.id) || 0;
    merged.set(item.id, Math.min(20, current + item.qty));
  });

  return [...merged.entries()].map(([id, qty]) => ({ id, qty }));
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

function getShippingUnits(product, qty) {
  const category = String(product.cat || '').toLowerCase();
  if (category === 'eletrica') return qty * 2.5;
  if (category === 'mountain') return qty * 1.5;
  return qty;
}

function zoneForState(state) {
  const originState = getOriginState();
  if (state === originState) return SHIPPING_ZONES.local;
  const region = STATE_REGIONS[state] || '';
  return SHIPPING_ZONES[region] || SHIPPING_ZONES.sudeste;
}

async function lookupAddressByCep(cep, { lookupCep = true } = {}) {
  const stateFromRange = getStateFromCep(cep);
  if (!lookupCep || typeof fetch !== 'function') {
    return { state: stateFromRange, city: '', neighborhood: '', street: '' };
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), VIA_CEP_TIMEOUT_MS);

  try {
    const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`, {
      signal: controller.signal,
      headers: { Accept: 'application/json' }
    });
    const payload = await response.json().catch(() => ({}));
    if (response.ok && payload && !payload.erro) {
      return {
        state: String(payload.uf || stateFromRange).toUpperCase(),
        city: String(payload.localidade || ''),
        neighborhood: String(payload.bairro || ''),
        street: String(payload.logradouro || '')
      };
    }
  } catch (error) {
    // Address lookup is best effort; the CEP range table still supports quoting.
  } finally {
    clearTimeout(timeout);
  }

  return { state: stateFromRange, city: '', neighborhood: '', street: '' };
}

function roundMoney(value) {
  return Math.round(Number(value || 0) * 100) / 100;
}

export async function calculateShippingQuote({ cep, items, lookupCep = true } = {}) {
  const normalizedCep = normalizeCep(cep);
  const shippingItems = normalizeShippingItems(items);
  const products = await Promise.all(shippingItems.map(async (item) => {
    const product = await findCatalogProduct(item.id);
    if (!product) throw createHttpError(404, `Produto ${item.id} nao encontrado.`);
    if (!Number(product.price) || Number(product.price) <= 0) {
      throw createHttpError(400, `Produto ${product.name || item.id} esta sem preco valido.`);
    }
    return { product, qty: item.qty };
  }));

  const address = await lookupAddressByCep(normalizedCep, { lookupCep });
  if (!address.state || !STATE_REGIONS[address.state]) {
    throw createHttpError(400, 'Nao foi possivel identificar a regiao desse CEP.');
  }

  const subtotal = roundMoney(products.reduce((sum, item) => (
    sum + Number(item.product.price || 0) * Number(item.qty || 1)
  ), 0));
  const units = products.reduce((sum, item) => sum + getShippingUnits(item.product, item.qty), 0);
  const zone = zoneForState(address.state);
  const calculatedPrice = roundMoney(zone.base + Math.max(0, units - 1) * zone.additional);
  const freeShippingThreshold = getFreeShippingThreshold();
  const freeShipping = freeShippingThreshold > 0 && subtotal >= freeShippingThreshold;
  const price = freeShipping ? 0 : calculatedPrice;

  return {
    cep: normalizedCep,
    cepFormatted: formatCep(normalizedCep),
    address,
    service: freeShipping ? 'Frete gratis Ciclodandi' : 'Entrega Ciclodandi',
    zone: zone.label,
    deadlineDays: zone.deadlineDays,
    subtotal,
    price,
    total: roundMoney(subtotal + price),
    freeShipping,
    freeShippingThreshold,
    items: products.map(({ product, qty }) => ({ id: String(product.id), qty }))
  };
}
