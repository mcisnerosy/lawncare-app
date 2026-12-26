# Lawn Care App — Learning Log

A running record of concepts learned while building the lawn care business management app (ASP.NET Core / EF Core / PostgreSQL / React). Updated as the project progresses. Will be converted to a PDF at the end.

---

## 1. .NET, SDK, and Runtime

- **.NET** is the overall platform: languages, libraries, and tools for building software. C# is the language, .NET is the platform it runs on.
- **SDK** = everything needed to *build* .NET software (compiler, `dotnet` CLI, project templates, runtime included). Needed for development.
- **Runtime** = only what's needed to *run* an already-built app. No compiler, no build tools.
- Analogy: SDK is the whole workshop (tools, manual, diagnostics). Runtime is just the engine that makes the finished car go.

**SDK vs LTS note:** installed version was .NET 10.0.301. .NET 10 is itself an LTS (Long Term Support) release, supported until November 2028. Even-numbered .NET versions are LTS (3 years support); odd-numbered are STS (2 years support).

```
.NET (the platform)
 └── ASP.NET Core (the web framework, part of .NET)
      └── Our API project
```

---

## 2. What ASP.NET Core Is

- ASP.NET Core is Microsoft's modern, cross-platform web framework, built on top of .NET. Handles routing, request/response handling, auth, middleware.
- Older "ASP.NET Framework" was Windows-only and is mostly legacy now. "ASP.NET Core" (2016+) is what's used today.
- Three flavors within ASP.NET Core:
  - **Web API** — returns JSON, no HTML views. This is what we're building.
  - **MVC** — server renders full HTML pages.
  - **Razor Pages / Blazor** — other server-rendered/component approaches.
- Mental model: an ASP.NET Core app is a **pipeline**. A request comes in, passes through steps (auth check, logging, routing, validation), your code runs, a response goes out.

```
Request → [Middleware: logging, auth, etc.] → Controller → Response
```

---

## 3. Layered (Clean) Architecture — Why We Split the Backend Into 4 Projects

Rather than one big project, the backend is split into layers so each piece only knows about the layer directly below it:

```
        ┌─────────────┐
        │     Api     │   HTTP layer: controllers, routing, request/response shaping
        └──────┬──────┘
               │ depends on
        ┌──────▼──────┐     ┌─────────────────┐
        │Infrastructure│◄────│   Application   │   Business rules, orchestrates Domain objects
        │ (EF Core,   │     └────────┬────────┘
        │  Postgres)  │              │ depends on
        └──────┬──────┘              │
               │         depends on  │
               └──────────►┌─────────▼────────┐
                            │      Domain      │   Core entities + rules, no external dependencies
                            └──────────────────┘
```

- **Domain** — core entities (Client, Property, Job, Payment) and business rules. Pure C#, no EF Core or ASP.NET references.
- **Application** — orchestrates business logic using Domain objects. Defines *interfaces* (e.g. "a way to save a client") without knowing *how* it happens.
- **Infrastructure** — the "how": EF Core, PostgreSQL, actual implementations of Application's interfaces.
- **Api** — the HTTP layer on top of everything.

**Dependency rule:** dependencies only point inward (Api → Application/Infrastructure → Domain). Domain depends on nothing.

**Why it matters:**
1. **Testability** — business logic can be unit tested without a database or web server.
2. **Swappability** — changing databases would only touch the Infrastructure layer.
3. Interview-defensible: this is a real, recognized pattern (Clean/Onion Architecture), not just "organized folders."

---

## 4. React vs MVC — Why We Picked React

| | MVC (server-rendered) | React (SPA, separate frontend) |
|---|---|---|
| How it works | Server builds full HTML pages | Server sends JSON only; browser renders/updates UI |
| Simplicity | Simpler, one codebase, no build step | Two codebases, need to configure CORS |
| Industry match | Reads as legacy/maintenance work | Matches how most modern full-stack roles are structured |
| API design | Easy to blur logic into views | Forces a real, clean API contract |
| Fits Phase 4 (client portal + admin) | Less natural for two decoupled roles | Naturally supports separate route trees / apps hitting one API |
| i18n (Spanish default for Dad) | Clunkier dynamic toggling | Clean control via react-i18next |

**Honest tradeoff:** React means two codebases to run/build/deploy, and CORS (a browser security mechanism blocking cross-origin API calls unless explicitly allowed) has to be configured and understood, not just switched on.

**Bottom line:** MVC would've been simpler to build. React better matches what's expected in interviews and fits the project's actual requirements (multi-role portal, i18n).

---

## 5. The Full Landscape of ASP.NET Core Presentation Options (and Why Web API, Not MVC)

Correction to keep straight: we chose **Web API** (paired with a separate React frontend), not MVC. These are different, competing options. Full picture:

