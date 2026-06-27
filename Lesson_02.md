# Lesson 02 — Build the Production Database

> **Role:** Data Platform Engineer · **Competency:** PostgreSQL Schema Design · **Track:** SCHEMA · **Est. time:** 4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      SCHEMA-2001
TITLE:       Replace the loose customer table with a production schema
PRIORITY:    P1
TYPE:        Architecture
DESCRIPTION: The investigation (SQL-1010) proved the data has no integrity rules,
             so bad data walked right in. Design the production schema for Forge:
             correct types, primary keys, foreign keys, NOT NULL, UNIQUE, and CHECK
             constraints, so the database enforces its own integrity and the bad
             data found in Lesson 1 becomes impossible to insert.

ACCEPTANCE CRITERIA:
  - Tables have appropriate types and a primary key each
  - Relationships enforced with foreign keys (with sensible ON DELETE behavior)
  - Integrity enforced with NOT NULL, UNIQUE, and CHECK constraints
  - Each Lesson-1 data-quality problem is now rejected by a constraint
```

## 🏢 Business Context

The bad data from Lesson 1 got in because nothing stopped it. The fix isn't more application checks (those get bypassed and drift) — it's making bad data **impossible at the source**. A well-designed schema is the data version of "make illegal states unrepresentable" (Module 04): the database itself rejects a duplicate email, an order with no customer, a negative total. Constraints are guarantees that hold no matter what code — or which engineer, or which AI — writes to the table.

## 🎯 Learning Objectives

- Choose appropriate column types and a primary key per table
- Enforce relationships with foreign keys and sensible `ON DELETE` behavior
- Enforce integrity with `NOT NULL`, `UNIQUE`, and `CHECK` constraints
- Map each known data-quality problem to a constraint that prevents it

## 📚 Technical Deep Dive

**The schema is a contract the database enforces.** Declare what valid data *is*, and the engine guarantees it:

```sql
CREATE TABLE customer (
  id         INTEGER PRIMARY KEY,
  email      TEXT NOT NULL UNIQUE,                         -- no nulls, no duplicates
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE "order" (
  id          INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer(id) ON DELETE RESTRICT,  -- no orphans
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0),   -- no negative money
  status      TEXT NOT NULL CHECK (status IN ('placed','paid','shipped','cancelled'))
);
```

**Each constraint kills a Lesson-1 bug:**
| Lesson-1 problem | Constraint that prevents it |
|------------------|-----------------------------|
| duplicate emails | `UNIQUE (email)` |
| null emails | `NOT NULL` |
| orphaned orders | `FOREIGN KEY ... REFERENCES customer(id)` |
| negative totals | `CHECK (total_cents >= 0)` |
| invalid status | `CHECK (status IN (...))` |

**Types matter.** Store money as integer **cents** (not floats — floats lose pennies). Store timestamps as a real timestamp type. The right type is its own constraint.

**Foreign keys and `ON DELETE`.** A foreign key guarantees referential integrity (no order without a customer). `ON DELETE RESTRICT` blocks deleting a customer with orders; `ON DELETE CASCADE` deletes their orders too; `ON DELETE SET NULL` orphans them deliberately. Choose per relationship — it encodes a business rule.

**Keys.** A primary key uniquely identifies a row (surrogate `id` vs a natural key). Add `UNIQUE` for other identity columns (email). In Postgres you'd reach for `SERIAL`/`IDENTITY`/`uuid`; the principle is identical.

### Common gotchas
- No foreign keys → orphans (and in SQLite, FKs are off unless you `PRAGMA foreign_keys = ON`).
- Money as `REAL`/float → rounding errors; use integer cents.
- "We'll validate in the app" → drift and bypass; let the database enforce it.
- Missing `NOT NULL`/`UNIQUE` → the exact problems from Lesson 1 walk back in.

## 🧪 Hands-on Labs

Work through **`labs/lab-02-schema-design.md`**. You'll design the production Forge schema (real `node:sqlite`, foreign keys ON) with PK/FK/`NOT NULL`/`UNIQUE`/`CHECK`, then **prove each constraint works**: inserting a duplicate email, a null email, an order with a bad `customer_id`, a negative total, and an invalid status each get rejected by the database, while a valid row inserts cleanly.

## 🔍 Engineering Investigation

Take your Lesson-1 problem list and, for each, attempt the bad insert against the new schema and record the rejection (the constraint that fired). Then insert the equivalent valid data and confirm it succeeds. This is your evidence that the redesign closes every hole the investigation found.

## 🤖 AI Engineering Exercise

Ask an AI to "design a customers and orders schema." **Verify** it includes a primary key, foreign keys (with an `ON DELETE` choice), `NOT NULL`/`UNIQUE`/`CHECK` where the data needs them, and the right money type. **Log** where it left a column unconstrained (a hole the Lesson-1 bugs would walk through) and how you tightened it.

## 📝 Assignment

Submit the production schema (DDL) and a constraint-evidence table: each Lesson-1 problem, the constraint that now prevents it, and the actual rejection error from attempting the bad insert — plus the successful valid insert.

## 🚀 Stretch Goal

Add a composite `UNIQUE` constraint or a partial/conditional constraint (e.g. only one `default` address per customer) and explain the business rule it encodes that a single-column constraint can't.

## ✅ Definition of Done

- [ ] Tables have types and a primary key each
- [ ] Relationships enforced with foreign keys + chosen `ON DELETE`
- [ ] `NOT NULL`, `UNIQUE`, `CHECK` enforce integrity
- [ ] Every Lesson-1 problem is rejected by a constraint (evidence shown)
- [ ] Money stored as integer cents; FKs enabled

## 🪞 Reflection

Which constraint felt "too strict" until you remembered the Lesson-1 data? Why is enforcing integrity in the schema safer than enforcing it in application code?
