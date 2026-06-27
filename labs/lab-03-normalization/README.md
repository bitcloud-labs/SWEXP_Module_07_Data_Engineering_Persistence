# Lab 03 — Eliminate Duplicate Data

**Ticket:** DATA-7030 · **Goal:** reproduce an update anomaly in a denormalized table, then normalize so the same fact lives in exactly one row.

A denormalized table (`order_flat`, customer facts copied onto every order) is provided by `denormalized()`.
Duplicated data **drifts**: update one copy, miss another, and the data now contradicts itself. You normalize
into `customer` + `order` with a foreign key so each fact is stored once.

## What you do
In [`src/normalize.ts`](src/normalize.ts):

- `distinctCitiesFor(db, email)` — given the denormalized DB, return the **distinct** cities recorded for a
  customer email (sorted). After a partial update this is the evidence of the anomaly (two cities for one person).
- `buildNormalized(db)` — create normalized `customer` (id PK, name, email UNIQUE, city) and `"order"`
  (id PK, customer_id NOT NULL REFERENCES customer(id), total_cents NOT NULL CHECK >= 0).
- `moveCustomer(db, customerId, city)` — update the customer's city in **one** row; return the number of rows
  changed (`.changes`). Because the city lives in one place, every order sees it with no stale copies.
- `citiesSeenByOrders(db, customerId)` — join orders → customer; return the distinct cities the customer's
  orders resolve to (sorted). After `moveCustomer`, this is a single, consistent value.

Run:
```bash
npx vitest run labs/lab-03-normalization
```

## Definition of done
- All tests pass; `npm run check` clean.
- In your notebook: name the normal form you reached (≥3NF) and one column you'd *deliberately* denormalize —
  and how you'd keep it consistent.

## Submit
Edit `src/`, run the tests, commit and push.
