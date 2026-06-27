/**
 * Lab 02 — Build the Production Database. See README.md.
 * Design the schema so the engine rejects every Lab-01 data-quality problem at the source.
 */
import { DatabaseSync } from 'node:sqlite';

/** Open a fresh in-memory database. (Provided.) */
export function openDb(): DatabaseSync {
  return new DatabaseSync(':memory:');
}

/**
 * Build the production schema on `db`. You must:
 *   - enable foreign keys (PRAGMA foreign_keys = ON) — SQLite has them OFF by default
 *   - create `customer` (id PK, email NOT NULL UNIQUE)
 *   - create `"order"` (id PK; customer_id NOT NULL REFERENCES customer(id) ON DELETE RESTRICT;
 *     total_cents NOT NULL CHECK >= 0; status NOT NULL CHECK IN the four allowed values)
 */
export function buildSchema(db: DatabaseSync): void {
  // TODO: db.exec('PRAGMA foreign_keys = ON');
  // TODO: db.exec(`CREATE TABLE customer (...); CREATE TABLE "order" (...);`)
}
