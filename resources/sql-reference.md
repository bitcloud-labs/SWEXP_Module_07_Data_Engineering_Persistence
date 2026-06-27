# SQL Reference

## SELECT is a question
```sql
SELECT id, email FROM customer WHERE email IS NOT NULL ORDER BY id LIMIT 10;
```

## Filtering
| Want | Use |
|------|-----|
| equality / range | `WHERE total_cents >= 1000` |
| set membership | `WHERE status IN ('paid','shipped')` |
| pattern | `WHERE email LIKE '%@forge.dev'` |
| **null check** | `WHERE email IS NULL` / `IS NOT NULL` |

**The NULL trap:** `= NULL` is *never* true (NULL = unknown). Always `IS NULL` / `IS NOT NULL`.

## Aggregation
```sql
SELECT customer_id, count(*) AS orders, SUM(total_cents) AS cents
FROM "order"
GROUP BY customer_id
HAVING SUM(total_cents) > 10000;     -- HAVING filters groups; WHERE filters rows
```
Common aggregates: `count`, `sum`, `avg`, `min`, `max`. Non-aggregated SELECT columns must appear in `GROUP BY`.

## Joins
```sql
SELECT o.id, c.email
FROM "order" o
JOIN customer c ON c.id = o.customer_id;          -- inner: matched rows only
```
**Find what's missing** with a LEFT JOIN:
```sql
SELECT o.id FROM "order" o
LEFT JOIN customer c ON c.id = o.customer_id
WHERE c.id IS NULL;                               -- orphaned orders
```

## Quantify problems
Each finding is a query returning a number — duplicates (`GROUP BY ... HAVING count(*)>1`), orphans (`LEFT JOIN ... IS NULL`), nulls (`IS NULL`).

## Beyond the basics
- **CTEs:** `WITH ranked AS (...) SELECT ...` for readable multi-step queries.
- **Window functions:** `ROW_NUMBER() OVER (PARTITION BY email ORDER BY id)` to pick which duplicate to keep.

## Gotchas
- `= NULL`; inner join hiding missing rows; `GROUP BY` mismatch; `SELECT *` in hot paths (Lesson 8).
