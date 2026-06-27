# FORGE-9500 Capstone Submission — [Your Name]

**Date:** [date] · **Time spent:** [hours] · **Repo:** [link]

## Executive summary
2–4 sentences: what you shipped, your data-modeling approach (the build order), and the headline result — what the platform guarantees about integrity and performance, and how you know.

## Per-phase record
Repeat for each phase (A relational core → B transactions → C polyglot+caching → D optimization+report).

### Phase X — [name]
- **What I built:** [schema/migrations/transactions/documents/cache/indexes]
- **Key decisions & why:** [constraints, normal form, atomicity, store choice, TTL/invalidation, indexes]
- **Evidence:** query output / constraint rejections / plan / rollback / type-check / timings

```sql
-- representative schema / query for this phase
```

## Relational core
The normalized (≥3NF) schema; the constraints and the bad data each rejects (paste the rejection errors). Money as integer cents.

## Access & migrations
Schema as source of truth; the ordered migrations and the resulting schema (verified); a type-safe query + the compile error from a wrong field.

## Transactions
The multi-step financial operation; a failing case rolling back with money conserved; a valid case committing atomically. Paste the before/after balances and the conserved total.

## Polyglot persistence
The relational-vs-document decision per data set (by access pattern); the document model(s) with embed-vs-reference choices; why the transactional core stays relational.

## Caching
Cache-aside with TTL; invalidation on write (no stale reads); stampede protection. Evidence: N reads → 1 load; write → fresh reload; stampede → one load.

## Query optimization
The slow query's baseline plan (SCAN) + timing; the index added; the after plan (SEARCH USING INDEX) + timing and the measured speedup; one index that does *not* help and why.

## Data integrity & performance summary
What each bar guarantees and how you verified it. `tsc` clean; money as cents; FKs on.

## AI-usage log
| Asked | AI suggested | Verified (run/plan/test/measure) | Outcome |
|-------|-------------|-----------------------------------|---------|
| | | | |
Include at least one case where a verifier **overruled** the AI (e.g. unconstrained column, money as float, non-atomic transfer, over-applied NoSQL, missing cache invalidation, unmeasured index).

## Reflection
The integration decision with the widest blast radius; where an integrity or performance bar forced a change you'd have skipped under time pressure; how you'd evolve the platform next (scale, replicas, backups).

---
**Self-check vs rubric:** [ ] Relational Design [ ] Prisma Integration [ ] Transactions [ ] Polyglot Persistence [ ] Redis & Caching [ ] Query Optimization [ ] Documentation [ ] Engineering Judgment [ ] AI Workflow
