import crypto from 'node:crypto';
import { getSql } from './db.js';
import {
  booleanFromInput,
  cleanString,
  normalizeIdentifier,
  normalizeMediaSource,
  numberInRange,
  sanitizeRichText
} from './security.js';

function asNumber(value, fallback = 0) {
  if (value === null || value === undefined || value === '') return fallback;
  const number = Number(value);
  return Number.isFinite(number) ? number : fallback;
}

function asNullableNumber(value) {
  if (value === null || value === undefined || value === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

function asJson(value, fallback) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'string') {
    try {
      return JSON.parse(value);
    } catch (error) {
      return fallback;
    }
  }
  return value;
}

function mediaTypeFromSource(src, type = '') {
  if (String(type).startsWith('video')) return 'video';
  if (String(type).startsWith('image')) return 'image';
  if (/^data:video|\.mp4($|\?)|\.webm($|\?)|\.ogg($|\?)/i.test(src || '')) return 'video';
  return 'image';
}

function normalizeMedia(media, { strict = false } = {}) {
  const list = Array.isArray(media) ? media : [];
  const normalized = list
    .map((item, index) => {
      if (!item) return null;
      const src = item.src || item.url || item.path || '';
      if (!src) return null;
      const type = mediaTypeFromSource(src, item.type);
      const safeSrc = strict
        ? normalizeMediaSource(src, { type, field: `midia ${index + 1}` })
        : String(src).slice(0, 5 * 1024 * 1024);

      return {
        id: strict
          ? normalizeIdentifier(item.id || `media-${index}`, { field: `id da midia ${index + 1}`, max: 80 })
          : String(item.id || `media-${index}`).slice(0, 80),
        type,
        src: safeSrc,
        name: strict
          ? cleanString(item.name || `Midia ${index + 1}`, { field: `nome da midia ${index + 1}`, max: 120 })
          : String(item.name || `Midia ${index + 1}`).slice(0, 120),
        isPrimary: Boolean(item.isPrimary)
      };
    })
    .filter(Boolean);

  if (normalized.length && !normalized.some((item) => item.isPrimary)) {
    normalized[0].isPrimary = true;
  }

  return normalized;
}

function normalizeSpecs(specs) {
  if (!specs || typeof specs !== 'object' || Array.isArray(specs)) return {};
  return Object.fromEntries(Object.entries(specs).slice(0, 30).map(([key, value]) => [
    cleanString(key, { field: 'chave de especificacao', max: 60, required: true }),
    cleanString(value, { field: 'valor de especificacao', max: 180, required: false })
  ]).filter(([key, value]) => key && value));
}

function normalizeFeatures(features) {
  if (!Array.isArray(features)) return [];
  return features
    .slice(0, 20)
    .map((feature) => cleanString(feature, { field: 'caracteristica', max: 160, required: false }))
    .filter(Boolean);
}

export function rowToProduct(row) {
  return {
    id: String(row.id),
    name: row.name,
    cat: row.cat,
    price: asNumber(row.price),
    oldPrice: asNullableNumber(row.old_price),
    regularPrice: asNullableNumber(row.regular_price) || asNumber(row.price),
    promotionalPrice: asNullableNumber(row.promotional_price),
    icon: row.icon,
    image: row.image,
    media: normalizeMedia(asJson(row.media, [])),
    tag: row.tag,
    stars: asNumber(row.stars, 5),
    brand: row.brand,
    stock: asNumber(row.stock),
    sku: row.sku,
    description: row.description || '',
    descriptionHtml: row.description_html || '',
    specs: asJson(row.specs, {}),
    features: asJson(row.features, []),
    active: row.active !== false,
    source: row.source || 'database',
    position: asNumber(row.position, 999),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  };
}

