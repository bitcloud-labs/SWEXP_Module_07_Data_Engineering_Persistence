# Capstone Brief — FORGE-9500: Ship the Project Forge Data Platform

> **Epic:** FORGE-9500 · **Role:** Data Platform Engineer (owner) · **Est. time:** 16–20 hours (staged) · **Submission:** `capstone-submission-template.md`

## The situation
*Project Forge* has a backend (Module 06) whose repository interface has been running on an in-memory store. The data is now real, and you own the **persistence layer** behind it: it must enforce its own integrity, protect financial invariants, hold flexible data where that fits, serve hot reads fast, and stay fast as it grows. You integrate everything from this module into one coherent data platform and prove each quality bar with evidence.

The capstone introduces **no new concepts.** It tests **integration, data modeling, and judgment**: the schema, the access layer, the transactions, the polyglot choices, the cache, and the indexes all interact, and integrity and performance can't be bolted on at the end.

## Platform scope
A working Forge data platform with at least:
- **Normalized relational core** — `customer`, `order`, and related tables at ≥3NF with PK/FK/`NOT NULL`/`UNIQUE`/`CHECK` enforcing integrity; money as integer cents (Lessons 2, 3).
- **Type-safe access + migrations** — schema as source of truth; versioned, ordered migrations; typed queries (Lesson 4).
- **Transactions** — multi-step financial writes (a wallet/transfer or order+inventory) wrapped so they're atomic; invariants survive failure (Lesson 5).
- **Polyglot** — a justified document store for the flexible data (profile/activity feed); the transactional core stays relational (Lesson 6).
- **Caching** — cache-aside with TTL, invalidation on write, and stampede protection for a hot read (Lesson 7).
- **Optimized queries** — at least one slow query diagnosed via the planner, indexed, and proven faster by measurement (Lesson 8).

## Build order (follow it)
1. **Schema + integrity** — normalized (≥3NF) relational core with constraints. (Lessons 2, 3)
2. **Access + migrations** — type-safe access; versioned, ordered migrations. (Lesson 4)
3. **Transactions** — wrap multi-step financial writes; prove invariants survive failure. (Lesson 5)
4. **Polyglot** — justified document store for flexible data; core stays relational. (Lesson 6)
5. **Caching** — cache-aside with TTL, invalidation, stampede protection for hot reads. (Lesson 7)
6. **Optimization & report** — diagnose with the planner, index, measure; assemble the report. (Lesson 8)

Keep it integrity-clean and the queries measured throughout; build in small, verified increments.

## Phases (stage the work)
- **Phase A — Relational core (schema + normalization + migrations).**
- **Phase B — Integrity (transactions protecting financial invariants).**
- **Phase C — Polyglot + caching.**
- **Phase D — Optimization + the data-platform report.**

## Acceptance criteria → rubric mapping
| Acceptance criterion | Rubric category |
|----------------------|-----------------|
| Normalized (≥3NF) schema with PK/FK/NOT NULL/UNIQUE/CHECK; each rejects its bad data | Relational Design (15%) |
| Schema as source of truth; type-safe access; versioned, ordered migrations | Prisma Integration (10%) |
| Multi-step financial writes atomic; rollback proven; invariants conserved | Transactions (15%) |
| Justified document store for flexible data; transactional core stays relational | Polyglot Persistence (10%) |
| Cache-aside with TTL, invalidation on write, stampede protection (no stale reads) | Redis & Caching (10%) |
| Slow query diagnosed (SCAN) → indexed (SEARCH USING INDEX) → measured speedup | Query Optimization (15%) |
| Data-platform report documents each bar with reproducible evidence | Documentation (10%) |
| Sound, justified modeling decisions; right store; no over-engineering; money as cents | Engineering Judgment (10%) |
| AI used as draft → verify → log | AI Engineering Workflow (5%) |

## Deliverables
1. **The working platform** — integrity-clean SQL (verified against the real engine), typed models/queries (`tsc` clean), reproducible. Reuse the lab generators for the schema, seed data, transactions, and slow queries so the build is reproducible.
2. **A data-platform report** proving each quality bar with evidence: the normalized schema with each constraint rejecting the bad data it prevents; ordered migrations producing the expected schema; a financial transaction rolling back with money conserved; the polyglot decision with access-pattern justification; the cache avoiding repeated loads and staying fresh on write; and a slow query's plan (SCAN) → index → plan (SEARCH USING INDEX) with a before/after timing.
3. **The engineering notebook**, including the **AI-usage log**.
4. **A "data integrity & performance" summary** — what each bar guarantees and how you verified it.

## Definition of done
- [ ] Normalized (≥3NF) relational core with integrity constraints (each rejecting its bad data)
- [ ] Type-safe access; versioned, ordered migrations producing the expected schema
- [ ] Financial multi-step writes in transactions; invariants survive failure (rollback proven)
- [ ] Justified document store for flexible data; transactional core stays relational
- [ ] Caching: TTL, invalidation on write, stampede protection (no stale reads)
- [ ] Slow query diagnosed (SCAN) → indexed (SEARCH USING INDEX) → measured speedup
- [ ] Data-platform report + notebook + AI log complete and reproducible

## The standard
Data outlives code; the schema is a contract and constraints are guarantees; make illegal states unrepresentable; transactions protect invariants; normalize for integrity, denormalize deliberately and measure; the right store for the job; measure first. A constraint that rejects bad data, a transaction that rolls back with money conserved, and a query plan that flips from SCAN to SEARCH are how "production data platform" becomes true rather than asserted.
