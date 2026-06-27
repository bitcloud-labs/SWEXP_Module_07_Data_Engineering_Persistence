import { test, expectTypeOf } from 'vitest';
import type { CustomerProfile, ActivityEvent } from '../src/polyglot';

test('CustomerProfile embeds addresses (owned, read with the profile)', () => {
  expectTypeOf<CustomerProfile['addresses']>().toEqualTypeOf<Array<{ label: string; city: string }>>();
});

test('ActivityEvent references the customer by id (not embedded)', () => {
  expectTypeOf<ActivityEvent['customerId']>().toEqualTypeOf<string>();
});
