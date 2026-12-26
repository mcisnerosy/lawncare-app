# Lawn Care Business Management App — Project Overview

## What this is

A full stack business management app built for my dad's solo lawn care business. He currently runs everything from memory: no records of who paid what or when, no scheduling system beyond his own recollection, and no way to communicate with clients beyond texting. This app replaces all of that with a real system, clients, properties, jobs, and payments all tracked properly, with an admin side for him, a client portal for the people he mows for, and a public website.

## Why this project exists

This is, first and foremost, a **teaching project**. The real goal isn't just to end up with working software, it's to go deep enough into real backend engineering concepts that I can explain and defend every decision in an interview, not just list buzzwords I've technically touched. Every technology choice, every architectural decision, is made with "can I explain *why* this and not something else" as the bar, not "does this work."

That said, it's not a toy. If my dad ends up wanting to actually use it day to day, that's a real, welcome outcome, it's just not the primary reason the project exists.

## Who I am, for context

Computer Engineering student at Notre Dame, Class of 2027, currently interning as an AI Builder at Sharp Hue on a .NET/C#/Azure stack. My primary career target is football analytics (in-game decision modeling, win probability, player tracking), with software/AI engineering as a strong secondary path. This project exists as a full stack SWE credibility signal for recruiters and interviewers, proof of real engineering depth, separate from the football analytics portfolio work.

## The concepts this project is built to teach, in depth

Not just touched, actually understood well enough to defend:

1. **Database design and migrations** — modeling real relationships, evolving schema safely over time
2. **Authentication and authorization** — the difference between the two, real password hashing, token-based auth, and eventually role-based access control
3. **API design** — REST conventions, proper error shapes, input validation, and a genuinely organized codebase (folder-based separation of concerns, not just a pile of files)
4. **Security fundamentals** — SQL injection, XSS, CSRF, rate limiting, secrets management
5. **Transactions and concurrency** — race conditions, row locking, atomic multi-step operations (this is what Phase 4's client booking system is built to teach)
6. **Testing** — unit tests on real business logic, integration tests on the API, seeded test fixtures
7. **Caching** — a real use case with real invalidation, not just wiring up Redis for show
8. **Docker and staging environments** — containerization, environment separation
9. **Observability** — structured logging, basic error tracking
10. **Sensitive data handling** — encryption at rest vs. in transit, PII classification
11. **Internationalization (i18n)** — the admin UI defaults to Spanish, since that's my dad's primary language, with an English toggle for demos

## How the project is structured to teach

- **Explicit tech stack decisions, held for the whole project**, not revisited mid-build: ASP.NET Core (C#) on .NET, EF Core with PostgreSQL, ASP.NET Core Identity for auth, React for the frontend, Docker/Azure for eventual deployment. Each of these was chosen deliberately over real alternatives (documented in the running learning log), not defaulted into.
- **A single project, organized by folder**: `Controllers/`, `Dtos/`, `Models/`, `Data/`, `Services/`, `Helpers/`. Originally built as a 4-project Clean/Onion Architecture split (Domain, Application, Infrastructure, Api as separate projects, dependencies pointing only inward), then deliberately restructured to a single project partway through Phase 1. The tradeoff was made consciously: the multi-project split gave compiler-enforced layer boundaries and a stronger "I understand Clean Architecture" interview signal, at the cost of more ceremony than felt warranted at this project's scale. The single-project version trades that compiler enforcement for a simpler, more familiar structure, the separation of concerns is now a maintained convention rather than a physical guarantee. Full reasoning for both the original choice and the later change is in the learning log.
- **Every decision gets explained as it's made, in conversation**, not bolted on as an afterthought. A separate running document, `lawn-care-app-learning-log.md`, captures the reasoning and concept explanations as the project progresses, organized by section, and will eventually become a PDF. A companion `lawn-care-app-concepts-glossary.md` defines every SWE term encountered along the way, organized by phase, doubling as a standalone study reference.
- **Minimalism as a discipline, not a shortcut.** Code is meant to be minimal, every piece has to "earn its spot." No premature abstraction (interfaces, generic repositories, extra layers) until there's an actual proven need for it. This is itself a lesson: knowing when *not* to add structure is as much a skill as knowing how to add it. The move away from the 4-project split is itself an application of this principle, not an exception to it.

## The build phases

**Phase 1 — Core Data Model, CRUD, and Auth (complete).** Four entities (Clients, Properties, Jobs, Payments) with full migrations and tested CRUD, plus ASP.NET Core Identity and JWT-based authentication protecting every data endpoint.

**Phase 2 — Scheduling Logic and Admin UI (complete).** Real recurring-job scheduling logic (the first genuine business logic this project has needed), a basic admin frontend, unit tests on the scheduling logic, and i18n wired in with Spanish as the default.

**Phase 3 — Security and Sensitive Data Handling (complete).** Input validation and sanitization hardening, rate limiting, real secrets management (moving the JWT signing key and connection strings out of plaintext config), and encryption at rest for sensitive fields.

**Phase 4 — Client-Facing Portal (complete, a hard requirement and not a stretch goal).** Separate client accounts, data access properly scoped so clients only see their own information, an appointment request flow with real conflict checking, and correct concurrency handling at the database level. This phase carries the most important "this person actually understands backend engineering" signal in the whole project.

**Phase 5 — Performance, Observability, and Deployment (complete, kept on GitHub and not hosted for now).** Caching with real invalidation, structured logging, Docker containerization (including finally containerizing PostgreSQL itself, deliberately deferred until here), and a proper staging environment with seeded fake data.

## What's explicitly out of scope

Real payment processing (Venmo/Stripe integration, payments are recorded, not processed), multi-tenant support, a native mobile app, and advanced observability features like distributed tracing, feature flags, or full audit logging. These are deliberate boundaries, not gaps, the project is scoped to teach specific concepts deeply rather than sprawl into everything a production SaaS might eventually need.
