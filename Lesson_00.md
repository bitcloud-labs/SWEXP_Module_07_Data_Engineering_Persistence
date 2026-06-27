# Lesson 00 — Welcome to the Data Engineering Team

> **Role:** Data Platform Engineer · **Competency:** Data Engineering Orientation · **Track:** DATA · **Est. time:** 2–3 hours

---

## 🎫 Engineering Ticket

```
TICKET:      DATA-1000
TITLE:       Onboard to the Project Forge data platform
PRIORITY:    P1 — blocks all persistence work
TYPE:        Onboarding
ASSIGNEE:    You (Data Platform Engineer)
DESCRIPTION: The Forge backend (Module 06) stores data behind a repository
             interface backed by an in-memory store. The data is now real and must
             survive restarts, enforce its own integrity, and stay fast as it grows.
             Set up the toolchain, understand why the persistence layer is the most
             durable part of the system, and run your first real query against a
             real database engine.

ACCEPTANCE CRITERIA:
  - A real SQL database runs locally; you can create a table and query it
  - You can explain why "data outlives code" changes how you design
  - You can describe the persistence concerns this module covers
  - Your engineering notebook has a dated first entry
```

## 🏢 Business Context

Code gets rewritten; data is forever. You can rewrite the Forge backend in a new framework next year, but the customer and order data must survive that migration intact — which means the *persistence layer* is the most consequential, hardest-to-change part of the system. A bug in a request handler affects one request; a bad schema or a lost transaction corrupts data permanently. This module is about designing systems that remember: correctly, durably, and fast.

## 🎯 Learning Objectives

- Set up a real SQL database locally and run a query
- Explain why "data outlives code" raises the stakes on schema design
- Describe the module's arc (SQL → schema → normalization → ORM → transactions → NoSQL → caching → optimization)
- Connect the data layer to the Module 06 repository it sits behind

## 📚 Technical Deep Dive

**Persistence is where correctness becomes permanent.** A database does three things an in-memory store can't: it *durably* survives restarts and crashes, it *enforces integrity* (so bad data can't get in), and it *answers questions fast* at scale (indexes, query planning). Each is a topic in this module.

**A first real query.** You'll use a real SQL engine (this environment ships `node:sqlite`; the concepts are identical in PostgreSQL, the production target):

```js
import { DatabaseSync } from 'node:sqlite';
const db = new DatabaseSync(':memory:');
db.exec(`CREATE TABLE customer (id INTEGER PRIMARY KEY, email TEXT NOT NULL UNIQUE)`);
db.prepare('INSERT INTO customer (email) VALUES (?)').run('ada@forge.dev');
const rows = db.prepare('SELECT * FROM customer').all();
console.log(rows);   // [ { id: 1, email: 'ada@forge.dev' } ]
```

**SQLite vs PostgreSQL.** SQLite is a real relational engine — tables, constraints, transactions, indexes, query plans — perfect for learning and for verifying the *semantics*. PostgreSQL is the production target with more types, concurrency, and scale. The SQL and the design principles you learn transfer directly; where they differ, the lessons call it out.

**Where this sits.** Module 06's repository interface (`OrderRepository`) had an in-memory implementation. This module builds the *real* implementation behind that interface — so the backend's clean architecture pays off: swapping in a database doesn't touch the services.

**The module arc.** Investigate data with SQL → design a schema with constraints → normalize to remove duplication → use an ORM (Prisma) with migrations → protect invariants with transactions → choose document stores where they fit → cache hot reads → optimize slow queries with indexes → ship the platform.

### Common gotchas
- Treating the database as a dumb bucket the app validates — the database should enforce its own integrity.
- Designing the schema last/in a hurry — it's the hardest thing to change later.
- Assuming "it works on my data" scales — performance is a first-class concern here.

## 🧪 Hands-on Labs

Work through **`labs/lab-00-setup.md`**: stand up a real SQL database, create a `customer` table, insert and query rows, and confirm a `UNIQUE` constraint rejects a duplicate — your first taste of the database enforcing its own integrity.

## 🔍 Engineering Investigation

Create the `customer` table, insert a row, then insert a duplicate email and observe the database *reject* it. Record the error. In your notebook, contrast this with the Module 06 in-memory store, which would have happily accepted the duplicate — what did the database guarantee that application code can't?

## 🤖 AI Engineering Exercise

Ask an AI to "create a customers table." **Draft** it, then **verify**: does it run, and does it declare integrity constraints (a primary key, `NOT NULL`, `UNIQUE`) or just loose columns? **Log** what you kept and corrected. The loop all module: **draft → verify (run the query / check the plan / test the constraint / measure) → log.**

## 📝 Assignment

1. Stand up the database; paste `node --version` and a real query result.
2. Complete the lab; include the rows returned and the duplicate-rejected error.
3. Write a 5–8 sentence explainer: "why does data outlive code, and how does that change schema design?"
4. Commit your notebook.

## 🚀 Stretch Goal

Add a second table (`order`) with a foreign key to `customer`, insert a row referencing a non-existent customer, and observe the foreign-key rejection. You'll formalize this in Lesson 2.

## ✅ Definition of Done

- [ ] A real SQL database runs; a table is created and queried
- [ ] A `UNIQUE` constraint rejects a duplicate (recorded)
- [ ] "Data outlives code" explainer written
- [ ] Notebook committed

## 🪞 Reflection

What can a database guarantee that application code never can? Where do you expect "the schema is the hardest thing to change" to matter most as Forge grows?
