# SQL Query Plan Reference

The query plan is the database telling you *how* it will run a query. Read it before optimizing.

## How to get it
```sql
EXPLAIN QUERY PLAN <your query>;       -- SQLite
EXPLAIN ANALYZE <your query>;          -- PostgreSQL (also runs it + times it)
```

## What the lines mean (SQLite)
| Plan line | Meaning | Good/Bad |
|-----------|---------|----------|
| `SCAN <table>` | full table scan — reads every row | bad on large tables |
| `SEARCH <table> USING INDEX <name> (col=?)` | index lookup — jumps to matches | good |
| `SEARCH ... USING INTEGER PRIMARY KEY` | primary-key lookup | good |
| `USE TEMP B-TREE FOR ORDER BY` | sorting in memory (no usable index for the sort) | consider an index |

## PostgreSQL equivalents
| Postgres | Means |
|----------|-------|
| `Seq Scan` | full table scan (= SQLite `SCAN`) |
| `Index Scan` / `Index Only Scan` | index used (the latter is "covering") |
| `Bitmap Heap Scan` | index → many rows |
| `Nested Loop` / `Hash Join` / `Merge Join` | join strategies |

## The workflow
1. `EXPLAIN` the slow query → see the `SCAN`/`Seq Scan`.
2. Add an index on the filtered/joined/sorted column.
3. `EXPLAIN` again → confirm `SEARCH ... USING INDEX` / `Index Scan`.
4. **Measure** wall-clock before/after — the plan change plus the time drop is your evidence.

## Why a plan can ignore your index
Function on the column (`WHERE col + 0 = ?`), wrong composite-column order, low selectivity, or a `LIKE '%x'` leading wildcard. The plan still says `SCAN` — that's the tell.
