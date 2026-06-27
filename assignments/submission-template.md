# Lesson NN Submission — [Your Name]

**Ticket:** [e.g. SCHEMA-2001] · **Date:** [date] · **Lesson:** [title]

## 1. Goal / Definition of Done
What the ticket asked; the acceptance criteria you met.

## 2. What I built
The schema / queries / migrations / transactions / document models / cache, and *why this design*. Note key decisions: which constraints enforce what, the normal form reached, what's atomic, what store and why, the cache's TTL/invalidation.

```sql
-- the key schema / query
```

## 3. Evidence
- **Queries run:** results, counts, and the actual constraint-rejection errors.
- **Plans:** `EXPLAIN QUERY PLAN` before/after (SCAN → SEARCH USING INDEX).
- **Transactions:** rollback proven on failure; money conserved.
- **Type-check:** `tsc --noEmit` for typed models/queries (wrong field = error).
- **Measurements:** before/after timings for any performance change.

## 4. Fix at the cause
What you changed and why it addresses the cause (a constraint, a transaction, an index) — money as cents; `IS NULL`; FKs on.

## 5. AI-usage log
| Asked | AI suggested | Verified (run/plan/type-check/measure) | Outcome |
|-------|-------------|-----------------------------------------|---------|
| | | | accepted / corrected because… |

## 6. Reflection
What this taught you; where an integrity or performance bar caught something; what you'd model differently.

---
**Checklist:** [ ] constraints enforce integrity · [ ] illegal states unrepresentable · [ ] transactions protect invariants · [ ] right store chosen · [ ] measured before optimizing · [ ] AI output verified · [ ] commits clean
