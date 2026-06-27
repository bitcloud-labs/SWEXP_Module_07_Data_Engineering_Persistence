import { test, expectTypeOf } from 'vitest';
import type { OrderRow, Store } from '../src/platform';

test('OrderRow is the exact typed row shape', () => {
  expectTypeOf<OrderRow>().toEqualTypeOf<{
    id: number;
    totalCents: number;
    status: 'placed' | 'paid' | 'shipped' | 'cancelled';
    customerId: number;
  }>();
});

test('Store is the polyglot literal union', () => {
  expectTypeOf<Store>().toEqualTypeOf<'relational' | 'document'>();
});
