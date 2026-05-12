import crypto from 'node:crypto';
import { timingSafeEqualString, verifyPassword } from './passwords.js';
import { createHttpError, isPlaceholderSecret, normalizeEmail, requireStrongSecret } from './security.js';

const DEFAULT_TOKEN_TTL_MS = 4 * 60 * 60 * 1000;

function base64url(value) {
  return Buffer.from(value).toString('base64url');
}

function tokenTtlMs() {
  const configured = Number(process.env.ADMIN_SESSION_TTL_MS || '');
  if (Number.isFinite(configured) && configured > 0) {
    return Math.min(configured, 12 * 60 * 60 * 1000);
  }
  return DEFAULT_TOKEN_TTL_MS;
}

function sign(value) {
  return crypto.createHmac('sha256', requireStrongSecret('ADMIN_TOKEN')).update(value).digest('base64url');
}

function plaintextStaffPassword(name) {
  const password = String(process.env[name] || '');
  if (!password) return '';
  if (password.length < 12 || isPlaceholderSecret(password)) {
    throw createHttpError(500, 'Configuracao de credenciais administrativas insegura.', {
      code: 'staff_password_config',
      expose: true
    });
  }
  return password;
}

export function getAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || '',
    password: plaintextStaffPassword('ADMIN_PASSWORD'),
    passwordHash: process.env.ADMIN_PASSWORD_HASH || '',
    name: 'Administrador',
    role: 'admin'
  };
}

export function getSellerCredentials() {
  return {
    email: process.env.SELLER_EMAIL || process.env.ADMIN_SELLER_EMAIL || '',
    password: plaintextStaffPassword('SELLER_PASSWORD') || plaintextStaffPassword('ADMIN_SELLER_PASSWORD'),
    passwordHash: process.env.SELLER_PASSWORD_HASH || process.env.ADMIN_SELLER_PASSWORD_HASH || '',
    name: 'Vendedor',
    role: 'seller'
  };
}

export function getStaffUsers() {
  return [getAdminCredentials(), getSellerCredentials()]
    .filter((user) => user.email && (user.passwordHash || user.password))
    .map((user) => ({
      email: normalizeEmail(user.email),
      password: String(user.password || ''),
      passwordHash: String(user.passwordHash || ''),
      name: user.name,
      role: user.role
    }));
}

export function findStaffUser(email, password) {
  const cleanEmail = normalizeEmail(email, { required: false });
  if (!cleanEmail) return null;
  const cleanPassword = String(password || '');
  const user = getStaffUsers().find((candidate) => (
    timingSafeEqualString(cleanEmail, candidate.email)
    && (
      candidate.passwordHash
        ? verifyPassword(cleanPassword, candidate.passwordHash)
        : timingSafeEqualString(cleanPassword, candidate.password)
    )
  ));

  if (!user) return null;
  return {
    email: user.email,
    name: user.name,
    role: user.role
  };
}

export function verifyAdminCredentials(email, password) {
  return Boolean(findStaffUser(email, password));
}

export function createAdminSession(userOrEmail) {
  const user = typeof userOrEmail === 'string'
    ? { email: userOrEmail, role: 'admin', name: 'Administrador' }
    : (userOrEmail || {});
  const payload = {
    type: 'admin-session',
    email: String(user.email || '').trim().toLowerCase(),
    name: user.name || '',
    role: user.role === 'seller' ? 'seller' : 'admin',
    iat: Date.now(),
    exp: Date.now() + tokenTtlMs()
  };
  const encodedPayload = base64url(JSON.stringify(payload));
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

export function getAdminSessionPayload(token) {
  if (!token || !String(token).includes('.')) return false;
  const [encodedPayload, signature] = String(token).split('.');
  if (!encodedPayload || !signature) return false;
  if (!timingSafeEqualString(signature, sign(encodedPayload))) return false;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (payload.type && payload.type !== 'admin-session') return false;
    if (!payload.email || !payload.exp || Date.now() >= payload.exp) return false;
    return {
      email: String(payload.email).trim().toLowerCase(),
      name: payload.name || '',
      role: payload.role === 'seller' ? 'seller' : 'admin',
      exp: payload.exp
    };
  } catch (error) {
    return false;
  }
}

export function verifyAdminSession(token) {
  return Boolean(getAdminSessionPayload(token));
}
