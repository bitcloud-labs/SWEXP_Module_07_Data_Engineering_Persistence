# Lab 08 — Why Is This Query Taking 18 Seconds?

**Ticket:** DATA-7080 · **Goal:** diagnose a slow query with the planner (full `SCAN`), add the right index (`SEARCH ... USING INDEX`), and prove the speedup with a measurement.

A large `"order"` table with **no index** on the filtered column is provided by `bigOrders(n)`. You read the
query **plan** (`EXPLAIN QUERY PLAN`) to find the full table scan, add the right index, confirm from the plan
it's used, and measure before/after. Measure first — don't guess.

## What you do
In [`src/optimize.ts`](src/optimize.ts):

- `planFor(db, customerId)` — return the `EXPLAIN QUERY PLAN` detail text (joined) for
  `SELECT * FROM "order" WHERE customer_id = ?`. Before any index this contains `SCAN`.
- `addCustomerIndex(db)` — `CREATE INDEX idx_order_customer ON "order"(customer_id)`.
- After the index, `planFor` must contain `USING INDEX` — the planner now does a `SEARCH ... USING INDEX`.
- `countForCustomer(db, customerId)` — `SELECT count(*) ... WHERE customer_id = ?` (a query the index speeds up).

The tests assert the plan flips from `SCAN` to `USING INDEX`, that the index gives the same correct result, and
(a soft check) that the indexed query is not slower than the scan over many iterations.

Run:
```bash
npx vitest run labs/lab-08-query-optimization
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: name one query an index does *not* help (e.g. a function on the column), and the write cost
  every index carries. Justify every index you keep.

## Submit
Edit `src/`, run the tests, commit and push.
