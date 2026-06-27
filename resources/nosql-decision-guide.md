# NoSQL Decision Guide

## Choose by access pattern, not hype
| Relational when… | Document when… |
|------------------|----------------|
| structured, related data | flexible / schema-varying data |
| strong integrity & transactions (money) | reads/writes whole self-contained objects |
| many cross-entity queries (joins) | nested data read together |
| stable shape | shape evolves rapidly per record |

Forge's **orders/payments/customers stay relational** (integrity + transactions). The **flexible profile and activity feed** are document candidates.

## Embed vs reference — the core modeling call
- **Embed** data the parent owns, read together, and bounded (addresses inside a profile): one read, no join.
- **Reference** data that's shared, large, or unbounded (don't embed all of a customer's orders/events): store an id.

Rule of thumb: embed what you read together and own; reference what's shared or unbounded.

```js
// profile — embedded, read whole
{ _id:'cust_1', preferences:{theme:'dark'}, customFields:{tier:'gold'}, addresses:[{label:'home',city:'Boston'}] }
// activity event — references the customer (unbounded stream)
{ _id:'e1', customerId:'cust_1', type:'login', at:'...' }
```

## The trade-offs you accept with NoSQL
Flexible schema + single-read locality, *in exchange for* weaker cross-document integrity (no FKs), application-managed consistency, and harder ad-hoc joins. Document stores added transactions, but relational is still the stronger guarantee for money.

## Polyglot persistence
A mature system uses several stores — relational core, document store for flexible data, cache for hot reads — each where it's strongest. The cost is operational complexity and keeping stores consistent; justify every store you add.

## Gotchas
- "Move everything to NoSQL" (losing transactions/integrity).
- Embedding unbounded data; referencing data you always read together.
- Modeling a document store exactly like relational tables.
