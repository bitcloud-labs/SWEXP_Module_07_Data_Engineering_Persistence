/**
 * Lab 03 — Eliminate Duplicate Data. See README.md.
 * Reproduce an update anomaly, then normalize so each fact lives once.
 */
import { DatabaseSync } from 'node:sqlite';

/** Denormalized table: customer facts copied onto every order. Provided. */
export function denormalized(): DatabaseSync {
  const db = new DatabaseSync(':memory:');
  db.exec(`CREATE TABLE order_flat (
    order_id INTEGER PRIMARY KEY,
    customer_name TEXT, customer_email TEXT, customer_city TEXT,
    total_cents INTEGER
  )`);
  const ins = db.prepare('INSERT INTO order_flat VALUES (?,?,?,?,?)');
  ins.run(1, 'Ada', 'ada@forge.dev', 'Boston', 12000);
  ins.run(2, 'Ada', 'ada@forge.dev', 'Boston', 8000); // same customer, copied facts
  return db;
}

/** Open a fresh empty in-memory database. (Provided.) */
export function openDb(): DatabaseSync {
  return new DatabaseSync(':memory:');
}

/** Distinct cities recorded for an email in the denormalized table, sorted. */
export function distinctCitiesFor(db: DatabaseSync, email: string): string[] {
  // TODO: SELECT DISTINCT customer_city ... WHERE customer_email = ? ORDER BY customer_city
  return [];
}

/**
 * Build the normalized schema on `db`:
 *   customer (id PK, name, email UNIQUE, city)
 *   "order"  (id PK, customer_id NOT NULL REFERENCES customer(id), total_cents NOT NULL CHECK >= 0)
 */
export function buildNormalized(db: DatabaseSync): void {
  // TODO: enable foreign keys (PRAGMA foreign_keys = ON), then
  // TODO: db.exec(`CREATE TABLE customer (...); CREATE TABLE "order" (...);`)
}

/** Move a customer to a new city with a single-row UPDATE; return rows changed. */
export function moveCustomer(db: DatabaseSync, customerId: number, city: string): number {
  // TODO: UPDATE customer SET city = ? WHERE id = ?  — return the .changes count.
  return 0;
}

/** Distinct cities the customer's orders resolve to (join order -> customer), sorted. */
export function citiesSeenByOrders(db: DatabaseSync, customerId: number): string[] {
  // TODO: SELECT DISTINCT c.city FROM "order" o JOIN customer c ON c.id = o.customer_id WHERE c.id = ?
  return [];
}
