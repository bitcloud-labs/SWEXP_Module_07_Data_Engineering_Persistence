import { describe, it, expect } from 'vitest';
import { chooseStore, eventBelongsToProfile } from '../src/polyglot';
import type { CustomerProfile, ActivityEvent } from '../src/polyglot';

describe('lab 06 — the polyglot decision', () => {
  it('payments (structured + transactional) → relational', () => {
    expect(chooseStore({ structured: true, transactional: true, shapeVaries: false, readWhole: false })).toBe(
      'relational',
    );
  });
  it('orders (structured, stable shape) → relational', () => {
    expect(chooseStore({ structured: true, transactional: false, shapeVaries: false, readWhole: false })).toBe(
      'relational',
    );
  });
  it('customer profile (varies + read whole) → document', () => {
    expect(chooseStore({ structured: true, transactional: false, shapeVaries: true, readWhole: true })).toBe(
      'document',
    );
  });
  it('activity feed (shape varies) → document', () => {
    expect(chooseStore({ structured: false, transactional: false, shapeVaries: true, readWhole: false })).toBe(
      'document',
    );
  });
});

describe('lab 06 — embed vs reference', () => {
  const profile: CustomerProfile = {
    _id: '1',
    displayName: 'Ada',
    preferences: { theme: 'dark', newsletter: true },
    customFields: { tier: 'gold' },
    addresses: [{ label: 'home', city: 'Boston' }],
  };

  it('addresses are embedded and read with the profile', () => {
    expect(profile.addresses.length).toBeGreaterThanOrEqual(1);
    expect(profile.addresses[0]).toEqual({ label: 'home', city: 'Boston' });
  });

  it('an activity event references the customer by id (resolves to the profile)', () => {
    const event: ActivityEvent = { _id: 'e1', type: 'login', at: '2026-01-01', data: {}, customerId: '1' };
    expect(eventBelongsToProfile(event, profile)).toBe(true);
  });

  it('an event for a different customer does not belong to this profile', () => {
    const event: ActivityEvent = { _id: 'e2', type: 'login', at: '2026-01-01', data: {}, customerId: '2' };
    expect(eventBelongsToProfile(event, profile)).toBe(false);
  });
});
