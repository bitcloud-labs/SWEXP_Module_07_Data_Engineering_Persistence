# Normalization Guide

## Anomalies are the symptom of duplication
A denormalized table that copies customer facts onto every order:
- **Update anomaly** — change a customer's city → must update every copy; miss one and the data disagrees.
- **Insert anomaly** — can't store a customer who has no orders yet.
- **Delete anomaly** — deleting the last order loses the customer's info.

## The normal forms (briefly)
- **1NF** — atomic values, no repeating groups (no `"a,b,c"` in one cell).
- **2NF** — 1NF + no partial dependency on part of a composite key.
- **3NF** — 2NF + no transitive dependency (non-key columns depend on the key, the whole key, and nothing but the key).

## Decompose: store each fact once
```sql
CREATE TABLE customer (id INTEGER PRIMARY KEY, name TEXT, email TEXT UNIQUE, city TEXT);
CREATE TABLE "order"  (id INTEGER PRIMARY KEY, customer_id INTEGER REFERENCES customer(id), total_cents INTEGER);
```
The customer's city lives in one row; a move is a single `UPDATE`; every order sees it via the join. The anomaly is gone structurally — there are no copies to disagree.

## Many-to-many → junction table
Orders ↔ products via `order_line(order_id, product_id, qty)`. A comma-separated `product_ids` column can't enforce integrity or answer "which orders contain product X?".

## Denormalize deliberately
Sometimes you copy/derive for read performance (a cached count, a reporting table) — a conscious trade with a cost (keep it in sync), made with measurement (Lesson 8), never by accident.

## Gotchas
- CSV-in-a-column (breaks 1NF); derivable columns that drift.
- Over-normalizing trivial data; denormalizing "for speed" with no measurement or sync plan.
