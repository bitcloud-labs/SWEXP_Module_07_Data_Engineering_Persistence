# Lab 04 — Replace Raw SQL with Prisma

**Lesson:** 04 · **Goal:** schema as the source of truth, ordered migrations producing the expected schema, and type-safe queries.

## Goal
Model the Forge schema in Prisma form, express change as **ordered migrations**, and make queries **type-safe**. Prisma's CLI runs in your project; here you verify the migration DDL against a real database and the typed results with `tsc`.

## Setup
The Prisma schema (source of truth):
```prisma
model Customer {
  id     Int     @id @default(autoincrement())
  email  String  @unique
  orders Order[]
}
model Order {
  id         Int      @id @default(autoincrement())
  totalCents Int
  status     Status   @default(placed)
  customer   Customer @relation(fields: [customerId], references: [id])
  customerId Int
}
enum Status { placed paid shipped cancelled }
```
The change history as **ordered** migration DDL (what Prisma generates), in `/tmp/swexp-data/migrations.mjs`:
```js
export const migrations = [
  { id: '0001_init', sql: `
      CREATE TABLE customer (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE);
      CREATE TABLE "order" (id INTEGER PRIMARY KEY AUTOINCREMENT, total_cents INTEGER NOT NULL,
        customer_id INTEGER NOT NULL REFERENCES customer(id));` },
  { id: '0002_add_status', sql: `
      ALTER TABLE "order" ADD COLUMN status TEXT NOT NULL DEFAULT 'placed'
        CHECK (status IN ('placed','paid','shipped','cancelled'));` },
];
```

## Tasks
1. **Apply migrations in order** to an empty DB; confirm the resulting schema matches the model (both tables, the `status` column with its check + default).
2. **Order matters.** Show that applying `0002` before `0001` fails (no table yet) — migrations are an ordered sequence.
3. **Type-safe queries.** Model the client result as a TypeScript type; a wrong field is a compile error:
   ```ts
   interface OrderRow { id: number; totalCents: number; status: 'placed'|'paid'|'shipped'|'cancelled'; customerId: number; }
   function email(o: OrderRow & { customer: { email: string } }) { return o.customer.email; }  // ok
   // function bad(o: OrderRow) { return o.totl; }   // compile error: no 'totl'
   ```
4. **Forward-only.** Note why you'd add a `0003` migration to fix a mistake rather than editing `0001` (environments would diverge).

## Verify (example — migration DDL against a real DB)
```js
import { DatabaseSync } from 'node:sqlite';
import assert from 'node:assert';
import { migrations } from './migrations.mjs';
const db = new DatabaseSync(':memory:');
for (const m of migrations) db.exec(m.sql);                 // apply in order
const cols = db.prepare(`PRAGMA table_info("order")`).all().map(c=>c.name);
assert.ok(cols.includes('status'), 'migration 0002 added status');
db.prepare(`INSERT INTO customer (email) VALUES ('a@x.com')`).run();
db.prepare(`INSERT INTO "order" (total_cents,customer_id) VALUES (100,1)`).run();
assert.strictEqual(db.prepare(`SELECT status FROM "order" WHERE id=1`).get().status, 'placed', 'default applied');
// out-of-order fails:
const db2 = new DatabaseSync(':memory:');
let ooo=false; try { db2.exec(migrations[1].sql); } catch { ooo=true; }
assert.ok(ooo, 'applying 0002 before 0001 fails — order matters');
console.log('PRISMA/MIGRATIONS VERIFIED: ordered DDL → expected schema; out-of-order rejected');
```

## Deliverable
The Prisma-form schema; the ordered migrations with the resulting schema verified against a real DB; a type-safe query plus the compile error from a wrong field; and the forward-only rationale.

## Cleanup
```bash
rm -f /tmp/swexp-data/migrations.mjs
```

## Check
`../solutions/lab-04-solution.md`.
