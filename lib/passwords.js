import crypto from 'node:crypto';

const KEY_LENGTH = 64;

export function timingSafeEqualString(left, right) {
  const leftBuffer = Buffer.from(String(left));
  const rightBuffer = Buffer.from(String(right));
  return leftBuffer.length === rightBuffer.length && crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password || ''), salt, KEY_LENGTH).toString('hex');
  return `scrypt:v1:${salt}:${hash}`;
}

function parsePasswordHash(passwordHash) {
  const parts = String(passwordHash || '').split(':');
  if (parts.length === 4 && parts[0] === 'scrypt' && parts[1] === 'v1') {
    return { salt: parts[2], expectedHash: parts[3] };
  }

  if (parts.length === 2) {
    return { salt: parts[0], expectedHash: parts[1] };
  }

  return { salt: '', expectedHash: '' };
}

export function verifyPassword(password, passwordHash) {
  const { salt, expectedHash } = parsePasswordHash(passwordHash);
  if (!salt || !expectedHash) return false;
  const actualHash = crypto.scryptSync(String(password || ''), salt, KEY_LENGTH).toString('hex');
  return timingSafeEqualString(actualHash, expectedHash);
}
