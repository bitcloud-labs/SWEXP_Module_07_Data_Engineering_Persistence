# Capstone — FORGE-9500: Ship the Project Forge Data Platform

**Epic:** FORGE-9500 · **Role:** Data Platform Engineer (owner)

This is the integrated exercise: no new concepts, but you assemble the whole module into one coherent data
platform — a normalized relational core with integrity constraints, ordered migrations, an atomic financial
transaction, a polyglot document choice, a cache-aside hot read, and an indexed query — and prove each quality
bar with tests. The full **data-platform report + engineering notebook** (including the AI-usage log) are
submitted via the LMS using [`../capstone-submission-template.md`](../capstone-submission-template.md); the code
below is the part the autograder scores.

## What you do
Implement every `// TODO` in [`src/platform.ts`](src/platform.ts):

| Bar | What to do | From |
| --- | --- | --- |
| Relational core + integrity | `buildSchema` — `customer` + `wallet` + `"order"` at ≥3NF with PK/FK/NOT NULL/UNIQUE/CHECK; FKs ON | labs 02, 03 |
| Migrations | `applyMigrations` — apply ordered DDL; out-of-order fails | lab 04 |
| Transactions | `transferFunds` — atomic wallet debit/credit; rollback on failure; money conserved | lab 05 |
| Polyglot | `chooseStore` — relational core vs document flex by access pattern | lab 06 |
| Caching | `makeCache` — cache-aside with TTL + invalidation + stampede guard for a hot read | lab 07 |
| Optimization | `addOrderIndex` / `orderPlan` — slow `SCAN` → `SEARCH ... USING INDEX` | lab 08 |
| Typed read | `getOrder` — return a typed `OrderRow` | lab 04 |

Run:
```bash
npx vitest run assignments/capstone     # behaviour
npm run test:types                       # type-level row shape
npm run check                            # strict, clean
```

## Definition of done
- All capstone tests pass and the project type-checks clean.
- The relational/transactional core enforces its own integrity; the financial transfer rolls back with money
  conserved; the plan flips from `SCAN` to `USING INDEX`; the cache avoids repeated loads and stays fresh on write.
- Your LMS report documents each bar with reproducible evidence (constraint rejections, rollback, query plans,
  loader counts) and your AI-usage log.

## The standard
Data outlives code; the schema is a contract and constraints are guarantees; transactions protect invariants;
the right store for the job; measure first. A constraint that rejects bad data, a transaction that rolls back
with money conserved, and a query plan that flips from `SCAN` to `SEARCH` are how "production data platform"
becomes true rather than asserted.
