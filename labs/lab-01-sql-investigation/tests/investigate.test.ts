import { describe, it, expect } from 'vitest';
import {
  seed,
  totalCustomers,
  duplicateEmailCount,
  nullEmailCount,
  orphanedOrderCount,
  spendByCustomer,
} from '../src/investigate';

describe('lab 01 — data-quality investigation', () => {
  it('counts all customers', () => {
    expect(totalCustomers(seed())).toBe(4);
  });

  it('finds the duplicated email (ada@forge.dev appears twice)', () => {
    expect(duplicateEmailCount(seed())).toBe(1);
  });

  it('finds the null email', () => {
    expect(nullEmailCount(seed())).toBe(1);
  });

  it('finds the orphaned order (customer 999 does not exist)', () => {
    expect(orphanedOrderCount(seed())).toBe(1);
  });

  it('sums spend per existing customer, ordered by email', () => {
    // ada (id 1) has order 12000; lin (id 3) has order 8000; the orphan (999) is excluded.
    expect(spendByCustomer(seed())).toEqual([
      { email: 'ada@forge.dev', total: 12000 },
      { email: 'lin@forge.dev', total: 8000 },
    ]);
  });
});
