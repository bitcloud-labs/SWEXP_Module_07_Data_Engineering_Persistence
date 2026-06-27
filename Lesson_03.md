# Lesson 03 — Eliminate Duplicate Data

> **Role:** Data Platform Engineer · **Competency:** Normalization · **Track:** NORM · **Est. time:** 3–4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      NORM-2010
TITLE:       Customer address is copied onto every order and the copies disagree
PRIORITY:    P1
TYPE:        Refactor / Architecture
DESCRIPTION: The orders table repeats customer name and address on every row. When
             a customer moves, some rows update and some don't, so the data
             contradicts itself (update anomaly). Normalize the schema to store each
             fact once, with relationships, so an update happens in exactly one
             place and the data cannot disagree with itself.

ACCEPTANCE CRITERIA:
  - Repeating/derivable data is removed; each fact is stored once
  - The schema reaches an appropriate normal form (at least 3NF) with justification
  - Relationships replace duplication (foreign keys, not copied columns)
  - An update that previously caused an anomaly now touches exactly one row
```

## 🏢 Business Context

Duplicated data is duplicated truth — and duplicated truth drifts. When a customer's address lives on every order row, a change updates some copies and misses others, and now your data contradicts itself: the same customer has two addresses, and no one knows which is right. Normalization stores each fact *once* so it's impossible for copies to disagree. It's the integrity argument again (Module 04), at the level of table design: remove the duplication that makes inconsistency possible.

## 🎯 Learning Objectives

- Recognize update, insert, and delete anomalies caused by duplication
- Apply 1NF, 2NF, 3NF to decompose a table so each fact is stored once
- Replace copied columns with relationships (foreign keys)
- Justify the normal form reached — and when denormalization is a deliberate exception

## 📚 Technical Deep Dive

**Anomalies are the symptom.** A denormalized `order` table:

| order_id | customer_name | customer_email | customer_city | total |
|---|---|---|---|---|
| 1 | Ada | ada@forge.dev | Boston | 120 |
| 2 | Ada | ada@forge.dev | Boston | 80 |

- **Update anomaly:** Ada moves to Denver → you must update *every* order row; miss one and the data disagrees.
- **Insert anomaly:** can't store a customer who has no orders yet (no row to put them in).
- **Delete anomaly:** delete Ada's last order and you lose her contact info entirely.

**Normal forms, briefly:**
- **1NF** — atomic values, no repeating groups (no `phones: "a,b,c"` in one cell).
- **2NF** — 1NF + no partial dependency on part of a composite key (every non-key column depends on the *whole* key).
- **3NF** — 2NF + no transitive dependency (non-key columns depend on the key, *the whole key, and nothing but the key*).

**The decomposition.** Pull customer facts into their own table; reference them:

```sql
CREATE TABLE customer (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, city TEXT
);
CREATE TABLE "order" (
  id INTEGER PRIMARY KEY,
  customer_id INTEGER NOT NULL REFERENCES customer(id),   -- relationship, not a copy
  total_cents INTEGER NOT NULL CHECK (total_cents >= 0)
);
```
Now Ada's city is stored **once**; a move updates exactly one row, and every order sees the new city through the join. The anomaly is gone — structurally, not by discipline.

**Denormalize deliberately, and measure.** Normalization optimizes for integrity; sometimes you *deliberately* denormalize for read performance (a cached count, a reporting table). That's a conscious trade with a cost (you must keep the copy in sync) — make it on purpose, with measurement (Lesson 8), not by accident.

### Common gotchas
- Comma-separated values in a column (violates 1NF; can't query/constrain).
- Storing derivable data (an `order_total` that's the sum of line items) and letting it drift.
- Over-normalizing trivial data into a forest of tiny tables no query needs.
- Denormalizing "for speed" with no measurement and no plan to keep copies consistent.

## 🧪 Hands-on Labs

Work through **`labs/lab-03-normalization.md`**. You'll take a denormalized Forge `order` table (customer facts copied per row), reproduce an **update anomaly** (change a city on one row, watch the data disagree), then decompose into `customer` + `order` with a foreign key — and prove that the same update now touches **exactly one row** and every order reflects it via a join. Verified against real `node:sqlite`.

## 🔍 Engineering Investigation

Before: run a query that shows the same customer with two different cities (the anomaly). After normalizing: perform the move as a single-row `UPDATE` and run a join confirming all of that customer's orders now show the new city — and that it was impossible to leave a stale copy because there are no copies. Record both.

## 🤖 AI Engineering Exercise

Ask an AI to "improve this orders schema." **Verify** it removes the duplication (customer facts → their own table + FK), reaches 3NF, and doesn't over-normalize or leave a derivable column to drift. **Log** where it kept a copied/derived column and the anomaly that would cause.

## 📝 Assignment

Submit: the before (denormalized) and after (normalized to ≥3NF) schemas with justification, evidence of the update anomaly before, and evidence that the same update now touches exactly one row after — plus a note on one place you'd denormalize deliberately and how you'd keep it consistent.

## 🚀 Stretch Goal

Model a many-to-many relationship correctly with a junction table (e.g. orders ↔ products via `order_line`), and explain why a comma-separated `product_ids` column could never enforce integrity or answer "which orders contain product X?".

## ✅ Definition of Done

- [ ] Duplication/derivable data removed; each fact stored once
- [ ] Schema at ≥3NF with justification
- [ ] Relationships (FKs) replace copied columns
- [ ] Update anomaly reproduced before; single-row update proven after
- [ ] Deliberate-denormalization note included

## 🪞 Reflection

Which anomaly would have done the most quiet damage in production? When is denormalization the right call, and what makes it *deliberate* rather than sloppy?
