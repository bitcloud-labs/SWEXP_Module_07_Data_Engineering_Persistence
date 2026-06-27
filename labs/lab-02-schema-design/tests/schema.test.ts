import { describe, it, expect, beforeEach } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import { openDb, buildSchema } from '../src/schema';

function withValidCustomer(db: DatabaseSync): void {
  db.prepare('INSERT INTO customer (id,email) VALUES (1,?)').run('ada@forge.dev');
}

describe('lab 02 — production schema with constraints', () => {
  let db: DatabaseSync;
  beforeEach(() => {
    db = openDb();
    buildSchema(db);
  });

  it('accepts a valid customer + order', () => {
    withValidCustomer(db);
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (1,1,12000,?)').run('paid'),
    ).not.toThrow();
    const row = db.prepare('SELECT status FROM "order" WHERE id=1').get() as { status: string };
    expect(row.status).toBe('paid');
  });

  it('UNIQUE rejects a duplicate email', () => {
    withValidCustomer(db);
    expect(() => db.prepare('INSERT INTO customer (id,email) VALUES (2,?)').run('ada@forge.dev')).toThrow();
  });

  it('NOT NULL rejects a null email', () => {
    expect(() => db.prepare('INSERT INTO customer (id,email) VALUES (3,?)').run(null)).toThrow();
  });

  it('FOREIGN KEY rejects an orphan customer_id', () => {
    withValidCustomer(db);
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (2,999,100,?)').run('placed'),
    ).toThrow();
  });

  it('CHECK rejects a negative total', () => {
    withValidCustomer(db);
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (3,1,-5,?)').run('placed'),
    ).toThrow();
  });

  it('CHECK rejects an invalid status', () => {
    withValidCustomer(db);
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (4,1,100,?)').run('frozen'),
    ).toThrow();
  });

  it('ON DELETE RESTRICT blocks deleting a customer that still has orders', () => {
    withValidCustomer(db);
    db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (5,1,100,?)').run('placed');
    expect(() => db.prepare('DELETE FROM customer WHERE id=1').run()).toThrow();
  });
});
