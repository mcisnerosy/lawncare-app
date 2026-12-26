# Project overview

## What it is

My dad runs a lawn care business by himself and keeps everything in his head: who paid, who didn't, and where he has to be on Thursday. This app gives him one place for his clients, their properties, his jobs and his payments. Clients get their own login to see their visits and ask for new ones, and there is a small public website.

## Why I built it

I wanted a backend project I could explain line by line in an interview. For each choice I tried to answer "why this and not the other option", and the answers are in the [learning log](lawn-care-app-learning-log.md).

My dad may end up using it for real, which would be great, but learning came first.

## About me

I'm a Computer Engineering student at Notre Dame, Class of 2027, interning as an AI Builder at Sharp Hue, where the stack is .NET, C# and Azure. I'm mainly aiming for football analytics, with software and AI engineering as my second path. This project is for the software side.

## What I wanted to learn

| Topic | Where it shows up |
|---|---|
| Database design and migrations | Clients, properties, jobs and payments in PostgreSQL |
| Sign-in and permissions | ASP.NET Core Identity, JWTs, admin and client roles |
| API design | REST endpoints, input checks, one error format |
| Security | Rate limits, secrets kept out of the code, browser protections |
| Transactions and locking | Two clients asking for the last open spot |
| Testing | 97 backend tests, some against a real database |
| Caching | The booking calendar |
| Docker and staging | A practice copy with made-up clients |
| Logging | Error codes that lead to the right log line |
| Sensitive data | Encrypted phone numbers, emails and access notes |
| Two languages | Spanish by default for my dad, English with one click |

## How it is built

- **Backend:** ASP.NET Core Web API in C#, with EF Core and PostgreSQL
- **Frontend:** React and TypeScript
- **Running it:** Docker, with GitHub Actions testing every pull request

The backend is one project split into folders. It started as four separate projects (Clean Architecture), and I merged them during Phase 1 because that was too much structure for an app this size. The compiler used to keep the layers apart and now I have to do it myself. Learning log entries 3 and 26 cover both decisions.

I also kept the code small. There are no repository classes or extra interfaces, because nothing here needs them yet.

## Phases

All five are done. The app is on GitHub and is not hosted anywhere for now.

1. **Data and sign-in.** The four main tables, the API for them, and login.
2. **Scheduling and admin screens.** Repeating jobs, the admin site, Spanish and English.
3. **Security.** Better sessions, encryption, rate limits, input checks.
4. **Client portal.** Client accounts, visit requests, and no double bookings.
5. **Performance and Docker.** Caching, logs, a health check, and the practice copy.

A public website and a new design came between phases 4 and 5.

## What I left out

- Taking payments. The app records that someone paid, it doesn't move money.
- More than one business on the same system.
- A phone app. The site works on a phone screen.
- Distributed tracing, feature flags and a full audit log.
