# Lab 08 — Why Is This Query Taking 18 Seconds?

**Lesson:** 08 · **Goal:** diagnose a slow query with the planner (full SCAN), add the right index (SEARCH USING INDEX), and prove the speedup with a measurement.

## Goal
Use `EXPLAIN QUERY PLAN` to find the full table scan, add the right index, confirm from the plan it's used, and measure the before/after.

## Setup
Create `perf.mjs` (a large table, no index on the filtered column):
```js
import { DatabaseSync } from 'node:sqlite';
export function bigOrders(n = 100000) {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE "order" (id INTEGER PRIMARY KEY, customer_id INTEGER, total_cents INTEGER)`);
  db.exec('BEGIN');
  const ins = db.prepare('INSERT INTO "order" (customer_id,total_cents) VALUES (?,?)');
  for (let i = 0; i < n; i++) ins.run(i % 5000, (i % 100) * 100);   // many rows, repeating customers
  db.exec('COMMIT');
  return db;
}
```

## Tasks
1. **Diagnose, don't guess.** Read the plan for the slow query:
   ```js
   db.prepare(`EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?`).all(42);
   // → SCAN "order"      ← full table scan: reads every row
   ```
2. **Measure the baseline.** Time the query (it scans all rows).
3. **Add the right index** — on the column you filter by:
   ```sql
   CREATE INDEX idx_order_customer ON "order"(customer_id);
   ```
4. **Confirm from the plan** it's used:
   ```js
   // → SEARCH "order" USING INDEX idx_order_customer (customer_id=?)
   ```
5. **Measure the speedup** (time after vs before).
6. **Indexes aren't free.** Add an index the workload doesn't justify (or one the query can't use — e.g. a function on the column) and explain from the plan why it doesn't help, plus its write cost. Justify every index you keep.

## Verify (example)
```js
import assert from 'node:assert';
const db = bigOrders(100000);
const planBefore = db.prepare(`EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?`).all(42).map(r=>r.detail).join(' ');
assert.match(planBefore, /SCAN/, 'no index → full table scan');
const t0 = performance.now();
for (let i=0;i<200;i++) db.prepare(`SELECT count(*) FROM "order" WHERE customer_id = ?`).get(42);
const before = performance.now() - t0;
db.exec('CREATE INDEX idx_order_customer ON "order"(customer_id)');
const planAfter = db.prepare(`EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?`).all(42).map(r=>r.detail).join(' ');
assert.match(planAfter, /USING INDEX/, 'index used after CREATE INDEX');
const t1 = performance.now();
for (let i=0;i<200;i++) db.prepare(`SELECT count(*) FROM "order" WHERE customer_id = ?`).get(42);
const after = performance.now() - t1;
assert.ok(after < before, `indexed query faster (${before.toFixed(1)}ms → ${after.toFixed(1)}ms)`);
console.log(`QUERY OPT VERIFIED: SCAN→USING INDEX; ${before.toFixed(1)}ms → ${after.toFixed(1)}ms`);
```

## Deliverable
The baseline plan (SCAN) + timing, the index added, the after plan (SEARCH USING INDEX) + timing with the measured speedup, one query an index does *not* help (with the plan explaining why), and a justification for every index kept including its write cost.

## Cleanup
```bash
rm -f /tmp/swexp-data/perf.mjs
```

## Check
`../solutions/lab-08-solution.md`.
