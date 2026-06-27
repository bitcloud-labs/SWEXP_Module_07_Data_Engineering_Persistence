# Data Setup Guide

## A real SQL database, no server needed
This environment ships `node:sqlite` — a real relational engine (tables, constraints, transactions, indexes, query plans). The SQL and design principles transfer directly to **PostgreSQL**, the production target.

```js
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');     // or a file path to persist
db.exec(`CREATE TABLE customer (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE)`);
db.prepare('INSERT INTO customer (email) VALUES (?)').run('ada@forge.dev');
const rows = db.prepare('SELECT * FROM customer').all();
```
Run with `node file.mjs`. Some Node versions require `node --experimental-sqlite file.mjs`; it prints a harmless experimental warning.

## The API you'll use
| Call | Does |
|------|------|
| `db.exec(sql)` | run statements (DDL, BEGIN/COMMIT) |
| `db.prepare(sql).run(...params)` | execute; returns `{ changes }` |
| `db.prepare(sql).get(...params)` | first row |
| `db.prepare(sql).all(...params)` | all rows |
| `EXPLAIN QUERY PLAN <sql>` | the query plan (SCAN vs SEARCH) |

## Two things SQLite needs explicitly
- **Foreign keys are OFF by default:** `db.exec('PRAGMA foreign_keys = ON')` before relying on FK enforcement.
- **Transactions:** `db.exec('BEGIN')` … `COMMIT` / `ROLLBACK`.

## The verify loop
| Tool | Verifies |
|------|----------|
| run the query | schema, constraints, joins, transactions (real rejections/rollback) |
| `EXPLAIN QUERY PLAN` | whether an index is used (SCAN → SEARCH) |
| `tsc --noEmit` | typed models / typed query results |
| `node file.mjs` (`node:assert`) | caching logic, NoSQL decisions, migration ordering |

## Gotchas
- Money as integer **cents**, never floats.
- `IS NULL`, never `= NULL`.
- `tsc file.ts` ignores `tsconfig.json` — use `tsc --noEmit -p`.
