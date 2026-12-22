export interface SlidingWindowRateLimiterOptions {
  /** Window length in ms. */
  windowMs: number;
  /** Maximum allowed hits per key within the window. */
  max: number;
  /** Upper bound on tracked keys; least-recently-touched keys are evicted first. */
  maxKeys?: number;
}

/**
 * In-memory sliding-window limiter. Expired buckets are pruned lazily and the
 * map is bounded so per-user or per-IP keys cannot grow without limit.
 */
export class SlidingWindowRateLimiter {
  private readonly buckets = new Map<string, number[]>();
  private readonly windowMs: number;
  private readonly max: number;
  private readonly maxKeys: number;
  private lastPrune: number;

  constructor(options: SlidingWindowRateLimiterOptions) {
    this.windowMs = options.windowMs;
    this.max = options.max;
    this.maxKeys = options.maxKeys ?? 10_000;
    this.lastPrune = Date.now();
  }

  allow(key: string, now = Date.now()): boolean {
    this.maybePrune(now);
    const existing = this.buckets.get(key);
    const recent = existing ? existing.filter(t => now - t < this.windowMs) : [];
    if (recent.length >= this.max) {
      this.buckets.set(key, recent);
      return false;
    }
    recent.push(now);
    this.buckets.delete(key);
    this.buckets.set(key, recent);
    if (this.buckets.size > this.maxKeys) {
      const oldest = this.buckets.keys().next().value;
      if (oldest !== undefined) this.buckets.delete(oldest);
    }
    return true;
  }

  /** Number of keys currently tracked (tests). */
  get size(): number {
    return this.buckets.size;
  }

  private maybePrune(now: number): void {
    if (now - this.lastPrune < Math.max(1000, this.windowMs)) return;
    this.lastPrune = now;
    for (const [key, timestamps] of this.buckets) {
      const last = timestamps[timestamps.length - 1];
      if (last === undefined || now - last >= this.windowMs) this.buckets.delete(key);
    }
  }
}
