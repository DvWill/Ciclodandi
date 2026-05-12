import { createHttpError } from './security.js';

const buckets = new Map();

function now() {
  return Date.now();
}

export function resetRateLimits() {
  buckets.clear();
}

export function consumeRateLimit(key, {
  limit = 10,
  windowMs = 15 * 60 * 1000
} = {}) {
  const currentTime = now();
  const bucket = buckets.get(key);

  if (!bucket || bucket.resetAt <= currentTime) {
    buckets.set(key, { count: 1, resetAt: currentTime + windowMs });
    return { ok: true, remaining: limit - 1, retryAfter: 0 };
  }

  if (bucket.count >= limit) {
    const retryAfter = Math.max(1, Math.ceil((bucket.resetAt - currentTime) / 1000));
    return { ok: false, remaining: 0, retryAfter };
  }

  bucket.count += 1;
  return { ok: true, remaining: Math.max(0, limit - bucket.count), retryAfter: 0 };
}

export function assertRateLimit(key, options = {}) {
  const result = consumeRateLimit(key, options);
  if (result.ok) return result;
  throw createHttpError(429, 'Muitas tentativas. Aguarde e tente novamente.', {
    code: 'rate_limited',
    expose: true
  });
}
