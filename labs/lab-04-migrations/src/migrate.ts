/**
 * Lab 04 — Ordered Migrations & Typed Rows. See README.md.
 * Apply migrations in order; read rows back as a typed shape.
 */
import { DatabaseSync } from 'node:sqlite';

export interface Migration {
  id: string;
  sql: string;
}

/** The change history as ORDERED migration DDL (what Prisma would generate). Provided. */
export const migrations: Migration[] = [
  {
    id: '0001_init',
    sql: `
      CREATE TABLE customer (id INTEGER PRIMARY KEY AUTOINCREMENT, email TEXT NOT NULL UNIQUE);
      CREATE TABLE "order" (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        total_cents INTEGER NOT NULL,
        customer_id INTEGER NOT NULL REFERENCES customer(id)
      );`,
  },
  {
    id: '0002_add_status',
    sql: `
      ALTER TABLE "order" ADD COLUMN status TEXT NOT NULL DEFAULT 'placed'
        CHECK (status IN ('placed','paid','shipped','cancelled'));`,
  },
];

/** A typed order row (camelCase fields mapped from snake_case columns). */
export interface OrderRow {
  id: number;
  totalCents: number;
  status: 'placed' | 'paid' | 'shipped' | 'cancelled';
  customerId: number;
}

/** Open a fresh empty in-memory database. (Provided.) */
export function openDb(): DatabaseSync {
  return new DatabaseSync(':memory:');
}

/** Apply each migration's `sql` in array order; return the applied ids in order. */
export function applyMigrations(db: DatabaseSync, list: Migration[]): string[] {
  // TODO: for each migration in order, db.exec(m.sql) and collect m.id. Let failures throw.
  return [];
}

/** Column names of the "order" table (PRAGMA table_info). */
export function orderColumns(db: DatabaseSync): string[] {
  // TODO: db.prepare(`PRAGMA table_info("order")`).all() -> map each row's `name`.
  return [];
}

/** Read one order as a typed OrderRow (map snake_case columns to camelCase). */
export function getOrder(db: DatabaseSync, id: number): OrderRow {
  // TODO: SELECT id, total_cents, status, customer_id FROM "order" WHERE id = ?,
  //       then return { id, totalCents, status, customerId }.
  return { id: 0, totalCents: 0, status: 'placed', customerId: 0 };
}
