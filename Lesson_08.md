# Lesson 08 — Why Is This Query Taking 18 Seconds?

> **Role:** Data Platform Engineer · **Competency:** Query Optimization & Indexing · **Track:** PERF · **Est. time:** 4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      PERF-5001
TITLE:       The orders search takes 18 seconds and is timing out
PRIORITY:    P0 — production incident
TYPE:        Performance
DESCRIPTION: A customer-facing orders query that was instant in dev takes 18s in
             production now that the table has millions of rows. Diagnose it with
             the query planner, identify the full table scan, add the right index,
             and verify the speedup with a before/after measurement — without
             guessing or cargo-culting indexes onto every column.

ACCEPTANCE CRITERIA:
  - The query is diagnosed with the planner (EXPLAIN), not guessed about
  - The bottleneck (full table scan / missing index) is identified from the plan
  - The right index is added and the plan confirms it's used
  - A before/after measurement proves the speedup; indexes added are justified
```

## 🏢 Business Context

A query that's instant on 100 rows can take 18 seconds on 10 million — because without an index the database reads *every row* to find the few you want (a full table scan). This is the single most common production database incident. The discipline — straight from Module 03 — is **measure first**: read the query plan to see what the database is actually doing, fix the real bottleneck, and verify with a number. Indexes are the cure, but they aren't free (they cost write speed and storage), so you add the *right* ones based on the plan, not one on every column by reflex.

## 🎯 Learning Objectives

- Read a query plan (`EXPLAIN` / `EXPLAIN QUERY PLAN`) to see what the DB does
- Identify a full table scan as the cause of a slow query
- Add the right index and confirm from the plan that it's used
- Measure before/after, and reason about an index's write/storage cost

## 📚 Technical Deep Dive

**Measure first: read the plan.** Don't guess why a query is slow — ask the database:

```sql
EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?;
-- SCAN "order"                          ← reads EVERY row: O(n), the 18-second problem
```
A `SCAN` (Postgres: `Seq Scan`) means a full table scan. On millions of rows, that's your bottleneck.

**An index turns a scan into a search.** An index is a sorted structure (a B-tree) that lets the database jump to matching rows in `O(log n)` instead of reading all of them:

```sql
CREATE INDEX idx_order_customer ON "order"(customer_id);

EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?;
-- SEARCH "order" USING INDEX idx_order_customer (customer_id=?)   ← jumps straight to matches
```
The plan now says `SEARCH ... USING INDEX` — proof the index is used. Measure the wall-clock before/after to confirm the speedup is real.

**Index what you filter, join, and sort on.** Good candidates: columns in `WHERE`, `JOIN ... ON`, and `ORDER BY`. A **composite index** `(a, b)` helps queries filtering on `a` or `a AND b` (leftmost-prefix), and can be **covering** (answer the query from the index alone).

**Indexes aren't free.** Each index speeds reads but **slows writes** (every insert/update must maintain it) and uses storage. So:
- Add indexes the query plan and workload justify — not one per column "to be safe."
- An index on a low-selectivity column (e.g. a boolean) may not even be used.
- Drop indexes nothing uses.

**Other wins beyond indexes.** Select only needed columns (not `SELECT *`), avoid N+1 queries (join or batch instead of a query per row), paginate (Module 06), and sometimes a deliberate denormalization (Lesson 3) — always measured.

### Common gotchas
- Guessing at the cause instead of reading the plan.
- Adding indexes to every column (write/storage cost, some never used).
- An index that doesn't match the query (wrong column order in a composite; a function on the column defeats it).
- Claiming a speedup with no before/after measurement.

## 🧪 Hands-on Labs

Work through **`labs/lab-08-query-optimization.md`**. You'll populate a Forge `order` table with many rows (real `node:sqlite`), run `EXPLAIN QUERY PLAN` on a slow `WHERE` query and see the **full table SCAN**, add the right index, and confirm the plan now shows **SEARCH USING INDEX** — with a before/after timing to prove the speedup. You'll also add an index the workload *doesn't* justify and reason about its write cost.

## 🔍 Engineering Investigation

Record the baseline: the plan (`SCAN`) and the wall-clock time of the slow query on a large table. Add the index, re-run the plan (`SEARCH USING INDEX`) and time it — record the speedup. Then construct a query an existing index *doesn't* help (wrong column / function on the column) and explain from the plan why. Justify every index you keep.

## 🤖 AI Engineering Exercise

Ask an AI to "make this query faster." **Verify** it reads the plan (or asks you to) rather than blanket-indexing, adds an index that matches the query's filter/join/sort, and that you can confirm from the plan it's used. **Log** where it added an unused/ill-matched index or claimed a speedup without measuring, and your fix.

## 📝 Assignment

Submit: the baseline plan + timing (the SCAN), the index added, the after plan + timing (SEARCH USING INDEX) with the measured speedup, one query an index does *not* help (with the plan explaining why), and a justification for every index kept (including its write cost).

## 🚀 Stretch Goal

Build a **composite** index for a query filtering on two columns and demonstrate the leftmost-prefix rule (it helps `WHERE a` and `WHERE a AND b` but not `WHERE b` alone), or a **covering** index that answers a query without touching the table.

## ✅ Definition of Done

- [ ] Slow query diagnosed via the query plan (not guessed)
- [ ] Full table scan identified as the cause
- [ ] Right index added; plan confirms `SEARCH USING INDEX`
- [ ] Before/after measurement proves the speedup
- [ ] Every index justified; one non-helpful index explained

## 🪞 Reflection

What did the query plan tell you that guessing wouldn't have? Why is "an index on every column" the wrong instinct, and how do you decide which indexes earn their keep?
