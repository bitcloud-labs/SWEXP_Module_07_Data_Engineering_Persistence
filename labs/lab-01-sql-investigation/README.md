# Lab 01 — Investigate the Customer Database

**Ticket:** DATA-7010 · **Goal:** turn "the data is a mess" into numbers — duplicates, orphans, and nulls, each proven by a real query.

A deliberately messy Forge database (no constraints) is provided by `seed()` in [`src/investigate.ts`](src/investigate.ts).
You quantify the data-quality problems with SQL. Each finding is a query that returns a **count**.

## What you do
Implement the `// TODO`s in [`src/investigate.ts`](src/investigate.ts) — each runs against the seeded DB:

- `totalCustomers(db)` — `SELECT count(*)` of customers.
- `duplicateEmailCount(db)` — how many *distinct emails* appear more than once
  (`GROUP BY email HAVING count(*) > 1`; ignore NULLs).
- `nullEmailCount(db)` — customers whose email `IS NULL` (not `= NULL`).
- `orphanedOrderCount(db)` — orders whose `customer_id` matches no customer
  (`LEFT JOIN customer ... WHERE customer.id IS NULL`).
- `spendByCustomer(db)` — total `total_cents` per existing customer as
  `Array<{ email: string; total: number }>`, ordered by email (a `JOIN` + `GROUP BY` + `SUM`).

Run:
```bash
npx vitest run labs/lab-01-sql-investigation
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: rank these problems by business risk and note which query's result surprised you.

## Submit
Edit `src/`, run the tests, commit and push.
