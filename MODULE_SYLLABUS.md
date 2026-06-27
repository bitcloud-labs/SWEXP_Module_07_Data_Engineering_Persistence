# Module Syllabus — Data Engineering & Persistence

## Description
A ticket-driven module that builds the **persistence layer** for *Project Forge* on a real SQL engine and TypeScript. Across 10 lessons and a capstone, you operate as a Data Platform Engineer closing tickets that move from investigating messy data with SQL, through schema design and normalization, ORM adoption with migrations, transactions, polyglot persistence, caching, and query optimization — culminating in shipping the data platform. The emphasis is on **data modeling, integrity, and judgment**: data outlives code, the schema is a contract, constraints are guarantees, transactions protect invariants, you normalize for integrity, and you measure before you optimize.

## Prerequisites
- Solid TypeScript (SWEXP Module 04) — typed models and query results.
- The Module 06 backend context (its repository interface gets a real data layer here).
- Comfort at a command line and basic Git (Modules 01–02).
- **Node.js** with `node:sqlite` (use `node --experimental-sqlite` if your version requires it) and **npm**.
- A TypeScript-aware editor.

## Pacing Options

| Track | Cadence | Duration |
|-------|---------|----------|
| Intensive (bootcamp) | ~1 lesson/day; capstone over the last 4–5 days | ~2–3 weeks |
| Part-time (cohort) | 2 lessons/week | ~6 weeks |
| Self-paced | 1 lesson per sitting; capstone when ready | flexible |

Most lessons are 3–4 hours including the lab; the capstone is 16–20 hours.

## Module Arc

| Phase | Lessons | Focus |
|-------|---------|-------|
| Foundations | 0 | a real database; why data outlives code |
| Relational Foundations | 1–3 | SQL investigation; schema design; normalization |
| Data Access & Integrity | 4–5 | Prisma ORM & migrations; transactions & ACID |
| Polyglot Persistence | 6–7 | NoSQL decision making; caching |
| Performance | 8 | query optimization & indexing |
| Capstone | 9 | ship the full Forge data platform with evidence |

## Lesson Structure
Every lesson follows the same shape: **Engineering Ticket → Business Context → Learning Objectives → Technical Deep Dive → Hands-on Labs → Engineering Investigation → AI Engineering Exercise → Assignment → Stretch Goal → Definition of Done → Reflection.**

## Labs
Every lab carries the Forge persistence layer forward and is **verified**: schema, constraints, normalization, transactions, and indexing run against a **real SQL engine** (`node:sqlite`) — real `UNIQUE`/`CHECK`/`FOREIGN KEY` rejections, real transaction rollback, real `EXPLAIN QUERY PLAN` (a full `SCAN` becoming a `SEARCH ... USING INDEX`); typed models and query results are checked with `tsc`; caching and NoSQL-decision logic are unit-tested with `node`. The SQL and principles transfer to PostgreSQL. Where a production tool runs in your environment (Prisma CLI, Postgres/Mongo/Redis servers), the labs verify the underlying semantics here and say so. Note: `node --experimental-sqlite` on some versions; `PRAGMA foreign_keys = ON` to enforce FKs.

## Deliverables
- **Per lesson:** a completed lab, an assignment via `assignments/submission-template.md`, and an engineering-notebook entry (what you built → evidence → fixes → AI log).
- **Capstone:** the working, integrity-clean Forge data platform, a data-platform report proving each quality bar with evidence (constraints rejecting bad data, ordered migrations, a transaction rolling back with money conserved, the polyglot decision, the cache staying fresh, a slow query's SCAN → SEARCH USING INDEX with a measured speedup), and the notebook — per `assignments/capstone-brief.md`.

## Final Assessment
Graded against `ASSESSMENT_RUBRIC.md`: Relational Design (15%), Prisma Integration (10%), Transactions (15%), Polyglot Persistence (10%), Redis & Caching (10%), Query Optimization (15%), Documentation (10%), Engineering Judgment (10%), AI Engineering Workflow (5%).

## Support Materials
- `resources/` — data setup; SQL reference; schema design; normalization; Prisma & migrations; transactions & ACID; NoSQL decision; caching; query optimization; query-plan reference; data modeling; AI-workflow; notebook template.
- `dashboard.html` — an interactive progress tracker.
- `solutions/` — worked solutions (queries, rejections, plans, timings reproducible) to check against.
- `instructor-notes/` — per-lesson facilitation guidance.

## Academic & Professional Integrity
AI assistance is **encouraged**, used as a professional would: every use follows **draft → verify (run the query / check the plan / test the constraint / measure) → log.** The recurring failures to catch — unconstrained columns, money as floats, non-atomic financial writes, over-applying NoSQL, missing cache invalidation, unmeasured/blanket indexing, `= NULL` instead of `IS NULL` — are exactly what the verifiers exist to surface. Unverified AI output in deliverables counts against you, and data-integrity shortcuts especially: data outlives code, so a persistence mistake is the most expensive kind to undo.
