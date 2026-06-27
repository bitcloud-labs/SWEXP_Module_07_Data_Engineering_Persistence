# Prisma ORM & Migrations Guide

## Schema as the single source of truth
```prisma
model Customer { id Int @id @default(autoincrement()) email String @unique orders Order[] }
model Order {
  id Int @id @default(autoincrement())
  totalCents Int
  status Status @default(placed)
  customer Customer @relation(fields: [customerId], references: [id])
  customerId Int
}
enum Status { placed paid shipped cancelled }
```
The client and migrations are generated from this one declaration.

## Type-safe queries
```ts
const o = await prisma.order.findUnique({ where: { id }, include: { customer: true } });
o.customer.email;   // typed
o.totl;             // compile error — no such field
```
The DB result is typed, not `any` — the Module 04 boundary discipline reaching the database.

## Migrations: versioned, ordered, forward-only
```
migrations/
  0001_init/migration.sql          -- CREATE TABLE ...
  0002_add_status/migration.sql    -- ALTER TABLE order ADD COLUMN status ...
```
- Applied **in order**; every environment converges to the same schema.
- **Forward-only in production:** to fix a mistake, add `0003` — never edit an applied migration (environments diverge).
- Reviewable in Git, not hand-run `ALTER`s in prod.

## Parameterization
The client parameterizes values (`where: { email }`) — input is data, never concatenated into SQL, closing the injection hole.

## The ORM doesn't replace SQL
You still reason about joins, indexes, and query plans (Lesson 8). Prisma is a typed, safe, versioned interface to the relational model — not a substitute for understanding it.

## Gotchas
- Editing applied migrations; schema/model drift.
- Forgetting SQL/indexes "because ORM"; dropping to string-built raw SQL.
