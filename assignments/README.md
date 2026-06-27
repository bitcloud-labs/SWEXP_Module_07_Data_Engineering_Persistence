# Assignments — Data Engineering & Persistence

Each lesson has an assignment described in its `Lesson_NN.md`. Submit every one using `submission-template.md`, and back every claim with evidence — real query output, constraint rejections, query plans, type-checks, and before/after measurements.

| File | Purpose |
|------|---------|
| `submission-template.md` | per-lesson submission format |
| `capstone-brief.md` | the full FORGE-9500 data-platform specification |
| `capstone-submission-template.md` | the capstone data-platform-report format |

## What every submission must include
- **What you built** and *why this design* — which constraints enforce what, why this normal form, what's atomic, what store and why, what's cached with what TTL/invalidation.
- **Evidence:** query results and constraint rejections (the actual errors); `EXPLAIN QUERY PLAN` before/after; a proven transaction rollback; `tsc` results for typed models; before/after timings.
- **The fix at the cause** — a constraint, a transaction, an index — money as cents, `IS NULL`, FKs on.
- **AI-usage log:** draft → verify (run the query / check the plan / test the constraint / measure) → log.
- **Clean commits** (your Module 02 Git skills apply).

## Grading
Against `../ASSESSMENT_RUBRIC.md`. The recurring standard: **data outlives code; the schema is a contract and constraints are guarantees; make illegal states unrepresentable; transactions protect invariants; normalize for integrity, denormalize deliberately and measure; the right store for the job; measure first.**
