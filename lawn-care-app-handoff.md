# Handoff: Cisneros Landscaping app

Read this first. It holds the current state, the working rules, and what could come next. Last updated December 26, 2026.

## What this is

A business management app for my dad's lawn care company: clients, properties, jobs, and payments. It is also a portfolio project, so I must be able to explain every decision in an interview.

Repository: https://github.com/mcisnerosy/lawncare-app (private)

| Document | What it holds |
|---|---|
| `README.md` | Setup, secrets, and maintenance commands |
| `lawn-care-app-overview.md` | Purpose, scope, and phases |
| `lawn-care-app-learning-log.md` | Every decision and its reasoning, oldest first. Where entries disagree, the newest wins |
| `lawn-care-app-concepts-glossary.md` | Terms by phase |
| `lawn_care_app_SOW.md` | The original scope of work |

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

## Decisions already made, do not reopen

- Single project with folders. No Views or Areas.
- JWT for API requests, PostgreSQL, React. Payments are recorded, not processed.
- No repository or interface layers until there is a real need. Business logic goes in Services only when it is real logic.
- Rate limiting on login, not account lockout, so a stranger can't lock the owner out.

## How to work

**Style:** you drive the implementation, I give goals and review results.

**Each phase:**
1. Start with a short plan of 5 to 8 bullets and any decision needed from me.
2. Implement it with sensible defaults, and say what you picked.
3. Verify before reporting: build, tests, and a real request against the running app.
4. End with what changed, how to run it, and 3 to 5 key decisions with their tradeoffs, in plain language.
5. Add an entry to the learning log and new terms to the glossary.
6. Stop and wait for me to say "go" before the next phase.

**Database:** show me every generated migration before applying it to my database. Never drop or recreate tables without asking. Test on a separate database, never on my real records.

**Git:**
- One branch per phase from an up-to-date `main`, such as `phase-4-client-portal`, with separate commits for each piece of work.
- I am the only author. No AI attribution, co-author lines, or "generated with" lines in commits, branches, pull requests, or tracked files.
- Ask before pushing or merging. Merge only when both CI checks pass, using a merge commit.

**Code:**
- Minimal, and readable by a newcomer. Every piece earns its spot.
- camelCase variables. Opening braces of blocks go on their own line, in C# and TypeScript.
- Short comments that explain intent. No filler comments, and no em dashes in any text.

**UI:** meet WCAG 2.1 AA and check it before calling UI work done. No hardcoded text, always both languages. It must work at 320px wide.

**Libraries:** check the license of anything new and tell me what it is.

**Secrets:** never commit them. If something needs a real credential, stop and ask.

## If the work continues

- **Emails and invoices:** invitations, forgotten passwords, visit updates, receipts, then invoices. Invoices need a price on each job. Sending real emails needs a domain.
- **Going online:** pick a host and a domain, replace the placeholder phone and email in `web/src/data/business.ts`, and follow "Releasing" in `README.md`. The host must send http visitors to https. Behind a proxy, check that two different networks get separate sign-in limits.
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
- **The real database.** Any other environment needs its own PostgreSQL, its own new secrets, and made-up data. Follow `README.md`.
- **Local files git ignores:** development logins and database backups. Never upload these.
- **Design files:** the wireframes zip and PowerPoint. The finished screens have replaced them as the reference.
