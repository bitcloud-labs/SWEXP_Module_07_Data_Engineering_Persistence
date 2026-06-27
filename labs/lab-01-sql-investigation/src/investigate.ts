/**
 * Lab 01 — Investigate the Customer Database. See README.md.
 * Quantify data-quality problems with SQL counts against the (messy) seeded DB.
 */
import { DatabaseSync } from 'node:sqlite';

// Note: `db.prepare(sql).get()`/`.all()` return loosely-typed rows. Give them a shape
// with a typed cast on the row, e.g.
//   const { c } = stmt.get() as { c: number };
//   const rows = stmt.all() as Array<{ email: string; total: number }>;
// (the compiler is your first reviewer — no `any`).

export interface Spend {
  email: string;
  total: number;
}

/** A deliberately messy database — NO constraints (that's the problem). Provided. */
export function seed(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(`
    CREATE TABLE customer (id INTEGER PRIMARY KEY, email TEXT);
    CREATE TABLE "order"  (id INTEGER PRIMARY KEY, customer_id INTEGER, total_cents INTEGER);
  `);
  const c = db.prepare('INSERT INTO customer (id,email) VALUES (?,?)');
  c.run(1, 'ada@forge.dev');
  c.run(2, 'ada@forge.dev'); // duplicate email
  c.run(3, 'lin@forge.dev');
  c.run(4, null); // null email
  const o = db.prepare('INSERT INTO "order" (id,customer_id,total_cents) VALUES (?,?,?)');
  o.run(1, 1, 12000);
  o.run(2, 3, 8000);
  o.run(3, 999, 5000); // order 3 -> customer 999 (orphan)
  return db;
}

/** Count of all customer rows. */
export function totalCustomers(db: DatabaseSync): number {
  // TODO: SELECT count(*) FROM customer
  return 0;
}

/** How many distinct emails appear more than once (NULLs excluded). */
export function duplicateEmailCount(db: DatabaseSync): number {
  // TODO: count the rows of (SELECT email FROM customer WHERE email IS NOT NULL GROUP BY email HAVING count(*) > 1)
  return 0;
}

/** Customers whose email IS NULL. */
export function nullEmailCount(db: DatabaseSync): number {
  // TODO: SELECT count(*) FROM customer WHERE email IS NULL
  return 0;
}

/** Orders whose customer_id matches no customer. */
export function orphanedOrderCount(db: DatabaseSync): number {
  // TODO: LEFT JOIN customer ON customer.id = "order".customer_id WHERE customer.id IS NULL
  return 0;
}

/** Total spend per existing customer, ordered by email. */
export function spendByCustomer(db: DatabaseSync): Spend[] {
  // TODO: JOIN customer + "order", GROUP BY customer, SUM(total_cents), ORDER BY email.
  return [];
}
