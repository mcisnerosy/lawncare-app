# Technical Scope of Work: Lawn Care Business Management App

**Project type:** Personal full stack engineering project (teaching build)
**Purpose:** Replace ad hoc tracking (memory, cash/Venmo, no calendar) for a real lawn care business with a working system, while deliberately practicing core backend engineering concepts.

---

## 1. Problem Statement

The business currently has no system for:
- Tracking which clients exist, their properties, and contact info
- Scheduling recurring or one-off mowing jobs
- Recording payments (cash or Venmo) against specific jobs
- Letting clients see upcoming appointments or request new ones without a phone call or text

This creates real risk: missed appointments, forgotten payments, and no record if a dispute comes up.

---

## 2. Goals

1. Build a working tool the business can actually use day to day.
2. Use the build as a vehicle to get real depth on backend fundamentals: database design, auth, API design, security, transactions/concurrency, testing, caching, Docker, observability, and sensitive data handling.
3. Avoid shallow, tutorial-level implementations. Each concept should be implemented in a way that can be explained and defended, not just present.

---

## 3. Phases

### Phase 1: Core Data Model and Admin CRUD
**Deliverable:** Working backend with database, migrations, and basic admin-only API.

- Schema: clients, properties (a client can have multiple), jobs (linked to a property, with status and recurrence), payments (linked to a job, method = cash/Venmo, amount, date)
- Migrations set up from day one (no hand-editing the database)
- Basic CRUD API for clients, properties, jobs, payments
- Single admin user (your dad), simple auth (username/password, hashed)

**Concepts covered:** database design, migrations, basic auth, API design fundamentals

---

### Phase 2: Scheduling Logic and Admin UI
**Deliverable:** Usable calendar/list view for the admin to manage jobs.

- Recurring job logic (weekly/biweekly mowing schedules)
- Mark jobs complete, mark payments received
- Basic frontend (calendar or list view of upcoming/past jobs)
- Unit tests on scheduling logic (recurrence generation, conflict detection)
- Internationalization (i18n) built in from the start, defaulting the admin UI to Spanish since that's the primary user's language. Text lives in language resource files (.resx in ASP.NET Core, or a JSON-based i18n library on the React side), not hardcoded strings, so screens stay translatable as features get added. Also covers locale-correct date/number formatting (Intl.DateTimeFormat/Intl.NumberFormat or .NET CultureInfo), not just word-for-word translation.

**Concepts covered:** business logic separation, testing fundamentals, internationalization

---

### Phase 3: Security and Sensitive Data Handling
**Deliverable:** Hardened backend, ready to expose beyond just the admin.

- Input validation and sanitization on all endpoints
- Rate limiting on auth and any public-facing endpoints
- Secrets management (env vars, never hardcoded)
- Identify sensitive fields (client addresses, contact info, payment records) and apply encryption at rest where it matters
- TLS in transit (deployment-level)

**Concepts covered:** security fundamentals, sensitive data handling

---

### Phase 4: Client-Facing Portal
**Deliverable:** Clients can log in and view their own jobs and history; can request new appointments.

- Client accounts, separate from admin (real authorization, not just authentication)
- Clients can only ever see their own data (authorization checks at the data access layer, not just the UI)
- Appointment request flow: client requests a slot, system checks for conflicts
- **This is where concurrency becomes real**: two clients requesting the same time slot must be handled correctly (database-level locking or unique constraints, not just app-level checks)
- Transaction handling: a confirmed booking + schedule update must succeed or fail together

**Concepts covered:** RBAC/authorization, concurrency, transactions

---

### Phase 5: Performance, Observability, and Deployment
**Deliverable:** Production-style deployment with monitoring.

- Caching for read-heavy views (e.g. availability lookups, client job history)
- Structured logging (not print statements), basic error tracking
- Dockerized app, with separate config for local/staging environments
- Staging environment that mirrors production config without using real client data

**Concepts covered:** caching, observability, Docker, environment management

---

## 4. Explicitly Out of Scope (for now)

- Payment processing integration (Venmo/Stripe API) — payments are recorded, not processed, in this version
- Multi-tenant support (multiple lawn care businesses on one instance)
- Mobile app (web-responsive only)
- Distributed tracing, feature flags, audit logging — backlog for a future iteration if the project grows

---

## 5. Tech Stack

- **Backend:** ASP.NET Core (C#), chosen to build directly on current internship experience with .NET/Azure rather than splitting attention across a second ecosystem
- **ORM/Migrations:** Entity Framework Core
- **Database:** PostgreSQL (kept rather than SQL Server so the project isn't locked entirely into a Microsoft-only stack)
- **Auth:** ASP.NET Core Identity as the base, with auth/RBAC decisions documented and explained rather than treated as a black box
- **Frontend:** React, consistent with existing skills
- **Deployment:** Docker, staging environment before any production exposure; Azure as the natural deployment target given the stack

---

## 6. Decisions Log

- **Payments are recorded, not processed.** The app tracks that a payment happened (cash or Venmo, received outside the app) rather than integrating real payment processing. Real payment integration (webhooks, idempotency on retries, compliance concerns) is a deep scope on its own, and a broken payment flow on a portfolio project is a worse signal than not having one. A stretch goal, not required, would be a Stripe test-mode integration later to touch webhooks/idempotency without real money or compliance exposure.
- **Phase 4 (client-facing portal) is a hard requirement**, not a stretch goal, since it's the phase that carries the concurrency and authorization story for this project.

---

## 7. Open Questions / Status

1. ~~Hosting target for the live version~~ — Resolved: not going live yet. Stays a local/portfolio project for now. If shown to the client (your dad) and he's interested in real use, hosting will be revisited at that point.
