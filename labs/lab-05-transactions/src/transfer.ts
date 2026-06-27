/**
 * Lab 05 — The Banking Bug. See README.md.
 * Make a multi-step money transfer atomic: all-or-nothing, money conserved.
 */
import { DatabaseSync } from 'node:sqlite';

/** A two-account bank with a non-negative balance invariant. Provided. */
export function bank(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE acct (id INTEGER PRIMARY KEY, bal_cents INTEGER NOT NULL CHECK (bal_cents >= 0))`);
  db.prepare('INSERT INTO acct VALUES (1,?)').run(10000); // A = $100.00
  db.prepare('INSERT INTO acct VALUES (2,?)').run(0); //     B = $0.00
  return db;
}

/** Sum of all balances. (Provided — the conservation check.) */
export function total(db: DatabaseSync): number {
  return (db.prepare('SELECT SUM(bal_cents) t FROM acct').get() as { t: number }).t;
}

/** Balance of one account. (Provided.) */
export function balance(db: DatabaseSync, id: number): number {
  return (db.prepare('SELECT bal_cents b FROM acct WHERE id = ?').get(id) as { b: number }).b;
}

/**
 * Atomically move `amountCents` from `fromId` to `toId`.
 * BEGIN -> debit (CHECK fires if insufficient) -> credit -> COMMIT.
 * On any error, ROLLBACK and re-throw so the caller sees the failure.
 */
export function transfer(db: DatabaseSync, fromId: number, toId: number, amountCents: number): void {
  // TODO:
  //   db.exec('BEGIN');
  //   try {
  //     db.prepare('UPDATE acct SET bal_cents = bal_cents - ? WHERE id = ?').run(amountCents, fromId);
  //     db.prepare('UPDATE acct SET bal_cents = bal_cents + ? WHERE id = ?').run(amountCents, toId);
  //     db.exec('COMMIT');
  //   } catch (e) { db.exec('ROLLBACK'); throw e; }
}
