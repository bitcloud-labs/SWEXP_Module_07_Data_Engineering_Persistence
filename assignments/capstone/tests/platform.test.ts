import { describe, it, expect } from 'vitest';
import { DatabaseSync } from 'node:sqlite';
import {
  openDb,
  buildSchema,
  applyMigrations,
  transferFunds,
  chooseStore,
  makeCache,
  orderPlan,
  addOrderIndex,
  getOrder,
  type Migration,
} from '../src/platform';

function seeded(): DatabaseSync {
  const db = openDb();
  buildSchema(db);
  db.prepare('INSERT INTO customer (id,email) VALUES (1,?)').run('ada@forge.dev');
  db.prepare('INSERT INTO customer (id,email) VALUES (2,?)').run('lin@forge.dev');
  db.prepare('INSERT INTO wallet (customer_id,bal_cents) VALUES (1,?)').run(10000);
  db.prepare('INSERT INTO wallet (customer_id,bal_cents) VALUES (2,?)').run(0);
  return db;
}

describe('capstone — relational core + integrity', () => {
  it('accepts valid data', () => {
    const db = seeded();
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (1,1,12000,?)').run('paid'),
    ).not.toThrow();
  });
  it('UNIQUE rejects a duplicate email', () => {
    const db = seeded();
    expect(() => db.prepare('INSERT INTO customer (id,email) VALUES (3,?)').run('ada@forge.dev')).toThrow();
  });
  it('FOREIGN KEY rejects an orphan order', () => {
    const db = seeded();
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (2,999,100,?)').run('placed'),
    ).toThrow();
  });
  it('CHECK rejects a bad status and a negative total', () => {
    const db = seeded();
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (3,1,100,?)').run('frozen'),
    ).toThrow();
    expect(() =>
      db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (4,1,-1,?)').run('placed'),
    ).toThrow();
  });
});

describe('capstone — ordered migrations', () => {
  const migrations: Migration[] = [
    { id: '0001_init', sql: `CREATE TABLE note (id INTEGER PRIMARY KEY, body TEXT NOT NULL)` },
    { id: '0002_add_pinned', sql: `ALTER TABLE note ADD COLUMN pinned INTEGER NOT NULL DEFAULT 0` },
  ];
  it('applies in order and reports ids', () => {
    expect(applyMigrations(openDb(), migrations)).toEqual(['0001_init', '0002_add_pinned']);
  });
  it('out-of-order fails (no table yet)', () => {
    expect(() => applyMigrations(openDb(), [migrations[1]!])).toThrow();
  });
});

describe('capstone — atomic financial transfer', () => {
  const bal = (db: DatabaseSync, id: number) =>
    (db.prepare('SELECT bal_cents b FROM wallet WHERE customer_id = ?').get(id) as { b: number }).b;
  const sum = (db: DatabaseSync) => (db.prepare('SELECT SUM(bal_cents) t FROM wallet').get() as { t: number }).t;

  it('a failing transfer rolls back — money conserved', () => {
    const db = seeded();
    const before = sum(db);
    expect(() => transferFunds(db, 1, 2, 15000)).toThrow();
    expect(sum(db)).toBe(before);
    expect(bal(db, 1)).toBe(10000);
    expect(bal(db, 2)).toBe(0);
  });
  it('a valid transfer commits atomically', () => {
    const db = seeded();
    const before = sum(db);
    transferFunds(db, 1, 2, 4000);
    expect(bal(db, 1)).toBe(6000);
    expect(bal(db, 2)).toBe(4000);
    expect(sum(db)).toBe(before);
  });
});

describe('capstone — polyglot decision', () => {
  it('orders/payments → relational; profile/feed → document', () => {
    expect(chooseStore({ structured: true, transactional: true, shapeVaries: false, readWhole: false })).toBe('relational');
    expect(chooseStore({ structured: true, transactional: false, shapeVaries: true, readWhole: true })).toBe('document');
    expect(chooseStore({ structured: false, transactional: false, shapeVaries: true, readWhole: false })).toBe('document');
  });
});

describe('capstone — cache-aside hot read', () => {
  it('N reads → 1 load; invalidate → reload; stampede → 1 load', async () => {
    let loads = 0;
    const loader = async () => `v${++loads}`;
    let clock = 1000;
    const cache = makeCache(() => clock);
    await cache.get('hot', 60000, loader);
    await cache.get('hot', 60000, loader);
    expect(loads).toBe(1);
    cache.invalidate('hot');
    await cache.get('hot', 60000, loader);
    expect(loads).toBe(2);

    let loads2 = 0;
    const slow = async () => {
      loads2++;
      await new Promise((r) => setTimeout(r, 5));
      return 'x';
    };
    const cache2 = makeCache(() => 1000);
    await Promise.all([cache2.get('k', 60000, slow), cache2.get('k', 60000, slow), cache2.get('k', 60000, slow)]);
    expect(loads2).toBe(1);
  });
});

describe('capstone — query optimization & typed read', () => {
  function bigOrders(db: DatabaseSync, n: number) {
    db.exec('BEGIN');
    const ins = db.prepare('INSERT INTO "order" (customer_id,total_cents,status) VALUES (?,?,?)');
    for (let i = 0; i < n; i++) ins.run((i % 500) + 1, (i % 100) * 100, 'placed');
    db.exec('COMMIT');
  }

  it('plan flips from SCAN to USING INDEX', () => {
    const db = openDb();
    buildSchema(db);
    for (let i = 1; i <= 500; i++) db.prepare('INSERT INTO customer (id,email) VALUES (?,?)').run(i, `c${i}@x.com`);
    bigOrders(db, 20000);
    expect(orderPlan(db, 7)).toMatch(/SCAN/);
    addOrderIndex(db);
    expect(orderPlan(db, 7)).toMatch(/USING INDEX/);
  });

  it('reads a typed order row', () => {
    const db = seeded();
    db.prepare('INSERT INTO "order" (id,customer_id,total_cents,status) VALUES (1,1,12000,?)').run('paid');
    expect(getOrder(db, 1)).toEqual({ id: 1, totalCents: 12000, status: 'paid', customerId: 1 });
  });
});
