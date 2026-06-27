# SWEXP Module 07 — Data Engineering & Persistence · Starter Workspace

This repo is your **work-along workspace** for Module 07. The lessons live in the LMS; here you do the labs and
the capstone: open an exercise, read its `README.md`, implement the `// TODO`s in its `src/`, run the tests, and
submit.

Every SQL exercise runs against a **real relational database** — Node's built-in [`node:sqlite`](https://nodejs.org/api/sqlite.html).
No server, no native build, no Postgres to install: each test opens a fresh in-memory database, applies your
schema, and asserts against real query results — real `UNIQUE`/`CHECK`/`FOREIGN KEY` rejections, real transaction
rollback, and real `EXPLAIN QUERY PLAN` output (`SCAN` → `SEARCH ... USING INDEX`). The SQL transfers directly to
PostgreSQL, the production target.

> **The tests are the spec.** Each exercise's `tests/` describes exactly what your code must do — make them pass
> without weakening the types (no `any`, no `as`, no `@ts-ignore`). No answer keys are shipped.

## Requirements

- **Node ≥ 22.5** (or Node 24). That's where `node:sqlite` ships. Check with `node --version`.
  The dev container and CI are pinned to Node 22; in the LMS code-server workspace this is already set up.
  (`node:sqlite` is experimental, so it prints a one-line warning when tests run — harmless.)

## Quick start

```bash
npm install            # one time (already done in your LMS code-server workspace)
npm test               # run every exercise's behaviour tests
npm run test:types     # add the type-level checks (expectTypeOf)
npm run check          # strict type-check — "the compiler is your first reviewer"
npm run grade          # your score + per-exercise breakdown (what CI reports)
```

Run a single exercise while you work on it:

```bash
npx vitest run labs/lab-02-schema-design      # or any folder below
npx vitest watch labs/lab-02-schema-design    # re-run on save
```

## Exercises

| Exercise | Folder | You implement |
| --- | --- | --- |
| Lab 00 — Setup | `labs/lab-00-setup` | first table, query, and a `UNIQUE` rejection |
| Lab 01 — SQL investigation | `labs/lab-01-sql-investigation` | count duplicates / nulls / orphans / spend |
| Lab 02 — Schema design | `labs/lab-02-schema-design` | production schema; every constraint rejects its bad data |
| Lab 03 — Normalization | `labs/lab-03-normalization` | reproduce the update anomaly; fix with a single-row update |
| Lab 04 — Migrations & typed rows | `labs/lab-04-migrations` | apply ordered migrations; typed query results |
| Lab 05 — Transactions | `labs/lab-05-transactions` | atomic transfer; rollback conserves money |
| Lab 06 — Polyglot persistence | `labs/lab-06-nosql` | relational-vs-document decision; embed-vs-reference |
| Lab 07 — Caching | `labs/lab-07-caching` | cache-aside: TTL, invalidation, stampede guard |
| Lab 08 — Query optimization | `labs/lab-08-query-optimization` | `SCAN` → index → `SEARCH ... USING INDEX` |
| Capstone — Data platform | `assignments/capstone` | integrate it all into one data platform |

Each folder is self-contained: a `README.md` (the brief), `src/` (starter code with `// TODO`s), and `tests/`
(the spec). Reference cheatsheets are in [`resources/`](resources/).

## How grading & submission work

- Every exercise contributes tests — behaviour (`*.test.ts`) and, for the modelling labs, type-level assertions
  (`*.test-d.ts`). `npm run grade` reports a per-exercise score plus a strict type-check gate.
- **Submit** by committing your changes and pushing (or opening a pull request). The **Autograde** GitHub Action
  runs the same grader, posts your score to the run summary, and comments it on any PR.
- You're done when the score is **100%** and the type-check is clean.

## The rules of this module

- **Data outlives code** — the schema is a contract and constraints are guarantees. Bad data is rejected by the
  engine, not by hope.
- **Money is integer cents**, never floats. Multi-step financial writes are transactions — all-or-nothing.
- **Normalize for integrity**, denormalize deliberately and measure.
- **The right store for the job** — keep the transactional core relational; use a document store where shape
  varies and you read the whole thing.
- **Measure first** — read the query plan before adding an index; justify every index you keep.
- The compiler is your first reviewer — `any` is never the fix.
