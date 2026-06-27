# Schema Design Guide

## The schema is a contract the database enforces
Declare what valid data *is*; the engine guarantees it — for every writer, forever.

```sql
CREATE TABLE customer (
  id         INTEGER PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);
CREATE TABLE "order" (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE RESTRICT,
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),
  status      TEXT NOT NULL CHECK (status IN ('placed','paid','shipped','cancelled'))
);
```

## The constraint toolkit
| Constraint | Guarantees |
|-----------|-----------|
| `PRIMARY KEY` | unique row identity |
| `NOT NULL` | a value is present |
| `UNIQUE` | no duplicates (e.g. email) |
| `FOREIGN KEY ... REFERENCES` | referential integrity (no orphans) |
| `CHECK (...)` | a value rule (range, allowed set) |
| `DEFAULT` | a value when none supplied |

## Foreign keys & ON DELETE
A FK guarantees the referenced row exists. Choose the delete behavior per relationship — it encodes a business rule:
- `RESTRICT` — block deleting a parent that still has children (orders → customer).
- `CASCADE` — delete the children too.
- `SET NULL` — orphan the children deliberately.
*SQLite: `PRAGMA foreign_keys = ON` first.*

## Types matter
Money → integer **cents** (floats lose pennies). Timestamps → a real timestamp type. The right type is its own constraint. In Postgres: `SERIAL`/`IDENTITY`/`uuid` keys, `numeric`/`bigint`, `timestamptz`, `text`.

## Keys
Surrogate key (`id`) vs natural key (email). Use a surrogate PK + `UNIQUE` on natural identity columns.

## Gotchas
- No FKs (orphans); FKs forgotten-off in SQLite.
- Money as float; unconstrained columns "validated in the app."
- Missing `NOT NULL`/`UNIQUE` — the data-quality bugs walk in.
