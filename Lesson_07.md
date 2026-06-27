# Lesson 07 — The Fastest Query Is the One You Never Execute

> **Role:** Data Platform Engineer · **Competency:** Redis Caching & Distributed State · **Track:** CACHE · **Est. time:** 4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      CACHE-4010
TITLE:       The product dashboard hammers the database with the same read
PRIORITY:    P1
TYPE:        Performance / Architecture
DESCRIPTION: The Forge dashboard recomputes the same expensive aggregate on every
             page load, overloading the database with identical reads. Add a cache
             (Redis) in front of the hot reads: cache-aside with a TTL, correct
             invalidation on write, and protection against cache stampede — without
             ever serving stale data past what the business tolerates.

ACCEPTANCE CRITERIA:
  - Hot reads use cache-aside (check cache → miss → load → populate)
  - Entries have a TTL appropriate to the data's staleness tolerance
  - Writes invalidate (or update) the affected cache entries
  - Stampede on a cold/expired key is mitigated
```

## 🏢 Business Context

The cheapest query is the one you never run. When the same expensive read happens thousands of times a minute and the answer barely changes, recomputing it every time wastes the database and slows users. A cache (Redis) keeps hot results in fast memory so most reads never touch the database. But caching introduces the hardest problem in computer science — *invalidation*: a cache that serves stale data after a write is worse than no cache. Done right, caching is the highest-leverage performance win; done wrong, it's a correctness bug. (This is "measure first" again — you cache the reads that profiling shows are hot, not everything.)

## 🎯 Learning Objectives

- Implement the cache-aside pattern (lazy loading) correctly
- Choose a TTL matched to the data's staleness tolerance
- Invalidate (or update) cache entries on write to avoid stale reads
- Recognize and mitigate cache stampede (thundering herd)

## 📚 Technical Deep Dive

**Cache-aside (lazy loading)** — the app checks the cache, and on a miss loads from the database and populates the cache:

```ts
async function getDashboard(id: string): Promise<Dashboard> {
  const hit = await cache.get(`dash:${id}`);
  if (hit) return hit;                                  // fast path — DB never touched
  const value = await db.computeDashboard(id);          // miss — expensive
  await cache.set(`dash:${id}`, value, { ttlSec: 60 }); // populate with a TTL
  return value;
}
```

**TTL = staleness tolerance.** The TTL answers "how stale can this be?" A dashboard count tolerating a minute → `ttl 60s`. A price → seconds or invalidate-on-write. There's no universal TTL; it's a business decision per key.

**Invalidation on write.** When the underlying data changes, the cached copy is now wrong. Either **invalidate** (delete the key, so the next read reloads) or **update** (write-through). Invalidate-on-write is the common, robust default:

```ts
async function placeOrder(o: Order) {
  await db.insertOrder(o);
  await cache.delete(`dash:${o.customerId}`);   // next read recomputes fresh
}
```
A cache that isn't invalidated on the relevant writes will serve stale data — the classic caching bug.

**Stampede (thundering herd).** When a hot key expires, many concurrent requests miss at once and all hit the database to recompute — a spike that can topple it. Mitigations: a short lock/single-flight (one request recomputes, others wait), staggered TTLs (jitter), or serving slightly-stale while one refresh runs.

**What to cache.** Cache reads that are **hot and expensive and tolerant of some staleness**. Don't cache rarely-read data (no benefit), and be very careful caching data that must be exactly fresh (money balances). Cache based on measurement (Lesson 8), not a hunch.

**Redis is more than a cache.** It's an in-memory data store used for caching, sessions, rate-limit counters (Module 06), queues, and ephemeral distributed state. Here we use it as a cache, the most common role.

### Common gotchas
- No invalidation on write → stale reads (the cache bug everyone hits).
- Caching everything, including data that must be fresh (balances) or is rarely read.
- One TTL for all keys regardless of staleness tolerance.
- Ignoring stampede — a hot key's expiry takes down the DB it was protecting.

## 🧪 Hands-on Labs

Work through **`labs/lab-07-caching.md`**. You'll implement cache-aside with TTL over a (simulated) expensive read, add invalidation-on-write, and add a single-flight stampede guard. The cache logic is verified with Node tests: a hit avoids the loader (counter proves the DB wasn't called), a miss loads and populates, an expired TTL reloads, a write invalidates so the next read is fresh, and under a simulated stampede the loader runs **once**.

## 🔍 Engineering Investigation

Measure (count loader calls): N reads of the same key → 1 database load (the rest are hits). Perform a write and confirm the next read reloads (fresh, not stale). Expire the TTL and confirm a reload. Simulate concurrent cold misses and confirm the stampede guard collapses them to one load. Record each count.

## 🤖 AI Engineering Exercise

Ask an AI to "cache this expensive read." **Verify** it's cache-aside, sets a sensible TTL, **invalidates on the writes that affect it**, and considers stampede. **Log** where it forgot invalidation (stale-read bug), cached something that must be fresh, or ignored stampede, and your fix.

## 📝 Assignment

Submit: the cache-aside implementation with TTL, invalidation-on-write, and a stampede guard, plus the measured evidence (N reads → 1 load; write → fresh reload; expiry → reload; stampede → one load) and a note on one thing you chose *not* to cache and why.

## 🚀 Stretch Goal

Compare cache-aside with write-through and write-behind, and describe a scenario where each is the right choice — and one where caching is the wrong tool entirely.

## ✅ Definition of Done

- [ ] Cache-aside implemented (hit avoids the DB; miss loads + populates)
- [ ] TTL chosen per data's staleness tolerance
- [ ] Writes invalidate/update affected entries (no stale reads)
- [ ] Stampede mitigated (single-flight / jitter)
- [ ] Cache behavior verified by measured loader-call counts

## 🪞 Reflection

Where would a missing invalidation have served a customer the wrong number? What did you decide *not* to cache, and why is "don't cache it" sometimes the right answer?
