# Lab 01 — Investigate the Customer Database

**Lesson:** 01 · **Goal:** quantify the data-quality problems in a messy Forge database with real SQL.

## Goal
Turn "the data is a mess" into numbers: how many duplicates, orphans, and nulls — each proven by a query that runs against the real database.

## Setup
Create `seed.mjs` (a deliberately messy database):
```js
import { DatabaseSync } from 'node:sqlite';
export function seed() {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE customer (id INTEGER PRIMARY KEY, email TEXT);          -- note: NO constraints (that's the problem)
    CREATE TABLE "order"  (id INTEGER PRIMARY KEY, customer_id INTEGER, total_cents INTEGER);
  `);
  const c = db.prepare('INSERT INTO customer (id,email) VALUES (?,?)');
  c.run(1,'ada@forge.dev'); c.run(2,'ada@forge.dev');   // duplicate email
  c.run(3,'lin@forge.dev'); c.run(4, null);             // null email
  const o = db.prepare('INSERT INTO "order" (id,customer_id,total_cents) VALUES (?,?,?)');
  o.run(1,1,12000); o.run(2,3,8000); o.run(3,999,5000); // order 3 → customer 999 (orphan)
  return db;
}
```

## Tasks
Write each finding as a query that returns a **count**, run against the seeded DB:
1. **Total customers.** `SELECT count(*) FROM customer;`
2. **Duplicate emails.** `GROUP BY email HAVING count(*) > 1` — how many emails are duplicated.
3. **Null emails.** `WHERE email IS NULL` (not `= NULL`).
4. **Orphaned orders.** `LEFT JOIN customer ... WHERE customer.id IS NULL` — orders whose customer doesn't exist.
5. **Per-customer order totals.** `JOIN` + `GROUP BY` + `SUM` — spend per customer.
6. **Rank by risk.** In your report, order the problems by business impact and map each to its query + number.

## Verify (example)
```js
import assert from 'node:assert';
const db = seed();
const dup = db.prepare(`SELECT count(*) n FROM (SELECT email FROM customer WHERE email IS NOT NULL GROUP BY email HAVING count(*)>1)`).get().n;
const nulls = db.prepare(`SELECT count(*) n FROM customer WHERE email IS NULL`).get().n;
const orphans = db.prepare(`SELECT count(*) n FROM "order" o LEFT JOIN customer c ON c.id=o.customer_id WHERE c.id IS NULL`).get().n;
assert.strictEqual(dup, 1);      // ada@forge.dev duplicated
assert.strictEqual(nulls, 1);
assert.strictEqual(orphans, 1);  // order 3 → customer 999
console.log('INVESTIGATION VERIFIED: dup=' + dup + ' nulls=' + nulls + ' orphans=' + orphans);
```

## Deliverable
The data-quality report: each problem as a reproducible query plus the count it returns (run against the seed), ranked by business risk, and a note on one query whose result surprised you.

## Cleanup
```bash
rm -f /tmp/swexp-data/seed.mjs
```

## Check
`../solutions/lab-01-solution.md`.
