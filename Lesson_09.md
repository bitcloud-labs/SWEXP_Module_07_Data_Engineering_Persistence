# Lesson 09 — Project Forge Data Platform

> **Role:** Data Platform Engineer · **Competency:** Production Data Platform · **Track:** CAP · **Est. time:** 16–20 hours

---

## 🎫 Engineering Ticket

```
EPIC:        FORGE-9500
TITLE:       Ship the production Project Forge data platform
PRIORITY:    P1 — module capstone
TYPE:        Epic (integrative)
DESCRIPTION: You own the persistence layer behind the Forge backend (Module 06).
             Integrate everything: a normalized, constrained relational schema for
             the transactional core; type-safe access and versioned migrations;
             transactions protecting financial invariants; a document store for
             flexible data; a cache for hot reads; and measured, indexed queries.
             Ship a coherent data platform and a report that proves each quality
             bar with evidence.

ACCEPTANCE CRITERIA: (full mapping in assignments/capstone-brief.md)
  - Normalized (≥3NF) relational schema with PK/FK/NOT NULL/UNIQUE/CHECK enforcing integrity
  - Type-safe data access with versioned, ordered migrations
  - Multi-step financial writes wrapped in transactions; invariants survive failure
  - A justified polyglot choice (document store) for flexible data; core stays relational
  - Caching for hot reads with TTL, invalidation on write, and stampede protection
  - Slow queries diagnosed via the planner, indexed, and proven faster by measurement
  - A data-platform report proves each bar with reproducible evidence
```

## 🏢 Business Context

This is the job: own the layer that *remembers* — correctly, durably, and fast — for a real product. Shipping a data platform is an exercise in integration and judgment: the schema, the access layer, the transactions, the polyglot choices, the cache, and the indexes all interact, and integrity and performance can't be bolted on at the end. The persistence layer outlives the code on top of it, so the decisions you make here are the ones the business lives with longest. Any one technique is straightforward; composing them into a platform you'd trust with the company's data is the skill.

## 🎯 Learning Objectives

Integrate every module competency into a shippable data platform: a normalized, constrained relational core; type-safe access with versioned migrations; transactions protecting invariants; a justified document store for flexible data; caching for hot reads; and measured, indexed queries — all documented with reproducible evidence.

## 📚 Technical Deep Dive

No new concepts — the capstone tests **integration, data modeling, and judgment.** The full specification, the platform scope, the recommended build order, and the acceptance-criteria → rubric mapping live in **`assignments/capstone-brief.md`**; read it first and trace each criterion to the evidence you'll produce.

A sound build order (detailed in the brief):

1. **Schema + integrity** — normalized (≥3NF) relational core with PK/FK/`NOT NULL`/`UNIQUE`/`CHECK` (Lessons 2, 3).
2. **Access + migrations** — type-safe access; versioned, ordered migrations as the source of truth (Lesson 4).
3. **Transactions** — wrap multi-step financial writes; prove invariants survive failure (Lesson 5).
4. **Polyglot** — a justified document store for the flexible data; keep the transactional core relational (Lesson 6).
5. **Caching** — cache-aside with TTL, invalidation on write, stampede protection for hot reads (Lesson 7).
6. **Optimization & report** — diagnose slow queries with the planner, index, measure the speedup; assemble the report (Lesson 8).

Keep it integrity-clean and the queries measured throughout; build in small, verified increments.

## 🧪 Hands-on Labs

The capstone *is* the lab. The schema, the seeded data, the transactions, and the slow queries reuse the earlier lab generators (real `node:sqlite` for SQL/constraints/transactions/indexing; typed models and pure-logic tests for the ORM/document/cache pieces), so you ship a real platform and the evidence is reproducible.

## 🔍 Engineering Investigation

Investigation is the deliverable. The data-platform report must show, with evidence: the normalized schema with each integrity constraint rejecting the bad data it prevents; type-safe access + ordered migrations producing the expected schema; a financial transaction rolling back on failure with money conserved; the polyglot decision with access-pattern justification; the cache avoiding repeated loads and staying fresh on write; and a slow query's plan (SCAN) → index → plan (SEARCH USING INDEX) with a before/after timing. End with a "data integrity & performance" summary: what each bar guarantees and how you verified it.

## 🤖 AI Engineering Exercise

Use AI throughout as a professional would — to draft a schema, a migration, a query, a cache function — **but every use follows draft → verify (run the query / check the plan / test the constraint / measure) → log.** Maintain an AI-usage log. The recurring failures to catch: unconstrained columns, money as floats, non-atomic financial writes, over-applying NoSQL, missing cache invalidation, and unmeasured/blanket indexing. The database, the planner, and the measurements are the arbiters.

## 📝 Assignment

Ship the Forge data platform per `assignments/capstone-brief.md`, using `assignments/capstone-submission-template.md`. Your submission is the working, integrity-clean platform plus a **data-platform report** proving each quality bar with evidence, and the engineering notebook (including the AI-usage log).

## 🚀 Stretch Goal

Go beyond the brief in one production-grade way a real team would value — e.g. a tested backfill/data migration, a read replica or partitioning plan for scale, a backup/restore + point-in-time-recovery runbook, or query-performance monitoring with alerts — and justify it with evidence.

## ✅ Definition of Done

- [ ] Normalized (≥3NF) relational core with integrity constraints (each rejecting its bad data)
- [ ] Type-safe access; versioned, ordered migrations producing the expected schema
- [ ] Financial multi-step writes in transactions; invariants survive failure (rollback proven)
- [ ] Justified document store for flexible data; transactional core stays relational
- [ ] Caching: TTL, invalidation on write, stampede protection (no stale reads)
- [ ] Slow query diagnosed (SCAN) → indexed (SEARCH USING INDEX) → measured speedup
- [ ] Data-platform report + notebook + AI log complete and reproducible

## 🪞 Reflection

Which integration decision had the widest blast radius across the platform? Where did an integrity or performance bar force a change you'd have skipped under time pressure — and why was building it in cheaper than living with the data damage later?
