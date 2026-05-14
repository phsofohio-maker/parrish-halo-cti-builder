// ============================================================
// Rate Limiting
// In-memory token bucket keyed by (userId, organizationId, route).
// Swappable for Redis adapter when moving to multi-instance prod.
// ============================================================

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

export interface RateLimiter {
  consume(key: string, costTokens?: number): Promise<RateLimitResult>;
}

interface Bucket {
  tokens: number;
  lastRefill: number;
}

interface InMemoryRateLimiterConfig {
  capacity: number;
  refillPerSecond: number;
}

class InMemoryRateLimiter implements RateLimiter {
  private buckets = new Map<string, Bucket>();
  constructor(private readonly config: InMemoryRateLimiterConfig) {}

  async consume(key: string, cost = 1): Promise<RateLimitResult> {
    const now = Date.now();
    let b = this.buckets.get(key);
    if (!b) {
      b = { tokens: this.config.capacity, lastRefill: now };
      this.buckets.set(key, b);
    }
    const elapsedSec = (now - b.lastRefill) / 1000;
    b.tokens = Math.min(this.config.capacity, b.tokens + elapsedSec * this.config.refillPerSecond);
    b.lastRefill = now;

    if (b.tokens >= cost) {
      b.tokens -= cost;
      return { allowed: true, remaining: Math.floor(b.tokens), resetAt: now };
    }
    const deficit = cost - b.tokens;
    const waitSec = deficit / this.config.refillPerSecond;
    return { allowed: false, remaining: Math.floor(b.tokens), resetAt: now + waitSec * 1000 };
  }
}

export const aiRateLimiter: RateLimiter = new InMemoryRateLimiter({
  capacity: 30,
  refillPerSecond: 0.5,
});

export function rateKey(userId: string, organizationId: string, route: string): string {
  return `${organizationId}:${userId}:${route}`;
}
