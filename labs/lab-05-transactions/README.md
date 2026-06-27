# Lab 05 — The Banking Bug

**Ticket:** DATA-7050 · **Goal:** reproduce money vanishing on a partial failure, then make the transfer atomic so a failure rolls back and money is conserved.

A bank with a `CHECK (bal_cents >= 0)` invariant is provided. Two separate writes (debit, then credit) are a
bug: if the second write fails, money is created or destroyed. You wrap the transfer in a **transaction** so
it's all-or-nothing.

## What you do
In [`src/transfer.ts`](src/transfer.ts):

- `transfer(db, fromId, toId, amountCents)` — debit `from`, credit `to`, **atomically**:
  - `BEGIN`, then the two `UPDATE`s, then `COMMIT`.
  - On any failure (e.g. the `CHECK` fires because `from` lacks funds), `ROLLBACK` and **re-throw**.
  - Use atomic column arithmetic (`SET bal_cents = bal_cents - ?`), not read-then-write.

The tests prove conservation: a failing transfer rolls back (both balances unchanged, total conserved); a valid
transfer commits and moves exactly the right amount.

Run:
```bash
npx vitest run labs/lab-05-transactions
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: two concurrent read-then-write transfers can cause a *lost update*. Why does atomic
  `UPDATE ... SET bal = bal - ?` (plus a higher isolation level on a real DB) prevent it?

## Submit
Edit `src/`, run the tests, commit and push.
