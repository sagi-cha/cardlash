import { describe, expect, it } from 'vitest';

import { SlidingWindowRateLimiter } from '../server/rateLimit';

describe('SlidingWindowRateLimiter', () => {
  it('allows up to the max per window and forgets old hits', () => {
    const limiter = new SlidingWindowRateLimiter({ windowMs: 1000, max: 2 });
    expect(limiter.allow('a', 0)).toBe(true);
    expect(limiter.allow('a', 100)).toBe(true);
    expect(limiter.allow('a', 200)).toBe(false);
    // Other keys are independent.
    expect(limiter.allow('b', 200)).toBe(true);
    // Once the first hits fall out of the window, the key is allowed again.
    expect(limiter.allow('a', 1200)).toBe(true);
  });

  it('bounds the tracked keys, evicting the least recently used', () => {
    const limiter = new SlidingWindowRateLimiter({ windowMs: 1000, max: 1, maxKeys: 2 });
    expect(limiter.allow('a', 0)).toBe(true);
    expect(limiter.allow('b', 1)).toBe(true);
    expect(limiter.allow('c', 2)).toBe(true);
    expect(limiter.size).toBe(2);
    // 'a' was evicted, so it starts a fresh bucket.
    expect(limiter.allow('a', 3)).toBe(true);
    expect(limiter.size).toBe(2);
  });
});
