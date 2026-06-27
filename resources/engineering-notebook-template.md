# Engineering Notebook — Template

Your professional record. One entry per lesson/lab. Evidence is query output, constraint rejections, query plans, and before/after measurements.

---

## [Date] — Lesson NN: [Title] (TICKET-ID)

### Ticket / goal
What was asked; the acceptance criteria / Definition of Done.

### What I built
The schema / queries / migrations / transactions / document models / cache, and the key decisions — which constraints enforce what, why this normal form, what's atomic, what store and why, what's cached and its TTL/invalidation. *Why* this design.

### Evidence
- **Queries run:** results, counts, constraint rejections (the actual errors).
- **Plans:** `EXPLAIN QUERY PLAN` before/after (SCAN → SEARCH USING INDEX).
- **Transactions:** rollback proven; money conserved.
- **Type-check:** `tsc --noEmit` for typed models/queries (wrong field = error).
- **Measurements:** before/after timings for any performance change.

### Fixes
What I changed and why it addresses the cause (a constraint, a transaction, an index) — not a workaround. Money as cents; `IS NULL`; FKs on.

### AI usage log
- Asked: …
- AI suggested: …
- Verified: ran the query / read the plan / type-checked / measured → …
- Outcome: accepted / corrected because …

### Reflection
What this taught me; where an integrity or performance bar caught something; what I'd model differently.

---

**Standards:** data outlives code; the schema is a contract / constraints are guarantees; make illegal states unrepresentable; transactions protect invariants; normalize for integrity, denormalize deliberately + measure; the right store for the job; measure first; **draft → verify → log** for AI.
