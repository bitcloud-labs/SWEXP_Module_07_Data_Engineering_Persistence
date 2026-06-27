# Lab 02 — Build the Production Database

**Lesson:** 02 · **Goal:** a production schema whose constraints reject every data-quality problem from Lesson 1.

## Goal
Design the Forge schema with PK/FK/`NOT NULL`/`UNIQUE`/`CHECK` and prove the database rejects bad data at the source.

## Setup
Create `schema.mjs`:
```js
import { DatabaseSync } from 'node:sqlite';
export function build() {
  const db = new DatabaseSync(':memory:');
  db.exec('PRAGMA foreign_keys = ON');                 // SQLite: FKs off by default!
  db.exec(`
    CREATE TABLE customer (
      id    INTEGER PRIMARY KEY,
      email TEXT NOT NULL UNIQUE
    );
    CREATE TABLE "order" (
      id          INTEGER PRIMARY KEY,
      customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE RESTRICT,
      total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
      status      TEXT NOT NULL CHECK (status IN ('placed','paid','shipped','cancelled'))
    );
  `);
  return db;
}
```

## Tasks
1. **Design the schema** above (money as integer cents; FKs ON; status constrained).
2. **Prove each constraint** by attempting the bad insert and catching the rejection:
   - duplicate email → `UNIQUE` fails
   - null email → `NOT NULL` fails
   - `customer_id = 999` (no such customer) → `FOREIGN KEY` fails
   - `total_cents = -5` → `CHECK` fails
   - `status = 'frozen'` → `CHECK` fails
3. **Insert valid data** and confirm it succeeds.
4. **Map it back.** Build the table: each Lesson-1 problem → the constraint that now prevents it → the rejection error you observed.
5. **`ON DELETE` choice.** Note why `RESTRICT` (vs `CASCADE`/`SET NULL`) is right for orders → customer, and the business rule it encodes.

## Verify (example)
```js
import assert from 'node:assert';
const db = build();
db.prepare('INSERT INTO customer (id,email) VALUES (1,?)').run('ada@forge.dev');
function rejects(fn){ try { fn(); return false; } catch { return true; } }
assert.ok(rejects(()=>db.prepare('INSERT INTO customer (id,email) VALUES (2,?)').run('ada@forge.dev')), 'dup email');
assert.ok(rejects(()=>db.prepare('INSERT INTO customer (id,email) VALUES (3,?)').run(null)), 'null email');
assert.ok(rejects(()=>db.prepare('INSERT INTO "order" VALUES (1,999,100,?)').run('placed')), 'FK orphan');
assert.ok(rejects(()=>db.prepare('INSERT INTO "order" VALUES (2,1,-5,?)').run('placed')), 'negative total');
assert.ok(rejects(()=>db.prepare('INSERT INTO "order" VALUES (3,1,100,?)').run('frozen')), 'bad status');
db.prepare('INSERT INTO "order" VALUES (4,1,12000,?)').run('paid');   // valid
console.log('SCHEMA VERIFIED: every Lesson-1 problem rejected; valid row inserted');
```

## Deliverable
The schema DDL and the constraint-evidence table (each Lesson-1 problem → constraint → rejection error), plus the successful valid insert and the `ON DELETE` rationale.

## Cleanup
```bash
rm -f /tmp/swexp-data/schema.mjs
```

## Check
`../solutions/lab-02-solution.md`.
