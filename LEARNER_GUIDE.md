# Learner Guide — Data Engineering & Persistence

## You are a data platform engineer
Every lesson is an **engineering ticket** on *Project Forge*. Approach each as real work: investigate the data with queries, design integrity into the schema, normalize away duplication, protect invariants with transactions, choose the right store, cache correctly, and optimize with measurement — documenting your reasoning. The goal isn't memorizing SQL syntax — it's the data modeling and judgment to own a layer the business trusts with its data.

## The ideas that matter most
- **Data outlives code.** The schema is the most durable, hardest-to-change part — design its integrity deliberately and early.
- **The schema is a contract; constraints are guarantees.** Let the database enforce integrity (`NOT NULL`/`UNIQUE`/`FK`/`CHECK`), not application hope. This is "make illegal states unrepresentable" (Module 04) at the data layer.
- **Transactions protect invariants.** Multi-step financial writes are all-or-nothing.
- **Normalize for integrity; denormalize deliberately and measure.**
- **The right store for the job.** Relational core, document where flexible, cache for hot reads — by access pattern.
- **Measure first** (Module 03 carry): read the query plan before optimizing; cache what's actually hot.

## How each lesson works
1. **Read the ticket and the deep dive.**
2. **Do the lab.** Build it, **predict** the count / rejection / plan, then verify against the real engine.
3. **Investigate** — push from "it runs" to "I can show the constraint rejecting bad data, the transaction rolling back with money conserved, the plan flipping from SCAN to SEARCH with a measured speedup."
4. **Run the AI exercise** — draft → verify → log, deliberately.
5. **Submit the assignment** and **update your notebook.**
6. **Check the solution** to validate your reasoning — after you've done the work.

Track progress in `dashboard.html`.

## What every assignment must include
- **What you built** and *why this design* — which constraints enforce what, the normal form reached, what's atomic, what store and why, the cache's TTL/invalidation.
- **Evidence:** query results and the actual constraint-rejection errors; `EXPLAIN QUERY PLAN` before/after; a proven transaction rollback; `tsc` results for typed models; before/after timings.
- **The fix at the cause** — a constraint, a transaction, an index — money as cents; `IS NULL`; FKs on.
- **AI-usage log:** draft → verify → log.
- **Clean commits** (Module 02 habits).

## Using AI responsibly
AI drafts fast and confidently, and is sometimes wrong in ways that are *expensive* on a data layer — unconstrained columns, money as floats, non-atomic transfers, missing cache invalidation. You have concrete verifiers: run the query, read the plan, type-check, measure. `resources/ai-workflow-guide.md` maps the failure modes.

## The standard
A schema whose constraints you didn't test isn't trusted; a "faster" query without a before/after isn't proven; an index you didn't confirm in the plan may be unused. The database, the planner, the compiler, and the measurements are the arbiters — not confidence. Data outlives code: persistence mistakes are the most expensive to undo.

## How you're graded
Against `ASSESSMENT_RUBRIC.md` — on relational design, transactions, polyglot/caching choices, query optimization, and judgment, with evidence. A schema that "works" but stores money as floats, lets bad data in, or claims a speedup it never measured scores poorly regardless of the happy path.
