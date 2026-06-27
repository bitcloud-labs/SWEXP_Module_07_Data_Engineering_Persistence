# Labs — Data Engineering & Persistence

Hands-on labs for each lesson. The platform you build is the Forge persistence layer, carried through from lesson to lesson. Verification runs three ways:

- **Real SQL against a real engine.** This environment ships `node:sqlite` — a real relational database. Schema, constraints, normalization, transactions, and indexing labs run **actual queries**: real `UNIQUE`/`CHECK`/`FOREIGN KEY` rejections, real transaction rollback, and real `EXPLAIN QUERY PLAN` output (a full-table `SCAN` becoming a `SEARCH ... USING INDEX`). The SQL and principles transfer directly to PostgreSQL, the production target.
- **Type-check the contracts.** Typed models, ORM-style typed query results, and document shapes are checked with `tsc` (+`@types/node`) — a wrong field is a compile error (your Module 04 standard).
- **Unit-test the logic in Node.** Caching patterns, NoSQL access-pattern/decision logic, and migration ordering are pure and asserted with `node`.

Where a production tool runs in *your* environment (Prisma CLI, a real Postgres/Mongo/Redis server), the labs verify the underlying **semantics** here against the real SQL engine or with tests, and say so.

## How to use a lab
1. Read the matching `Lesson_NN.md` first.
2. Run the **Setup** (a generator seeds a database or writes files under `/tmp/swexp-data`).
3. Work the **Tasks**, running queries and tests as you go.
4. Produce the **Deliverable** for your engineering notebook (include query results, constraint rejections, plans, before/after measurements).
5. Check your reasoning against `solutions/lab-NN-solution.md`.

## Ground rules
- **Measure first.** Investigate with queries and read the plan before changing anything (Module 03 carries).
- **The schema enforces integrity.** Bad data is rejected by constraints, not by hope.
- **Money is integer cents**, never floats. Multi-step financial writes are transactions.
- **Evidence, not assertion.** Paste real query output, constraint errors, query plans, or before/after timings.
- **Running SQLite:** `import { DatabaseSync } from 'node:sqlite'`. Depending on your Node version you may need `node --experimental-sqlite file.mjs`; it prints an experimental warning (harmless). Enable foreign keys with `PRAGMA foreign_keys = ON`.

## Prerequisites
- **Node.js** (with `node:sqlite`; `--experimental-sqlite` on some versions) and **npm**.
- **TypeScript** + **Node types** for the typed-model labs (`npm i -D typescript @types/node`).

## Lab index
| # | Lab | Focus |
|---|-----|-------|
| 0 | `lab-00-setup.md` | a real SQL database; first query + constraint |
| 1 | `lab-01-sql-investigation.md` | quantify data-quality problems with SQL |
| 2 | `lab-02-schema-design.md` | production schema with PK/FK/NOT NULL/UNIQUE/CHECK |
| 3 | `lab-03-normalization.md` | remove duplication; kill the update anomaly |
| 4 | `lab-04-prisma.md` | schema as source of truth; ordered migrations; typed queries |
| 5 | `lab-05-transactions.md` | the banking bug; atomicity + rollback |
| 6 | `lab-06-nosql.md` | relational-vs-document; embed-vs-reference |
| 7 | `lab-07-caching.md` | cache-aside, TTL, invalidation, stampede |
| 8 | `lab-08-query-optimization.md` | EXPLAIN, full scan → index, measured speedup |

The Lesson 09 capstone reuses these to ship the full Forge data platform.
