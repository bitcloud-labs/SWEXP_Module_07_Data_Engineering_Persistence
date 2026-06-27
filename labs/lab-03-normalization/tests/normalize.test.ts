import { describe, it, expect } from 'vitest';
import {
  denormalized,
  openDb,
  distinctCitiesFor,
  buildNormalized,
  moveCustomer,
  citiesSeenByOrders,
} from '../src/normalize';

describe('lab 03 — the anomaly (denormalized data drifts)', () => {
  it('a partial update makes one customer have two cities', () => {
    const d = denormalized();
    // Ada moves to Denver, but the update misses order 2.
    d.prepare(`UPDATE order_flat SET customer_city='Denver' WHERE order_id=1`).run();
    expect(distinctCitiesFor(d, 'ada@forge.dev')).toEqual(['Boston', 'Denver']);
  });

  it('before any update, the copied facts agree', () => {
    expect(distinctCitiesFor(denormalized(), 'ada@forge.dev')).toEqual(['Boston']);
  });
});

describe('lab 03 — the fix (normalized, single source of truth)', () => {
  function freshNormalized() {
    const db = openDb();
    buildNormalized(db);
    db.prepare('INSERT INTO customer (id,name,email,city) VALUES (1,?,?,?)').run('Ada', 'ada@forge.dev', 'Boston');
    db.prepare('INSERT INTO "order" (id,customer_id,total_cents) VALUES (1,1,12000)').run();
    db.prepare('INSERT INTO "order" (id,customer_id,total_cents) VALUES (2,1,8000)').run();
    return db;
  }

  it('moving the customer updates exactly one row', () => {
    const db = freshNormalized();
    expect(moveCustomer(db, 1, 'Denver')).toBe(1);
  });

  it('after the single-row move, every order sees the new city — no stale copies', () => {
    const db = freshNormalized();
    moveCustomer(db, 1, 'Denver');
    expect(citiesSeenByOrders(db, 1)).toEqual(['Denver']);
  });

  it('the foreign key keeps orders attached to a real customer', () => {
    const db = freshNormalized();
    expect(() => db.prepare('INSERT INTO "order" (id,customer_id,total_cents) VALUES (3,999,100)').run()).toThrow();
  });
});
