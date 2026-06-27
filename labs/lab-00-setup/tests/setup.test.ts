import { describe, it, expect } from 'vitest';
import { openDb, createCustomerTable, insertCustomer, allEmails } from '../src/setup';

describe('lab 00 — first table & UNIQUE constraint', () => {
  it('creates the table and inserts rows', () => {
    const db = openDb();
    createCustomerTable(db);
    insertCustomer(db, 'ada@forge.dev');
    insertCustomer(db, 'lin@forge.dev');
    expect(allEmails(db)).toEqual(['ada@forge.dev', 'lin@forge.dev']);
  });

  it('returns emails sorted ascending', () => {
    const db = openDb();
    createCustomerTable(db);
    insertCustomer(db, 'zoe@forge.dev');
    insertCustomer(db, 'amy@forge.dev');
    expect(allEmails(db)).toEqual(['amy@forge.dev', 'zoe@forge.dev']);
  });

  it('the database rejects a duplicate email (UNIQUE enforced by the engine)', () => {
    const db = openDb();
    createCustomerTable(db);
    insertCustomer(db, 'ada@forge.dev');
    expect(() => insertCustomer(db, 'ada@forge.dev')).toThrow();
    // the rejected insert did not land — still exactly one row
    expect(allEmails(db)).toEqual(['ada@forge.dev']);
  });

  it('the database rejects a NULL email (NOT NULL enforced)', () => {
    const db = openDb();
    createCustomerTable(db);
    // @ts-expect-error — NOT NULL is a runtime guarantee; passing null must be rejected by the engine
    expect(() => insertCustomer(db, null)).toThrow();
  });
});
