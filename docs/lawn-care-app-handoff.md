# Handoff: Cisneros Landscaping app

Start here if you are picking this project up. Last updated December 26, 2026.

## What this is

A business management app for my dad's lawn care company: clients, properties, jobs, and payments. It is also a portfolio project, so I need to be able to explain every decision in it.

Repository: https://github.com/mcisnerosy/lawncare-app (private)

| Document | What it holds |
|---|---|
| [README](../README.md) | Setup, secrets, and maintenance commands |
| [Overview](lawn-care-app-overview.md) | What it is, why I built it, and the phases |
| [Learning log](lawn-care-app-learning-log.md) | Every decision and the reason for it, oldest first |
| [Glossary](lawn-care-app-concepts-glossary.md) | Terms by phase |
| [Scope of work](original-scope/lawn_care_app_SOW.md) | The original plan, from before I started |

## Where it stands

| Phase | Status |
|---|---|
| 1. Data model, CRUD, auth | Merged |
| 2. Scheduling and admin UI | Merged, pull request 1 |
| 3. Security and sensitive data | Merged, pull request 2 |
| 4. Client portal | Merged, pull request 3 |
| Public site and new design | Merged, pull request 4 |
| 5. Caching, logging, Docker, staging | Merged, pull request 5 |
| Extra: client emails and invoices | Not started |

All 97 backend tests pass, and some need a running PostgreSQL. The frontend has no automated tests. It runs only on my Mac and is not deployed, by choice for now.

## Architecture

React app (`web/`, port 5173) calls an ASP.NET Core Web API (`LawnCareApp/`, port 5072), which uses EF Core with PostgreSQL.

- **Data:** Client has many Properties, Property has many Jobs, Job has many Payments. Deleting a parent deletes everything under it.
- **Backend folders:** Controllers, Dtos, Models, Data, Services, Helpers. One project on purpose.
- **Sign-in:** 15 minute JWT kept in memory, plus a 30 day refresh token in an HttpOnly cookie. Only the token's hash is stored, and deleting the row ends the session.
- **Accounts:** no registration endpoint. Admins are created with the `set-admin-password` command.
- **Roles:** Admin and Client. A route that names no role is admin only. Clients join through a one-time invitation link.
- **Data separation:** EF Core query filters in `LawnCareDbContext` limit clients to their own records.
- **Booking:** a request is a job with the status Requested. `BookingService` locks the client, then the slot, then counts. Always lock in that order. Closed days live on the same slot row (`IsClosed`).
- **Encryption:** client phone numbers, emails, and property access notes use AES-256-GCM through an EF Core value converter. They can't be searched or sorted in SQL.
- **Dates:** the API uses calendar dates (`DateOnly`). Columns are `timestamptz` holding midnight UTC.
- **Frontend:** `AppShell` loads all data once and shares it. Every form is a list of fields passed to `EntityForm`. Text lives in `web/src/i18n`, Spanish first, with English typed against it.
- **Cache:** only the booking calendar, which is the same for every client. Controllers that can change it carry `[ClearsOpenSlots]`. Booking never reads it.
- **Logs:** JSON outside development. The error code on the screen finds the error in the logs.
- **Docker:** one image serves the website and the API. `compose.yaml` runs it with its own PostgreSQL and made-up clients.
- **CI:** GitHub Actions builds and tests the backend, lints and builds the frontend, and starts the Docker copy, on pull requests and on `main`. `release.yml` only runs by hand.

## Settled decisions

- One project with folders. No Views or Areas.
- JWT for API requests, PostgreSQL, React. Payments are recorded, not processed.
- No repository or interface layers until something needs them. Services are for real business logic.
- Rate limiting on login instead of account lockout, so a stranger can't lock the owner out.

## How I work on it

**Phases:** plan first in a few bullets, then build, then check it with a build, the tests and a real request. Each phase ends with a learning log entry, new glossary terms, and a review before the next one starts.

**Database:** I read every generated migration before it runs on the real database. Nothing drops or recreates tables without asking me. Testing happens on a separate database.

**Git:** one branch per phase, a commit for each piece of work, and only my name on them. Ask me before pushing or merging. Merge with a merge commit, once all three CI checks pass.

**Code:** keep it short and readable for someone new. camelCase variables, opening braces on their own line in C# and TypeScript, and comments only where the reason isn't obvious.

**Screens:** meet WCAG 2.1 AA, work at 320px wide, and put all text in both languages. Links have no underlines, by choice.

**Libraries:** check the license before adding one.

**Secrets:** never commit them.

## If the work continues

- **Emails and invoices:** invitations, forgotten passwords, visit updates, receipts, then invoices. Invoices need a price on each job. Sending real emails needs a domain.
- **Going online:** pick a host and a domain, replace the placeholder phone and email in `web/src/data/business.ts`, and follow "Releasing" in the [README](../README.md). The host must send http visitors to https. Behind a proxy, check that two different networks get separate sign-in limits.
- **Browser tests** for the main paths, such as booking a visit from start to finish.

## Known gaps

- Jobs have no price, so any payment marks a job as paid and partial payments are not detected.
- "Overdue" means completed and unpaid, with no grace period.
- A cancelled session can keep working for up to 15 minutes.
- Recurring visits are still generated on days the admin closed. The availability page lists them.
- Names and street addresses are not encrypted.
- Not tested with a screen reader.
- `main` has no branch protection, so a failing check does not block a merge.

## What is not in the repository

These exist only on my Mac:
- **Secrets**, in .NET user-secrets: the connection string, JWT key, and encryption key. Losing the encryption key means losing the encrypted data.
- **The real database.** Any other environment needs its own PostgreSQL, its own new secrets, and made-up data. Follow the [README](../README.md).
- **Local files git ignores:** development logins and database backups. Never upload these.
- **Design files:** the wireframes in `docs/design`. The finished screens replaced them.
