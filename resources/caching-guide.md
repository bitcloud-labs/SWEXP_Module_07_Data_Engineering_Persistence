# Caching Guide

## The cheapest query is the one you never run
Cache hot, expensive, staleness-tolerant reads so most never touch the database.

## Cache-aside (lazy loading)
```ts
async function get(key, ttlMs, loader) {
  const hit = cache.get(key);
  if (hit && hit.expiresAt > now()) return hit.value;   // fast path — DB not touched
  const value = await loader();                          // miss — load once
  cache.set(key, { value, expiresAt: now() + ttlMs });
  return value;
}
```

## TTL = staleness tolerance
The TTL answers "how stale can this be?" — a per-key business decision. A dashboard count: ~60s. A price: seconds, or invalidate-on-write. There's no universal TTL.

## Invalidate on write (the bug everyone hits)
When the underlying data changes, the cached copy is wrong. **Invalidate** (delete the key → next read reloads) or **update** (write-through). A cache not invalidated on the relevant writes serves stale data — worse than no cache.
```ts
async function placeOrder(o) { await db.insertOrder(o); cache.delete(`dash:${o.customerId}`); }
```

## Stampede (thundering herd)
A hot key expires → many concurrent misses all hit the DB → a spike that can topple it. Mitigate with single-flight (one recomputes, others wait), jittered TTLs, or serve-stale-while-refresh.

## What to cache
Hot + expensive + staleness-tolerant. Don't cache rarely-read data (no benefit) or data that must be exactly fresh (balances). Decide by measurement (Lesson 8), not a hunch.

## Redis is more than a cache
In-memory store for caching, sessions, rate-limit counters (Module 06), queues, ephemeral distributed state. Here: a cache, its most common role.

## Gotchas
- No invalidation → stale reads; caching data that must be fresh.
- One TTL for everything; ignoring stampede.
