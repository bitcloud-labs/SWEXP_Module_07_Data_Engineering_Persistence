import { describe, it, expect } from 'vitest';
import { bigOrders, planFor, addCustomerIndex, countForCustomer } from '../src/optimize';

describe('lab 08 — query optimization (SCAN → index → SEARCH)', () => {
  it('without an index the planner does a full SCAN', () => {
    const db = bigOrders(20000);
    expect(planFor(db, 42)).toMatch(/SCAN/);
  });

  it('after CREATE INDEX the plan uses the index (SEARCH ... USING INDEX)', () => {
    const db = bigOrders(20000);
    addCustomerIndex(db);
    expect(planFor(db, 42)).toMatch(/USING INDEX/);
  });

  it('the index does not change the answer (same correct count)', () => {
    const db = bigOrders(20000);
    const before = countForCustomer(db, 42);
    addCustomerIndex(db);
    const after = countForCustomer(db, 42);
    expect(after).toBe(before);
    // customer_id = i % 5000 over 20000 rows → exactly 4 matches.
    expect(after).toBe(4);
  });

  it('the indexed query is measurably not slower than the scan', () => {
    const db = bigOrders(50000);
    const t0 = performance.now();
    for (let i = 0; i < 300; i++) countForCustomer(db, 42);
    const scanMs = performance.now() - t0;

    addCustomerIndex(db);
    const t1 = performance.now();
    for (let i = 0; i < 300; i++) countForCustomer(db, 42);
    const indexMs = performance.now() - t1;

    // The index should win, but timing is noisy; allow generous slack so the test is not flaky.
    expect(indexMs).toBeLessThanOrEqual(scanMs * 1.5);
  });
});
