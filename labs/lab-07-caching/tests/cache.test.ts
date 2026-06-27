import { describe, it, expect } from 'vitest';
import { makeCache } from '../src/cache';

describe('lab 07 — cache-aside', () => {
  it('N reads → 1 load (hits avoid the loader)', async () => {
    let loads = 0;
    const loader = async () => `value@${++loads}`;
    let clock = 1000;
    const cache = makeCache(() => clock);
    expect(await cache.get('dash:1', 60000, loader)).toBe('value@1');
    await cache.get('dash:1', 60000, loader);
    await cache.get('dash:1', 60000, loader);
    expect(loads).toBe(1);
  });

  it('invalidate on write → next read reloads (no stale read)', async () => {
    let loads = 0;
    const loader = async () => `value@${++loads}`;
    let clock = 1000;
    const cache = makeCache(() => clock);
    await cache.get('dash:1', 60000, loader);
    cache.invalidate('dash:1');
    expect(await cache.get('dash:1', 60000, loader)).toBe('value@2');
    expect(loads).toBe(2);
  });

  it('TTL expiry → reload', async () => {
    let loads = 0;
    const loader = async () => `value@${++loads}`;
    let clock = 1000;
    const cache = makeCache(() => clock);
    await cache.get('dash:1', 60000, loader);
    cache._expire('dash:1');
    await cache.get('dash:1', 60000, loader);
    expect(loads).toBe(2);
  });

  it('advancing the clock past the TTL reloads', async () => {
    let loads = 0;
    const loader = async () => `value@${++loads}`;
    let clock = 1000;
    const cache = makeCache(() => clock);
    await cache.get('k', 5000, loader); // expiresAt = 6000
    clock = 5999;
    await cache.get('k', 5000, loader); // still fresh
    expect(loads).toBe(1);
    clock = 6001;
    await cache.get('k', 5000, loader); // expired -> reload
    expect(loads).toBe(2);
  });

  it('stampede: concurrent cold misses collapse to one load', async () => {
    let loads = 0;
    const slow = async () => {
      loads++;
      await new Promise((r) => setTimeout(r, 5));
      return 'x';
    };
    const cache = makeCache(() => 1000);
    const results = await Promise.all([
      cache.get('k', 60000, slow),
      cache.get('k', 60000, slow),
      cache.get('k', 60000, slow),
    ]);
    expect(results).toEqual(['x', 'x', 'x']);
    expect(loads).toBe(1);
  });
});
