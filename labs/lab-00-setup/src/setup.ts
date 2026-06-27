/**
 * Lab 00 — A Real SQL Database & Your First Constraint. See README.md.
 * Use parameterized statements (`?` placeholders) — never string-concatenate values into SQL.
 */
import { DatabaseSync } from 'node:sqlite';

/** Open a fresh in-memory database. (Provided — each test calls this.) */
export function openDb(): DatabaseSync {
  return new DatabaseSync(':memory:');
}

/**
 * Create the `customer` table:
 *   id    INTEGER PRIMARY KEY
 *   email TEXT NOT NULL UNIQUE
 */
export function createCustomerTable(db: DatabaseSync): void {
  // TODO: db.exec(`CREATE TABLE customer (...)`) with a NOT NULL UNIQUE email.
}

/** Insert one customer by email. Use a parameterized statement. */
export function insertCustomer(db: DatabaseSync, email: string): void {
  // TODO: db.prepare('INSERT INTO customer (email) VALUES (?)').run(email);
}

/** Return every customer email, sorted ascending. */
export function allEmails(db: DatabaseSync): string[] {
  // TODO: SELECT email FROM customer ORDER BY email; map rows to string[].
  return [];
}
