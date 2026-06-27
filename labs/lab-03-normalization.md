# Lab 03 — Eliminate Duplicate Data

**Lesson:** 03 · **Goal:** reproduce an update anomaly in a denormalized table, then normalize so the same update touches exactly one row.

## Goal
Show that duplicated data drifts (the anomaly), then decompose to ≥3NF so each fact is stored once and can't disagree with itself.

## Setup
Create `denorm.mjs` (customer facts copied onto every order):
```js
import { DatabaseSync } from 'node:sqlite';
export function denormalized() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE order_flat (
    order_id INTEGER PRIMARY KEY,
    customer_name TEXT, customer_email TEXT, customer_city TEXT,   -- copied per row
    total_cents INTEGER
  )`);
  const ins = db.prepare('INSERT INTO order_flat VALUES (?,?,?,?,?)');
  ins.run(1,'Ada','ada@forge.dev','Boston',12000);
  ins.run(2,'Ada','ada@forge.dev','Boston',8000);   // same customer, copied facts
  return db;
}
```

## Tasks
1. **Reproduce the anomaly.** Ada moves to Denver, but the update misses a row:
   ```sql
   UPDATE order_flat SET customer_city='Denver' WHERE order_id=1;   -- forgot order 2
   ```
   Query distinct cities for `ada@forge.dev` → **two** ('Denver','Boston'). The data now contradicts itself.
2. **Normalize** to `customer` + `order` with a foreign key (each fact once):
   ```sql
   CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, city TEXT);
   CREATE TABLE "order"  (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customer(id), total_cents INTEGER NOT NULL CHECK (total_cents>=0));
   ```
3. **Prove the fix.** Move Ada with a single-row update (`UPDATE customer SET city='Denver' WHERE id=?`); a join shows **all** her orders now read 'Denver', and there are no copies to leave stale.
4. **Justify the normal form** reached (≥3NF) and name one column you'd *deliberately* denormalize and how you'd keep it consistent.

## Verify (example)
```js
import assert from 'node:assert';
// BEFORE: anomaly
const d = denormalized();
d.prepare(`UPDATE order_flat SET customer_city='Denver' WHERE order_id=1`).run();
const cities = d.prepare(`SELECT DISTINCT customer_city FROM order_flat WHERE customer_email='ada@forge.dev'`).all().map(r=>r.customer_city);
assert.strictEqual(cities.length, 2, 'denormalized data disagrees with itself');
// AFTER: normalized, single-row update
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, city TEXT);
         CREATE TABLE "order" (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customer(id), total_cents INTEGER);`);
db.prepare('INSERT INTO customer VALUES (1,?,?,?)').run('Ada','ada@forge.dev','Boston');
db.prepare('INSERT INTO "order" VALUES (1,1,12000),(2,1,8000)').run();
const changed = db.prepare(`UPDATE customer SET city='Denver' WHERE id=1`).run().changes;
assert.strictEqual(changed, 1, 'one row updated');
const after = db.prepare(`SELECT DISTINCT c.city FROM "order" o JOIN customer c ON c.id=o.customer_id WHERE c.id=1`).all().map(r=>r.city);
assert.deepStrictEqual(after, ['Denver'], 'all orders see the new city — no stale copies');
console.log('NORMALIZATION VERIFIED: anomaly before (2 cities); single-row update after (1 row, all orders Denver)');
```

## Deliverable
Before/after schemas with justification, evidence of the anomaly (two cities for one customer), and evidence the normalized update touched exactly one row while every order reflects it. Include your deliberate-denormalization note.

## Cleanup
```bash
rm -f /tmp/swexp-data/denorm.mjs
```

## Check
`../solutions/lab-03-solution.md`.
