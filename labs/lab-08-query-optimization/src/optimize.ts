/**
 * Lab 08 — Diagnose a slow query, add the right index, prove the speedup. See README.md.
 */
import { DatabaseSync } from 'node:sqlite';

/** A large "order" table with NO index on customer_id. Provided. */
export function bigOrders(n = 50000): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE "order" (id INTEGER PRIMARY KEY, customer_id INTEGER, total_cents INTEGER)`);
  db.exec('BEGIN');
  const ins = db.prepare('INSERT INTO "order" (customer_id,total_cents) VALUES (?,?)');
  for (let i = 0; i < n; i++) ins.run(i % 5000, (i % 100) * 100);
  db.exec('COMMIT');
  return db;
}

/** The query plan detail for the customer_id filter, joined into one string. */
export function planFor(db: DatabaseSync, customerId: number): string {
  // TODO: db.prepare(`EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ?`).all(customerId)
  //       then map each row's `detail` and join(' ').
  return '';
}

/** Add the index on the filtered column. */
export function addCustomerIndex(db: DatabaseSync): void {
  // TODO: db.exec('CREATE INDEX idx_order_customer ON "order"(customer_id)')
}

/** Count of orders for a customer (the query the index accelerates). */
export function countForCustomer(db: DatabaseSync, customerId: number): number {
  // TODO: SELECT count(*) c FROM "order" WHERE customer_id = ?  -> return c.
  return 0;
}
