# Lab 00 — A Real SQL Database & Your First Constraint

**Lesson:** 00 · **Goal:** stand up a real SQL engine, create a table, query it, and watch a `UNIQUE` constraint reject a duplicate.

## Goal
Run real SQL against a real database and see the database enforce its own integrity.

## Setup
```bash
mkdir -p /tmp/swexp-data && cd /tmp/swexp-data
node --version    # need node:sqlite (use `node --experimental-sqlite` if your version requires the flag)
```
Create `setup.mjs`:
```js
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE customer (
  id    INTEGER PRIMARY KEY,
  email TEXT NOT NULL UNIQUE
)`);
db.prepare('INSERT INTO customer (email) VALUES (?)').run('ada@forge.dev');
db.prepare('INSERT INTO customer (email) VALUES (?)').run('lin@forge.dev');
console.log('rows:', db.prepare('SELECT * FROM customer').all());
```
```bash
node setup.mjs        # add --experimental-sqlite if required
```

## Tasks
1. **Create and query.** Create the `customer` table; insert two rows; `SELECT *` and print them.
2. **See the integrity guarantee.** Insert a *duplicate* email and catch the error — the database rejects it:
   ```js
   try { db.prepare('INSERT INTO customer (email) VALUES (?)').run('ada@forge.dev'); }
   catch (e) { console.log('rejected:', e.code || e.message); }   // UNIQUE constraint failed
   ```
3. **Contrast with Module 06.** In your notebook: the in-memory store from Module 06 would have happily kept two `ada@forge.dev` rows. What did the database guarantee that application code can't reliably?
4. **Data outlives code.** Write 5–8 sentences on why the schema is the hardest thing to change later.

## Verify (example)
```js
// after the inserts:
import assert from 'node:assert';
assert.strictEqual(db.prepare('SELECT count(*) c FROM customer').get().c, 2);
let rejected = false;
try { db.prepare('INSERT INTO customer (email) VALUES (?)').run('ada@forge.dev'); }
catch { rejected = true; }
assert.ok(rejected, 'duplicate email must be rejected');
console.log('SETUP VERIFIED: query works + UNIQUE enforced');
```

## Deliverable
`node --version`; the rows returned; the duplicate-rejected error; and the "data outlives code" explainer.

## Cleanup
```bash
rm -rf /tmp/swexp-data    # re-create as needed in later labs
```

## Check
`../solutions/lab-00-solution.md`.
