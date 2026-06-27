# Query Optimization Guide

## Measure first: read the plan
Don't guess why a query is slow — ask the database.
```sql
EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?;
-- SCAN "order"                  ← full table scan, O(n): the slow-query cause
```

## An index turns a scan into a search
An index is a sorted B-tree that finds matches in O(log n):
```sql
CREATE INDEX idx_order_customer ON "order"(customer_id);
EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?;
-- SEARCH "order" USING INDEX idx_order_customer (customer_id=?)   ← jumps to matches
```
Then **measure** wall-clock before/after to prove the speedup is real.

## What to index
Columns in `WHERE`, `JOIN ... ON`, and `ORDER BY`. A **composite** index `(a,b)` helps `WHERE a` and `WHERE a AND b` (leftmost-prefix), not `WHERE b` alone. A **covering** index answers a query from the index alone.

## Indexes aren't free
Each index **slows writes** (every insert/update maintains it) and costs storage. So:
- Add indexes the plan + workload justify — not one per column.
- A low-selectivity column (boolean) may not be used.
- A **function on the column** (`WHERE customer_id + 0 = ?`) defeats the index → back to a scan.
- Drop indexes nothing uses.

## Other wins
Select only needed columns (not `SELECT *`); avoid N+1 (join/batch); paginate (Module 06); deliberate denormalization (Lesson 3) — always measured.

## Gotchas
- Guessing instead of reading the plan; blanket-indexing.
- An index that doesn't match the query; claiming a speedup with no measurement.
