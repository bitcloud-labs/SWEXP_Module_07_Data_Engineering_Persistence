# Lab 05 — The Banking Bug

**Lesson:** 05 · **Goal:** reproduce money vanishing on a partial failure, then make the transfer atomic so a failure rolls back and money is conserved.

## Goal
Show the banking bug (two separate writes; the second fails; money is lost), then wrap the transfer in a transaction so it's all-or-nothing.

## Setup
Create `bank.mjs`:
```js
import { DatabaseSync } from 'node:sqlite';
export function bank() {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE acct (id INTEGER PRIMARY KEY, bal_cents INTEGER NOT NULL CHECK (bal_cents >= 0))`);
  db.prepare('INSERT INTO acct VALUES (1,?),(2,?)').run(10000, 0);   // A=$100, B=$0
  return db;
}
export const total = db => db.prepare('SELECT SUM(bal_cents) t FROM acct').get().t;
```

## Tasks
1. **Reproduce the bug.** Transfer $150 (more than A has) as two separate writes; the credit lands but the debit fails the `CHECK` — or vice versa — and the total changes (money created/destroyed). Even a transfer A can afford loses money if the *second* write crashes.
2. **Make it atomic.** Wrap debit + credit in a transaction; on any failure, `ROLLBACK`:
   ```js
   function transfer(db, from, to, amt) {
     db.exec('BEGIN');
     try {
       db.prepare('UPDATE acct SET bal_cents = bal_cents - ? WHERE id=?').run(amt, from);  // CHECK fires if insufficient
       db.prepare('UPDATE acct SET bal_cents = bal_cents + ? WHERE id=?').run(amt, to);
       db.exec('COMMIT');
     } catch (e) { db.exec('ROLLBACK'); throw e; }
   }
   ```
3. **Prove conservation.** A failing transfer (insufficient funds) rolls back: both balances unchanged, total conserved. A valid transfer commits atomically.
4. **Reason about concurrency.** In your notebook: two concurrent read-then-write transfers can cause a *lost update*. Why does the atomic `UPDATE ... SET bal = bal - ?` (not read-then-write) plus a higher isolation level prevent it?

## Verify (example)
```js
import assert from 'node:assert';
const db = bank();
const before = total(db);                 // 10000
// failing transfer rolls back
let threw=false; try { transfer(db, 1, 2, 15000); } catch { threw=true; }
assert.ok(threw, 'insufficient funds throws');
assert.strictEqual(total(db), before, 'money conserved after rollback');
assert.strictEqual(db.prepare('SELECT bal_cents b FROM acct WHERE id=1').get().b, 10000, 'A untouched');
// valid transfer commits
transfer(db, 1, 2, 4000);
assert.strictEqual(db.prepare('SELECT bal_cents b FROM acct WHERE id=1').get().b, 6000);
assert.strictEqual(db.prepare('SELECT bal_cents b FROM acct WHERE id=2').get().b, 4000);
assert.strictEqual(total(db), before, 'total still conserved');
console.log('TRANSACTIONS VERIFIED: failed transfer rolled back (money conserved); valid transfer atomic');
```

## Deliverable
Evidence of the banking bug (money not conserved on partial failure), the transactional fix with rollback proven and money conserved, a successful atomic transfer, and a written ACID + concurrency (lost-update prevention) explanation.

## Cleanup
```bash
rm -f /tmp/swexp-data/bank.mjs
```

## Check
`../solutions/lab-05-solution.md`.