export function normalizeProductPayload(input = {}) {
  const id = normalizeIdentifier(input.id || '', {
    field: 'id do produto',
    generate: () => `prod-${crypto.randomUUID()}`
  });
  const price = numberInRange(input.price, {
    field: 'preco',
    min: 0.01,
    max: 1000000,
    required: true
  });
  const regularPrice = numberInRange(input.regularPrice ?? input.regular_price, {
    field: 'preco regular',
    min: 0.01,
    max: 1000000,
    fallback: price
  });
  const promotionalPrice = numberInRange(input.promotionalPrice ?? input.promotional_price, {
    field: 'preco promocional',
    min: 0.01,
    max: 1000000,
    fallback: null
  });
  const media = normalizeMedia(input.media, { strict: true });
  const primaryImage = media.find((item) => item.isPrimary && item.type === 'image')
    || media.find((item) => item.type === 'image')
    || null;
  const image = input.image
    ? normalizeMediaSource(input.image, { type: 'image', field: 'imagem do produto' })
    : (primaryImage ? primaryImage.src : '');

  return {
    id,
    name: cleanString(input.name, { field: 'nome do produto', min: 2, max: 140, required: true }),
    cat: cleanString(input.cat || 'urbana', {
      field: 'categoria',
      max: 40,
      pattern: /^[A-Za-z0-9_-]+$/
    }),
    price,
    oldPrice: numberInRange(input.oldPrice ?? input.old_price, {
      field: 'preco antigo',
      min: 0.01,
      max: 1000000,
      fallback: null
    }),
    regularPrice,
    promotionalPrice,
    icon: cleanString(input.icon || (input.cat === 'eletrica' ? 'battery-charging' : 'bike'), {
      field: 'icone',
      max: 40,
      pattern: /^[A-Za-z0-9-]+$/
    }),
    image,
    media,
    tag: cleanString(input.tag || '', { field: 'tag', max: 40, required: false }) || null,
    stars: numberInRange(input.stars, { field: 'estrelas', min: 0, max: 5, integer: true, fallback: 5 }),
    brand: cleanString(input.brand || 'Ciclodandi', { field: 'marca', max: 80 }),
    stock: numberInRange(input.stock, { field: 'estoque', min: 0, max: 100000, integer: true, fallback: 0 }),
    sku: cleanString(input.sku, {
      field: 'SKU',
      min: 1,
      max: 80,
      required: true,
      pattern: /^[A-Za-z0-9._:-]+$/
    }),
    description: cleanString(input.description || '', { field: 'descricao', max: 2000, required: false }),
    descriptionHtml: sanitizeRichText(input.descriptionHtml || input.description_html || '', { maxLength: 10000 }),
    specs: normalizeSpecs(input.specs),
    features: normalizeFeatures(input.features),
    active: booleanFromInput(input.active, true),
    source: cleanString(input.source || 'database', {
      field: 'origem',
      max: 40,
      pattern: /^[A-Za-z0-9_-]+$/
    }),
    position: numberInRange(input.position, { field: 'posicao', min: 0, max: 100000, integer: true, fallback: 999 })
  };
}

export async function listProducts({ includeInactive = false } = {}) {
  const sql = getSql();
  const rows = includeInactive
    ? await sql`
        SELECT * FROM products
        ORDER BY position ASC, created_at ASC
      `
    : await sql`
        SELECT * FROM products
        WHERE active = true
        ORDER BY position ASC, created_at ASC
      `;

  return rows.map(rowToProduct);
}

export async function getProductById(id, { includeInactive = false } = {}) {
  const productId = normalizeIdentifier(id, { field: 'id do produto' });
  const sql = getSql();
  const rows = includeInactive
    ? await sql`SELECT * FROM products WHERE id = ${productId} LIMIT 1`
    : await sql`SELECT * FROM products WHERE id = ${productId} AND active = true LIMIT 1`;

  return rows[0] ? rowToProduct(rows[0]) : null;
}

export async function upsertProduct(input) {
  const payload = normalizeProductPayload(input);
  const sql = getSql();
  const rows = await sql`
    INSERT INTO products (
      id, name, cat, price, old_price, regular_price, promotional_price,
      icon, image, media, tag, stars, brand, stock, sku, description,
      description_html, specs, features, active, source, position
    )
    VALUES (
      ${payload.id}, ${payload.name}, ${payload.cat}, ${payload.price}, ${payload.oldPrice},
      ${payload.regularPrice}, ${payload.promotionalPrice}, ${payload.icon}, ${payload.image},
      ${JSON.stringify(payload.media)}::jsonb, ${payload.tag}, ${payload.stars}, ${payload.brand},
      ${payload.stock}, ${payload.sku}, ${payload.description}, ${payload.descriptionHtml},
      ${JSON.stringify(payload.specs)}::jsonb, ${JSON.stringify(payload.features)}::jsonb,
      ${payload.active}, ${payload.source}, ${payload.position}
    )
    ON CONFLICT (id) DO UPDATE SET
      name = EXCLUDED.name,
      cat = EXCLUDED.cat,
      price = EXCLUDED.price,
      old_price = EXCLUDED.old_price,
      regular_price = EXCLUDED.regular_price,
      promotional_price = EXCLUDED.promotional_price,
      icon = EXCLUDED.icon,
      image = EXCLUDED.image,
      media = EXCLUDED.media,
      tag = EXCLUDED.tag,
      stars = EXCLUDED.stars,
      brand = EXCLUDED.brand,
      stock = EXCLUDED.stock,
      sku = EXCLUDED.sku,
      description = EXCLUDED.description,
      description_html = EXCLUDED.description_html,
      specs = EXCLUDED.specs,
      features = EXCLUDED.features,
      active = EXCLUDED.active,
      source = EXCLUDED.source,
      position = EXCLUDED.position
    RETURNING *
  `;

  return rowToProduct(rows[0]);
}

export async function deleteProduct(id) {
  const productId = normalizeIdentifier(id, { field: 'id do produto' });
  const sql = getSql();
  const rows = await sql`
    DELETE FROM products
    WHERE id = ${productId}
    RETURNING id
  `;
  return Boolean(rows[0]);
}
