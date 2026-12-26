# SWE Fundamentals Glossary — Lawn Care App

Every keyword and concept encountered while building this project, defined plainly and tied to exactly where it shows up in the app. Organized by phase. New sections get added as later phases are built. Meant to be a study reference, not just a record, if a term below doesn't make sense on its own, that's the one to review before moving on.

---

# Phase 0 — Environment and Tooling

**.NET** — The overall platform: languages, libraries, and tools for building software. C# is the language; .NET is the platform it runs on.

**SDK (Software Development Kit)** — Everything needed to *build* .NET software: compiler, `dotnet` CLI, project templates, the runtime included. Needed for development, not just running finished software.

**Runtime** — Only what's needed to *run* an already-built app. No compiler, no build tools. Analogy: SDK is the whole workshop; runtime is just the engine that makes the finished car go.

**LTS (Long Term Support) vs. STS (Short Term Support)** — .NET releases alternate: even-numbered versions (.NET 8, 10) are LTS, supported ~3 years; odd-numbered (.NET 9) are STS, supported ~2 years. This project runs on .NET 10, an LTS release, supported until November 2028. Matters because a production or portfolio project should generally sit on an LTS version, not one that stops receiving security patches in a year.

**ASP.NET Core** — Microsoft's cross-platform web framework, built on .NET. Handles routing, request/response handling, authentication, and middleware. This project's entire backend is an ASP.NET Core app.

**Web API (vs. MVC, Razor Pages, Blazor)** — Four different presentation options within ASP.NET Core. **Web API** (what this project uses) returns raw JSON only, no HTML, and doesn't care what consumes it. **MVC** and **Razor Pages** render full HTML server-side. **Blazor** writes UI in C# instead of JavaScript. Web API was chosen because it pairs with a separate React frontend, the dominant pattern for customer-facing, resume-relevant work today, versus MVC/Razor Pages/Blazor which mostly serve internal tools or all-C# teams avoiding a JS frontend.

**Kestrel** — The actual web server built into ASP.NET Core that listens for HTTP requests and hands them to your app. Every "Now listening on: http://localhost:5072" message comes from Kestrel starting up.

**NuGet** — .NET's package manager (the equivalent of npm for JavaScript or pip for Python). Every `dotnet add package` command in this project pulls a library from NuGet.

**NU1903 (vulnerability warning)** — A NuGet build-time warning flagging a known security advisory in an installed package (in this project, `Microsoft.OpenApi` 2.0.0). It's advisory, not blocking, the build still succeeds. Ignorable for a local, non-deployed project, but something to resolve (`dotnet list package --vulnerable`) before any real deployment.

---

# Phase 1 — Architecture

**Layered (Clean/Onion) Architecture** — Splitting a backend into separate projects so each layer only knows about the layer directly below it, rather than one tangled codebase. This project originally used four: **Domain** (core entities, zero external dependencies), **Application** (business logic and interfaces), **Infrastructure** (the actual database implementation, EF Core, PostgreSQL), and **Api** (HTTP layer, controllers). **Superseded, see below.**

**Dependency Rule** — In a layered architecture, dependencies only point inward: Api depends on Application and Infrastructure, which depend on Domain, but Domain depends on nothing. Was enforced by the compiler under the 4-project split (Domain literally couldn't reference EF Core, the package wasn't installed there). No longer physically enforced under the current single-project structure, see **Folder-based organization** below.

**Testability (as an architectural goal)** — The reason for separating layers at all: business logic can be unit tested without spinning up a database or web server. Not yet exercised in this project (no unit tests written), still the goal going into Phase 2's scheduling logic, just no longer backed by compiler-enforced boundaries.

**Class library (`classlib`)** — A .NET project template that produces pure C# code with no web server config and no entry point (`Program.cs`). Used for Domain, Application, and Infrastructure back when this project was multi-project, no longer relevant to the current single-project structure.

