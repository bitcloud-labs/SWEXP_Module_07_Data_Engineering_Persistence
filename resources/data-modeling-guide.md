# Data Modeling Guide

A quick playbook for turning a domain into a sound persistence design.

## 1. Identify entities and relationships
Nouns → tables/collections. Relationships:
- **one-to-many** (customer → orders): FK on the many side (`order.customer_id`).
- **many-to-many** (orders ↔ products): a junction table (`order_line`).
- **one-to-one**: shared key or a merged table.

## 2. Choose the store per workload
Relational for structured, transactional, related data (orders, money). Document for flexible, nested, read-whole data (profiles, feeds). Cache for hot reads. See `nosql-decision-guide.md`.

## 3. Make illegal states unrepresentable
Constraints are the data-layer version of types: `NOT NULL`, `UNIQUE`, `FOREIGN KEY`, `CHECK`, the right column type. Bad data should be impossible to insert, not merely discouraged.

## 4. Get the primitives right
- **Money:** integer **cents**, never floats.
- **Time:** a real timestamp type (`timestamptz` in Postgres), stored UTC.
- **Identity:** a surrogate PK (`id`) plus `UNIQUE` on natural keys (email).
- **Enums:** a `CHECK (... IN (...))` or a real enum type — not free text.

## 5. Normalize, then denormalize deliberately
Normalize to ≥3NF so each fact is stored once (integrity). Denormalize only for measured read performance, with a plan to keep copies in sync.

## 6. Design for the queries
Model for how the data is actually read — index the filters/joins/sorts (Lesson 8), embed what you read together (documents). The access pattern drives the model.

## Gotchas
- Floats for money; free text where an enum/check belongs.
- CSV-in-a-column; copied/derivable columns that drift.
- Modeling without knowing the read patterns.
