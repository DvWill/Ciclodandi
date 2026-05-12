const DEFAULT_JSON_BODY_LIMIT = 6 * 1024 * 1024;
const DEFAULT_DATA_URL_LIMIT = 5 * 1024 * 1024;

export class HttpError extends Error {
  constructor(status, message, { code = 'request_error', expose = true } = {}) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
    this.code = code;
    this.expose = expose;
  }
}

export function createHttpError(status, message, options = {}) {
  return new HttpError(status, message, options);
}

export function getErrorStatus(error, fallback = 500) {
  const status = Number(error?.status || error?.statusCode || fallback);
  return Number.isInteger(status) && status >= 400 && status <= 599 ? status : fallback;
}

export function getPublicErrorMessage(error, fallback = 'Erro interno.') {
  if (error?.expose && error?.message) return error.message;
  if (getErrorStatus(error) < 500 && error?.message) return error.message;
  return fallback;
}

export function getJsonBodyLimit() {
  const configured = Number(process.env.MAX_JSON_BODY_BYTES || '');
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_JSON_BODY_LIMIT;
}

export function getDataUrlLimit() {
  const configured = Number(process.env.MAX_MEDIA_DATA_URL_BYTES || '');
  return Number.isFinite(configured) && configured > 0 ? configured : DEFAULT_DATA_URL_LIMIT;
}

export function escapeHtml(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

export function cleanString(value, {
  field = 'campo',
  min = 0,
  max = 255,
  required = false,
  pattern = null
} = {}) {
  const text = String(value ?? '').replace(/\u0000/g, '').trim();
  if (required && text.length < Math.max(1, min)) {
    throw createHttpError(400, `Informe ${field}.`);
  }
  if (!required && !text) return '';
  if (text.length < min) {
    throw createHttpError(400, `${field} deve ter pelo menos ${min} caracteres.`);
  }
  if (text.length > max) {
    throw createHttpError(400, `${field} deve ter no maximo ${max} caracteres.`);
  }
  if (pattern && !pattern.test(text)) {
    throw createHttpError(400, `${field} possui formato invalido.`);
  }
  return text;
}

export function normalizeEmail(value, { required = true } = {}) {
  const email = cleanString(value, {
    field: 'um e-mail valido',
    max: 254,
    required
  }).toLowerCase();
  if (!email) return '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw createHttpError(400, 'Informe um e-mail valido.');
  }
  return email;
}

export function normalizePhone(value) {
  const phone = cleanString(value, { field: 'telefone', max: 32, required: false });
  if (!phone) return '';
  if (!/^[0-9+\-().\s]{8,32}$/.test(phone)) {
    throw createHttpError(400, 'Informe um telefone valido.');
  }
  return phone;
}

export function numberInRange(value, {
  field = 'numero',
  min = 0,
  max = 1000000,
  integer = false,
  fallback = null,
  required = false
} = {}) {
  if (value === null || value === undefined || value === '') {
    if (required) throw createHttpError(400, `Informe ${field}.`);
    return fallback;
  }

  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw createHttpError(400, `${field} deve ser numerico.`);
  }

  const normalized = integer ? Math.round(number) : number;
  if (normalized < min || normalized > max) {
    throw createHttpError(400, `${field} deve estar entre ${min} e ${max}.`);
  }
  return normalized;
}

export function booleanFromInput(value, fallback = false) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  if (typeof value === 'number') return value !== 0;
  return !['false', '0', 'no', 'nao', 'off'].includes(String(value).trim().toLowerCase());
}

export function validatePasswordPolicy(password, {
  minLength = 8,
  field = 'A senha'
} = {}) {
  const value = String(password || '');
  if (value.length < minLength) {
    throw createHttpError(400, `${field} precisa ter pelo menos ${minLength} caracteres.`);
  }
  if (!/[A-Za-z]/.test(value) || !/\d/.test(value)) {
    throw createHttpError(400, `${field} precisa ter letras e numeros.`);
  }
  if (value.length > 128) {
    throw createHttpError(400, `${field} deve ter no maximo 128 caracteres.`);
  }
  return value;
}

export function isPlaceholderSecret(value) {
  const text = String(value || '').trim().toLowerCase();
  if (!text) return true;
  return [
    'admin123',
    'vendedor123',
    'password',
    'senha123',
    'change-me',
    'changeme',
    'example',
    'placeholder',
    'ciclodandi-local-dev-secret'
  ].some((item) => text.includes(item)) || /troque|altere|user:password|dbname|host\.neon/i.test(text);
}

export function requireStrongSecret(name, { minLength = 32 } = {}) {
  const value = String(process.env[name] || '').trim();
  if (!value || value.length < minLength || isPlaceholderSecret(value)) {
    throw createHttpError(500, 'Configuracao de seguranca incompleta no servidor.', {
      code: 'server_security_config',
      expose: true
    });
  }
  return value;
}