**Folder-based organization *(current structure, replaces the layered split above)*** — This project moved off the 4-project Clean/Onion split to a single project, `LawnCareApp.Api`, organized by folder instead: `Controllers/`, `Dtos/`, `Models/`, `Data/`, `Services/`, `Helpers/`. The layer separation (entities vs. persistence vs. HTTP) still exists conceptually, but as a maintained convention rather than a compiler-enforced boundary, nothing stops a class in `Models/` from referencing EF Core directly, it just doesn't. `Views` and `Areas` (classic ASP.NET MVC folders) were deliberately left out, this is a Web API with no server-rendered HTML, `Dtos/` plays the role `Views` plays in MVC: defining the exact shape of what goes out to the client, as JSON instead of HTML. Chosen as a deliberate simplicity tradeoff at this project's current scale, not an oversight. See the learning log, entry 26, for the full reasoning and a real migration-snapshot bug the restructure caused.

**Solution (`.sln`) vs. project (`.csproj`)** — A `.sln` file is a manifest listing which individual projects belong together, so tools can build/manage them as one unit. A `.csproj` is a single project's own configuration (target framework, package references). Running `dotnet build` from the solution root builds all four projects together, in the correct dependency order; running it inside a single project folder only rebuilds that one.

---

# Phase 1 — Domain Modeling

**Entity** — A C# class representing a real business "thing" with persistent identity, in this project: `Client`, `Property`, `Job`, `Payment`. Distinct from a DTO, which represents a request/response shape, not a stored thing.

**Nullable reference types (`string? Email`)** — The `?` means "this can be legitimately null"; no `?` means "guaranteed never null." Forces explicit handling of optional data (not every client has an email) at compile time, instead of crashing at runtime on an unexpected null.

**Navigation property** — A property on an entity that points to a related entity (`Client.Properties`, a `List<Property>`; `Property.Client`, pointing back). Lets EF Core (and your own code) walk a relationship in either direction, and is what EF Core uses, alongside the foreign key, to generate the actual SQL joins.

**Foreign key** — A column on one table that references the primary key of another (`Property.ClientId` pointing at `Client.Id`). Enforced at the database level, an insert with a foreign key value that doesn't exist gets rejected by PostgreSQL itself, which is exactly why this project adds its own existence checks (`AnyAsync`) before insert, to turn that rejection into a clean `400` instead of a raw `500`.

**One-to-many relationship** — One row on one side can relate to many rows on the other (`Client (1)──(many) Property`, `Job (1)──(many) Payment`). The Job → Payment relationship is deliberately one-to-many, not one-to-one, since a single job can be paid with a mix of cash and Venmo.

