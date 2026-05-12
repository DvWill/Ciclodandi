import crypto from 'node:crypto';
import { hashPassword, timingSafeEqualString, verifyPassword } from './passwords.js';
import { requireStrongSecret } from './security.js';

const DEFAULT_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function secret() {
  return requireStrongSecret('CUSTOMER_SESSION_SECRET');
}

function sessionTtlMs() {
  const configured = Number(process.env.CUSTOMER_SESSION_TTL_MS || '');
  if (Number.isFinite(configured) && configured > 0) {
    return Math.min(configured, 30 * 24 * 60 * 60 * 1000);
  }
  return DEFAULT_SESSION_TTL_MS;
}

function sign(value) {
  return crypto.createHmac('sha256', secret()).update(value).digest('base64url');
}

export { hashPassword, verifyPassword };

export function createCustomerSession(customer) {
  const exp = Date.now() + sessionTtlMs();
  const payload = {
    type: 'customer-session',
    id: customer.id,
    email: customer.email,
    iat: Date.now(),
    exp
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString('base64url');
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

export function verifyCustomerSession(token) {
  if (!token || !String(token).includes('.')) return null;
  const [encodedPayload, signature] = String(token).split('.');
  if (!encodedPayload || !signature || !timingSafeEqualString(signature, sign(encodedPayload))) return null;

  try {
    const payload = JSON.parse(Buffer.from(encodedPayload, 'base64url').toString('utf8'));
    if (payload.type && payload.type !== 'customer-session') return null;
    if (!payload.id || !payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch (error) {
    return null;
  }
}
