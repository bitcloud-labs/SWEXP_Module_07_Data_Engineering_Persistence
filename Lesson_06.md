# Lesson 06 — Product Wants Flexible Data

> **Role:** Data Platform Engineer · **Competency:** MongoDB & NoSQL Decision Making · **Track:** NOSQL · **Est. time:** 3–4 hours

---

## 🎫 Engineering Ticket

```
TICKET:      NOSQL-4001
TITLE:       Product wants per-customer custom fields the rigid schema can't hold
PRIORITY:    P2
TYPE:        Architecture / Decision
DESCRIPTION: Product wants flexible, evolving "profile" data — arbitrary attributes
             that vary per customer and change often — plus an activity feed of
             semi-structured events. Decide where this belongs: extend the
             relational schema, or use a document store (MongoDB). Make the call
             based on access patterns and shape, model it, and justify the trade-offs.

ACCEPTANCE CRITERIA:
  - A reasoned decision: relational vs document, driven by access patterns
  - Document shapes modeled with a deliberate embed-vs-reference choice
  - The trade-offs stated (flexibility vs integrity/joins/consistency)
  - Core transactional data stays where it belongs (not everything moves to NoSQL)
```

## 🏢 Business Context

"Use the right store for the job" is a senior decision, not a religion. Relational databases are unbeaten for structured, related, transactional data with integrity (orders, money) — which is exactly why Forge's core stays there. But some data is genuinely document-shaped: flexible, nested, schema-varying, read as a whole (a customer profile with arbitrary fields, an activity feed). Forcing that into rigid tables fights the model; forcing orders/money into a document store throws away transactions and integrity. The skill is choosing per-workload by *access pattern*, and knowing the trade-offs you're accepting.

## 🎯 Learning Objectives

- Decide relational vs document based on data shape and access patterns
- Model document data with a deliberate embed-vs-reference choice
- State the trade-offs (flexible schema vs joins/integrity/consistency)
- Keep transactional core data relational; use NoSQL where it fits

## 📚 Technical Deep Dive

**Relational vs document — match the model to the data.**
| Use relational when… | Use a document store when… |
|----------------------|----------------------------|
| structured, related data | flexible / schema-varying data |
| strong integrity & transactions (money) | reads/writes whole self-contained objects |
| many cross-entity queries (joins) | nested data read together |
| the shape is stable | the shape evolves rapidly per record |

Forge's **orders/money/customers stay relational** (integrity, transactions). The **flexible profile and activity feed** are good document candidates.

**Documents are self-contained JSON-ish objects:**
```js
// customer_profile document — flexible, nested, read as a whole
{ _id: "cust_1", displayName: "Ada",
  preferences: { theme: "dark", newsletter: true },
  customFields: { tier: "gold", referralSource: "conf-2024" },   // varies per customer
  addresses: [ { label: "home", city: "Boston" } ] }             // embedded
```

**Embed vs reference — the core modeling decision:**
- **Embed** data that's read together and owned by the parent (addresses inside a profile): one read, no join, but the document grows and embedded copies can duplicate.
- **Reference** data shared across documents or unbounded (don't embed all of a customer's orders into the customer): keep them separate and store an id.
Rule of thumb: embed what you read together and that the parent owns; reference what's shared, large, or unbounded.

**The trade-offs you accept with NoSQL.** Flexible schema and single-read locality, *in exchange for* weaker cross-document integrity (no foreign keys), application-managed consistency, and harder ad-hoc joins. Document stores have added transactions, but the relational model is still the stronger guarantee for money. Choose with eyes open.

**Polyglot persistence.** A mature system uses several stores — relational for the transactional core, a document store for flexible data, a cache for hot reads (Lesson 7) — each where it's strongest. The cost is operational complexity and keeping stores consistent; justify each store you add.

### Common gotchas
- "MongoDB is web-scale, move everything" — losing transactions/integrity for data that needed them.
- Embedding unbounded data (all orders inside a customer) → ever-growing documents.
- Referencing data you always read together → an N+1 of lookups a single embed would avoid.
- Modeling a document store like tables (one collection per "table" with references everywhere) — neither fish nor fowl.

## 🧪 Hands-on Labs

Work through **`labs/lab-06-nosql.md`**. You'll classify several Forge data sets (orders, profiles, activity feed, payments) as relational vs document with a justification, model the profile/feed as typed document shapes, and make explicit embed-vs-reference choices. The document types are **type-checked** (`tsc`), and the access-pattern logic (e.g. "read the profile in one fetch", "references resolve") is verified with Node tests — no Mongo server needed; the lesson is the *decision* and the *model*.

## 🔍 Engineering Investigation

For each data set, write down the access pattern (how it's read and written, how often the shape changes) and the store you'd choose with the reason. For the profile, show one read returning the whole embedded object; for the feed, show why references (not embedding everything) keep documents bounded. Defend keeping orders/payments relational.

## 🤖 AI Engineering Exercise

Ask an AI "should this use MongoDB?" for a few data sets. **Verify** the recommendation follows from the access pattern (not hype), keeps transactional/money data relational, and makes a sound embed-vs-reference call. **Log** where the AI over-applied NoSQL (or under-applied it) and your reasoning.

## 📝 Assignment

Submit: the relational-vs-document decision per data set with access-pattern justification, the typed document models for the profile and feed with embed-vs-reference choices, the trade-offs accepted, and a defense of what stays relational.

## 🚀 Stretch Goal

Take one document model and show how a poorly chosen embed (unbounded growth) or reference (read amplification) would hurt at scale, and the redesign that fixes it.

## ✅ Definition of Done

- [ ] Relational-vs-document decided per data set by access pattern
- [ ] Document shapes modeled with deliberate embed-vs-reference choices
- [ ] Trade-offs (flexibility vs integrity/joins/consistency) stated
- [ ] Transactional core kept relational; NoSQL used where it fits
- [ ] Document types check; access-pattern logic tested

## 🪞 Reflection

Which data set was the closest call, and what tipped it? What did you decline to move to NoSQL, and why was keeping it relational the senior choice?
