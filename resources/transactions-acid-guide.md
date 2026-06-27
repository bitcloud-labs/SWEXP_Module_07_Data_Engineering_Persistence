# Transactions & ACID Guide

## When you need a transaction
Any group of writes that must be **all-or-nothing**: transfer money (debit + credit), decrement inventory + create order, move an item between lists. If a partial result is corrupt, wrap it.

## The pattern
```js
db.exec('BEGIN');
try {
  db.prepare('UPDATE acct SET bal_cents = bal_cents - ? WHERE id=?').run(amt, from);
  db.prepare('UPDATE acct SET bal_cents = bal_cents + ? WHERE id=?').run(amt, to);
  db.exec('COMMIT');
} catch (e) { db.exec('ROLLBACK'); throw e; }   // any failure → nothing lands
```
If a `CHECK (bal_cents >= 0)` fails (insufficient funds), the whole transaction rolls back — money conserved.

## ACID
- **Atomicity** — all writes commit, or none.
- **Consistency** — moves the DB between valid states (constraints hold).
- **Isolation** — concurrent transactions don't see each other's half-done work.
- **Durability** — committed data survives a crash.

## Isolation levels
| Level | Prevents |
|-------|----------|
| Read Committed | dirty reads |
| Repeatable Read | + non-repeatable reads |
| Serializable | + phantoms (as if serial) |

## Lost update (concurrency)
Two transfers read the same balance, both compute from the stale value, one overwrites the other. Prevent with an **atomic** `UPDATE ... SET bal = bal - ?` (not read-then-write), a higher isolation level, or row locking (`SELECT ... FOR UPDATE` in Postgres).

## Gotchas
- Multi-step writes with no transaction (the banking bug).
- Read-then-write across statements (lost update).
- Forgetting `ROLLBACK` on error; doing slow work (HTTP/email) inside a transaction (holds locks).
