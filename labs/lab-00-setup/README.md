# Lab 00 — A Real SQL Database & Your First Constraint

**Ticket:** DATA-7000 · **Goal:** stand up a real SQL engine, create a table, query it, and watch a `UNIQUE` constraint reject a duplicate.

This workspace ships a **real relational database** — Node's built-in `node:sqlite`. No server, no install:
each test opens a fresh `:memory:` database, applies your schema, and asserts against real query results.

## What you do
In [`src/setup.ts`](src/setup.ts), implement the `// TODO`s:

- `createCustomerTable(db)` — create a `customer` table with `id INTEGER PRIMARY KEY` and
  `email TEXT NOT NULL UNIQUE`. The `UNIQUE` constraint is the integrity guarantee.
- `insertCustomer(db, email)` — insert one customer (parameterized — never string-concatenate the email).
- `allEmails(db)` — return every customer email, ordered, as `string[]`.

The database enforces its own integrity: a second insert of the same email must be **rejected** by the engine
(not by your application code). The tests prove it.

Run:
```bash
npx vitest run labs/lab-00-setup
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: the in-memory store from Module 06 would have happily kept two `ada@forge.dev` rows.
  What did the database guarantee that application code can't reliably? Why is the schema the hardest thing
  to change later (data outlives code)?

## Submit
Edit `src/`, run the tests, commit and push.
