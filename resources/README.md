# Resources — Data Engineering & Persistence

Working references to keep open while you build the Forge data platform. Quick-reference cheatsheets and playbooks, not reading assignments.

| Resource | Use it for |
|----------|-----------|
| `data-setup-guide.md` | a real SQL database via node:sqlite; the verify loop |
| `sql-reference.md` | SELECT/JOIN/GROUP BY/aggregates; the NULL trap |
| `schema-design-guide.md` | types, keys, FKs, NOT NULL/UNIQUE/CHECK |
| `normalization-guide.md` | anomalies, 1NF/2NF/3NF, deliberate denormalization |
| `prisma-orm-guide.md` | schema-as-source, ordered migrations, type-safe queries |
| `transactions-acid-guide.md` | atomicity, ACID, isolation, lost-update prevention |
| `nosql-decision-guide.md` | relational-vs-document, embed-vs-reference, polyglot |
| `caching-guide.md` | cache-aside, TTL, invalidation, stampede |
| `query-optimization-guide.md` | EXPLAIN, indexes, write cost, measuring |
| `sql-query-plan-reference.md` | reading EXPLAIN QUERY PLAN (SCAN vs SEARCH) |
| `data-modeling-guide.md` | relationships, money-as-cents, keys, choosing a store |
| `ai-workflow-guide.md` | draft → verify (run/plan/test/measure) → log |
| `engineering-notebook-template.md` | the notebook structure you submit |

**Threads through all of them:** data outlives code; the schema is a contract and constraints are guarantees; make illegal states unrepresentable; transactions protect invariants; normalize for integrity, denormalize deliberately and measure; the right store for the job; measure first.
