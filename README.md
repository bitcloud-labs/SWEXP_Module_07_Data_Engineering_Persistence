# SWEXP Module 07 — Data Engineering & Persistence

**Theme:** Designing Systems That Remember — design, migrate, optimize, and operate the persistence layer that powers Project Forge.

You are a **Data Platform Engineer**. The Forge backend (Module 06) ran its repository interface on an in-memory store; the data is now real and must survive restarts, enforce its own integrity, and stay fast as it grows. Across 10 ticket-driven lessons you investigate the existing data with SQL, design a constrained schema, normalize away duplication, adopt an ORM with versioned migrations, protect financial invariants with transactions, choose document stores where they fit, cache hot reads, optimize slow queries with indexes, and ship the platform.

The ethos, in every lesson: **data outlives code**; **the schema is a contract and constraints are guarantees**; **make illegal states unrepresentable**; **transactions protect invariants**; **normalize for integrity, denormalize deliberately and measure**; **the right store for the job**; and **measure first**. AI is used as **draft → verify (run the query / check the plan / test the constraint / measure) → log**.

## How You Work Here

| Step | What it means |
|------|---------------|
| Pick up a ticket | Each lesson is an engineering ticket (`SCHEMA-2001`, `TXN-3010`, …) with acceptance criteria |
| Investigate first | Quantify with queries; read the query plan before optimizing |
| Enforce integrity | Constraints (`NOT NULL`/`UNIQUE`/`FK`/`CHECK`) make bad data impossible |
| Run real SQL | Schema, constraints, normalization, transactions, indexing run against a real engine |
| Type-check | Typed models and queries checked with `tsc` (wrong field = compile error) |
| Measure | Before/after timings and query plans prove a change is real |
| Verify AI | Draft → verify (run / plan / test / measure) → log |

## Learning Outcomes

By the end you will be able to:
- Investigate data with SQL and quantify data-quality problems.
- Design a relational schema whose constraints enforce integrity at the source.
- Normalize to eliminate duplication and the anomalies it causes.
- Use an ORM (Prisma) with type-safe queries and versioned, ordered migrations.
- Protect invariants with transactions and reason about ACID and isolation.
- Choose relational vs document stores by access pattern; model embed-vs-reference.
- Cache hot reads correctly: cache-aside, TTL, invalidation, stampede protection.
- Diagnose slow queries with the planner, index them, and prove the speedup by measurement.
- Ship a coherent data platform with evidence for each quality bar.

## Lesson Index

| # | Lesson | Competency | Ticket |
|---|--------|-----------|--------|
| 0 | Welcome to the Data Engineering Team | Data Engineering Orientation | DATA-1000 |
| 1 | Investigate the Customer Database | SQL Investigation | SQL-1010 |
| 2 | Build the Production Database | PostgreSQL Schema Design | SCHEMA-2001 |
| 3 | Eliminate Duplicate Data | Normalization | NORM-2010 |
| 4 | Replace Raw SQL with Prisma | Prisma ORM & Migrations | ORM-3001 |
| 5 | The Banking Bug | Transactions & ACID | TXN-3010 |
| 6 | Product Wants Flexible Data | MongoDB & NoSQL Decision Making | NOSQL-4001 |
| 7 | The Fastest Query Is the One You Never Execute | Redis Caching & Distributed State | CACHE-4010 |
| 8 | Why Is This Query Taking 18 Seconds? | Query Optimization & Indexing | PERF-5001 |
| 9 | Project Forge Data Platform | Production Data Platform | FORGE-9500 |

Phases: **Foundations** (0) → **Relational Foundations** (1–3) → **Data Access & Integrity** (4–5) → **Polyglot Persistence** (6–7) → **Performance** (8) → **Capstone** (9).

## Repository Layout

```
.
├── README.md                      # this file
├── MODULE_SYLLABUS.md             # pacing, structure, deliverables
├── LEARNER_GUIDE.md               # how to operate as a data platform engineer here
├── INSTRUCTOR_GUIDE.md            # facilitation and assessment
├── COMPETENCY_MATRIX.md           # lesson → competency → skills
├── ASSESSMENT_RUBRIC.md           # grading weights and performance levels
├── dashboard.html                 # interactive progress dashboard (open in a browser)
├── Lesson_00.md … Lesson_09.md    # the 10 lessons
├── labs/                          # hands-on labs (real SQL via node:sqlite; typed models; tested logic)
├── solutions/                     # worked solutions / answer keys
├── resources/                     # SQL, schema, normalization, Prisma, transactions, NoSQL, caching, query plans + more
├── assignments/                   # submission templates + capstone brief
└── instructor-notes/              # per-lesson facilitation notes
```

## Getting Started

1. Read `resources/data-setup-guide.md`; stand up a real SQL database (Lesson 0 / `labs/lab-00-setup.md`).
2. Start your engineering notebook from `resources/engineering-notebook-template.md`.
3. Open `dashboard.html` in your browser to track progress through the lessons and phases.
4. Open `Lesson_00.md` and pick up your first ticket. Keep the relevant `resources/` references open as you build.

**Verification.** This environment ships `node:sqlite` — a **real relational engine** — so schema, constraints, normalization, transactions, and indexing run actual queries (real rejections, real rollback, real `EXPLAIN QUERY PLAN`); the SQL transfers directly to PostgreSQL, the production target. Typed models/queries are checked with `tsc`; caching and NoSQL-decision logic with `node`. Note: some Node versions need `node --experimental-sqlite`, and foreign keys require `PRAGMA foreign_keys = ON`. Money is stored as integer **cents**.
