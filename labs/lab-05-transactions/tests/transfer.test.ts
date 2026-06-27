import { describe, it, expect } from 'vitest';
import { bank, total, balance, transfer } from '../src/transfer';

describe('lab 05 — atomic transfers (transactions)', () => {
  it('a failing transfer rolls back — money conserved, balances untouched', () => {
    const db = bank();
    const before = total(db); // 10000
    expect(() => transfer(db, 1, 2, 15000)).toThrow(); // A only has 10000
    expect(total(db)).toBe(before); // money conserved
    expect(balance(db, 1)).toBe(10000); // A untouched
    expect(balance(db, 2)).toBe(0); // B untouched
  });

  it('a valid transfer commits atomically', () => {
    const db = bank();
    const before = total(db);
    transfer(db, 1, 2, 4000);
    expect(balance(db, 1)).toBe(6000);
    expect(balance(db, 2)).toBe(4000);
    expect(total(db)).toBe(before); // total still conserved
  });

  it('multiple valid transfers conserve the total', () => {
    const db = bank();
    const before = total(db);
    transfer(db, 1, 2, 3000);
    transfer(db, 2, 1, 1000);
    expect(total(db)).toBe(before);
    expect(balance(db, 1)).toBe(8000);
    expect(balance(db, 2)).toBe(2000);
  });

  it('after a rolled-back transfer the bank still works (no dangling transaction)', () => {
    const db = bank();
    expect(() => transfer(db, 1, 2, 99999)).toThrow();
    // a subsequent valid transfer must still commit — proves ROLLBACK closed the txn
    transfer(db, 1, 2, 2500);
    expect(balance(db, 2)).toBe(2500);
  });
});
