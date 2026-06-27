# Lesson 04 — Replace Raw SQL with Prisma

> **Role:** Data Platform Engineer · **Competency:** Prisma ORM & Migrations · **Track:** ORM · **Est. time:** 4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      ORM-3001
TITLE:       Hand-written SQL strings are drifting from the schema and aren't typed
PRIORITY:    P1
TYPE:        Architecture
DESCRIPTION: The backend's data access is raw SQL strings scattered across the
             repository — untyped, unsafe (string-built queries), and out of sync
             with the real schema. Adopt Prisma: define the schema once as the
             source of truth, generate type-safe queries, and manage schema changes
             with versioned, reviewable migrations instead of ad-hoc ALTER scripts.

ACCEPTANCE CRITERIA:
  - The schema is defined once (Prisma schema) as the source of truth
  - Queries are type-safe (results typed; bad fields are compile errors)
  - Schema changes are versioned migrations, applied in order, reviewable in Git
  - No string-concatenated SQL (parameterization prevents injection)
```

## 🏢 Business Context

Raw SQL strings work until they don't: they're untyped (a typo in a column name fails at runtime, in production), unsafe if built by concatenation (SQL injection), and they drift from the schema as it changes. An ORM like Prisma makes the schema the single source of truth, generates a typed client so your queries are checked at compile time (the Module 04 discipline reaching the database), and turns schema changes into **migrations** — versioned, ordered, reviewable DDL that you can apply forward and roll back, instead of someone running an `ALTER` by hand in production.

## 🎯 Learning Objectives

- Define a schema as the single source of truth (Prisma schema)
- Generate and use a type-safe client (typed results; bad fields don't compile)
- Manage schema change with versioned, ordered migrations
- Understand parameterization (no string-built SQL → no injection)

## 📚 Technical Deep Dive

**Schema as source of truth.** One declarative schema describes models and relations; the client and migrations are generated from it:

```prisma
model Customer {
  id     Int     @id @default(autoincrement())
  email  String  @unique
  orders Order[]
}
model Order {
  id         Int      @id @default(autoincrement())
  total      Int      // cents
  status     Status   @default(placed)
  customer   Customer @relation(fields: [customerId], references: [id])
  customerId Int
}
enum Status { placed paid shipped cancelled }
```

**Type-safe queries.** The generated client returns typed rows, so the compiler catches a wrong field before runtime:

```ts
const order = await prisma.order.findUnique({ where: { id }, include: { customer: true } });
order.customer.email;   // typed
order.totl;             // compile error — no such field
```
This is the same boundary safety as Module 04: the database result is *typed*, not `any`.

**Migrations are versioned DDL.** A schema change generates a migration — a timestamped, ordered SQL file checked into Git, applied forward in sequence (and reversible). Everyone's database reaches the same state by running the same ordered migrations; no one hand-edits production.

```
migrations/
  20240101_init/migration.sql           -- CREATE TABLE customer, order …
  20240115_add_status/migration.sql      -- ALTER TABLE order ADD COLUMN status …
```
Migrations must be **ordered and forward-only in production** (you add a new migration to fix a mistake; you don't edit an applied one).

**Parameterization, always.** The client parameterizes values (`where: { email }`), so user input is data, never concatenated into SQL — closing the injection hole that string-built queries open.

**The ORM doesn't replace SQL knowledge.** You still reason in terms of joins, indexes, and query plans (Lesson 8). Prisma is a typed, safe, versioned *interface* to the relational model you designed in Lessons 2–3, not a substitute for understanding it.

### Common gotchas
- Editing an already-applied migration instead of adding a new one (diverges environments).
- Treating the ORM as a reason to forget SQL/indexes (the slow-query lesson still applies).
- Letting the schema and the ORM models drift apart (the schema is the source of truth).
- Dropping to string-built raw SQL and reopening the injection hole.

## 🧪 Hands-on Labs

Work through **`labs/lab-04-prisma.md`**. You'll model the Forge schema in Prisma form, express the change history as **ordered migrations**, and write **type-safe** queries. The lab verifies the underlying semantics against a real database (the migration DDL applied in order produces the expected schema in `node:sqlite`) and **type-checks** the typed query results with `tsc` (a wrong field is a compile error). Prisma's own CLI runs in your project; the data semantics are verified here.

## 🔍 Engineering Investigation

Apply the migrations in order to an empty database and confirm the resulting schema matches the model; then attempt a query with a misspelled field and record the compile error (vs the runtime failure a raw SQL string would have given). Note one schema change and the migration it would generate.

## 🤖 AI Engineering Exercise

Ask an AI to "add a field with Prisma." **Verify** it adds a *new* migration (doesn't edit an applied one), keeps the schema as the source of truth, and the resulting query stays type-safe. **Log** where it hand-edited history or dropped to string-built SQL and your fix.

## 📝 Assignment

Submit: the Prisma-form schema, the ordered migrations (with the resulting schema verified against a real DB), a type-safe query plus the compile error from a wrong field, and a note on why migrations are forward-only in production.

## 🚀 Stretch Goal

Write a data migration (not just schema) — e.g. backfill `total_cents` from an old `total` column — and explain how you'd run it safely (idempotent, reversible, in order) against production.

## ✅ Definition of Done

- [ ] Schema defined once as the source of truth
- [ ] Type-safe queries (wrong field = compile error)
- [ ] Versioned, ordered migrations; resulting schema verified
- [ ] No string-built SQL (parameterized)
- [ ] Forward-only migration discipline articulated

## 🪞 Reflection

What did type-safe queries catch that a raw SQL string would have shipped to production? Why are ordered, forward-only migrations safer than hand-run `ALTER` statements?
