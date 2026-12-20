# Cisneros Landscaping

Business management app for a lawn care company: clients, properties, jobs, and payments.

- `LawnCareApp/`: ASP.NET Core Web API with EF Core and PostgreSQL
- `web/`: React admin frontend, see [web/README.md](web/README.md)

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

## Maintenance commands

- `dotnet run --project LawnCareApp -- set-admin-password <username>`: creates an admin, or resets a forgotten password and signs that account out everywhere
- `dotnet run --project LawnCareApp -- encrypt-existing`: encrypts records saved before encryption was added

## Tests

```
dotnet test LawnCareApp/tests/LawnCareApp.Tests
```