**`decimal` vs. `double`/`float`** — `decimal` is built for exact currency math; `double`/`float` use binary floating-point math that can introduce rounding errors (`0.1 + 0.2` isn't always exactly `0.3`). `Payment.Amount` is a `decimal` specifically because it's money.

**UTC vs. local time (`DateTime.UtcNow` vs. `DateTime.Now`)** — `.Now` uses the server's local time zone, which breaks if the app is ever deployed somewhere else or has users across time zones. Every `CreatedAt` in this project is stored as UTC and only converted to local time for display, confirmed directly by comparing the JSON API response (`...Z` suffix, UTC) against the raw `psql` output (`-05` offset, local Central time) for the same instant.

**Enum** — A fixed set of named values (`JobStatus.Scheduled`, `PaymentMethod.Cash`). By default, EF Core stores enums as plain integers based on position, which is fragile: reordering or inserting a value in the middle silently corrupts the meaning of every existing stored row. This project stores all its enums (`PaymentMethod`, `JobStatus`, `RecurrencePattern`) as strings instead, via an EF Core value converter, so the database is self-describing and immune to reordering issues.

---

# Phase 1 — Database and ORM

**ORM (Object-Relational Mapper)** — A library that translates between C# objects and relational database rows, so you write C# instead of raw SQL strings. EF Core is this project's ORM.

**EF Core (Entity Framework Core)** — The specific ORM used here. Provides `DbContext`, change tracking, and translates LINQ into real SQL for whatever database provider is configured.

**Database provider (Npgsql)** — EF Core is database-agnostic on its own; a separate provider package plugs in support for a specific database. `Npgsql.EntityFrameworkCore.PostgreSQL` is what makes `UseNpgsql(...)` available and lets EF Core generate PostgreSQL-flavored SQL specifically.

**`DbContext`** — The class representing "a session talking to the database." `LawnCareDbContext` is this project's, exposing a `DbSet<T>` for each entity and configuring enum conversions in `OnModelCreating`.

**`DbSet<T>`** — A property on the `DbContext` representing "the table of entity type T" (`DbSet<Client> Clients`). Querying or modifying `_dbContext.Clients` is how the app reads/writes the actual `Clients` table.

**Migration** — A generated, versioned C# file describing a schema change (create a table, add a column, etc.), with `Up()`/`Down()` methods. `dotnet ef migrations add <Name>` generates one by comparing the current model to the last snapshot; `dotnet ef database update` actually executes it against the real database. This project has run several: `InitialCreate` (the original four tables), `JobEnumsAsStrings` (converting Job's enums to string storage), and `AddIdentityTables` (adding all seven Identity tables).

**`dotnet-ef` (CLI tool) vs. `Microsoft.EntityFrameworkCore.Design` (package)** — The package (installed in Api, the runnable "startup project") gives the *code* the ability to generate migrations; the globally installed CLI tool gives the *terminal* the actual commands to run. Migrations are physically written into Infrastructure (`--project`), but the tool has to briefly boot up Api (`--startup-project`) to read its configuration and discover the `DbContext`, since Infrastructure alone (a class library) has no entry point to run.

**Connection string** — The configuration value telling the app how to reach the database (host, port, database name, username). Stored in `appsettings.json` under `ConnectionStrings:DefaultConnection`.

**Value converter (`HasConversion<string>()`)** — An EF Core configuration, set in `OnModelCreating`, that changes how a property is physically stored without changing how the entity itself uses it. This project uses it to store enums as database strings while the C# code keeps using `PaymentMethod.Cash` etc. exactly as normal, a clean demonstration of why Domain (the entity) and Infrastructure (persistence details) are kept separate.

---

# Phase 1 — API Layer and REST

**Controller** — A C# class (`ClientsController`, etc.) that handles incoming HTTP requests for a given resource, marked with `[ApiController]` and `[Route("api/[controller]")]`.

**DTO (Data Transfer Object)** — A plain object defining the exact shape of data going into or out of an API endpoint, kept separate from the database entity. Prevents circular-reference JSON crashes (see below) and controls exactly what's exposed or accepted, e.g. `CreateClientDto` has no `Id` field, so a caller can't set or overwrite a specific row by supplying their own id.

**Circular reference (JSON serialization)** — When two objects point back at each other (`Client.Properties` → `Property.Client` → ...), directly serializing the entity to JSON causes the serializer to loop indefinitely, throwing `JsonException: A possible object cycle was detected`. DTOs sidestep this entirely by never including the field that points back.

**Model validation / `[ApiController]`** — Adding `[ApiController]` to a controller turns on automatic validation of incoming DTOs against their data annotations (`[Required]`, `[Range]`, `[EmailAddress]`, etc.), returning a `400` automatically before the action method body even runs if validation fails.

**`[Range]` / data annotations** — Attributes on a DTO's properties that define validation rules. `[Required]` only checks a field isn't missing; `[Range(0.01, 100000)]` on `Payment.Amount` additionally rejects nonsensical values like a negative or zero payment, at the API boundary, before the database is ever touched.

**REST conventions (status codes)** — Standard HTTP status code meanings this project follows consistently: **`200 OK`** for a successful GET, **`201 Created`** for a successful POST (with a `Location` header pointing at the new resource), **`204 No Content`** for a successful PUT or DELETE (no body needed, the client already has what it needs), **`400 Bad Request`** for invalid input, **`401 Unauthorized`** for a missing/invalid auth token, **`404 Not Found`** for a resource that doesn't exist.

**`CreatedAtAction`** — The ASP.NET Core helper that builds a proper `201 Created` response, including the correct `Location` header, by pointing at another action method (`GetClient`) rather than hardcoding a URL string.

**`ProblemDetails` / `application/problem+json`** — The structured JSON error format ASP.NET Core's automatic model validation returns on failure. Different from a manually written `BadRequest("some string")` call, which returns plain `text/plain` instead, an inconsistency in this project worth standardizing later (Phase 3).

**LINQ (Language Integrated Query)** — A C# language feature for writing query-like expressions (`.Select()`, `.Where()`, `.Any()`) directly in C#, over any collection, not database-specific on its own. EF Core is the layer that translates LINQ expressions into real SQL for whatever database is configured; if the database were swapped, the LINQ code wouldn't need to change at all.

**KQL (Kusto Query Language)** — Not used in this project's data layer at all. KQL is for querying logs/telemetry in Azure Data Explorer or Azure Monitor, relevant later if Azure's logging tools are used for Phase 5 observability, unrelated to querying `Clients`/`Properties`/`Jobs`/`Payments`.

---

# Phase 1 — EF Core Query and Save Mechanics

**Change tracker** — EF Core's in-memory record of what a loaded entity looked like when it was fetched, versus its current state. This is how `UpdateClient` works without any explicit "mark as changed" call, EF Core diffs the object's current values against the snapshot it took when `FindAsync` loaded it.

**`SaveChangesAsync()`** — The single point where every staged change (`Add`, a mutated property, or `Remove`) actually gets translated into real SQL and executed against the database, in one round trip. Nothing reaches PostgreSQL before this call runs.

**`Add()` / `Remove()`** — Methods that stage an entity for insertion or deletion in the change tracker. Neither touches the database on its own; both require a following `SaveChangesAsync()` to actually execute.

**`FindAsync(id)`** — Looks up an entity by primary key, checking EF Core's in-memory tracker before hitting the database. Used at the start of every GET-by-id, PUT, and DELETE action in this project.

**`AnyAsync(predicate)`** — Generates a cheap `SELECT EXISTS(...)` query, used in this project to check a foreign key actually exists (does this `ClientId` correspond to a real client?) before attempting an insert, turning what would otherwise be a raw database constraint violation into a clean, informative `400`.

---

# Phase 1 — Authentication and Security

**Authentication vs. authorization** — Two distinct concerns: **authentication** answers "who is making this request?" (verifying a login, validating a token); **authorization** answers "what is this identified user allowed to do?" (role checks, ownership checks). This project has full authentication built (Identity + JWT); authorization beyond "logged in or not" (i.e., roles) is Phase 4 work.

**Stateless (as applied to HTTP and to JWT auth)** — HTTP itself has no built-in memory between requests, each one is a fully isolated event. This is the actual problem authentication solves: something has to be attached to every request proving "I already logged in." JWT-based auth is specifically "stateless authentication," the server verifies a signature rather than looking anything up in server-side storage.

**Cookie / session ID (the alternative not used here)** — The traditional web app approach: the server generates a random session ID at login, stores it server-side, and the browser automatically re-sends it as a cookie on every request. Requires the server to remember something for every logged-in user (server-side state), and gets awkward across two separate origins (a decoupled API + SPA), which is why this project uses JWT instead.

**ASP.NET Core Identity** — Microsoft's built-in system for storing users, hashing/verifying passwords securely, and (later) managing roles. Identity itself has nothing to do with cookies vs. JWT, that's a separate, pluggable concern; this project pairs Identity purely for user storage/password verification with JWT for proving login status on subsequent requests.

**`IdentityUser`** — Identity's built-in user model (`Id`, `UserName`, `PasswordHash`, `Email`, etc.), stored in the `AspNetUsers` table. Notably uses a string (GUID) primary key, unlike this project's own entities, which use auto-incrementing integers, a difference in Identity's own default convention, not a project decision.

**`IdentityDbContext<TUser>`** — A special version of `DbContext`, provided by Identity, that already knows how to create and manage all of Identity's own tables. `LawnCareDbContext` inherits from this instead of plain `DbContext`. Its own `OnModelCreating` must be called via `base.OnModelCreating(modelBuilder)` before any custom configuration, skipping that call means Identity's tables never get set up correctly.

**Password hashing** — Identity never stores a plaintext password, only a one-way cryptographic hash. `UserManager.CreateAsync` hashes automatically on registration; `CheckPasswordAsync` hashes the submitted password the same way and compares hashes, never comparing plaintext strings directly. Confirmed in this project by querying `AspNetUsers` directly and seeing an unreadable hash, never the real password.

**JWT (JSON Web Token)** — A signed piece of text built by the server at login, containing claims (small facts about the user), used to prove identity on every subsequent request. Structurally three base64 segments separated by dots: `header.payload.signature`.

**Claim** — A single fact embedded inside a JWT (`{"userId": "abc", "role": "admin"}`). This project's tokens currently carry the user's id and username; role claims arrive in Phase 4.

**Signing key** — The secret string used to both sign a JWT at login and verify its signature on every later request (symmetric signing, one shared secret does both jobs). Generated via `openssl rand -base64 32` and stored in `appsettings.json` under `Jwt:Key`, currently in plaintext, which Phase 3's secrets management work is meant to fix.

**`Authorization` header / Bearer token** — The HTTP header (`Authorization: Bearer <token>`) a client manually attaches to every request after login, since (unlike a cookie) nothing sends a JWT automatically. The `JwtBearer` middleware reads and validates this header on every incoming request to a protected endpoint.

**JWT payload is encoded, not encrypted** — The middle segment of a JWT is only base64-encoded, not encrypted; anyone holding the token can decode and read the claims in plain text. The signature only proves the token wasn't tampered with, it does not keep the contents secret, meaning sensitive data (passwords, SSNs) should never be placed directly in a JWT's claims.

**`[Authorize]`** — The attribute added to a controller (or individual action) that requires a valid, authenticated request to reach it. The `JwtBearer` middleware, registered in `Program.cs`, is what actually performs that check on every request to an `[Authorize]`-marked endpoint.

**Middleware pipeline order (`UseAuthentication` before `UseAuthorization`)** — The order requests pass through configured middleware in `Program.cs` is not arbitrary. Authentication runs first to establish *who* is making the request; authorization then decides *what that identified user can do*. Authorization literally cannot function correctly if it runs before anyone has been identified.

**Symmetric vs. other signing approaches** — This project uses symmetric signing (`SymmetricSecurityKey`), meaning one shared secret both signs and verifies tokens. The alternative, asymmetric signing (a public/private key pair), matters more when multiple separate services need to verify tokens without all holding the same signing secret, not needed in this project's single-API setup.

---

# Phase 1 — Project Structure (Restructuring)

**Multi-project vs. single-project (folder-based) organization** — Two legitimate, real patterns for organizing a .NET solution. Multi-project (this project's original structure) splits code across several separately compiled `.csproj` projects (Domain, Application, Infrastructure, Api), with the compiler itself enforcing that a lower layer can't reference a higher one, since the package/reference simply isn't available. Single-project-with-folders (what this project moved to) keeps everything in one compiled project, organized by folder (`Models/`, `Data/`, `Controllers/`, etc.) instead. The separation becomes a maintained convention rather than a compiler guarantee, a real, deliberate tradeoff, not a mistake being corrected.

**`.slnx`** — A newer, XML-based solution file format, functionally equivalent to the classic `.sln` for listing which projects belong together so `dotnet build`/`dotnet ef` can manage them as one unit. This project's solution file is `LawnCareApp.slnx`.

**EF Core model snapshot (`*ModelSnapshot.cs`)** — A generated file EF Core maintains alongside migrations, recording the full current shape of the data model, including each entity's full CLR type name as a **string literal** (e.g. `"LawnCareApp.Api.Models.Client"`). EF Core's migration tooling diffs the live model against this snapshot to decide what changed. Critically, this string is not connected to the actual database schema (table names come from `DbSet<T>` property names instead), but a stale snapshot string after a namespace change can make EF Core believe an entity was deleted and a brand-new one added, generating a destructive migration that drops and recreates tables that didn't actually need to change. This project hit exactly that risk when moving entity namespaces during the single-project restructuring, and fixed it by updating the snapshot's string literals in lockstep with the real namespace change.

**`dotnet ef migrations has-pending-model-changes`** — A command that compares the current live model against the last migration snapshot and reports whether anything has actually changed. Used after the restructuring specifically to confirm the namespace change didn't leave EF Core thinking a real schema change was pending, a clean "no changes" result is the actual proof the fix worked, not just that the build succeeded.

---

# Phase 2 — Business Logic and Services

**Business logic** — Code that encodes a rule or decision specific to how *this* business actually works, as opposed to generic data plumbing (create/read/update/delete) that any app needs. "Given a job that repeats weekly, calculate its next few scheduled dates" is business logic, specific to lawn care scheduling. Straight CRUD, saving a `Client` record, is not.

**Service** — A plain C# class that holds logic not tied to any single HTTP endpoint. Controllers call into services, they don't contain this logic themselves. `Services/` sat empty through Phase 1 because there was no logic complex enough to need one, `JobSchedulingService` is the first thing to actually live there.

**Pure function / pure calculation** — Code whose output depends only on its inputs, with no side effects (no database writes, no network calls, nothing external). `JobSchedulingService.GenerateUpcomingOccurrences` is deliberately pure: same `startDate`, `recurrence`, and `count` in, same `List<DateTime>` out, every time, nothing else touched. Chosen specifically because pure logic is trivial to unit test, no setup, no database needed.

**Dependency Injection (DI)** — A pattern where a class declares what it needs in its constructor instead of creating those dependencies itself, and a DI container supplies them automatically. `JobsController(LawnCareDbContext dbContext, JobSchedulingService schedulingService)` never calls `new` on either dependency, ASP.NET Core's built-in DI container constructs and hands them in, based on how they were registered in `Program.cs`. Makes dependencies explicit and swappable instead of hardcoded.

**Service lifetime (Transient / Scoped / Singleton)** — Controls how long one instance of a DI-registered class lives before a new one is created. **Transient**: a new instance every time it's requested. **Scoped**: one instance per HTTP request, shared within that request, then discarded, what `AddDbContext` uses by default, so all database work in one request shares consistent change-tracking. **Singleton**: one instance for the entire application's lifetime, shared by every request forever. `JobSchedulingService` is registered `AddSingleton` because it's stateless (pure calculation, no stored data), so sharing one instance across every request is safe and avoids needless recreation. A stateful service (e.g. something caching per-user data) would be dangerous as a Singleton, that state would leak across users, Scoped or Transient would be correct instead.

---

# Phase 2 — Testing

**Unit test** — An automated test that checks one small piece of logic completely in isolation, no database, no HTTP, no filesystem involved. Fast (milliseconds each), which is what makes it practical to have hundreds of them.

**Integration test** — An automated test that checks multiple pieces working together, e.g. confirming a controller actually saves correctly to a real (typically test-only) database. Slower than a unit test, and there are usually far fewer of them in a project.

**End-to-end (E2E) test** — An automated test that exercises the whole system the way a real user would, browser included. Slowest and most expensive to run, so reserved for a handful of critical flows, not everything.

**The testing pyramid** — The general guideline for how many of each kind of test a healthy project should have: many unit tests (cheap, fast, pinpoint exactly what broke), fewer integration tests, and very few end-to-end tests. This project's Phase 1 manual `curl` checks effectively played the role of integration/E2E testing before any automated tests existed.

**xUnit** — The standard automated testing framework for .NET, roughly the C# equivalent of Jest in JavaScript. This project's test project, `LawnCareApp.Api.Tests`, is an xUnit project referencing `LawnCareApp.Api` so it can call the real application code.

**Arrange, Act, Assert** — The standard three-part shape of a single test: set up the input (Arrange), run the thing being tested (Act), then check the output is what was expected (Assert).

**`[Fact]`** — An xUnit attribute marking a method as a single, fixed test case with one specific scenario and expected outcome.

**`[Theory]` / `[InlineData(...)]`** — An xUnit attribute pair that runs the *same* test body against multiple different inputs, without copy-pasting a near-identical method for each one. Used in `JobSchedulingServiceTests` to check both a zero and a negative `count` with one test method.

**Edge case** — An input at a boundary, an unusual value, or an unexpected condition that's easy to miss when only thinking about the "normal" case. For the scheduling logic, this meant explicitly testing `count = 0`, a negative `count`, `RecurrencePattern.None`, and date generation crossing a month and a year boundary, none of which show up if you only test "does a normal weekly job generate normal weekly dates."

**Code coverage** — A metric measuring what percentage of a codebase's lines actually executed during a test run. Useful for spotting an entirely untested branch of logic, but not a guarantee that every meaningful edge case was tried, 100% coverage only means every line ran at least once, not that every realistic input was checked.

**CI (Continuous Integration)** — An automated pipeline that builds a project and runs its full test suite every time code is pushed, so failures are caught immediately rather than discovered later. Not a different kind of test, an automated process that runs the tests already written. Not yet set up in this project, tests are currently run manually with `dotnet test`.

**CD (Continuous Deployment/Delivery)** — The pipeline stage after CI passes, automatically deploying the app somewhere without a human manually copying files. A later-phase concern for this project.

**EF Core InMemory provider** — A fake, non-persistent database provider for EF Core, used only in tests, lets a real `DbContext` run against an in-memory fake store instead of real Postgres. Used to test controllers without a live database. Doesn't enforce real relational constraints the way Postgres does, so tests built on it are closer to integration tests than pure unit tests, they exercise the controller and the `DbContext` together, not one isolated piece of logic.

**Mocking (Moq)** — Creating a fake stand-in for a dependency whose methods return whatever a test tells them to, instead of running real logic. Used for `AuthController`'s tests because `UserManager<IdentityUser>` can't be swapped for an InMemory version the way `DbContext` can, and constructing a real one drags in the whole Identity stack (password hashers, validators). Works because `UserManager`'s methods (`CreateAsync`, `FindByNameAsync`, `CheckPasswordAsync`) are `virtual`, which is what makes a class mockable with Moq in the first place, a non-virtual method can't be faked this way.

---

# Phase 2 — Second Project Restructure

**Default file globbing (SDK-style `.csproj`)** — Modern .NET project files (using `Microsoft.NET.Sdk` or `Microsoft.NET.Sdk.Web`) automatically compile every `.cs` file found anywhere underneath their own folder, with no need to list files individually. This is why adding a new file to `Controllers/` just works without editing the `.csproj`. The tradeoff: if another project's folder (like a test project) ends up nested *inside* the main project's own directory, the main project's automatic glob will try to compile those files too, and fail if they depend on packages (like xUnit) the main project doesn't reference. Fixed with an explicit `<Compile Remove="tests/**/*.cs" />` in the main `.csproj` once `tests/` ended up nested under `LawnCareApp/` after the folder flatten. Not a workaround, a normal, expected addition whenever a test project's folder happens to live under the main project's own root.

---

# Phase 2: Scheduling and Admin UI

**SPA (Single Page Application)**: A site that loads one HTML page and then changes screens with JavaScript, asking the API only for data. The `web/` project is one.

**CORS (Cross-Origin Resource Sharing)**: The browser rule that blocks a page on one origin from calling an API on another unless that API allows it. `Program.cs` allows only the local frontend address.

**XSS (Cross-Site Scripting)**: An attack where someone gets their script to run inside your page. It can read `localStorage`, which is why the JWT is kept in memory. Memory storage limits the damage, it does not prevent XSS itself.

**`DateOnly`**: A C# type for a calendar date with no time or time zone. Used in the API because a visit belongs to a day, not an instant.

**`timestamptz`**: PostgreSQL's timestamp type that stores an exact instant in UTC. The Npgsql driver rejects values not marked as UTC.

**Idempotent**: An operation that has the same effect whether it runs once or many times. Generating visits is deliberately not idempotent: each call adds the next open dates, but never duplicates one.

**i18n (internationalization)**: Building an app so its text, dates, and numbers can change by language. UI code asks for a key like `nav.clients` and the active language supplies the text.

**Locale**: A language plus regional conventions, such as `es-US`: Spanish text with US dollars and a period for decimals.

**React context**: A way to share a value with many components without passing it through each one. Holds the login session.

**Uncontrolled form**: A form where the browser holds the field values and React reads them on submit, instead of tracking every keystroke in state.

**WCAG 2.1 AA**: The common accessibility standard. Covers things like text contrast of at least 4.5:1, full keyboard use, visible focus, and labeled fields.

**Live region**: An element (`role="status"` or `role="alert"`) whose changes are read aloud by screen readers without moving focus. Used for messages like "Trabajo completado."

**Focus trap**: Keeping keyboard focus inside an open dialog. The native `<dialog>` element does this on its own.

**Transitive dependency**: A package you get because another package needs it. `Microsoft.Bcl.Cryptography` is one, pinned directly only to force its patched version.

---

# Phase 3: Security and Sensitive Data

**Access token and refresh token**: The access token is short-lived and sent with every API call. The refresh token is long-lived and used only to get new access tokens. Splitting them limits the damage if an access token leaks and makes a login cancellable.

**HttpOnly, Secure, SameSite**: Cookie settings. `HttpOnly` hides the cookie from scripts, `Secure` sends it only over HTTPS, and `SameSite=Strict` stops other sites from triggering requests that include it.

**CSRF (Cross-Site Request Forgery)**: An attack where another site makes your browser send a request using your cookies. `SameSite=Strict` blocks it here, and data requests need the JWT, which no other site has.

**Rate limiting**: Capping how many requests someone can make in a period. Used on login to slow down password guessing. The API answers with status 429.

**Account lockout**: Blocking an account after several failed logins. Not used here, because anyone could lock the owner out on purpose.

**Encryption at rest and in transit**: At rest protects stored data, such as a stolen backup. In transit protects data moving over the network, which is what HTTPS does.

**AES-256-GCM**: A standard encryption method that uses one secret key and also detects if the encrypted data was changed.

**Nonce**: A random value used once per encryption, so the same text never produces the same result twice.

**Hashing compared with encryption**: A hash can't be reversed, encryption can with the key. Passwords and refresh tokens are hashed because they only need comparing. Phone numbers are encrypted because they need to be read again.

**Value converter**: An EF Core feature that transforms a value on its way into and out of the database. Used for encryption here.

**User-secrets**: A .NET development tool that keeps settings outside the project folder so they can't be committed by accident.

**ProblemDetails**: The standard JSON format for API errors (RFC 9457), with fields like `title`, `status`, and `errors`.

**PII (Personally Identifiable Information)**: Data that identifies a person, such as a name, phone number, or address.

**`WebApplicationFactory`**: A .NET testing tool that runs the whole app in memory, so tests send real HTTP requests through every layer.

---

# Phase 4: Client Portal

**Authentication and authorization**: Authentication proves who you are. Authorization decides what you may do. Signing in is the first, being refused an admin page is the second.

**RBAC (Role-Based Access Control)**: Granting access by role instead of by person. Here the roles are Admin and Client.

**IDOR (Insecure Direct Object Reference)**: A flaw where changing an id in a request shows someone else's data. The query filters prevent it here.

**Global query filter**: An EF Core condition added automatically to every query on a table. Used so clients can only load their own records.

**Fallback policy**: The access rule ASP.NET Core applies to a route that doesn't state one. Set to admin only.

**Race condition**: A bug that depends on timing. Two requests both see one free spot, and both take it.

**Transaction**: A group of database changes that all succeed or all fail together.

**Row lock (`SELECT ... FOR UPDATE`)**: Reserves a row until the transaction ends. Others who want to lock it wait their turn.

**Pessimistic and optimistic locking**: Pessimistic makes others wait up front. Optimistic lets everyone proceed and rejects whoever finds the data changed. Booking is pessimistic, and answering a request is a simple optimistic check.

**Concurrency token**: A column EF Core checks when saving. If its value changed since it was read, the save is refused instead of overwriting someone else's change.

**Unique constraint**: A database rule that forbids duplicates. Enough for one booking per slot, but it can't express "at most 10".

**Deadlock**: Two transactions each waiting for a lock the other holds. Avoided by always taking locks in the same order.

**Read committed**: PostgreSQL's default isolation level. Each statement sees everything committed before it started, which is why counting after getting the lock is accurate.

**Conflict (409)**: The status for a valid request that clashes with the current state, such as a slot that just filled up.

**One-time token**: A random secret that stops working after one use. Used for invitation links.

**URL fragment**: The part of an address after `#`. Browsers keep it to themselves, so it never appears in server logs.

**Integration test**: A test that runs several real parts together, here the whole API with a real PostgreSQL database.

## Phase 5

**Cache**: A saved copy of an answer, so the work to build it isn't repeated.

**Cache invalidation**: Throwing the saved copy away when the real data changes. The hard part of caching.

**Structured logging**: Writing logs as named fields instead of sentences, so they can be searched and counted.

**Trace id**: A code given to one request and written on all of its log lines.

**Health check**: An address that says whether the app is working, read by the hosting service.

**Image and container**: An image is the packaged app with everything it needs. A container is a running copy of it.

**Multi-stage build**: Building in one image and copying only the result into a smaller one.

**Docker Compose**: A file that starts several containers together, here the app and its database.

**Staging**: A practice copy that is set up like the real one but holds only made-up data.

**Continuous delivery (CD)**: Every tested version is ready to release, and a person decides when.

**Reverse proxy**: A server in front of the app that handles https. The app then sees the proxy's address, unless the proxy passes on the visitor's.

---

*(more entries added as the project progresses)*
