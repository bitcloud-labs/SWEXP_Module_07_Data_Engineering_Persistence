import { test, expectTypeOf } from 'vitest';
import type { OrderRow } from '../src/migrate';

test('OrderRow has the exact typed shape (a wrong field is a compile error)', () => {
  expectTypeOf<OrderRow>().toEqualTypeOf<{
    id: number;
    totalCents: number;
    status: 'placed' | 'paid' | 'shipped' | 'cancelled';
    customerId: number;
  }>();
});
