# Lab 07 — The Fastest Query Is the One You Never Execute

**Lesson:** 07 · **Goal:** cache-aside with TTL, invalidation on write, and a stampede guard — proven by counting loader calls.

## Goal
Put a cache in front of an expensive read so most reads never hit the database, keep it fresh on writes, and collapse a stampede to one load.

## Setup
Create `cache.mjs` (a cache-aside store; the "database" is a counting loader):
```js
export function makeCache(nowFn = () => Date.now()) {
  const store = new Map();                         // key -> { value, expiresAt }
  const inflight = new Map();                      // key -> Promise (single-flight stampede guard)
  return {
    async get(key, ttlMs, loader) {
      const hit = store.get(key);
      if (hit && hit.expiresAt > nowFn()) return hit.value;          // fresh hit — loader NOT called
      if (inflight.has(key)) return inflight.get(key);               // stampede: join the in-flight load
      const p = (async () => {
        const value = await loader();                                 // miss — load once
        store.set(key, { value, expiresAt: nowFn() + ttlMs });
        inflight.delete(key);
        return value;
      })();
      inflight.set(key, p);
      return p;
    },
    invalidate(key) { store.delete(key); },                           // call on write
    _expire(key) { const e = store.get(key); if (e) e.expiresAt = 0; },
  };
}
```

## Tasks
1. **Cache-aside.** `get(key, ttl, loader)` returns a fresh cached value without calling the loader; on miss it loads once and populates.
2. **TTL.** An expired entry reloads. Choose a TTL matching the data's staleness tolerance.
3. **Invalidation on write.** After a write that changes the underlying data, `invalidate(key)` so the next read reloads fresh (no stale read).
4. **Stampede guard.** Concurrent cold misses for the same key collapse to **one** loader call (single-flight).
5. **Measure (count loader calls):** N reads → 1 load; write → next read reloads; expiry → reload; concurrent miss → one load. Note one thing you'd choose *not* to cache (e.g. a balance) and why.

## Verify (example)
```js
import assert from 'node:assert';
let loads = 0; const loader = async () => { loads++; return 'value@' + loads; };
let clock = 1000; const cache = makeCache(() => clock);
// N reads → 1 load
await cache.get('dash:1', 60000, loader);
await cache.get('dash:1', 60000, loader);
await cache.get('dash:1', 60000, loader);
assert.strictEqual(loads, 1, 'hits avoid the loader');
// write invalidates → reload
cache.invalidate('dash:1');
await cache.get('dash:1', 60000, loader);
assert.strictEqual(loads, 2, 'fresh reload after invalidation (no stale read)');
// TTL expiry → reload
cache._expire('dash:1');
await cache.get('dash:1', 60000, loader);
assert.strictEqual(loads, 3, 'reload after TTL expiry');
// stampede: concurrent cold misses → one load
const cache2 = makeCache(() => clock); let loads2 = 0; const slow = async () => { loads2++; return 'x'; };
await Promise.all([cache2.get('k',60000,slow), cache2.get('k',60000,slow), cache2.get('k',60000,slow)]);
assert.strictEqual(loads2, 1, 'stampede collapses to one load');
console.log('CACHE VERIFIED: hit avoids DB, invalidate→fresh, TTL→reload, stampede→one load');
```

## Deliverable
The cache-aside implementation (TTL + invalidation + stampede guard) and the measured loader-call counts (N reads → 1; write → reload; expiry → reload; stampede → 1), plus a note on something you chose not to cache.

## Cleanup
```bash
rm -f /tmp/swexp-data/cache.mjs
```

## Check
`../solutions/lab-07-solution.md`.
