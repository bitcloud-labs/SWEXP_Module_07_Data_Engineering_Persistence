import { describe, it, expect } from 'vitest';
import { openDb, migrations, applyMigrations, orderColumns, getOrder } from '../src/migrate';

describe('lab 04 — ordered migrations & typed rows', () => {
  it('applies migrations in order and reports their ids', () => {
    const db = openDb();
    expect(applyMigrations(db, migrations)).toEqual(['0001_init', '0002_add_status']);
  });

  it('migration 0002 added the status column', () => {
    const db = openDb();
    applyMigrations(db, migrations);
    expect(orderColumns(db)).toContain('status');
  });

  it('out-of-order application fails — order matters (no table yet)', () => {
    const db = openDb();
    // applying only 0002 first must throw: the "order" table does not exist yet.
    expect(() => applyMigrations(db, [migrations[1]!])).toThrow();
  });

  it('reads a row back as a typed OrderRow with the default status', () => {
    const db = openDb();
    applyMigrations(db, migrations);
    db.prepare(`INSERT INTO customer (email) VALUES ('a@x.com')`).run();
    db.prepare(`INSERT INTO "order" (total_cents,customer_id) VALUES (12000,1)`).run();
    expect(getOrder(db, 1)).toEqual({ id: 1, totalCents: 12000, status: 'placed', customerId: 1 });
  });
});
