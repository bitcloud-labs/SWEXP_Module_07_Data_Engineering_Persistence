# Lab 04 — Schema as Source of Truth: Ordered Migrations & Typed Rows

**Ticket:** DATA-7040 · **Goal:** express schema change as an **ordered** migration sequence, and make query results **type-safe** (a wrong field is a compile error).

In a real project the Prisma CLI generates and runs migrations. Here you verify the **semantics** that matter
against the real SQL engine: migrations are an ordered sequence (apply `0002` before `0001` and it fails — no
table yet), the resulting schema matches the model, and the rows you read back are typed.

The migration list (the ordered DDL Prisma would generate) is **provided**. You implement the runner and a
typed accessor.

## What you do
In [`src/migrate.ts`](src/migrate.ts):

- `applyMigrations(db, migrations)` — apply each migration's `sql` **in array order**. Return the ordered list
  of applied migration ids. (If a migration fails, let the error propagate — order matters.)
- `orderColumns(db)` — return the column names of the `"order"` table (from `PRAGMA table_info`), so a test can
  confirm migration `0002` added `status`.
- `getOrder(db, id)` — read one order and return it as a typed `OrderRow`
  (`{ id, totalCents, status, customerId }`). Map snake_case DB columns to camelCase fields.

A type-level test (`migrate.test-d.ts`) pins `OrderRow` to the exact shape — a wrong field name won't compile.

Run:
```bash
npx vitest run labs/lab-04-migrations
npm run test:types
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: why add a `0003` migration to fix a mistake rather than editing `0001`? (Environments
  that already applied `0001` would diverge — migrations are forward-only.)

## Submit
Edit `src/`, run the tests, commit and push.
