# Lab 06 — Product Wants Flexible Data

**Lesson:** 06 · **Goal:** decide relational vs document per data set, model documents with deliberate embed-vs-reference choices, and keep the transactional core relational.

## Goal
Make the polyglot decision by access pattern, model the flexible data as typed documents, and verify the access-pattern logic — no Mongo server needed.

## Setup
Create `model.ts`:
```ts
// Typed document shapes for the flexible data.
export interface CustomerProfile {
  _id: string;                                  // = customer id (reference back to relational)
  displayName: string;
  preferences: { theme: 'light' | 'dark'; newsletter: boolean };
  customFields: Record<string, string>;         // varies per customer — flexible
  addresses: Array<{ label: string; city: string }>;   // EMBEDDED (owned, read together, bounded)
}
export interface ActivityEvent {
  _id: string;
  customerId: string;                            // REFERENCE (unbounded stream, not embedded)
  type: string;
  at: string;
  data: Record<string, unknown>;
}

// The decision function (pure): classify by access pattern.
export type Store = 'relational' | 'document';
export function chooseStore(d: { structured: boolean; transactional: boolean; shapeVaries: boolean; readWhole: boolean }): Store {
  if (d.transactional || (d.structured && !d.shapeVaries)) return 'relational';   // money/orders: integrity + transactions
  if (d.shapeVaries || d.readWhole) return 'document';                            // profiles/feeds: flexible / self-contained
  return 'relational';
}
```

## Tasks
1. **Classify each data set** (orders, payments, customer profile, activity feed) with `chooseStore` and a written access-pattern justification. Orders/payments → relational (transactions, integrity); profile/feed → document.
2. **Model the documents** (typed) with explicit choices: addresses **embedded** in the profile (owned, read together, bounded); activity events **reference** the customer (unbounded stream — don't embed all events in the customer).
3. **Verify access patterns:** the profile is read as one self-contained object (one "fetch"); the feed's references resolve to a customer id; embedding an unbounded stream would grow without bound.
4. **Defend the core.** Write why orders/payments stay relational even though product likes "flexible."

## Verify (example — type-check + access-pattern logic)
```bash
# type-check model.ts with tsc (wrong field is a compile error)
# then run access-pattern assertions:
```
```js
import assert from 'node:assert';
// chooseStore decisions
const choose = (d)=>{ if(d.transactional||(d.structured&&!d.shapeVaries)) return 'relational'; if(d.shapeVaries||d.readWhole) return 'document'; return 'relational'; };
assert.strictEqual(choose({structured:true,transactional:true,shapeVaries:false,readWhole:false}),'relational','payments→relational');
assert.strictEqual(choose({structured:true,transactional:false,shapeVaries:true,readWhole:true}),'document','profile→document');
assert.strictEqual(choose({structured:false,transactional:false,shapeVaries:true,readWhole:false}),'document','feed→document');
// embed vs reference: profile read whole (one object); feed references customer
const profile = { _id:'1', addresses:[{label:'home',city:'Boston'}], customFields:{tier:'gold'} };
assert.ok(Array.isArray(profile.addresses) && profile.addresses.length>=1, 'addresses embedded, read with the profile');
const event = { _id:'e1', customerId:'1', type:'login' };
assert.strictEqual(event.customerId, profile._id, 'feed references the customer, not embeds it');
console.log('NOSQL DECISION VERIFIED: relational core + document flex; embed-vs-reference sound');
```

## Deliverable
The per-data-set decision with access-pattern justification, the typed document models with embed-vs-reference choices, the trade-offs accepted, and a defense of what stays relational.

## Cleanup
```bash
rm -f /tmp/swexp-data/model.ts
```

## Check
`../solutions/lab-06-solution.md`.
