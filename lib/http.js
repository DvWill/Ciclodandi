import { getAdminSessionPayload, verifyAdminSession } from './admin-auth.js';
import { timingSafeEqualString } from './passwords.js';
import {
  createHttpError,
  getJsonBodyLimit,
  getPublicErrorMessage,
  normalizeOrigin
} from './security.js';

function headerValue(headers, name) {
  return headers?.[name] || headers?.[name.toLowerCase()] || headers?.[name.toUpperCase()] || '';
}

function isProduction() {
  return process.env.NODE_ENV === 'production' || process.env.VERCEL_ENV === 'production';
}

function allowedOrigins() {
  const configured = [
    process.env.ALLOWED_ORIGINS,
    process.env.SITE_ORIGIN,
    process.env.PUBLIC_SITE_ORIGIN
  ]
    .filter(Boolean)
    .flatMap((value) => String(value).split(','))
    .map((value) => normalizeOrigin(value))
    .filter(Boolean);

  const vercelUrl = process.env.VERCEL_PROJECT_PRODUCTION_URL || process.env.VERCEL_URL || '';
  const normalizedVercel = normalizeOrigin(vercelUrl ? `https://${vercelUrl.replace(/^https?:\/\//, '')}` : '');
  if (normalizedVercel) configured.push(normalizedVercel);

  return [...new Set(configured)];
}

function isDevOrigin(origin) {
  return !isProduction() && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin);
}

function corsOriginFor(request) {
  const origin = normalizeOrigin(headerValue(request?.headers || {}, 'origin'));
  if (!origin) return '';
  if (allowedOrigins().includes(origin) || isDevOrigin(origin)) return origin;
  return '';
}

function setCommonSecurityHeaders(response) {
  response.setHeader('X-Content-Type-Options', 'nosniff');
  response.setHeader('X-Frame-Options', 'DENY');
  response.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=(self)');
  if (isProduction()) {
    response.setHeader('Strict-Transport-Security', 'max-age=15552000; includeSubDomains');
  }
}

export function setApiHeaders(response, request = null) {
  response.setHeader('Content-Type', 'application/json; charset=utf-8');
  response.setHeader('Cache-Control', 'no-store');
  response.setHeader('Access-Control-Allow-Methods', 'GET,POST,PUT,DELETE,OPTIONS');
  response.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, X-Admin-Token');
  response.setHeader('Vary', 'Origin');
  setCommonSecurityHeaders(response);

  const origin = corsOriginFor(request);
  if (origin) {
    response.setHeader('Access-Control-Allow-Origin', origin);
  }
}

export function sendJson(response, status, payload) {
  setApiHeaders(response);
  return response.status(status).json(payload);
}

export function sendError(response, error, fallback = 'Erro interno.') {
  const status = Number(error?.status || error?.statusCode || 500);
  return sendJson(response, Number.isInteger(status) ? status : 500, {
    ok: false,
    error: getPublicErrorMessage(error, fallback)
  });
}

export function getBearerToken(request) {
  const auth = headerValue(request.headers || {}, 'authorization');
  if (!auth.toLowerCase().startsWith('bearer ')) return '';
  return auth.slice(7).trim();
}

export function getAdminToken(request) {
  return headerValue(request.headers || {}, 'x-admin-token') || getBearerToken(request);
}

function legacyAdminTokenAllowed() {
  return process.env.ALLOW_LEGACY_ADMIN_TOKEN === '1';
}

function isLegacyAdminToken(token) {
  const expected = process.env.ADMIN_TOKEN || '';
  return Boolean(legacyAdminTokenAllowed() && expected && token && timingSafeEqualString(token, expected));
}

export function isAdminRequest(request) {
  const token = getAdminToken(request);
  if (!token) return false;
  if (isLegacyAdminToken(token)) return true;

  try {
    return verifyAdminSession(token);
  } catch (error) {
    return false;
  }
}

export function getAdminRequestRole(request) {
  const token = getAdminToken(request);
  if (!token) return '';
  if (isLegacyAdminToken(token)) return 'admin';

  try {
    const session = getAdminSessionPayload(token);
    return session ? session.role : '';
  } catch (error) {
    return '';
  }
}

export function isFullAdminRequest(request) {
  return getAdminRequestRole(request) === 'admin';
}

export function requireAdmin(request, response) {
  const token = getAdminToken(request);
  if (!token) {
    sendJson(response, 401, {
      ok: false,
      error: 'Informe a sessao administrativa.'
    });
    return false;
  }

  if (!process.env.ADMIN_TOKEN) {
    sendJson(response, 500, {
      ok: false,
      error: 'Configuracao de seguranca incompleta no servidor.'
    });
    return false;
  }

  if (!isAdminRequest(request)) {
    sendJson(response, 403, {
      ok: false,
      error: 'Sessao administrativa invalida.'
    });
    return false;
  }

  return true;
}

function validateJsonContentType(request) {
  const method = String(request.method || 'GET').toUpperCase();
  if (!['POST', 'PUT', 'PATCH', 'DELETE'].includes(method)) return;
  const contentType = headerValue(request.headers || {}, 'content-type');
  if (contentType && !/^application\/json\b/i.test(contentType)) {
    throw createHttpError(415, 'Content-Type deve ser application/json.');
  }
}

function parseJson(raw) {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw createHttpError(400, 'JSON invalido.');
  }
}

export async function getBody(request, { limitBytes = getJsonBodyLimit() } = {}) {
  validateJsonContentType(request);

  if (request.body !== undefined && request.body !== null) {
    if (typeof request.body === 'string') {
      if (Buffer.byteLength(request.body, 'utf8') > limitBytes) {
        throw createHttpError(413, 'Payload excede o limite permitido.');
      }
      return parseJson(request.body);
    }
    return request.body;
  }

  const chunks = [];
  let size = 0;
  for await (const chunk of request) {
    const buffer = Buffer.from(chunk);
    size += buffer.length;
    if (size > limitBytes) {
      throw createHttpError(413, 'Payload excede o limite permitido.');
    }
    chunks.push(buffer);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return parseJson(raw);
}

export function getClientIp(request) {
  const forwarded = headerValue(request.headers || {}, 'x-forwarded-for');
  const candidate = forwarded ? String(forwarded).split(',')[0] : '';
  return cleanIp(candidate || request.socket?.remoteAddress || 'unknown');
}

function cleanIp(value) {
  return String(value || 'unknown').replace(/[^A-Fa-f0-9:.]/g, '').slice(0, 64) || 'unknown';
}