1. **Web API** *(what we chose)* — returns raw JSON only, no HTML. Doesn't care what consumes it (React, mobile app, another service). Pure backend.
2. **MVC (Model-View-Controller)** — server renders full HTML pages via Razor (C# + HTML mixed in one file). Every navigation is a fresh page load unless JS is added manually.
3. **Razor Pages** — simpler variant of MVC, one file per page instead of separate controller/view/model files. Microsoft's recommended default for basic server-rendered sites since ASP.NET Core 2.0.
4. **Blazor** — write frontend UI in C# instead of JS, component-based like React.
   - **Blazor Server** — UI logic runs server-side, changes pushed to browser via a live connection (SignalR). Needs constant connectivity.
   - **Blazor WebAssembly (WASM)** — C# compiles and runs directly in the browser, no JS needed. Smaller ecosystem/hiring pool than React.
5. **Web Forms** *(legacy)* — original early-2000s ASP.NET model, Windows-only, tied to old .NET Framework, heavy server-side state ("ViewState"). Not used for new projects, only seen in old codebases still being maintained.

### Timeline, past → present

```
2002        Web Forms          (legacy — old .NET Framework only, drag-and-drop model)
2009        MVC                (first cross-cutting rewrite, still HTML from server)
2016        ASP.NET Core       (modern rewrite: cross-platform, open source)
2018        Razor Pages        (simpler alternative to MVC within Core)
2018        Blazor Server      (C# UI, needs live server connection)
2020        Blazor WASM        (C# UI, runs in-browser, no JS needed)
2016–now    Web API + SPA      (React/Vue/Angular frontend + JSON-only backend)
```

**Why Web API won for this project:** Web Forms is dead for new work. MVC/Razor Pages are alive but mostly used for internal tools or all-C# teams avoiding a JS frontend. Blazor is growing but still a minority choice outside Microsoft-heavy shops. Web API + React (or similar) is the dominant pattern for customer-facing, resume-relevant work in the broader industry today. The real decision was Web API (decoupled backend) vs. any server-rendered option (MVC, Razor Pages, Blazor), not "MVC vs. something else."

**Honest nuance:** in an all-Microsoft shop optimizing purely for simplicity and a small all-C# team, Blazor Server or Razor Pages would be a completely reasonable choice. This project optimizes for matching what companies hiring backend/full-stack roles actually run.

---

## 6. Breaking Down the Scaffolding Commands

**`dotnet new sln -n LawnCareApp`**
Creates `LawnCareApp.sln`, a manifest file (not code) listing which projects belong together, so tools like VS Code and `dotnet build` can build/manage them as one unit.

**`dotnet new webapi -n LawnCareApp.Api -o src/LawnCareApp.Api`**
`webapi` is a project template that scaffolds a runnable web API project:
- `LawnCareApp.Api.csproj` — project file (XML): target .NET version, NuGet package references, build settings.
- `Program.cs` — entry point; configures the request pipeline (middleware, routing) and starts listening for HTTP requests.
- `appsettings.json` — configuration file (connection strings, logging, etc. go here later).
- `-n` names the project, `-o` sets the output folder (keeps things tidy under `src/`).

**`dotnet new classlib -n <Name> -o src/<Name>`**
`classlib` = class library, just C# code, not runnable on its own. Produces a `.csproj` with no web server config and no `Program.cs`, plus a placeholder `Class1.cs` to delete. A class library only exists to be *referenced* by something else.

**Why Application, Infrastructure, and Domain are all `classlib`:**
None of them are web servers themselves; they're C# logic the Api project pulls in. Only Api needs to actually listen for HTTP requests, so only it uses the `webapi` template.

**What each project will actually hold:**
- **Domain** — plain classes (`Client`, `Property`, `Job`, `Payment`). Zero NuGet dependencies, deliberately.
- **Application** — interfaces (e.g. `IClientRepository`) and business logic (e.g. recurring job date calculation). References Domain.
- **Infrastructure** — the real EF Core `DbContext` and repository implementations talking to PostgreSQL. References Domain and Application.
- **Api** — controllers and HTTP wiring. References Application and Infrastructure.

**`dotnet sln add <project>.csproj`**
Registers each project with the `.sln` file so they show up together and build together.

**`dotnet add <ProjectA> reference <ProjectB>`**
Lets ProjectA's code actually call ProjectB's code. Without this, two projects sitting in the same solution still can't see each other's classes.

---

## 7. Domain Entities — Design Decisions

Relationship shape decided: `Client (1)──(many) Property (1)──(many) Job (1)──(many) Payment`. Job→Payment is one-to-many, not one-to-one, since a single job can be paid with a mix of cash and Venmo (split/partial payments).

Key decisions made while writing `Client`, `Property`, `Job`, `Payment`:

- **`int Id` over GUID** — simplest option that works; auto-incrementing integers are easier to read while debugging. GUIDs matter more in distributed systems generating IDs independently, not the case here.
- **Nullable reference types (`string? Email`)** — `?` means "this can be null," no `?` means "guaranteed never null." Forces explicit handling of optional fields (not every client has an email) instead of runtime null-reference crashes.
- **Navigation properties** (`Client? Client` on Property, `List<Property> Properties` on Client) — let EF Core (and our own code) walk a relationship in both directions. EF Core uses these plus the foreign key (`ClientId`) to build the actual SQL joins later; we never write that SQL ourselves.
- **`decimal` for money, never `double`/`float`** — floating-point types use binary math that can introduce rounding errors (e.g. `0.1 + 0.2` isn't always exactly `0.3`). `decimal` is built for exact currency math. Common interview question, common junior mistake to get wrong.
- **`= new()` on list properties** — avoids the list defaulting to `null`; lets us safely call `.Add()` right after creating an entity.
- **`DateTime.UtcNow`, not `DateTime.Now`** — `.Now` uses the server's local time zone, which breaks if the app is ever deployed somewhere else or has users across time zones. Store UTC, convert to local time only when displaying.
- **Enums live next to the class that uses them** (e.g. `JobStatus` inside `Job.cs`) rather than a separate `Enums` folder — a dedicated folder for three small enums is more structure than the project currently needs ("earn its spot" principle).

---

## 8. Payment Methods — Enum Expansion and String Storage Decision

Expanded `PaymentMethod` from just `Cash, Venmo` to `Cash, Venmo, Check, Zelle, DirectDeposit`, since a real cash-based service business realistically sees checks and direct deposits too. Done now, before any migration exists, since expanding later is easy but reordering existing values is not (see below).

**Why enum order matters:** EF Core stores enums as plain integers by default (`Cash = 0`, `Venmo = 1`, etc., based on position). Reordering or inserting a new value in the middle of the list later would silently corrupt the meaning of every existing stored row. New values must always be added at the end once real data exists.

**Decision: store enums as strings, not integers, in the database.** Tradeoff considered:
- **Integer storage (default):** marginally smaller/faster, irrelevant at this app's scale. Downside: meaning only exists in C# code; looking directly at the database shows `2`, not `Check`; reordering is a landmine.
- **String storage:** database is self-describing (`"Zelle"` instead of `4`), removes the reordering risk entirely. Slightly more storage, genuinely irrelevant here.

Chosen: **string storage**, via an EF Core **value converter** (`HasConversion<string>()`), configured in the Infrastructure layer's `DbContext`, not in the Domain entity itself. The `Payment` class keeps using `PaymentMethod.Cash` etc. exactly as-is; only the persistence layer knows it's stored as a string. Good demonstration of why Domain and Infrastructure are separated: the entity doesn't know or care how it's persisted.

---

## 9. Why PostgreSQL — Database Options Compared

- **SQLite** — single-file database, no server process, zero setup. Great for mobile/desktop apps or single-user tools. Limitation: handles concurrent writes poorly (one write at a time, database-wide). Ruled out because Phase 4's client portal needs real concurrency handling (multiple clients booking appointments, conflict checking) as an explicit teaching goal.
- **PostgreSQL** *(chosen)* — full client-server relational database. Handles many simultaneous connections/writes safely, real row-level locking, transactions, and constraints enforced at the database level. Open source, vendor-neutral, increasingly the industry default over SQL Server.
- **MySQL** — comparable capability to PostgreSQL, historically popular (PHP/WordPress-era web stacks). PostgreSQL has pulled ahead in developer mindshare, generally stronger on complex queries, data integrity constraints, and JSON types. Not wrong, just less in-demand today.
- **SQL Server** — Microsoft's relational database. Enterprise-grade but costs money at scale and signals "Microsoft-only shop." Deliberately avoided for that reason (see entry on original stack decisions).
- **MongoDB / NoSQL** — stores flexible JSON-like documents instead of tables with fixed columns. Good for data whose shape varies a lot per record, or massive horizontal scale over strict consistency. Wrong fit here: our data (Client → Property → Job → Payment) is inherently relational with clear foreign-key relationships; forcing it into documents means duplicating data or manually reconstructing joins in app code.

**Bottom line:** Phase 4's concurrency requirement rules out SQLite; the relational shape of the data rules out MongoDB-style databases. Among relational options, PostgreSQL is free, open source, cross-platform, and the one most commonly expected in interviews right now.

---

## 10. Installing EF Core and the PostgreSQL Provider

Three separate pieces installed, each with a different job:

- **`Microsoft.EntityFrameworkCore`** (installed in Infrastructure) — the core ORM library itself. Gives us `DbContext`, change tracking, and LINQ-to-SQL translation. Database-agnostic on its own; it doesn't know how to talk to any specific database.
- **`Npgsql.EntityFrameworkCore.PostgreSQL`** (installed in Infrastructure) — the PostgreSQL provider. EF Core needs a provider package per database target (a different one exists for SQL Server, SQLite, etc.). Npgsql is the actual .NET driver for PostgreSQL; this package plugs it into EF Core so `UseNpgsql(...)` becomes available when configuring the `DbContext`.
- **`Microsoft.EntityFrameworkCore.Design`** (installed in **Api**, not Infrastructure) — build-time tooling that generates migrations and scaffolds code. Not needed at runtime. This package must live in the "startup project," the one with an entry point (`Program.cs`) that the `dotnet ef` CLI can actually launch to inspect the `DbContext`. Infrastructure is just a class library with no entry point, so `dotnet ef` commands would fail if Design were installed there instead.
- **`dotnet-ef`** (installed globally via `dotnet tool install --global dotnet-ef`) — a separate command-line tool, not a NuGet package referenced by any project. The packages above give the *code* the ability to use EF Core; this tool gives the *terminal* the actual commands (`dotnet ef migrations add`, `dotnet ef database update`, etc.). Installed once per machine, not per-project.

**Mental model:** Infrastructure gets the libraries that let the app talk to Postgres at runtime. Api gets the one library that lets the `dotnet ef` tool generate migrations at build/dev time. The global tool is what actually runs those commands from the terminal.

---

## 11. Build Error: "Cannot Use Local Variable Before It Is Declared"

Hit `CS0841` in `Program.cs` when wiring up the `DbContext`. Cause: the `AddDbContext` code got pasted *above* `var builder = WebApplication.CreateBuilder(args);` instead of below it.

**Why this breaks:** C# reads top-flops-to-bottom in `Program.cs`'s top-level statements. `builder` doesn't exist as a variable until the line that declares it (`var builder = WebApplication.CreateBuilder(args);`) actually runs. Any reference to `builder` above that line, even though it's "later" in the same file logically to a human skimming it, is a reference to something that doesn't exist yet from the compiler's point of view.

**Fix:** move `var builder = WebApplication.CreateBuilder(args);` to be the first executable line, then everything that calls `builder.Services.Add...(...)` (both `AddOpenApi()` and `AddDbContext(...)`) comes after it, grouped together, before `builder.Build()`.

**General lesson:** in top-level `Program.cs` files (the modern minimal-hosting style, no `Main` method visible), execution order is still just normal sequential C#, top to bottom. There's no hidden reordering magic just because the boilerplate looks different from a traditional `Main(string[] args)` method.

---

## 12. NuGet Security Warning (NU1903) — Why It's Not Blocking

Build succeeded with 2 warnings, both `NU1903`, flagging that `Microsoft.OpenApi` version 2.0.0 has a known high-severity vulnerability (GHSA advisory linked in the warning text).

**Why this is a warning, not an error:** NuGet's vulnerability audit runs on every restore/build to surface known CVEs in installed packages, but it never fails the build automatically, it's advisory. The project still compiles and runs fine.

**Why it's fine to leave alone for now:** this app isn't deployed or exposed to the internet yet, it's a local dev/portfolio project. Real risk exposure from this particular package would come from exploiting whatever the vulnerability actually is, most OpenAPI-related CVEs are around malformed schema parsing, which doesn't apply in a closed local environment.

**Not ignoring it forever though.** Before any real deployment (Phase 5), the move is:
```bash
dotnet list package --vulnerable
```
which lists every package with a known advisory and severity, then updating to whatever patched version NuGet recommends.

---

## 13. First EF Core Migration Command

```bash
dotnet ef migrations add InitialCreate --project ../LawnCareApp.Infrastructure --startup-project .
```

Run from `src/LawnCareApp.Api`. Two flags matter here because the project is split across layers:

- **`--project ../LawnCareApp.Infrastructure`** — tells `dotnet ef` where the actual `DbContext` class lives, and where the generated migration files should be written. Migrations physically live in Infrastructure, next to the `DbContext`, not in Api.
- **`--startup-project .`** — tells the tool which project to actually *run* to gather configuration (the connection string in `appsettings.json`, the DI registration of `LawnCareDbContext`). Infrastructure is just a class library, it has no `Program.cs` and can't be launched on its own. Api is the runnable entry point, so the tool boots it up briefly behind the scenes just to read its configuration and discover the `DbContext`, then writes migration files back into Infrastructure.

**What gets generated on success:** a new `Migrations/` folder inside `LawnCareApp.Infrastructure` containing a timestamped file (e.g. `20250717_InitialCreate.cs`, the actual migration with `Up()`/`Down()` methods describing the schema change) and `LawnCareDbContextModelSnapshot.cs` (a full snapshot of the current model, used by EF Core to diff against next time a migration is added).

---

## 14. Applying the Migration and Confirming the Database

Ran:

```bash
dotnet ef database update --project ../LawnCareApp.Infrastructure --startup-project .
```

This is the command that actually executes the migration against PostgreSQL, `migrations add` (section 13) only generated the C# migration files, it didn't touch the database at all. `database update` is the step that runs the generated `Up()` method and creates real tables.

**The scary-looking "fail:" line was expected, not a real error.** EF Core always starts by querying its internal tracking table, `__EFMigrationsHistory`, to see which migrations have already been applied. On a completely fresh database, that table doesn't exist yet, so the first `SELECT` against it fails:

```
fail: Microsoft.EntityFrameworkCore.Database.Command[20102]
      Failed executing DbCommand ... SELECT "MigrationId", "ProductVersion" FROM "__EFMigrationsHistory" ...
```

EF Core catches this internally, interprets it as "no migrations have ever run," creates the `__EFMigrationsHistory` table itself, and proceeds normally. The line that actually confirms success is the one after it:

```
Applying migration '20260717063533_InitialCreate'.
Done.
```

**Confirmed the tables exist for real**, independent of EF Core, by querying PostgreSQL directly:

```bash
psql lawncareapp -c "\dt"
```

Output:

```
 Schema |         Name          | Type  |     Owner      
--------+-----------------------+-------+----------------
 public | Clients               | table | marcoscisneros
 public | Jobs                  | table | marcoscisneros
 public | Payments              | table | marcoscisneros
 public | Properties            | table | marcoscisneros
 public | __EFMigrationsHistory | table | marcoscisneros
```

All four domain tables (`Clients`, `Jobs`, `Payments`, `Properties`) exist, plus EF Core's own internal `__EFMigrationsHistory` tracking table. This is the first point in the project where the full chain, Domain entities → EF Core `DbContext` → migration → PostgreSQL, has been verified working end to end.

**Phase 1 status:** database layer is done. Remaining before Phase 1 is complete: CRUD endpoints (Clients and Properties first, then Jobs and Payments) and the single admin user with a hashed password via ASP.NET Core Identity.

---

## 15. DTOs — What They Are and What Breaks Without Them

**DTO = Data Transfer Object.** A plain object whose only job is to define the exact shape of data going into or out of an API endpoint, kept separate from the database entity.

**Problem 1: circular references crash JSON serialization.** `Client` has a `List<Property> Properties`, and each `Property` has a `Client` nav property pointing back. If a controller returns the `Client` entity directly (with `.Include(c => c.Properties)` loaded), the JSON serializer walks Client → Properties → Client → Properties forever, since it has no way to know it already visited that object. This throws at runtime:

```
System.Text.Json.JsonException: A possible object cycle was detected.
```

The "quick fix" (`ReferenceHandler.IgnoreCycles` in `Program.cs`) stops the crash but silently sets the repeated reference to `null` instead of erroring, so `property.client` comes back `null` with no warning. Worse than a real error, since it fails quietly instead of loudly.

**Problem 2: entities expose more than intended, in both directions, independent of any circular reference.**
- **Outbound:** any field added to `Client` later (e.g. an internal admin note) gets sent to every API caller automatically unless explicitly hidden. A DTO only lists what should be public, so nothing leaks by accident.
- **Inbound:** if a POST endpoint accepted the raw `Client` entity as input instead of `CreateClientDto`, a caller could include `"id": 9999` in the request body and potentially set or overwrite a specific database row. `CreateClientDto` has no `Id` field at all, so that's structurally impossible, not just something the code has to remember to check for.

**Takeaway:** the circular-reference crash is the loudest, most immediate failure mode, but the deeper reason DTOs are standard practice is that they define a deliberate, minimal contract per operation instead of exposing the full database shape (in either direction) by default.

---

## 16. Bug: 404 on Every Controller Route — Missing `AddControllers()` / `MapControllers()`

Wrote `ClientsController.cs` with `[ApiController]` and `[HttpPost]`/`[HttpGet]` etc., but every request to `/api/clients` returned a plain `404 Not Found`, no error, no crash, just "route doesn't exist."

**Root cause:** `Program.cs` was still the untouched scaffold from `dotnet new webapi`, which in recent .NET templates defaults to **minimal API style** (routes defined inline with `app.MapGet(...)`, no controllers at all), not controller-based routing. Two lines controllers actually depend on were missing:

- `builder.Services.AddControllers();` — tells ASP.NET Core to scan the project for `[ApiController]` classes and register them as controllers
- `app.MapControllers();` — wires those discovered controllers into the request pipeline so incoming requests get matched against their `[Route]`/`[HttpGet]`/`[HttpPost]` attributes

Without both lines, the controller class compiles fine (no build error), but ASP.NET Core never learns it exists as something requests can be routed to. Hence a clean 404, not a crash, since from the router's perspective the route genuinely doesn't exist.

**Fix:** added both lines to `Program.cs`, and removed the leftover `/weatherforecast` minimal-API sample route and its `WeatherForecast` record, since neither was part of the actual app.

**Lesson:** `dotnet new webapi` scaffolds a *runnable* project, but "runnable" isn't the same as "ready for controllers." Any fresh ASP.NET Core Web API project needs `AddControllers()` + `MapControllers()` explicitly added before controller classes will actually do anything.

---

## 17. Full CRUD Verified End to End (Clients)

With the `Program.cs` fix in place, ran all four operations against the real running app and real PostgreSQL database, not just checked that the code compiled:

- **POST** `/api/clients` → `201`-equivalent success, returned the created client with a real auto-generated `Id` and UTC `CreatedAt`
- **Confirmed directly in Postgres** (`psql lawncareapp -c "SELECT * FROM \"Clients\";"`) that the row actually persisted, not just something the API held in memory
- **GET** `/api/clients` → returned the client back as a JSON array
- **PUT** `/api/clients/1` → `204 No Content`, updated fields correctly
- **DELETE** `/api/clients/1` → `204 No Content`, row removed

This confirmed the full chain works end to end: curl → Kestrel (the built-in ASP.NET Core web server) → routing → controller action → EF Core → PostgreSQL, and back out as JSON. First real proof the layered architecture (Api → Infrastructure → Domain) is actually functioning together, not just individually compiling.

**Also confirmed in practice:** the UTC vs. local time distinction from section 7. The JSON response showed `"createdAt":"2026-07-17T06:58:49.877382Z"` (UTC, note the `Z`), while `psql`'s direct output showed `2026-07-17 01:58:49.877382-05` (same instant, displayed in local Central time). Same timestamp, two different display conventions, exactly as designed.

---

## 18. How POST, PUT, and DELETE Actually Reach the Database

All three write operations follow the same two-phase pattern: **stage a change in memory**, then **`SaveChangesAsync()` translates whatever's staged into real SQL and executes it.** Nothing touches PostgreSQL until `SaveChangesAsync()` is called.

**POST (Create):**
1. `_dbContext.Clients.Add(client)` marks a brand-new, in-memory `Client` object (no `Id` yet) as "insert this." No SQL runs yet.
2. `SaveChangesAsync()` generates `INSERT INTO "Clients" (...) VALUES (...)`, sends it to PostgreSQL, and reads back the auto-generated `Id` PostgreSQL assigned, populating it onto the in-memory object.
3. Only after this call does `client.Id` have a real value, which is why `CreatedAtAction` (which needs `client.Id`) has to come after `SaveChangesAsync()`, not before.

**PUT (Update):**
1. `FindAsync(id)` runs a `SELECT` to load the current row, and EF Core's change tracker silently takes a snapshot of what the row looked like at load time.
2. Setting `client.FirstName = request.FirstName` etc. just mutates a C# object in memory, no SQL yet, no explicit "mark as changed" call needed.
3. `SaveChangesAsync()` compares the object's current values against the snapshot from step 1, figures out exactly which columns actually changed, and generates an `UPDATE` statement only for those columns.

**DELETE:**
1. `FindAsync(id)` loads the row into memory (has to exist as a tracked entity before EF Core can generate a delete for it).
2. `_dbContext.Clients.Remove(client)` marks it for deletion, still no SQL yet.
3. `SaveChangesAsync()` generates and executes `DELETE FROM "Clients" WHERE "Id" = @id`.

**Why GET is different:** reads (`ToListAsync()`, `FindAsync()` used purely to return data) never call `SaveChangesAsync()` at all, since nothing was staged as a change. Only writes need that final commit step.

**Mental model:** `Add()`, property mutation, and `Remove()` are all just talking to EF Core's in-memory change tracker. `SaveChangesAsync()` is the one moment where accumulated staged changes get converted into actual SQL and sent to PostgreSQL, in a single round trip, even if multiple things were staged at once.

---

## 19. Properties CRUD — Bug Fix and Full Verification

**Bug hit while wiring up Properties:** build failed with `CS0101` ("namespace already contains a definition") for `PropertyDto`, `CreatePropertyDto`, and `UpdatePropertyDto`, plus `CS8863` errors about partial type declarations.

**Root cause:** the actual controller class never made it into `PropertiesController.cs`. Instead, that file ended up containing a second copy of the DTO record definitions (the same ones already correctly sitting in `PropertyDtos.cs`), plus a stray leading backslash typo on the first `using` line. `grep -rn "record PropertyDto" src/LawnCareApp.Api/` was the fastest way to confirm this, it showed the same type declared in two different files, which is what C# was actually complaining about. Fixed by replacing the full contents of `PropertiesController.cs` with the real controller code (GET/POST/PUT/DELETE actions), leaving `PropertyDtos.cs` untouched.

**Lesson:** when a `CS0101` duplicate-definition error shows up, `grep -rn "record TypeName" <project folder>` is the fastest way to find every location a type is declared, rather than manually scanning file by file.

**Also hit a transient environment issue, not a code bug:** after restarting for a new session, POST requests failed with `Npgsql.NpgsqlException: Failed to connect to 127.0.0.1:5432 ... Connection refused`. This meant PostgreSQL itself wasn't running (most likely stopped via `brew services stop` at the end of the prior session and never restarted). Fixed with `brew services start postgresql@<version>`, confirmed via `psql lawncareapp -c "\dt"` before retrying. Controllers and EF Core code were never the problem, the database service was simply down.

**Full CRUD verified end to end for Properties**, same pattern as Clients:
- **POST** with a valid `clientId` → `201 Created`, correct `Location` header pointing at the new resource, response body confirms the foreign key (`clientId`) was stored correctly
- **POST** with a nonexistent `clientId` (`9999`) → `400 Bad Request` with the custom message `"No client exists with Id 9999."`, confirming the `AnyAsync` existence check catches bad foreign keys before ever reaching PostgreSQL's own constraint enforcement
- **GET** `/api/properties` → returned the created property correctly
- **PUT** `/api/properties/1` → `204 No Content`, fields updated
- **DELETE** `/api/properties/1` → `204 No Content`, row removed

Properties CRUD is now confirmed working end to end, same confidence level as Clients. Next: Jobs CRUD, the first entity where actual business logic (recurring job date calculation) is expected, and the first real candidate for something living in the Application project instead of directly in a controller.

---

## 20. Jobs CRUD — Enum String Serialization and a Stale-Server Gotcha

**New decision made before writing Jobs: enums in API responses.** By default, `System.Text.Json` serializes C# enums as their underlying integer (`Status: 0` instead of `"Status": "Scheduled"`), same root issue as the `PaymentMethod` database storage decision in section 8, just showing up in JSON output instead of SQL storage. Fixed globally with one line in `Program.cs`:

```csharp
builder.Services.AddControllers()
    .AddJsonOptions(options =>
        options.JsonSerializerOptions.Converters.Add(new System.Text.Json.Serialization.JsonStringEnumConverter()));
```

This applies to every enum in every DTO project-wide, not just Jobs. Confirmed working: `GET /api/jobs/1` correctly returned `"status":"Scheduled"` and `"recurrence":"Weekly"` as readable strings, not `0`/`1`.

**Also applied the same string-storage decision from section 8 to `JobStatus` and `RecurrencePattern` in the database**, via `HasConversion<string>()` in `LawnCareDbContext.OnModelCreating`, same reasoning: self-describing rows, no reordering landmine. This changed the column type from integer to string, requiring a new migration (`JobEnumsAsStrings`), generated and applied before testing.

**Debugging note: a clean 404 that wasn't a code bug.** After adding `JobsController.cs` and rebuilding successfully, every request to `/api/jobs` still 404'd, including one with what should've been a valid `propertyId`. `cat`'ing the controller file showed it was actually correct this time (unlike the earlier `PropertiesController.cs` mixup), and `grep -rn "record JobDto"` showed no duplicate definitions either.

**Actual cause: the `dotnet run` process was still the old one from before `JobsController.cs` existed.** ASP.NET Core discovers controllers once, at startup, it does not hot-reload new controller classes into a server that's already running. Restarting the server (`Ctrl+C`, then `dotnet run` again) picked up the new controller immediately, confirmed by the very next request returning a proper `400` (not a `404`) once a malformed test request was sent.

**Lesson:** a `404` on a route that should exist, right after adding a *new* controller class (as opposed to editing an existing one), is a strong signal to restart the running server before assuming the routing code itself is wrong. This is different from editing an existing, already-registered controller's method bodies, which typically does get picked up via hot reload during `dotnet run`; adding a brand-new controller class is the case that reliably needs a full restart.

**Full CRUD verified end to end for Jobs**, same pattern as Clients and Properties:
- **POST** with a valid `propertyId` → `201 Created`, correct `Location` header, `status`/`recurrence` returned as readable strings
- **POST** with a nonexistent `propertyId` (`9999`) → `400 Bad Request` with `"No property exists with Id 9999."`, confirming the `AnyAsync` existence check pattern (established with Properties → Clients) extends cleanly to Jobs → Properties
- **GET** `/api/jobs` and `/api/jobs/{id}` → returned the job correctly
- **PUT** `/api/jobs/1` → `204 No Content`, successfully changed `status` to `"Completed"`
- **DELETE** `/api/jobs/1` → `204 No Content`, row removed

**Explicit scope note:** this is CRUD only, no scheduling logic yet. `RecurrencePattern` is currently just a stored label on a single job row, nothing computes future occurrences from it. That's the actual Phase 2 work, and the first real candidate for logic living in the currently-empty Application project instead of directly in a controller.

Three entities (Clients, Properties, Jobs) now have fully verified CRUD. Payments is next, same pattern, existence check against `Jobs` this time, then Phase 1 closes out with ASP.NET Core Identity for the single admin user.

---

## 21. Payments CRUD — Full Verification and a Mixed Error-Format Observation

Payments followed the same shape as Jobs and Properties: `CreatePaymentDto`/`UpdatePaymentDto` excluding the reassignable foreign key (`JobId`) from updates, an `AnyAsync` existence check against `Jobs` before insert, and a new validation attribute worth calling out.

**`[Range(0.01, 100000)]` on `Amount`:** `[Required]` alone only checks that a field isn't missing, it says nothing about whether the value makes sense. Without `Range`, a `decimal` field happily accepts `-10` or `0`. `Range` rejects nonsensical payment amounts at the API boundary, before the request ever reaches the database.

**Full CRUD verified end to end:**
- **POST** with a valid `jobId` → `201 Created`, `method` correctly serialized as the readable string `"Cash"` (confirms both the `PaymentMethod` string-conversion setup from section 8 and the global `JsonStringEnumConverter` from section 20 apply here too)
- **POST** with `amount: -10` → `400`, rejected by the `[Range]` attribute automatically, before the controller method body ran
- **POST** with a nonexistent `jobId` (`9999`) → `400` with the custom `"No job exists with Id 9999."` message
- **GET**, **PUT** (changed amount and method), **DELETE** → all behaved correctly, `204` on writes

**Worth noting: the two `400` responses above have genuinely different shapes.** The `[Range]` failure returned `application/problem+json` with a structured `errors` object (`{"Amount":["The field Amount must be between 0.01 and 100000."]}`), generated automatically by `[ApiController]`'s built-in model validation. The `jobId` existence failure returned plain `text/plain` (`No job exists with Id 9999.`), since that's a manual `BadRequest(string)` call written inside the controller action itself. Both are valid `400 Bad Request` responses, but any real API consumer (the React frontend, later) would need to parse them differently. Worth standardizing into one consistent error shape in Phase 3, not a problem right now, just a thing to be aware of.

**Phase 1 CRUD is now complete.** All four entities, Clients, Properties, Jobs, Payments, have fully tested Create/Read/Update/Delete endpoints, each following the same established pattern: DTOs excluding reassignable foreign keys from updates, `AnyAsync` existence checks against parent entities before insert, `SaveChangesAsync()` as the single commit point for all writes, string-based enum storage and serialization. The one thing left to close out Phase 1 per the original plan: setting up ASP.NET Core Identity for the single admin user with a hashed password.

---

## 22. What's Actually Querying the Database — LINQ, Not KQL

Worth a clear distinction, since it's easy to conflate query languages that sound related but aren't.

**KQL (Kusto Query Language) is unrelated to this project's database work.** KQL is used with Azure Data Explorer and Azure Monitor/Log Analytics, for querying logs and telemetry (e.g. "show me every 500 error in the last hour"). It'll actually show up later, in Phase 5's observability work if Azure's logging tools are used, but it has nothing to do with querying `Clients`/`Properties`/`Jobs`/`Payments`.

**What's actually being used is LINQ**, a C# language feature, not a database-specific query language at all. Code like:

```csharp
var clients = await _dbContext.Clients
    .Select(c => ToDto(c))
    .ToListAsync();
```

is real C# syntax (`.Select()`, `.Where()`, `.Any()`, `.FirstOrDefault()`, etc.), and LINQ works the same way over any C# collection, in-memory lists included, not just databases.

**EF Core is the layer that translates LINQ into actual SQL for whatever database is configured.** A call like:

```csharp
var propertyExists = await _dbContext.Properties.AnyAsync(p => p.Id == request.PropertyId);
```

gets translated by EF Core into PostgreSQL's own SQL dialect behind the scenes, roughly:

```sql
SELECT EXISTS(SELECT 1 FROM "Properties" WHERE "Id" = @propertyId)
```

The three-layer picture: **C# code (LINQ) → EF Core (translator) → real SQL sent to the database.** This is the actual point of an ORM: if the database were swapped from PostgreSQL to SQL Server, the LINQ code wouldn't need to change at all, only the EF Core provider package would.

**Raw SQL is still possible when needed** (`_dbContext.Database.ExecuteSqlRaw(...)` / `FromSqlRaw(...)`), for cases too complex or performance-sensitive for LINQ to express cleanly. Not needed yet, everything through Phase 1's CRUD has been simple enough for LINQ. Likely to come up in Phase 2+, once queries involve things like recurring job date calculations or payment total aggregations.

---

## 23. Authentication Explained — Cookies vs. JWT, and Where Identity Fits

**The actual problem being solved:** right now, every endpoint in the API is wide open, anyone can POST/PUT/DELETE anything, no login required. The fix needs to answer: how does the server know "this request is really from my dad, who's allowed to do admin things," on every single request, given that **HTTP is stateless**, meaning each request is a fully isolated event with no built-in memory of earlier requests. Something has to be attached to every request that proves "I already logged in."

**The general pattern, regardless of technique:**
1. User logs in once (username + password)
2. Server verifies it and hands back some kind of proof
3. Client sends that proof back on every future request
4. Server checks the proof is valid and now knows who's asking

Cookies and JWTs are two different implementations of steps 2 through 4. Both solve the same problem, differently.

**Cookies (the traditional web app approach):**
- **Cookie** — a small piece of data a server tells the browser to store, which the browser then automatically re-sends on every future request to that same site, no extra code needed.
- **Session ID** — a random, meaningless string the server generates at login and stores in its own memory/database, mapped to "this is user X." The cookie holds this ID.
- **Key trait: server-side state.** The ID means nothing on its own, it's a lookup key. The server has to remember something for every logged-in user.
- **Why this doesn't fit this project well:** the React frontend and the ASP.NET Core API are two separate applications on two separate origins (ports). Cookies are automatic within a single origin, but sharing them across two separate origins requires much stickier CORS configuration, since cookies were designed around "one website, one server," not a decoupled API + SPA pair.

**JWT (JSON Web Token, the approach chosen here):**
- **JWT** — a signed piece of text the server builds at login, containing **claims** (small pieces of identity data, e.g. `{"userId": "abc", "role": "admin"}`), cryptographically signed with a secret key only the server knows.
- **Claim** — one fact embedded inside the token about who the user is or what they're allowed to do.
- **`Authorization` header / `Bearer` token** — after login, the client stores the JWT itself (not the server) and manually attaches it to every future request via an HTTP header formatted `Authorization: Bearer <token>`.
- **Signing key** — the secret string (generated via `openssl rand -base64 32`, stored in `appsettings.json` under `Jwt:Key` for now) used both to sign tokens at login and verify them on every later request. This project uses **symmetric signing**, one shared secret does both jobs, as opposed to a public/private key pair.
- **Key trait: stateless authentication.** The server never looks anything up in storage to verify a request, it just checks the token's signature against its own secret key. If the signature is valid, everything inside the token is trusted, since only the server could have signed it correctly in the first place.
- **Why this fits this project specifically:** no server-side session needs to be kept in sync, which matches the same reasoning (sections 4-5 of this log) behind choosing a decoupled Web API + React SPA over a server-rendered approach in the first place. A JWT works identically whether the client is the React app, a future mobile app, or a raw curl command.

**Where ASP.NET Core Identity actually fits in:** Identity itself has nothing to do with cookies vs. JWT, that's a separate concern. Identity's actual job:
- **`IdentityUser`** — the built-in user model (`Id`, `UserName`, `PasswordHash`, `Email`, etc.), stored in the `AspNetUsers` table.
- **Password hashing and verification** — Identity never stores a plaintext password, only a one-way hash, and provides the built-in logic to check a submitted password against that hash correctly and securely.
- **Roles** — `AspNetRoles` and `AspNetUserRoles`, for later when admin vs. client-facing accounts (Phase 4) need different permission levels.

Identity can be configured to issue cookies **or** paired with JWT, it doesn't care which. This project uses Identity purely for "store the admin's hashed password and verify it correctly at login," paired with the `Microsoft.AspNetCore.Authentication.JwtBearer` package for "prove you're still logged in on every request afterward."

**The actual flow being built:**
```
1. POST /api/auth/login  { "username": "dad", "password": "..." }
       ↓
   Identity checks the submitted password against the hash stored in AspNetUsers
       ↓ (match)
   Server builds a JWT containing the user's id and role, signs it with the
   secret key from appsettings.json, returns it in the response
       ↓
2. Client stores the token, attaches it to every future request:
   Authorization: Bearer eyJhbGc...
       ↓
3. Every protected endpoint (e.g. DELETE /api/clients/5) has JwtBearer
   middleware check: is a valid, correctly-signed token attached?
   Yes → request proceeds. No → 401 Unauthorized.
```

**Practical note on where the signing key lives right now:** it's in `appsettings.json` in plaintext, acceptable for local development, but exactly what Phase 3 (Secrets Management) is meant to formalize later, moving it to an environment variable or a real secrets manager instead of a checked-in config file.

---

## 24. ASP.NET Core Identity + JWT — Built and Verified End to End

**What got built, in order:**
1. Installed `Microsoft.AspNetCore.Identity.EntityFrameworkCore` (Infrastructure) and `Microsoft.AspNetCore.Authentication.JwtBearer` (Api)
2. Changed `LawnCareDbContext` to inherit `IdentityDbContext<IdentityUser>` instead of plain `DbContext`, and added `base.OnModelCreating(modelBuilder)` as the first line of the override, without this call, Identity's own table configuration (`AspNetUsers`, `AspNetRoles`, etc.) never gets applied
3. Generated and applied a migration (`AddIdentityTables`), creating seven new tables: `AspNetUsers`, `AspNetRoles`, `AspNetUserRoles`, `AspNetUserClaims`, `AspNetRoleClaims`, `AspNetUserLogins`, `AspNetUserTokens`, all with `ON DELETE CASCADE` foreign keys back to the user/role tables
4. Added a `Jwt` section (`Key`, `Issuer`, `Audience`) to `appsettings.json`, with the key generated via `openssl rand -base64 32`
5. Registered `AddIdentity<IdentityUser, IdentityRole>()` and `AddAuthentication().AddJwtBearer(...)` in `Program.cs`, plus `app.UseAuthentication();` before `app.UseAuthorization();` (order matters: authentication identifies who's asking, authorization decides what they can do, so authorization can't meaningfully run first)
6. Built `AuthController` with `register` (creates a user via Identity's `UserManager`, which hashes the password automatically) and `login` (verifies the password via `CheckPasswordAsync`, then builds and signs a JWT containing the user's id and username as claims, expiring 8 hours out)

**Bug hit: `500` on register, `System.ArgumentNullException: Value cannot be null (Parameter 's')`.** Root cause: the `Jwt` section was described in conversation but never actually saved into `appsettings.json`, so `builder.Configuration["Jwt:Key"]` returned `null` at runtime. The `!` null-forgiving operator in the C# code only suppressed the compiler's warning, it did nothing to stop the actual null value from reaching `Encoding.UTF8.GetBytes(...)` and crashing. Confirmed via `cat appsettings.json`, which showed the file only had `ConnectionStrings`, `Logging`, and `AllowedHosts`, no `Jwt` section at all. Fixed by actually adding the block and restarting the server (config is read once at startup, same restart requirement as adding a new controller class).

**Full authentication flow verified end to end:**
- **Register** (`POST /api/auth/register`) → `200 OK`, confirmed via direct `psql` query that `AspNetUsers` stored the real username but only a long hashed string for `PasswordHash`, never the plaintext password
- **Login** (`POST /api/auth/login`) → `200 OK` with a real three-part JWT (`header.payload.signature`) and a correct `expiresAt` 8 hours out
- **Protected endpoint without a token** (`ClientsController` after adding `[Authorize]`) → `401 Unauthorized` with a `WWW-Authenticate: Bearer` header, correct standard behavior
- **Protected endpoint with a valid token** (`Authorization: Bearer <token>` header) → `200 OK`, same data as before `[Authorize]` was added

**One structural detail worth remembering:** Identity's `AspNetUsers.Id` is a string (GUID), not an auto-incrementing integer like `Client.Id`/`Property.Id`/etc. Identity's default key type differs from the domain entities' own convention (section 7), this is just how `IdentityUser` is built, not a decision made in this project.

**JWT payload is encoded, not encrypted, worth remembering going forward:** the middle segment of a JWT is base64, anyone holding a token can decode and read the claims in plain text. The signature only proves the token wasn't tampered with, it does not keep the claims secret. Never put sensitive data (passwords, SSNs, etc.) directly into a JWT's claims.

**Only `ClientsController` is protected so far.** Properties, Jobs, and Payments controllers are still wide open, `[Authorize]` needs to be added to each before Phase 1's auth work is actually complete.

---

## 25. All Controllers Locked Down — Phase 1 Complete

Added `[Authorize]` to `PropertiesController`, `JobsController`, and `PaymentsController`, same one-line pattern as `ClientsController`. Confirmed via curl that all three now return `401 Unauthorized` with no token attached.

**`AuthController` deliberately left unprotected.** `login` can't require a token, since a token is the *output* of logging in, requiring one to reach the endpoint would make it impossible to ever get the first token. `register` is left open for the same practical reason (no admin account exists yet the very first time the app runs), with an explicit flag that this is a local single-admin-app tradeoff: leaving `register` open to anyone who finds the endpoint is fine here, but it's exactly the kind of thing to lock down or remove before any real deployment (Phase 3 territory).

**Phase 1 status: complete.** All four domain entities (Clients, Properties, Jobs, Payments) have fully tested CRUD, and the entire API now requires real, working JWT authentication end to end: password hashing via Identity, signed tokens on login, and `[Authorize]`-gated access on every data endpoint. Next up is Phase 2: recurring job scheduling logic (the first real candidate for code living in the Application project) and the basic admin frontend.

---

## 26. Restructured to a Single Project — Clean Architecture Traded for Folder-Based Organization

**Decision:** moved off the 4-project Clean/Onion Architecture split (`Domain`/`Application`/`Infrastructure`/`Api` as four separate `.csproj` projects) to a single project (`LawnCareApp.Api`) organized by folder instead: `Controllers/`, `Dtos/`, `Models/`, `Data/`, `Services/`, `Helpers/`.

**The real tradeoff, worth being honest about:** the multi-project structure had the compiler physically enforcing layer boundaries, `Domain` genuinely could not reference EF Core, because the package wasn't installed there at all. Collapsing to one project loses that, nothing now stops a class in `Models/` from referencing EF Core directly, the separation is a maintained convention, not a compiler guarantee. This was a deliberate, informed tradeoff for a simpler, more familiar structure at this project's current scale, not an accident.

**`Views` and `Areas` (classic ASP.NET MVC concepts) were deliberately left out of the new structure.** This is a Web API, not MVC, there's no server-rendered HTML for a "View" to represent, and no Controller+View+Model triplets for "Areas" to group. `Dtos/` effectively plays the role "Views" plays in MVC: defining the exact shape of what goes out to the client, just as JSON instead of HTML.

**What actually moved:**
- `Domain/Entities/*.cs` → `Api/Models/`, namespace `LawnCareApp.Domain.Entities` → `LawnCareApp.Api.Models`
- `Infrastructure/LawnCareDbContext.cs` → `Api/Data/`, namespace `LawnCareApp.Infrastructure` → `LawnCareApp.Api.Data`
- `Infrastructure/Migrations/*` → `Api/Data/Migrations/`, same namespace change
- `Application/` deleted (was already empty)
- `LawnCareApp.Api.csproj` now carries the EF Core/Npgsql/Identity package references directly, no more `ProjectReference`s to the deleted projects

**The real gotcha, and the actual lesson: EF Core's migration snapshot stores entity names as string literals, not live type references.** `LawnCareDbContextModelSnapshot.cs` records each entity's full CLR name as a plain string (e.g. `"LawnCareApp.Domain.Entities.Client"`). That string plays no role in the actual database schema, table names come from the `DbSet<T>` property names (`Clients`, `Properties`, etc.), which never changed, but EF Core's model differ *does* use that string to detect "is this the same entity as before, or a new one?" If only the DbContext and entity namespaces were updated while the snapshot's strings were left pointing at the old namespace, the next `dotnet ef migrations add` would have seen every entity as deleted-and-recreated under a new identity, likely generating a migration that drops and rebuilds all four tables, a genuinely destructive migration, silently, the first time anyone touched the schema again after this restructuring.

**The fix:** update those string literals inside the snapshot and Designer.cs migration files to the new namespace, in lockstep with the actual code change, not left stale. Verified two ways: `dotnet ef migrations list` still showed all prior migrations as applied (unaffected either way, since `__EFMigrationsHistory` only stores migration IDs, never namespaces), and, more importantly, `dotnet ef migrations has-pending-model-changes` reported no pending changes, confirming the current model now matches the snapshot exactly, so no accidental destructive migration will get generated later.

**Also learned: `.slnx` is a newer solution file format.** The solution file in this project is actually `LawnCareApp.slnx` (an XML-based format), not the classic `.sln`. Functionally the same purpose (lists which projects belong together for `dotnet build`/`dotnet ef` tooling), just a newer file format under the hood.

**Confirmed working after the move:** clean `dotnet build`, and `dotnet run` + `curl http://localhost:5299/api/clients` returned `401`, confirming JWT auth is still fully wired up correctly through the restructuring, nothing about the actual runtime behavior changed, only where the code physically lives.

---

## 27. Phase 2 Begins — First Business Logic, and the Testing Pyramid Explained

**What "business logic" means, and why this is the first of it.** Everything before this was CRUD, generic create/read/update/delete, no rule specific to lawn care itself. "Given a job that repeats weekly, figure out its next few scheduled dates" is a rule unique to this business, that's the actual definition of business logic: code that encodes a decision specific to how this business works, not generic data plumbing.

**Where it lives, and why.** A new `JobSchedulingService` class was added in `Services/`, the folder that's been sitting empty since the restructure. A **controller**'s job is narrowly "receive an HTTP request, call something, send a response," it shouldn't also contain the actual date-math algorithm. A **service** is just a plain C# class holding logic that isn't tied to any one HTTP endpoint, controllers call into it later, they don't contain it.

**The key design decision: pure calculation, no database.** `GenerateUpcomingOccurrences(DateTime startDate, RecurrencePattern recurrence, int count)` takes plain values in and returns a plain `List<DateTime>` out, no `DbContext`, no EF Core, nothing external. It doesn't create or save `Job` rows itself, that's left to whatever calls it later (a controller). The alternative, having the service save directly to the database, was considered and rejected: it would mean testing the date math requires either a real test database or mocking EF Core, exactly the setup cost unit tests exist to avoid. Keeping the method pure means the entire algorithm can be tested with zero setup.

**Behavior decided, worth being explicit about:**
- `RecurrencePattern.None` returns an empty list rather than throwing. A job that doesn't recur simply has no future occurrences, that's a valid, expected outcome, not an error.
- `count <= 0` (zero or negative) also returns an empty list rather than throwing, "generate zero things" is a reasonable, harmless request.
- The original `startDate` itself is never included in the results, only occurrences *after* it, since the job on that date already exists as its own row.
- Weekly = +7 days per step, biweekly = +14 days per step, both computed as a fixed offset from `startDate`, which naturally keeps every generated date on the same day of the week without any extra logic needed for that.

---

## 28. The Testing Pyramid, and the First Unit Tests in the Project

**Three kinds of automated tests, from cheap to expensive:**
- **Unit test** — tests one small piece of logic completely in isolation, no database, no HTTP, no filesystem. Fast (milliseconds), so a project can have hundreds of them.
- **Integration test** — tests multiple pieces working together, e.g. does a controller actually save correctly to a real (test) database. Slower, fewer of them.
- **End-to-end (E2E) test** — tests the whole system the way a real user would hit it, browser included. Slowest, fewest, reserved for critical flows.

Together these form what's commonly called the **testing pyramid**: most tests should be unit tests, a smaller number integration tests, and very few end-to-end tests. This project has only unit tests so far, which is the expected starting point, this project's manual curl checks have effectively been playing the role of integration/E2E testing up to now.

**New test project: `LawnCareApp.Api.Tests`**, scaffolded with `dotnet new xunit`, added as a sibling to `LawnCareApp.Api` under a new `tests/` folder, referencing the main project so it can actually call `JobSchedulingService`. Added to `LawnCareApp.slnx` under its own `/tests/` folder so `dotnet build`/`dotnet test` from the solution root picks it up automatically. **xUnit** is the standard .NET testing framework, roughly the C# equivalent of Jest in JavaScript.

**Test structure: Arrange, Act, Assert.** Every test sets up its input (Arrange), runs the thing being tested (Act), then checks the output is correct (Assert). `[Fact]` marks a single fixed test case. `[Theory]` with `[InlineData(...)]` runs the same test body against multiple different inputs without copy-pasting the whole method, used here to check both `count = 0` and `count = -1` in one test.

**Edge cases covered, and why each one earns its spot, not just "more tests":**
- Normal weekly and biweekly generation, confirming the day gap is actually correct.
- `RecurrencePattern.None` returns nothing.
- `count` of zero and negative, boundary values that could easily be mishandled (e.g. an off-by-one loop accidentally generating one occurrence anyway).
- The original start date never appears in the results, confirming occurrences are genuinely *future* dates, not an accidental duplicate of the input.
- A weekly generation starting January 29th correctly rolls into February, and one starting December 29th correctly rolls into the next year. Date math bugs hide at exactly these boundaries, `AddDays` in .NET handles this correctly automatically, but it's the kind of thing worth a test rather than an assumption.

All 8 tests pass in 9ms total (`dotnet test`), confirming the whole pyramid point in practice: this entire suite of edge cases runs faster than a single manual curl request would.

---

## 29. One More Edge Case Added: Leap Years

While walking back through the test file, a good question came up: `.AddDays()` already correctly handles month and year rollovers without any special code, does it also handle leap years correctly, and is that worth a test too?

**Short answer: yes it handles it correctly, and yes it's still worth testing, for the same reason the month/year boundary tests were.** A `DateTime` isn't stored as "year, month, day" internally, it's a single number of elapsed time units since a reference point, and .NET recalculates the calendar representation (including real leap year rules: divisible by 4, except century years unless also divisible by 400) whenever you read year/month/day back out. So there's no leap-year-specific code anywhere in `JobSchedulingService`, and none is needed.

The test added: `WeeklyRecurrence_LandsCorrectlyOnLeapDay`, starting `February 22, 2028` (2028 is a real leap year, `2028 / 4 = 507` exactly) and asserting one weekly occurrence lands on `February 29, 2028`. `22 + 7 = 29` was chosen deliberately so the result lands exactly on the leap day itself, the most direct possible proof, if leap years were mishandled somewhere, this test would fail by landing on the wrong date, not just pass by coincidence.

**The actual lesson here:** a weekly-recurring lawn job running through late February will hit a leap day roughly once every four years. That's not a hypothetical edge case, it's a normal, recurring real-world scenario for this business, same category of reasoning as the month/year rollover tests, "will this realistically happen to a real client" is a better filter for what to test than "is this technically a boundary condition."

All 9 tests still pass in 10ms.

---

## 30. Second Restructure: Dropped `src/` and `.Api`, Flattened to a Single Root Folder

**What changed:** `src/LawnCareApp.Api/` was flattened directly into `LawnCareApp/` (no more `src/` wrapper), `LawnCareApp.Api.csproj` renamed to `LawnCareApp.csproj`, and every namespace renamed from `LawnCareApp.Api.*` to `LawnCareApp.*`. The test project followed the same pattern: `LawnCareApp.Api.Tests` → `LawnCareApp.Tests`, same namespace change. This was a deliberate naming cleanup, `.Api` wasn't part of the original naming intent for this project, and the extra `src/` nesting wasn't adding anything at this project's scale.

**Done in two separate stages on purpose, not as one big change.** Stage A renamed every namespace only, folder structure untouched. Stage B moved and renamed the actual files and folders. Splitting it this way meant if something broke, it was obvious which change caused it, instead of debugging two risky changes tangled together.

**Stage A repeated the exact known risk from entry 26, on purpose, carefully.** Renaming `LawnCareApp.Api.*` to `LawnCareApp.*` touches the same landmine as last time: the EF Core migration snapshot (`LawnCareDbContextModelSnapshot.cs`) and the `*.Designer.cs` migration files store each entity's full namespace as a plain string literal (e.g. `"LawnCareApp.Api.Models.Client"`), used by EF Core to detect whether an entity changed identity. Both the actual `namespace` declarations *and* those embedded string literals were updated together in the same pass (`sed` across every `.cs` file, migrations included), then verified with `dotnet ef migrations has-pending-model-changes`, same proof-of-safety check as before, "No changes have been made to the model since the last migration."

**Stage B's real gotcha, a new one this time: .NET's default file globbing.** An SDK-style `.csproj` automatically compiles every `.cs` file found anywhere under its own folder, no manual file list needed, that's why adding a new controller file just works without editing the `.csproj`. Before this restructure, `tests/` was a sibling of `src/LawnCareApp.Api/`, entirely outside the main project's folder, so this never mattered. Once `LawnCareApp.csproj` moved to the root and `tests/` ended up nested *inside* that same root folder, the main project's automatic glob started scooping up `tests/LawnCareApp.Tests/JobSchedulingServiceTests.cs` too, and tried to compile it as part of the main app, failing immediately since `[Fact]`/`Assert` come from xUnit, which the main project doesn't reference. Real build errors (`CS0246: FactAttribute could not be found`), not a typo, a direct structural consequence of nesting `tests/` inside the main project's own directory.

**The fix:** explicitly exclude `tests/` from the main project's automatic includes:
```xml
<ItemGroup>
  <Compile Remove="tests/**/*.cs" />
  <Content Remove="tests/**" />
  <None Remove="tests/**" />
</ItemGroup>
```
This is a normal, common pattern for any .NET repo where a test project's folder happens to live under the main project's own root, not a workaround, an expected, documented thing to add whenever this layout is used.

**Fully re-verified after both stages:** clean `dotnet build`, `dotnet ef migrations has-pending-model-changes` still reports no pending changes, all 9 unit tests still pass, and `dotnet run` + `curl http://localhost:5072/api/clients` still returns `401`, confirming JWT auth survived the move untouched, exactly like the verification done after the first restructure in entry 26.

**Final structure:**
```
LawnCareApp/
├── LawnCareApp.slnx
├── LawnCareApp.csproj
├── Program.cs
├── appsettings.json
├── Controllers/
├── Dtos/
├── Models/
├── Data/
├── Services/
├── Helpers/
└── tests/
    └── LawnCareApp.Tests/
        └── LawnCareApp.Tests.csproj
```

---

## 31. Scheduling Logic Wired Into a Real Endpoint: `POST /api/jobs/{id}/generate-occurrences`

Connected `JobSchedulingService` to the outside world. New `GenerateOccurrencesDto(int Count)` with `[Range(1, 52)]` caps requests to a sane range (one year of weekly jobs). The endpoint looks up the real `Job`, calls the pure service for the dates, then builds and saves the actual new `Job` rows, keeping the controller as the only "impure" (database-touching) layer, same split as before.

**Key decision, made deliberately:** generated rows get `Recurrence = RecurrencePattern.None`, not a copy of the original's pattern. Only the original job is the "template." This was chosen specifically to prevent someone calling this endpoint on a *generated* row and creating a second, overlapping set of future jobs from what should be one series.

`JobSchedulingService` registered via `builder.Services.AddSingleton<JobSchedulingService>()` in `Program.cs`, one shared instance app-wide, safe because the service is stateless (pure calculation, no fields).

**Verified live against a real Postgres database**, not just unit tests: registered a user, created a client → property → weekly job, called the endpoint, got back 3 new jobs 7 days apart with `Recurrence: "None"`. Then called the endpoint again on one of those generated jobs, got back `[]`, proof the `None` safeguard actually works at runtime. Also confirmed `401` with no token and a proper `400` (`"Count must be between 1 and 52"`) for `count = 0`.

---

## 32. First Controller Tests: `PropertiesControllerTests`

Controllers are harder to test than `JobSchedulingService` because they touch `LawnCareDbContext` directly. Used EF Core's **InMemory provider** (`Microsoft.EntityFrameworkCore.InMemory`) to get a real `LawnCareDbContext` backed by a fake in-memory store instead of real Postgres, each test builds its own with `UseInMemoryDatabase(Guid.NewGuid().ToString())` so tests never share state.

**Honest classification:** these are closer to integration tests than pure unit tests, they exercise the controller, the DbSet, and change tracking together, not one isolated piece of logic. InMemory also doesn't enforce real relational constraints the way Postgres does. Still valuable, just a different category than the scheduling service's tests.

**Also worth naming:** calling a controller method directly in a test skips the ASP.NET Core middleware pipeline entirely, so `[Authorize]` never runs here. These tests only prove the controller's own logic (the FK-existence check, 404 handling, correct DTO returned), not auth, that's already covered by the live curl checks from earlier phases.

5 tests added for `PropertiesController`: `CreateProperty` returns `400` when the client doesn't exist and `201` when it does, `GetProperty`/`DeleteProperty` return `404` when missing, and `DeleteProperty` actually removes the row when it exists. All 14 tests (9 scheduling + 5 controller) pass.

---

## 33. Controller Tests Extended to Clients, Jobs, and Payments

Same InMemory-provider pattern from entry 32, applied to the remaining three controllers. 21 new tests total:

- **`ClientsControllerTests`** (5) — create/update/delete plus `404` handling. No FK check needed, `Client` is the top of the relationship chain.
- **`PaymentsControllerTests`** (5) — same FK-existence pattern as Properties, verifying a `Payment` can't be created against a `JobId` that doesn't exist.
- **`JobsControllerTests`** (6) — FK check on `PropertyId`, plus two tests for `generate-occurrences`: `404` on a missing job, and a direct assertion that calling it produces 3 new jobs, all `Recurrence.None`, 7 days apart. That closes a real gap, the endpoint's behavior was previously only proven with a manual curl session, now it's locked in by an automated test that runs on every `dotnet test`.

All 30 tests across the project pass (9 scheduling logic + 21 controller).

---

## 34. `AuthController` Tests: Mocking Instead of a Real Database

`AuthController` depends on `UserManager<IdentityUser>`, not `LawnCareDbContext`, so the InMemory-provider trick from entries 32/33 doesn't apply here. `UserManager` also can't be constructed for real in a test without dragging in the whole Identity stack (password hashers, validators, etc.). Instead, used **Moq** to create a fake `UserManager` whose methods (`CreateAsync`, `FindByNameAsync`, `CheckPasswordAsync`, all `virtual`) return exactly whatever a given test tells them to, no real password hashing or storage involved.

5 tests: `Register` returns `200` on success and `400` on a failed `CreateAsync` (e.g. weak password); `Login` returns `401` for an unknown username, `401` for a wrong password, and on valid credentials returns a real, non-empty JWT with an expiry between 7 and 9 hours out (the code sets exactly 8 hours, the range avoids asserting an exact timestamp that's technically a moment in the past by the time the assertion runs).

`IConfiguration` didn't need mocking, just built a real minimal one in-memory with the same `Jwt:Key`/`Issuer`/`Audience` keys `Program.cs` uses, cheaper and simpler than faking something that basic.

All 35 tests across the project pass (9 scheduling + 21 controller CRUD + 5 auth).

---

## 35. Git Initialized and CI Pipeline Added

Project had no git repository at all until now. Initialized one at the `cisneros-lawn` root (covers both the app and the docs), added a `.gitignore` (`bin/`, `obj/`, `.DS_Store`), and made the first commit, 44 files, everything through Phase 2.

Added `.github/workflows/ci.yml`: on every push or pull request targeting `main`, GitHub spins up a clean machine, installs .NET 10, and runs `dotnet restore` / `build` / `test`. Works without any database setup because none of the 35 tests touch real Postgres, the scheduling tests are pure logic, controller tests use the EF Core InMemory provider, and auth tests use Moq. A project with real database-dependent tests would need an extra Postgres service container defined in the workflow, this one doesn't.

**Not yet live:** this workflow only runs once the repo exists on GitHub and gets pushed to. Local git history exists now, but nothing triggers until a remote is added and pushed.

**Flagged, not fixed:** `appsettings.json`, including the real JWT signing key, is now committed into git history. Same plaintext-secrets issue already tracked for Phase 3, just now slightly more permanent since it's version-controlled, not just sitting on disk.

---

## 36. Secret Removed From Git History, Pushed to GitHub, CI Confirmed Working

Entry 35 flagged that the real JWT signing key got committed by accident (`git add -A` swept it up before it was excluded). Fixed properly, not just going forward: `appsettings.json` moved to `.gitignore`, `appsettings.example.json` added as the placeholder template, and since nothing had been pushed yet, the single existing commit was **amended** rather than patched with a new commit on top, the only way to make sure the real key never existed in history at all, not just stopped changing. Followed with `git reflog expire --expire=now --all` and `git gc --prune=now --aggressive` to force git to actually delete the old commit object, then scanned every remaining object in the repo for the literal key string to confirm it was gone. Nothing found.

Repo pushed to `https://github.com/mcisnerosy/lawncare-app`, private. First push triggered the CI workflow from entry 35 automatically, build and test both passed on a clean GitHub-hosted runner, confirming the pipeline works end to end, not just in theory.

---

## 37. Frontend Design Handoff: Decisions Locked In

Worked through wireframe variants, then a full high-fidelity design handoff doc, before writing any React code. Final calls:

- **Typography**: plain Public Sans only, no Fraunces/Plex Mono. Reverses the earlier fix for "feels vibecoded" feedback (entries covering the artifact prototype redesign), accepted as fine for this tool at this scale.
- **"Completado" status color**: green, the same hue as the brand accent, even though this breaks the "status colors should be a separate hue from the brand accent" rule set up earlier. Accepted as-is.
- **Focus outline rings on inputs/buttons**: intentionally left out for now. The handoff doc itself flagged this drops below the project's own WCAG 2.1 AA commitment. **Deliberately deferred, not forgotten**, revisit before shipping to production, same bucket as the other known-and-tracked rough edges (plaintext secrets, open registration endpoint).
- **UI development language**: from here forward, UI copy, mockups, and design prompts are written in English during development, not Spanish. Spanish stays the actual shipped default once real `react-i18next` integration happens later in Phase 2, this only changes what language gets used while building and reviewing, not the final product's language.

Structural decisions (login layout, top nav, table-based lists, tabbed client detail, generate-occurrences modal) all came from working through the wireframe variants first, then got carried into the high-fidelity handoff doc used as the reference for the actual React build.

Business name in the handoff ("Flores & Hijos") was a design-tool placeholder, not intentional. Actual name is **Cisneros Landscaping**, wordmark text for now, with a logo image planned to replace it later.

---

## 38. React Project Scaffolded, Login Flow Verified End to End

New sibling project, `web/`, next to `LawnCareApp/` at the repo root, not nested inside it, keeps the .NET SDK's default file-globbing (the bug from entry 30) from ever becoming a problem here, and reflects the actual decoupled Web API + SPA architecture from Phase 1.

Stack: Vite + React + TypeScript, `react-router-dom` for client-side routing. Built so far:
- `api/client.ts` — a single `apiFetch` wrapper all requests go through, attaches the JWT from `localStorage` automatically, throws a typed `ApiError` on non-2xx responses.
- `auth/AuthContext.tsx` — React context holding `isAuthenticated`, `login()`, `logout()`. `login()` calls the real `/api/auth/login` endpoint and persists the token + expiry.
- `components/ProtectedRoute.tsx` — redirects to `/login` if not authenticated.
- `components/Skeleton.tsx` — shared loading-placeholder component, shaped gray blocks instead of a blank screen or spinner while data loads, used across future data-driven screens.
- `pages/LoginPage.tsx` — matches the design handoff structure (centered column, no card, underline inputs), with real error handling for a wrong password (`401` from the API maps to a real on-screen message).

**CORS configured** on the backend (`Program.cs`), a named policy allowing `http://localhost:5173` specifically, not a wildcard, added before `UseAuthentication`/`UseAuthorization` in the pipeline (order matters, CORS has to run before those checks).

**Verified live, not just assumed working**: started both servers, drove the actual login form in a real browser, confirmed the JWT round-trip against the real database and a successful redirect into a protected route, zero console errors. Screenshot taken as proof, not just a "should work."

The frontend dev server is started with `npm --prefix web run dev` (port 5173).

**Next**: replace the placeholder dashboard with the real one, top nav, counters, jobs-this-week list, and the "pagos vencidos" callout, per the locked handoff spec.

---

## 39. Real Dashboard Built, Wired to Live Data

Replaced the placeholder with the actual dashboard: `AppShell` (top nav with all 5 sections, "+ New" dropdown, sticky, 64px, hairline bottom border), nested inside `ProtectedRoute` using React Router's nested-route pattern (`<Outlet />`), so every authenticated page shares the same shell without repeating it. `Clients`/`Properties`/`Jobs`/`Payments` are stub "Not built yet" pages for now, just enough for the nav to actually go somewhere instead of 404ing.

**No backend endpoint returns aggregate counts or filtered lists**, so the dashboard fetches all four entities in parallel (`Promise.all`) and computes everything client-side: counter grid (clients/properties/active jobs/overdue payments), "jobs this week" (date-range filter), and "overdue payments" (completed jobs cross-referenced against payments, a job with `status: "Completed"` and no matching `Payment.jobId` counts as overdue). Matches the earlier decision to start simple and only add a dedicated summary endpoint if this ever proves too slow client-side.

**One deliberate omission**: the handoff doc's "Recent activity" panel was left out. There's no activity-log/audit-trail entity in the backend at all, nothing to honestly populate it with, so it's skipped rather than faked with placeholder data. Worth a real decision later: build an actual activity log, or drop this panel from the design permanently.

**Verified live in a real browser**, not just assumed: real counts (3 clients, 3 properties, 6 active jobs, 0 overdue), real job rows pulled from the actual database, the "+ New" dropdown opening and navigating correctly, zero live console errors.

**Known gap, not yet fixed**: at narrow viewport widths the nav overflows, "Payments" and the "+ New" button collide. No responsive/mobile nav built yet, this is a desktop-first admin tool for now, worth revisiting before this is ever used from a phone.

---

*(more entries added as the project progresses)*

---

## 38. React Frontend Started: Login Screen Working End to End

Scaffolded with Vite (`react-ts` template), not Create React App (deprecated) or a full framework like Next.js, this is a private admin SPA with no need for server rendering or SEO. Lives in a new `web/` folder, sibling to `LawnCareApp/`, its own `package.json`, separate from the .NET solution entirely.

**Structure**: `api/client.ts` (a single `apiFetch` wrapper that attaches the JWT from `localStorage` to every request, so no component ever touches headers directly), `auth/AuthContext.tsx` (React context exposing `login`/`logout`/`isAuthenticated`, calls the real `/api/auth/login` endpoint), `components/ProtectedRoute.tsx` (redirects to `/login` if not authenticated), `components/Skeleton.tsx` (a reusable loading placeholder, shaped like real content instead of a blank screen or spinner, built early since almost every future data-driven screen needs one), `pages/LoginPage.tsx` (built to the handoff doc's spec, English copy per the new dev-language decision).

**CORS added to the backend** (`Program.cs`): a named policy allowing `http://localhost:5173` (Vite's dev server), applied with `app.UseCors()` between `UseHttpsRedirection()` and `UseAuthentication()`. Without this, the browser blocks the frontend's requests to the API even though curl/Postman never hit the restriction, CORS is a browser-only security rule.

**Verified for real**, not just visually: ran both servers, typed real credentials into the actual rendered login form, submitted, watched the app call the live `/api/auth/login` endpoint, store the returned JWT, and redirect into a protected placeholder route. Full loop, browser to real backend to real Postgres-backed Identity, works.

Font decision from entry 37 (plain Public Sans) and the deferred focus-outline decision are both reflected as-is in the actual code now, not just the design doc.

---

## 40. Phase 2 Finished: Scheduling Fixes, Full Admin UI, Spanish and English

**Built:** screens for clients, properties, jobs, and payments with create, edit, and delete; mark a job complete; generate upcoming visits; record payments; Spanish by default with an English toggle. 39 backend tests pass.

**Generating visits now extends a series instead of duplicating it.** The service walks the series from its start date and returns the next N dates that are not in the past and not already taken by a visit to that property. It is still a pure function: the controller passes in today's date and the taken dates, so tests need no clock or database. Tradeoff: a property can't get two generated visits on one day, and two simultaneous requests could still both insert the same date. The real fix for that is a database constraint, which is Phase 4's topic.

**Dates are calendar dates in the API.** A visit happens on a day, not at an instant. Sending midnight UTC made US browsers show the day before, so DTOs now use `DateOnly` ("2026-12-19"). The column stays `timestamptz` holding midnight UTC, which avoided a migration and leaves room for times of day in Phase 4.

**The JWT moved from `localStorage` to a variable in memory** (reverses entry 38). Injected scripts can't lift it from storage, but a refresh signs you out. Login returns you to the page you were on. A 401 on a request that carried a token ends the session with a message.

**One load, shared by every screen.** The app shell fetches all four lists once and reloads them after each change. Very little code and no stale screens, but it fetches everything each time. Fine for one business, and paging or per-screen requests are the next step if it slows down.

**One form component.** Each form is a list of fields. Labels, validation, error text tied to its field, and focus on the first error are solved once. The browser decides what is valid, the app supplies the translated message. Tradeoff: unusual layouts would not fit this shape.

**Accessibility:** focus outlines are back (reverses the deferral in entry 37) and the amber status color was darkened from 3.6:1 contrast to meet the 4.5:1 minimum. Checked with axe (no violations found), keyboard, and 320px and 375px widths. Automated checks catch only part of WCAG, and no screen reader has been tried yet.

**Libraries added:** i18next and react-i18next, both MIT. Public Sans, already in use, is under the SIL Open Font License. Microsoft packages moved to 10.0.16 for security advisories.

**Known gaps:** jobs have no price, so any payment marks a job as paid and partial payments are not detected. "Overdue" means completed and unpaid, with no grace period. Text inside general API errors is English, the UI shows its own translated messages instead.

---

## 41. Phase 3: Security and Sensitive Data

**Sessions are now two tokens.** The access token (JWT) lasts 15 minutes instead of 8 hours and stays in memory. A refresh token lasts 30 days in a cookie that scripts can't read (`HttpOnly`), other sites can't send (`SameSite=Strict`), and only `/api/auth` receives. Refreshing the page trades the cookie for a new access token, so it no longer signs you out (fixes the gap from entry 40). The server stores only a hash of each refresh token, and deleting the row ends that session. Tradeoff: the server now keeps some session state, which plain JWTs avoid. That state is exactly what makes a login cancellable. A removed session can still work for up to 15 minutes.

**Refresh tokens are not rotated.** Issuing a new one on every use would help detect theft, but two open tabs refreshing together would sign each other out. The `HttpOnly` cookie and server-side cancelling were judged enough for this app.

**Registration is gone from the API.** Accounts are created with `set-admin-password` on the server's command line, which also resets a forgotten password. Tradeoff: it needs access to the server.

**Login is limited to five tries a minute per address.** Account lockout was left out on purpose: it would let a stranger lock the only admin out. Once the app runs behind a proxy (Phase 5), the real client address has to be forwarded, or everyone will share one limit.

**Password rules:** at least 12 characters, with no forced symbols. Length does more for strength, and phrases are easier to remember.

**Encryption at rest:** client phone numbers, emails, and property access notes are encrypted with AES-256-GCM before they reach the database. An EF Core value converter does it, so no other code changed. Each value gets its own random nonce, and tampered data is rejected. Tradeoffs: those columns can't be searched or sorted in SQL, and losing the key means losing the data. It protects a stolen database or backup, not a hacked server, since the server holds the key. Names and street addresses are not encrypted.

**Secrets left `appsettings.json`** for user-secrets in development and environment variables elsewhere. The file holds no secrets now, so it is committed again. User-secrets are not encrypted, they are simply kept outside the repository.

**One error shape:** every error is ProblemDetails, including 401, 404, 429, and unexpected exceptions, which never expose internal details.

**Validation:** missing required fields, impossible dates, unknown or numeric enum values, and overly long text are rejected with a 400.

**Tests:** 57 in total. The new ones start the whole app in memory with `WebApplicationFactory`, so they cover cookies, rate limits, and error shapes that calling a controller directly skips. They replaced the mocked auth tests, and Moq was removed. Added `Microsoft.AspNetCore.Mvc.Testing` (MIT).

---

## 42. Phase 4: Client Portal

**Two roles, locked by default.** Every account is an Admin or a Client, and the role travels inside the JWT. Each controller names the role it allows, and a route that forgets to is admin only. Accounts that existed before this phase became admins in the migration.

**Clients only see their own data, enforced below the controllers.** `LawnCareDbContext` uses EF Core global query filters, which add a condition to every query. A new screen that forgets to check still can't leak another client's records. Tradeoff: the rule is invisible where queries are written, and raw SQL skips it. One query turns the filter off on purpose: counting how full a slot is has to include everyone's visits. It only returns counts, never details.

**A request is a job with the status Requested, not a separate table.** The booking and the schedule entry are the same row, so they can't disagree. A request holds its spot until it is approved, declined, or cancelled. Approving changes the status only if it is still Requested, in a single statement, so an approval and a cancellation at the same moment can't both work.

**Double bookings are prevented with row locks.** A slot is a date plus morning, afternoon or evening, and holds up to 10 visits (`Booking:SlotCapacity`). A unique constraint can enforce one booking per slot but not "at most 10", so each slot has a row that a booking locks with `SELECT ... FOR UPDATE` before counting. Others wait, then count again and see the new booking. Everything happens in one transaction, so a failure leaves nothing behind. Locks are always taken in the same order, client then slot, which prevents deadlocks. The admin can still overfill a slot on purpose.

**Invitations instead of open sign-up.** The admin creates a link that works once and expires in 7 days, and the client picks their own password. The same link type resets a forgotten password. Only the token's hash is stored, and it sits after the `#` in the address, which browsers never send to a server. Tradeoff: the admin sends it by hand, because the app can't send email.

**Booking rules picked as defaults:** up to 30 days ahead, starting tomorrow, one visit per property per day, and at most 3 open requests per client so nobody can hold the whole calendar. "Today" uses the business's time zone (`Booking:TimeZone`), because the server's UTC date is already tomorrow during a US evening.

**Clients pick a day on a calendar, then a time.** It replaced one long list of every open time. The calendar is a small component of our own, so no library was added. Each open day is a radio button, which gives arrow key support for free. Full or closed times are shown as not available, and the API still makes the final decision.

**The admin closes days or parts of days on an availability page.** Closing sets a column on the same slot row that bookings lock, so a request can't slip in while a time is being closed. A separate table of days off was considered, but it would have needed its own lock. Closing never cancels existing jobs: the page lists them so the admin decides.

**Evenings were added as a third time of day, with no migration.** The period is stored as text, so a new enum value was enough. The cost is that the database itself doesn't limit which words are allowed, only the app does. Every time of day shares one limit of 10. It is only a safety cap: how much work to take on is the admin's call, made by approving requests and closing times.

**The admin calendar uses color plus bars.** Color shows open, partly closed or closed. Three small bars show which part of the day is open, because color alone would leave out people who can't tell the colors apart (WCAG 1.4.1).

**A third enum value opened a hole, found in review.** The JSON converter accepts combined names such as "Afternoon, Evening" and adds their numbers: 1 + 2 = 3, which isn't a period. With only two periods every sum was still valid. A client could have saved such a visit, and then every job list would have failed to load. A test reproduced it first, then `[EnumDataType]` on each request type fixed it. Lesson: adding an enum value can change what counts as valid input.

**Generating visits twice at once no longer creates duplicates** (the gap left in Phase 2). It takes a lock first.

**Reviewed before merging.** A security review and a screen review found no way to reach another client's data, but these were fixed:
- An old edit form could undo a client's cancellation. Saving a job now sends the status the form started with, and the API refuses with a 409 if it changed. `Status` is an EF Core concurrency token, so this also holds for changes at the same moment.
- Rolling the migration back would have left client logins in a version that treats every account as an admin. The rollback now removes them.
- Two clicks could leave two working invitation links. A client can now have only one, enforced by a unique index.
- Changing a password now cancels an unused reset link.
- Generating visits now locks the client, like booking does, so the two can't fill the same day.
- If open times failed to load, the request dialog had no way out on a phone.

**Tests:** 86 in total. The new ones run against real PostgreSQL, because the in-memory database has no locks. One sends ten simultaneous requests for the last spot and expects exactly one winner. The slot lock, the client lock when booking, and the query filters were each removed once to confirm that a test fails without them. CI now runs a PostgreSQL service.

**Known limits:** job notes are private to the admin, so clients don't see them. Clients can't request Sundays (`Booking:ClosedDays`), though the admin can still schedule them. Recurring visits are still generated on closed days, and the availability page lists them as a reminder.

---

*(more entries added as the project progresses)*

## 43. UI Refresh: New Sign-in Page

**One frame for signing in and invitations.** `AuthFrame` draws the full-screen layout, picture and title, so both pages match. The photo (`web/src/assets/login.jpg`) is by Annie Spratt on Unsplash (https://unsplash.com/photos/EEgrny85f6w). The Unsplash License allows free commercial use without credit. It is stored in the project, so the page doesn't depend on another site.

**Signing in always opens the dashboard.** Before, the app sent people back to the page they were on when they signed out. The cost: after a session expires, they also start from the dashboard.

**No underlines, by the owner's choice.** Links and text buttons stand out by color and weight instead. Underlines are the safest signal for people who can't tell colors apart, so bold text carries that job now. Form fields changed from a bottom line to a full box.

**A public site now comes before the login.** Home, About and FAQ are open to everyone at `/`, `/about` and `/faq`. The signed-in dashboard moved from `/` to `/portal`, so one address never means two different pages. The header's portal button goes to `/portal`, which sends signed-out visitors to the login.

**The public text only says what the app or the owner confirmed.** Phone and email live in `web/src/data/business.ts` and stay hidden while empty.

**The design is minimal on purpose.** Few fonts, black on white, square corners and plain text tabs. Green is kept for the logo, buttons and links. The public pages lead with the company name and simple rows of facts, because a visitor mainly wants to know what he does, where, and how to call.

**Drawings instead of stock photos.** The mower, edger, sprayer, truck, sun and calendar in `web/src/components/Drawings.tsx` were drawn for this project as SVG, so they need no license and stay sharp at any size. Real photos of finished jobs can replace them later.

**The drawings move, using only CSS.** On the home page the mower drives across and cuts the grass: the tall grass is clipped with the same timing as the mower, so the cut stays under it. No animation library is needed. Each animation plays once and ends within 5 seconds, which WCAG requires unless there is a pause button. People who turn animations off on their device see the finished drawing.

**Each home section has its own drawing, which waits until it is on the screen.** `HomeSection` uses the browser's `IntersectionObserver`: the animation stays paused on its first frame until 75% of the drawing is visible, then plays once. Without this, the lower drawings would finish before anyone scrolled to them.

**Headers on the public and sign-in pages use Libre Baskerville.** The logo is a picture, so it has no font of its own, and this was the closest match out of twelve compared side by side. It comes from Google Fonts under the SIL Open Font License, which allows commercial use. The rest of the text stays in Public Sans, which is easier to read when small.

## 44. Phase 5: Performance, Observability and Deployment

**Only the booking calendar is cached.** Every client sees the same list of open times, and building it means counting a month of visits. Clients' own visits and payments are not cached: those queries are small, and one mistake in a cache key would show a person someone else's data.

**Changes clear the cache in one place.** Controllers that can open or fill a time carry `[ClearsOpenSlots]`. It runs after the change is saved and before the answer is sent, so whoever made the change already sees the new calendar. This includes deleting a client or a property, because the database deletes their visits too.

**The cache has a version number, because clearing alone is not enough.** A list can be loading at the very moment something changes. It would then be saved after the clearing, already out of date. Each change raises the version, and that late list lands under the old version, where nobody looks. A one minute limit covers changes made outside the app.

**The cache can never cause a double booking.** It only draws the calendar. Booking still locks the slot and counts in the database.

**Logs are JSON outside development, using only what .NET includes.** One object per line lets a log tool search by field. Each request logs its method, path, status and duration. Bodies, headers and query strings are left out, because they hold passwords, tokens and client details. A test signs in and checks that none of it reaches the logs.

**A server error shows a short code.** It is the start of the trace id that every log line of that request carries, so one phone call from a client is enough to find the error. A service that sends alerts, such as Sentry, can come later.

**One Docker image holds the website and the API.** They share one address, so production needs no CORS and the refresh cookie stays on one site. The cost: the website can't be released without the API. The image is built in stages, so the build tools are left behind, and it doesn't run as root.

**`compose.yaml` is the staging copy.** It starts PostgreSQL in a container, creates the tables, adds invented clients and starts the app. It has its own keys and its own database. The `seed-demo` command refuses to run outside Staging or on a database that already has clients, so it can't touch real records.

**Tables are updated by a command, not when the app starts.** Two copies starting together would both try, and a failed migration would take the site down.

**Releases need a person.** `release.yml` only runs when someone presses the button on GitHub, and it stops unless that version passed its tests. GitHub's approval rules for private repositories need a paid plan, and a manual start gives the same control. Images are named after their commit, so going back means picking an earlier one.

**Also changed:** the business time zone was Indianapolis, an hour ahead of Northwest Arkansas. Fonts come from the project, so Google no longer sees visitors. Invitation tokens leave the address bar when the page opens.

**Browsers get stricter rules, because the API now serves the pages.** A Content Security Policy only lets scripts from this site run, and stops other sites from showing the app in a frame. After one visit over https, browsers refuse plain http.

**Sign-in tries are counted per network.** One home has a huge range of IPv6 addresses, so counting each address would give a password guesser unlimited tries. A wrong username now takes as long as a wrong password, so the timing doesn't reveal who has an account.

**Tests:** 97 in total. `[ClearsOpenSlots]` was removed from the clients, properties, jobs and portal controllers one at a time to confirm that a test fails without it.

**Known limits:** the cache lives in one running copy of the app. With several, a change could take up to a minute to show on the others.
