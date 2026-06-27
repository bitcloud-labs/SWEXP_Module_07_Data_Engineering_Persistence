/**
 * Capstone FORGE-9500 — the Project Forge data platform. See README.md.
 * Integrates: relational core + integrity, ordered migrations, atomic transactions,
 * polyglot choice, cache-aside, and an indexed query. No new concepts — integration & judgment.
 */
import { DatabaseSync } from 'node:sqlite';

/** Open a fresh in-memory database. (Provided.) */
export function openDb(): DatabaseSync {
  return new DatabaseSync(':memory:');
}

// ─── Relational core + integrity (labs 02, 03) ──────────────────────────────
/**
 * Build the normalized (≥3NF) core on `db`. Enable foreign keys, then create:
 *   customer (id PK, email TEXT NOT NULL UNIQUE)
 *   wallet   (customer_id PK REFERENCES customer(id), bal_cents INTEGER NOT NULL CHECK (bal_cents >= 0))
 *   "order"  (id PK, customer_id NOT NULL REFERENCES customer(id) ON DELETE RESTRICT,
 *             total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
 *             status TEXT NOT NULL CHECK (status IN ('placed','paid','shipped','cancelled')))
 */
export function buildSchema(db: DatabaseSync): void {
  // TODO: PRAGMA foreign_keys = ON; then CREATE the three tables with their constraints.
}

// ─── Migrations (lab 04) ────────────────────────────────────────────────────
export interface Migration {
  id: string;
  sql: string;
}

/** Apply migrations in array order; return applied ids. Let failures propagate (order matters). */
export function applyMigrations(db: DatabaseSync, list: Migration[]): string[] {
  // TODO: exec each m.sql in order, collect m.id.
  return [];
}

// ─── Transactions (lab 05) ──────────────────────────────────────────────────
/**
 * Atomically move funds between wallets: BEGIN → debit from → credit to → COMMIT.
 * On any failure (e.g. CHECK rejects an overdraft), ROLLBACK and re-throw.
 * Use atomic column arithmetic (bal_cents = bal_cents - ?).
 */
export function transferFunds(db: DatabaseSync, fromCustomerId: number, toCustomerId: number, amountCents: number): void {
  // TODO: wrap the two UPDATEs in BEGIN/COMMIT with ROLLBACK+throw on error.
}

// ─── Polyglot (lab 06) ──────────────────────────────────────────────────────
export type Store = 'relational' | 'document';
export interface DataSet {
  structured: boolean;
  transactional: boolean;
  shapeVaries: boolean;
  readWhole: boolean;
}

/** Classify a data set by access pattern (relational core vs document flex). */
export function chooseStore(d: DataSet): Store {
  // TODO:
  //   if (d.transactional || (d.structured && !d.shapeVaries)) return 'relational';
  //   if (d.shapeVaries || d.readWhole) return 'document';
  //   return 'relational';
  return 'relational';
}

// ─── Caching (lab 07) ───────────────────────────────────────────────────────
export type Loader<T> = () => Promise<T>;
export interface Cache {
  get<T>(key: string, ttlMs: number, loader: Loader<T>): Promise<T>;
  invalidate(key: string): void;
}

/** Cache-aside with TTL, invalidation on write, and a single-flight stampede guard. */
export function makeCache(nowFn: () => number = () => Date.now()): Cache {
  const store = new Map<string, { value: unknown; expiresAt: number }>();
  const inflight = new Map<string, Promise<unknown>>();
  return {
    async get<T>(key: string, ttlMs: number, loader: Loader<T>): Promise<T> {
      // TODO: fresh hit → return; in-flight → join; else load once, store with expiresAt = nowFn()+ttlMs.
      return loader();
    },
    invalidate(key: string): void {
      // TODO: store.delete(key)
    },
  };
}

// ─── Optimization (lab 08) ──────────────────────────────────────────────────
/** EXPLAIN QUERY PLAN detail (joined) for the customer_id filter on "order". */
export function orderPlan(db: DatabaseSync, customerId: number): string {
  // TODO: EXPLAIN QUERY PLAN SELECT * FROM "order" WHERE customer_id = ? → join details.
  return '';
}

/** Index the filtered column so the plan flips from SCAN to SEARCH ... USING INDEX. */
export function addOrderIndex(db: DatabaseSync): void {
  // TODO: CREATE INDEX idx_order_customer ON "order"(customer_id)
}

// ─── Typed read (lab 04) ────────────────────────────────────────────────────
export interface OrderRow {
  id: number;
  totalCents: number;
  status: 'placed' | 'paid' | 'shipped' | 'cancelled';
  customerId: number;
}

/** Read one order as a typed OrderRow (snake_case columns → camelCase fields). */
export function getOrder(db: DatabaseSync, id: number): OrderRow {
  // TODO: SELECT id, total_cents, status, customer_id ... WHERE id = ? → map to OrderRow.
  return { id: 0, totalCents: 0, status: 'placed', customerId: 0 };
}
