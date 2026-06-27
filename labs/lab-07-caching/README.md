# Lab 07 — The Fastest Query Is the One You Never Execute

**Ticket:** DATA-7070 · **Goal:** cache-aside with TTL, invalidation on write, and a stampede guard — proven by counting loader calls.

Put a cache in front of an expensive read so most reads never hit the database, keep it fresh on writes, and
collapse a stampede (many concurrent cold misses) to a single load. The "database" is a counting loader, so the
tests assert exactly how many times it ran.

## What you do
In [`src/cache.ts`](src/cache.ts), implement `makeCache(nowFn)`:

- `get(key, ttlMs, loader)` — a **fresh** cached value returns without calling `loader`. On a miss, call the
  loader **once**, store `{ value, expiresAt: now + ttlMs }`, and return it.
- `invalidate(key)` — drop the entry so the next read reloads (call this after a write — no stale reads).
- `_expire(key)` — force an entry's `expiresAt` to `0` (test hook to simulate TTL expiry).
- **Stampede guard (single-flight):** concurrent cold misses for the same key must share **one** in-flight load
  (one loader call), not one per caller.

`nowFn()` is an injectable clock so tests control time deterministically.

Run:
```bash
npx vitest run labs/lab-07-caching
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: name one thing you'd choose *not* to cache (e.g. an account balance) and why.

## Submit
Edit `src/`, run the tests, commit and push.
