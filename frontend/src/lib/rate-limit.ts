/**
 * In-memory rate limiter.
 * IP bazlı istek sınırlaması yapar.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const stores = new Map<string, Map<string, RateLimitEntry>>();

export function rateLimit(
  key: string,
  opts: { maxAttempts: number; windowMs: number }
) {
  if (!stores.has(key)) stores.set(key, new Map());
  const store = stores.get(key)!;

  return {
    check(identifier: string): { allowed: boolean; remaining: number; retryAfterMs: number } {
      const now = Date.now();
      const entry = store.get(identifier);

      if (!entry || now > entry.resetAt) {
        store.set(identifier, { count: 1, resetAt: now + opts.windowMs });
        return { allowed: true, remaining: opts.maxAttempts - 1, retryAfterMs: 0 };
      }

      if (entry.count >= opts.maxAttempts) {
        return {
          allowed: false,
          remaining: 0,
          retryAfterMs: entry.resetAt - now,
        };
      }

      entry.count++;
      return { allowed: true, remaining: opts.maxAttempts - entry.count, retryAfterMs: 0 };
    },
  };
}

// Register: 3 kayıt / 15 dakika (IP başına)
export const registerLimiter = rateLimit("register", {
  maxAttempts: 3,
  windowMs: 15 * 60 * 1000,
});

// Login: 5 deneme / 15 dakika (IP başına)
export const loginLimiter = rateLimit("login", {
  maxAttempts: 5,
  windowMs: 15 * 60 * 1000,
});
