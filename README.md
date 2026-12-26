# Cisneros Landscaping

An app for my dad's lawn care business. It tracks clients, properties, jobs and payments, and gives clients a login to see their visits and request new ones. It is in Spanish and English.

![The public home page, with a drawing of a mower cutting grass](docs/screenshots/home.png)

The dashboard shows requests to answer, overdue payments and this week's jobs:

![The admin dashboard](docs/screenshots/dashboard.png)

The admin opens and closes times, and clients can only request the open ones:

| Admin | Client |
|---|---|
| ![A calendar with open, partly closed and closed days](docs/screenshots/availability.png) | ![A client choosing a day and a time for a visit](docs/screenshots/request-visit.png) |

The clients in these pictures are made up. The site isn't online, but you can [run it with Docker](#practice-copy-with-docker).

## What's in here

- `LawnCareApp/`: ASP.NET Core Web API with EF Core and PostgreSQL
- `web/`: React frontend for the admin and for clients, see [web/README.md](web/README.md)
- `docs/`: what the project is and why it is built this way. Start with the [overview](docs/lawn-care-app-overview.md)

## Setup

You need the .NET 10 SDK, Node 24, and PostgreSQL running locally. Run everything from this folder.

Secrets are never stored in the repository. In development they live in .NET user-secrets:

```
dotnet user-secrets --project LawnCareApp set "ConnectionStrings:DefaultConnection" "Host=localhost;Port=5432;Database=lawncareapp;Username=YOUR_USER"
dotnet user-secrets --project LawnCareApp set "Jwt:Key" "$(openssl rand -base64 32)"
dotnet user-secrets --project LawnCareApp set "Encryption:Key" "$(openssl rand -base64 32)"
```

Everywhere else, set them as environment variables: `ConnectionStrings__DefaultConnection`, `Jwt__Key`, and `Encryption__Key`.

**Back up the encryption key somewhere safe and never replace it on a database that has data.** Without it, phone numbers, emails, and access notes can't be recovered.

Then create the tables and an admin account:

```
dotnet ef database update --project LawnCareApp
dotnet run --project LawnCareApp -- set-admin-password YOUR_USERNAME
```

## Practice copy with Docker

Runs the whole app with its own database and made-up clients. It needs Docker, and nothing else from the setup above.

```
cp .env.example .env
```

Fill in `.env`, then start it and open http://localhost:8080:

```
docker compose up --build
```

Sign in as `demo-admin` or `demo-client` with the `DEMO_PASSWORD` from `.env`. Use Chrome or Firefox: Safari doesn't keep the sign-in cookie without https. `docker compose down` stops it, and adding `--volumes` also deletes the made-up data.

## Releasing

On GitHub, open Actions, choose Release, and press "Run workflow". It publishes an image of `main` if its tests passed. Wherever it runs, the app needs:

- `ConnectionStrings__DefaultConnection`, `Jwt__Key` and `Encryption__Key`, new ones for each environment. The exception is moving an existing database: it needs its old `Encryption__Key`, or client details can't be read
- a host that sends http visitors to https
- `ASPNETCORE_FORWARDEDHEADERS_ENABLED=true` when it sits behind the host's proxy, so the sign-in limit counts real visitors. Only set it if visitors can't reach the app directly
- the `migrate` command, run once before each new version starts
- port 8080 for the site, and `/health` for the host's health check

When something fails, the screen shows a code. Search the logs for it.

## Client logins

Open a client's page, go to the portal access tab, and create a link to send them. It works once and expires in 7 days. The same link resets a forgotten password.

`Booking` in `LawnCareApp/appsettings.json` sets how many visits fit in a morning, an afternoon or an evening, the weekdays clients can never request, and the business's time zone.

## Maintenance commands

- `dotnet run --project LawnCareApp -- set-admin-password <username>`: creates an admin, or resets a forgotten password and signs that account out everywhere
- `dotnet run --project LawnCareApp -- encrypt-existing`: encrypts records saved before encryption was added
- `dotnet run --project LawnCareApp -- migrate`: creates or updates the tables
- `seed-demo`: adds the made-up data, only in the practice copy

## Tests

```
dotnet test LawnCareApp/tests/LawnCareApp.Tests
```

PostgreSQL must be running. The tests create their own temporary databases and delete them afterwards. They connect to localhost as your system user, set `TEST_POSTGRES` to a connection string to change that.