export function normalizeIdentifier(value, {
  field = 'identificador',
  max = 80,
  required = true,
  generate = null
} = {}) {
  const raw = value === undefined || value === null || value === '' ? '' : String(value);
  const id = raw.trim() || (typeof generate === 'function' ? generate() : '');
  if (required && !id) throw createHttpError(400, `Informe ${field}.`);
  if (!id) return '';
  if (id.length > max || !/^[A-Za-z0-9._:-]+$/.test(id)) {
    throw createHttpError(400, `${field} possui formato invalido.`);
  }
  return id;
}

function parseHref(rawHref) {
  const href = String(rawHref || '').trim();
  if (!href) return '';
  if (/^(https?:|mailto:|tel:|#|\/)/i.test(href)) return href;
  return '';
}

export function sanitizeRichText(html, { maxLength = 10000 } = {}) {
  const input = String(html || '').slice(0, maxLength);
  if (!input) return '';

  const allowedTags = new Set(['b', 'strong', 'i', 'em', 'u', 'ul', 'ol', 'li', 'a', 'br', 'p', 'div']);
  let output = '';
  let cursor = 0;
  const tagRegex = /<\/?([a-zA-Z0-9-]+)([^>]*)>/g;
  let match;

  while ((match = tagRegex.exec(input)) !== null) {
    output += escapeHtml(input.slice(cursor, match.index));
    cursor = tagRegex.lastIndex;

    const fullTag = match[0];
    const tag = String(match[1] || '').toLowerCase();
    const attrs = String(match[2] || '');
    const closing = /^<\//.test(fullTag);

    if (!allowedTags.has(tag)) continue;
    if (closing) {
      if (tag !== 'br') output += `</${tag}>`;
      continue;
    }

    if (tag === 'br') {
      output += '<br>';
      continue;
    }

    if (tag === 'a') {
      const hrefMatch = attrs.match(/\bhref\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+))/i);
      const href = parseHref(hrefMatch?.[2] || hrefMatch?.[3] || hrefMatch?.[4] || '');
      const safeHref = href ? ` href="${escapeHtml(href)}"` : '';
      output += `<a${safeHref} target="_blank" rel="noopener noreferrer">`;
      continue;
    }

    output += `<${tag}>`;
  }

  output += escapeHtml(input.slice(cursor));
  return output.trim();
}

function normalizePublicPath(src) {
  if (/^\/(?!\/)/.test(src)) return src;
  if (/^\.\.\/assets\//i.test(src)) return src;
  if (/^assets\//i.test(src)) return src;
  return '';
}

function normalizeHttpsUrl(src) {
  try {
    const url = new URL(src);
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.username = '';
    url.password = '';
    return url.toString();
  } catch (error) {
    return '';
  }
}

function normalizeDataUrl(src, expectedType) {
  if (!/^data:/i.test(src)) return '';
  if (src.length > getDataUrlLimit()) {
    throw createHttpError(413, 'Midia enviada excede o limite permitido.');
  }

  const allowedImage = /^data:image\/(?:png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=\s]+$/i;
  const allowedVideo = /^data:video\/(?:mp4|webm|ogg);base64,[A-Za-z0-9+/=\s]+$/i;
  const valid = expectedType === 'video' ? allowedVideo.test(src) : allowedImage.test(src);
  if (!valid) {
    throw createHttpError(400, 'Formato de midia nao permitido.');
  }
  return src.replace(/\s/g, '');
}

export function normalizeMediaSource(src, { type = 'image', field = 'midia' } = {}) {
  const value = cleanString(src, { field, max: getDataUrlLimit(), required: true });
  const cleanType = String(type || '').startsWith('video') ? 'video' : 'image';

  if (/^data:/i.test(value)) return normalizeDataUrl(value, cleanType);
  const path = normalizePublicPath(value);
  if (path) return path;
  const url = normalizeHttpsUrl(value);
  if (url) return url;

  throw createHttpError(400, `${field} possui origem invalida.`);
}

export function normalizeOrigin(value) {
  if (!value) return '';
  try {
    const url = new URL(String(value).trim());
    if (!['http:', 'https:'].includes(url.protocol)) return '';
    url.pathname = '';
    url.search = '';
    url.hash = '';
    return url.toString().replace(/\/$/, '');
  } catch (error) {
    return '';
  }
}

export function getTrustedSiteOrigin(request) {
  const configured = normalizeOrigin(process.env.SITE_ORIGIN || process.env.PUBLIC_SITE_ORIGIN || '');
  if (configured) return configured;

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';
  const normalizedVercel = normalizeOrigin(vercelUrl ? `https://${vercelUrl.replace(/^https?:\/\//, '')}` : '');
  if (normalizedVercel) return normalizedVercel;

  const origin = normalizeOrigin(request?.headers?.origin || request?.headers?.Origin || '');
  if (origin) return origin;

  const host = String(request?.headers?.host || request?.headers?.Host || '').trim();
  if (/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(host)) {
    return `http://${host}`;
  }

  return '';
}
