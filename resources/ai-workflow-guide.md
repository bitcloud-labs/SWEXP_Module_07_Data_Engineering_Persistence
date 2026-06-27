# AI Workflow Guide — Draft → Verify → Log

Data work gives you concrete verifiers: **run the query** (does the constraint reject it? does the transaction roll back?), **read the plan** (is the index used?), **type-check** (typed models/queries), and **measure** (before/after timing). Use them — don't take the AI's word, especially on integrity and money.

## The loop
1. **Draft.** Ask the AI for a schema, a query, a migration, a transaction, a cache function, a document model.
2. **Verify.**
   - **Run it** against the real engine — constraints reject bad data; transactions roll back; joins return the right counts.
   - **Read the plan** (`EXPLAIN QUERY PLAN`) — is the index actually used?
   - **Type-check** typed models/queries (`tsc --noEmit`).
   - **Measure** before/after for any performance claim.
3. **Log.** Record what you asked, what each verifier said, what you kept, what you overruled.

## Where AI most often goes wrong here
- Unconstrained columns (no `NOT NULL`/`UNIQUE`/FK/`CHECK`) — bad data walks in.
- **Money as floats** instead of integer cents.
- Non-atomic multi-step financial writes (the banking bug).
- Over-applying NoSQL (moving transactional/money data off relational).
- Missing **cache invalidation** on write (stale reads).
- **Blanket/unmeasured indexing**, or an index that doesn't match the query.
- `= NULL` instead of `IS NULL`; forgetting `PRAGMA foreign_keys = ON`.

## The golden rule
A schema whose constraints you didn't test isn't trusted; a "faster" query without a before/after isn't proven; an index you didn't confirm in the plan may be unused. The database, the planner, the compiler, and the measurements are the arbiters — not confidence. **Data outlives code**: a persistence mistake is the most expensive kind to undo.
