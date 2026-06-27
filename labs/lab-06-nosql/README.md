# Lab 06 — Product Wants Flexible Data (Polyglot Persistence)

**Ticket:** DATA-7060 · **Goal:** decide relational vs document per data set, model documents with deliberate embed-vs-reference choices, and keep the transactional core relational.

No Mongo server needed: the decision is a **pure function** and the documents are **typed shapes**. You verify
the access-pattern logic with tests and the shapes with `tsc`.

## What you do
In [`src/polyglot.ts`](src/polyglot.ts):

- `chooseStore(d)` — classify by access pattern. `d` has `{ structured, transactional, shapeVaries, readWhole }`:
  - transactional **or** (structured and shape doesn't vary) → `'relational'` (money/orders: integrity + transactions)
  - else shape varies **or** read whole → `'document'` (profiles/feeds: flexible / self-contained)
  - else → `'relational'`
- Model two typed documents (fill in the `// TODO` fields):
  - `CustomerProfile` — addresses **embedded** (owned, read together, bounded).
  - `ActivityEvent` — **references** the customer by id (an unbounded stream — don't embed all events).
- `eventBelongsToProfile(event, profile)` — true when the event's `customerId` equals the profile's `_id`
  (the reference resolves).

A type-level test (`polyglot.test-d.ts`) pins the document shapes.

Run:
```bash
npx vitest run labs/lab-06-nosql
npm run test:types
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: why do orders/payments stay relational even though product likes "flexible"? Why would
  embedding an unbounded activity stream in the customer document grow without bound?

## Submit
Edit `src/`, run the tests, commit and push.
