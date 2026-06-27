# Lesson 01 — Investigate the Customer Database

> **Role:** Data Platform Engineer · **Competency:** SQL Investigation · **Track:** SQL · **Est. time:** 3–4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      SQL-1010
TITLE:       Support says customer data is "a mess" — find out what's actually wrong
PRIORITY:    P1
TYPE:        Investigation
DESCRIPTION: Before redesigning anything, investigate the existing Forge customer
             database with SQL: how many customers, how many duplicates, orphaned
             orders, null or malformed emails, and where the data disagrees with
             itself. Produce an evidence-based report of the data-quality problems —
             measure before you change anything.

ACCEPTANCE CRITERIA:
  - Use SELECT/WHERE/JOIN/GROUP BY/aggregates to characterize the data
  - Quantify the problems (counts of duplicates, orphans, nulls), not just describe them
  - Findings are reproducible queries, not opinions
  - A short report maps each problem to a query that proves it
```

## 🏢 Business Context

You never redesign a database from intuition. The first move on any data problem is to *investigate with queries* — measure the actual state before proposing changes (the same measure-first discipline from Module 03, now in SQL). A vague "the data is messy" becomes "1,204 customers, 312 duplicate emails, 47 orders referencing deleted customers" — and now you have a mandate and a baseline. SQL is the data engineer's primary instrument; reading data fluently is the foundation for everything else.

## 🎯 Learning Objectives

- Query data with `SELECT`, `WHERE`, `ORDER BY`, `LIMIT`
- Aggregate and group with `COUNT`, `SUM`, `AVG`, `GROUP BY`, `HAVING`
- Combine tables with `JOIN` (and find orphans with `LEFT JOIN ... IS NULL`)
- Quantify data-quality problems with reproducible queries

## 📚 Technical Deep Dive

**SELECT is a question.** Every query asks the data something:

```sql
SELECT id, email FROM customer WHERE email IS NULL;          -- which rows have no email?
SELECT count(*) FROM customer;                                -- how many customers?
```

**Aggregation finds patterns.** `GROUP BY` buckets rows; aggregates summarize each bucket; `HAVING` filters the buckets:

```sql
SELECT email, count(*) AS n
FROM customer
GROUP BY email
HAVING count(*) > 1;          -- duplicate emails, with how many of each
```

**JOINs combine tables; LEFT JOIN finds what's missing.** An inner `JOIN` keeps matched rows; a `LEFT JOIN` keeps all left rows and `NULL`s the unmatched right side — perfect for finding **orphans**:

```sql
SELECT o.id
FROM "order" o
LEFT JOIN customer c ON c.id = o.customer_id
WHERE c.id IS NULL;            -- orders whose customer no longer exists
```

**Quantify, don't narrate.** Each finding is a query that returns a number:

```sql
SELECT
  (SELECT count(*) FROM customer)                                              AS customers,
  (SELECT count(*) FROM (SELECT email FROM customer GROUP BY email HAVING count(*)>1)) AS dup_emails,
  (SELECT count(*) FROM "order" o LEFT JOIN customer c ON c.id=o.customer_id WHERE c.id IS NULL) AS orphan_orders;
```

**NULL is not a value.** `NULL` means *unknown*; `= NULL` is never true — use `IS NULL`/`IS NOT NULL`. This trips up nearly everyone early.

### Common gotchas
- `WHERE email = NULL` (always empty) instead of `WHERE email IS NULL`.
- Forgetting `GROUP BY` columns must match non-aggregated `SELECT` columns.
- Using an inner `JOIN` to find missing rows (it hides them — use `LEFT JOIN ... IS NULL`).
- Describing problems ("lots of dupes") instead of counting them.

## 🧪 Hands-on Labs

Work through **`labs/lab-01-sql-investigation.md`**. You'll get a seeded, deliberately-messy Forge customer/order database (real `node:sqlite`) and write investigation queries that **quantify** the problems: duplicate emails (`GROUP BY ... HAVING`), orphaned orders (`LEFT JOIN ... IS NULL`), null emails, and per-customer order totals. Each query runs against the real database and returns the counts your report cites.

## 🔍 Engineering Investigation

Produce a data-quality report: for each problem (duplicates, orphans, nulls, malformed emails) write the query and record the number it returns. Rank the problems by how much business risk they carry (e.g. orphaned orders → lost revenue attribution). This report becomes the mandate for the redesign in Lessons 2–3.

## 🤖 AI Engineering Exercise

Ask an AI to "find duplicate customers." **Verify** the query actually runs against the data and returns the right count (watch for `= NULL` bugs, wrong `GROUP BY`, or inner joins that hide orphans). **Log** where the AI's query was subtly wrong and how the real result corrected it.

## 📝 Assignment

Submit the data-quality report: each finding as a reproducible query plus the count it returns, run against the seeded database, ranked by business risk — and a note on one query the data proved you wrong about.

## 🚀 Stretch Goal

Write a single query using a CTE (`WITH`) or window function (e.g. `ROW_NUMBER() OVER (PARTITION BY email ORDER BY id)`) that identifies which duplicate row to keep vs delete. You'll need this for the cleanup in Lesson 3.

## ✅ Definition of Done

- [ ] Data characterized with SELECT/WHERE/JOIN/GROUP BY/aggregates
- [ ] Each problem quantified by a reproducible query (real counts)
- [ ] Orphans found via `LEFT JOIN ... IS NULL`; nulls via `IS NULL`
- [ ] Report maps each problem → query → number, ranked by risk

## 🪞 Reflection

Which problem was bigger (or smaller) than "the data is a mess" suggested? How does quantifying first change the redesign you'll propose?
