# Cisneros Landscaping

Business management app for a lawn care company: clients, properties, jobs, and payments.

- `LawnCareApp/`: ASP.NET Core Web API with EF Core and PostgreSQL
- `web/`: React frontend for the admin and for clients, see [web/README.md](web/README.md)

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

## Client logins

Open a client's page, go to the portal access tab, and create a link to send them. It works once and expires in 7 days. The same link resets a forgotten password.

`Booking` in `LawnCareApp/appsettings.json` sets how many visits fit in a morning, an afternoon or an evening, the weekdays clients can never request, and the business's time zone.

## Maintenance commands

- `dotnet run --project LawnCareApp -- set-admin-password <username>`: creates an admin, or resets a forgotten password and signs that account out everywhere
- `dotnet run --project LawnCareApp -- encrypt-existing`: encrypts records saved before encryption was added

## Tests

```
dotnet test LawnCareApp/tests/LawnCareApp.Tests
```

PostgreSQL must be running. The tests create their own temporary databases and delete them afterwards. They connect to localhost as your system user, set `TEST_POSTGRES` to a connection string to change that.
