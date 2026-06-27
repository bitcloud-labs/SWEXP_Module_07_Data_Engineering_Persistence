# Lab 02 — Build the Production Database

**Ticket:** DATA-7020 · **Goal:** a production schema whose constraints reject every data-quality problem from Lab 01 — at the source.

You design the Forge schema with `PRIMARY KEY` / `FOREIGN KEY` / `NOT NULL` / `UNIQUE` / `CHECK`, and the
database rejects bad data itself. (SQLite has foreign keys **off** by default — turn them on with
`PRAGMA foreign_keys = ON`.)

## What you do
In [`src/schema.ts`](src/schema.ts), implement `buildSchema(db)` so it creates:

- `customer (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE)`
- `"order"` with:
  - `id INTEGER PRIMARY KEY`
  - `customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE RESTRICT`
  - `total_cents INTEGER NOT NULL CHECK (total_cents >= 0)` — money as integer **cents**
  - `status TEXT NOT NULL CHECK (status IN ('placed','paid','shipped','cancelled'))`

…and remember to enable foreign keys on the connection.

The tests insert a valid customer + order (must succeed) and then attempt five bad inserts — duplicate email,
null email, orphan `customer_id`, negative total, invalid status — each of which the **engine** must reject.

Run:
```bash
npx vitest run labs/lab-02-schema-design
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: map each Lab-01 problem → the constraint that now prevents it. Why is `ON DELETE RESTRICT`
  (not `CASCADE` / `SET NULL`) the right rule for orders → customer?

## Submit
Edit `src/`, run the tests, commit and push.
