# Lesson 05 — The Banking Bug

> **Role:** Data Platform Engineer · **Competency:** Transactions & ACID · **Track:** TXN · **Est. time:** 4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      TXN-3010
TITLE:       Money disappears when a transfer fails halfway through
PRIORITY:    P0 — financial integrity
TYPE:        Bug / Architecture
DESCRIPTION: A Forge wallet transfer debits one account and credits another in two
             separate writes. When the second write fails (crash, error, constraint),
             the debit has already happened and the money vanishes. Wrap multi-step
             writes that must succeed together in a transaction, so they either all
             commit or all roll back — and reason about isolation under concurrency.

ACCEPTANCE CRITERIA:
  - Operations that must succeed together run in a single transaction
  - On any failure the whole transaction rolls back (no partial writes)
  - Invariants (e.g. balance >= 0, conservation of money) hold after failures
  - You can explain the ACID properties and the isolation level you rely on
```

## 🏢 Business Context

Some operations are all-or-nothing. Transferring money is the classic case: debit A, credit B — if only the debit lands, money is destroyed. This isn't rare; *any* multi-step write that must be consistent (decrement inventory + create order, move an item between lists) has this hazard. Transactions are the database's guarantee that a group of writes either *all* happen or *none* do, so your invariants survive crashes and errors. Getting this wrong corrupts the most sensitive data you own — money, inventory, ownership.

## 🎯 Learning Objectives

- Identify operations that must be atomic (all-or-nothing)
- Use transactions (`BEGIN`/`COMMIT`/`ROLLBACK`) to make multi-step writes atomic
- Explain ACID (Atomicity, Consistency, Isolation, Durability)
- Reason about isolation levels and the anomalies they prevent

## 📚 Technical Deep Dive

**The bug — two writes, no atomicity:**

```sql
UPDATE acct SET bal = bal - 150 WHERE id = 1;   -- debit succeeds
UPDATE acct SET bal = bal + 150 WHERE id = 2;   -- if THIS fails (crash/constraint), 150 vanishes
```

**The fix — one transaction:**

```sql
BEGIN;
  UPDATE acct SET bal = bal - 150 WHERE id = 1;
  UPDATE acct SET bal = bal + 150 WHERE id = 2;
COMMIT;                  -- both land, or…
-- on any error: ROLLBACK  → neither lands; balances unchanged
```
If the debit would violate `CHECK (bal >= 0)` (insufficient funds), the transaction fails and **rolls back** — the account is untouched, money is conserved.

**ACID:**
- **Atomicity** — all writes in the transaction commit, or none do.
- **Consistency** — the transaction moves the DB from one valid state to another (constraints hold).
- **Isolation** — concurrent transactions don't see each other's half-done work.
- **Durability** — once committed, it survives a crash.

**Isolation matters under concurrency.** Two transactions running at once can collide. Isolation levels trade safety for throughput and prevent specific anomalies:
| Level | Prevents |
|-------|----------|
| Read Committed | dirty reads |
| Repeatable Read | + non-repeatable reads |
| Serializable | + phantoms (behaves as if serial) |

A classic concurrency bug: two transfers read the same balance, both compute from the stale value, and one overwrites the other (**lost update**). Prevent it with a higher isolation level, atomic read-modify-write (`SET bal = bal - 150` in one statement, not read-then-write), or row locking (`SELECT ... FOR UPDATE` in Postgres).

**Keep transactions short.** A transaction holds locks; long transactions block others. Do the minimum atomic work, commit, then do slow/non-critical work outside (or as a background job — Module 06, Lesson 7).

### Common gotchas
- Multi-step writes with no transaction (the banking bug).
- Read-then-write across statements (lost update) instead of an atomic update.
- Catching the error but forgetting to `ROLLBACK` (leaves a transaction open / partial state).
- Doing slow work (HTTP calls, emails) *inside* a transaction, holding locks.

## 🧪 Hands-on Labs

Work through **`labs/lab-05-transactions.md`**. You'll reproduce the banking bug (two separate writes; the second fails and money vanishes), then wrap the transfer in a transaction so a failed transfer **rolls back** and balances are unchanged. Verified against real `node:sqlite`: a transfer that violates `CHECK (bal >= 0)` rolls back, total money is conserved, and a valid transfer commits atomically.

## 🔍 Engineering Investigation

Run the buggy transfer that fails halfway and record the lost money (sum of balances dropped). Wrap it in a transaction, run the same failing transfer, and record that the rollback left both balances unchanged and the total conserved. Then reason (in your notebook) about what two concurrent transfers would do and which isolation level/technique prevents the lost update.

## 🤖 AI Engineering Exercise

Ask an AI to "implement a balance transfer." **Verify** it's wrapped in a transaction, rolls back on failure, uses an atomic update (not read-then-write), and keeps the transaction short. **Log** where it left the writes non-atomic or did a read-then-write (lost-update) and your fix.

## 📝 Assignment

Submit: evidence of the banking bug (money lost on partial failure), the transactional fix with a rollback proven on failure and money conserved, a successful atomic transfer, and a written explanation of ACID + the isolation level/technique you'd use to prevent a concurrent lost update.

## 🚀 Stretch Goal

Demonstrate (in reasoning or a simulation) a lost update from two concurrent read-then-write transfers, then show how an atomic `UPDATE ... SET bal = bal - ?` or row locking prevents it.

## ✅ Definition of Done

- [ ] Atomic operations identified and wrapped in transactions
- [ ] Failure rolls back the whole transaction (no partial writes)
- [ ] Invariants (balance ≥ 0, money conserved) hold after failure
- [ ] ACID explained; isolation level/technique for concurrency chosen
- [ ] Banking bug reproduced before; fixed after (evidence)

## 🪞 Reflection

Which everyday Forge operation (besides transfers) is secretly all-or-nothing? Why is an atomic `UPDATE` safer than reading a balance and writing it back?
