# Glossary

Terms I ran into while building this app, in the order they came up, and where each one is used.

## .NET and tooling

**.NET:** The platform C# runs on, with its libraries and tools.

**SDK and runtime:** The SDK is what you need to build .NET software. The runtime is the smaller part that only runs a finished app. The Docker image ships with just the runtime.

**LTS (Long Term Support):** Even-numbered .NET versions get about three years of support. This app uses .NET 10, supported until November 2028.

**ASP.NET Core:** Microsoft's web framework. The whole backend is built on it.

**Web API:** The style of ASP.NET Core app that returns JSON. MVC and Razor Pages build HTML on the server instead, and Blazor writes the screens in C#. I used a Web API because the screens are in React.

**Kestrel:** The web server inside ASP.NET Core. It prints "Now listening on http://localhost:5072" at startup.

**NuGet:** The package manager for .NET, like npm for JavaScript.

**NU1903:** The build warning for a package with a known security problem. `dotnet list package --vulnerable` lists them.

**Transitive dependency:** A package you get because another package needs it. `Microsoft.Bcl.Cryptography` is one, listed directly in the project only to force its patched version.

## Project structure

**Layered (Clean) architecture:** Splitting the code so that business rules don't depend on the database or the web. This project started that way, with four projects.

**Dependency rule:** In that design, outer layers may use inner ones and never the reverse.

**Folder-based organization:** What the project uses now: one project with `Controllers/`, `Dtos/`, `Models/`, `Data/`, `Services/` and `Helpers/`. It is simpler, but the compiler no longer stops you from mixing layers. See learning log entry 26.

**Solution (`.slnx`) and project (`.csproj`):** A project file configures one project. A solution file lists the projects that belong together, here the app and its tests. `.slnx` is the newer format of `.sln`.

**File globbing:** A .NET project compiles every `.cs` file under its folder. The tests sit inside the app's folder, so `LawnCareApp.csproj` has to exclude them.

## Data modeling

**Entity:** A class for something the app stores, such as `Client`, `Property`, `Job` or `Payment`.

**Nullable reference type (`string?`):** The `?` says the value may be missing, so the compiler warns you if you forget to check. Not every client has an email.

**Navigation property:** A property that leads to a related entity, such as `Client.Properties`. EF Core uses it to build joins.

**Foreign key:** A column that points at a row in another table, such as `Property.ClientId`. PostgreSQL rejects an id that doesn't exist. The API checks first, so the caller gets a clear 400 instead of a 500.

**One-to-many:** One client has many properties, and one job can have many payments, because someone might pay part in cash and part by Venmo.

**`decimal`:** The number type for money. `double` can't store 0.1 exactly, so sums drift.

**UTC:** The time zone the database stores. Converting to local time happens only when showing or deciding what day it is.

**Enum:** A fixed list of named values, such as `PaymentMethod.Cash`. They are stored as text here, because EF Core's default is a number based on position, and reordering the list would change what old rows mean.

## Database and EF Core

**ORM (Object-Relational Mapper):** A library that turns objects into table rows and back. EF Core is the one used here.

**Database provider:** The package that teaches EF Core one specific database. Npgsql is the one for PostgreSQL.

**`DbContext` and `DbSet`:** The context is one working session with the database, and each `DbSet` is a table. This app's context is `LawnCareDbContext`.

**Migration:** A generated file that describes a change to the tables. `dotnet ef migrations add` writes it and `dotnet ef database update` runs it.

**Model snapshot:** EF Core's record of the tables as of the last migration. It stores class names as text, so renaming a namespace can make EF Core think a table was replaced. `dotnet ef migrations has-pending-model-changes` shows whether that happened.

**Connection string:** How the app finds the database. It is a secret, so it lives in user-secrets or an environment variable.

**Value converter:** Changes a value on its way into and out of the database. Used for enums and for encryption.

**LINQ:** C# syntax for querying, such as `.Where()` and `.Select()`. EF Core translates it to SQL.

**Change tracker:** EF Core remembers what a row looked like when it was loaded. On save, it updates only the columns that changed.

**`SaveChangesAsync`:** Sends the pending changes to the database. `Add` and `Remove` only mark them.

**`FindAsync` and `AnyAsync`:** `FindAsync` loads a row by id. `AnyAsync` only asks whether a match exists, which is cheaper.

## API

**Controller:** The class that receives requests for one kind of data, such as `ClientsController`.

**DTO (Data Transfer Object):** The exact shape of a request or response. It keeps private fields from leaking out and stops callers from setting fields like `Id`.

**Circular reference:** A client points to its properties, which point back to the client. Turning that into JSON never ends. DTOs avoid it by leaving out the link back.

**Model validation:** `[ApiController]` checks a request against rules like `[Required]` and `[Range(0.01, 100000)]` and answers 400 before the controller's code runs.

**Status codes:** 200 success, 201 created, 204 done with nothing to return, 400 bad input, 401 not signed in, 403 not allowed, 404 not found, 409 conflict, 429 too many tries.

**ProblemDetails:** The standard JSON format for API errors (RFC 9457). Every error in this API uses it.

**Dependency injection:** A class lists what it needs in its constructor, and ASP.NET Core supplies it.

**Service lifetime:** How long that supplied object lives. Transient is new every time, scoped is one per request, and singleton is one for the whole app. `JobSchedulingService` can be a singleton because it stores nothing.

**Middleware:** Steps each request goes through before and after the controller. Order matters: the app has to know who you are before it can decide what you may do.

## Sign-in

**Authentication and authorization:** Authentication is proving who you are. Authorization is deciding what you may do. Signing in is the first, and being refused an admin page is the second.

**Stateless:** HTTP doesn't remember earlier requests, so each one has to carry proof that you signed in.

**ASP.NET Core Identity:** Microsoft's system for storing users, hashing passwords and managing roles.

**Password hashing:** Storing a one-way scramble of the password. At sign-in, the attempt is hashed the same way and compared.

**JWT (JSON Web Token):** A signed note from the server saying who you are. Anyone holding it can read it, but changing it breaks the signature. No secrets go inside.

**Claim:** One fact inside a JWT, such as the user's id or role.

**Signing key:** The secret used to sign and check JWTs. This app uses one key for both, which is called symmetric signing.

**Bearer token:** The JWT sent with each request in the `Authorization` header.

**`[Authorize]`:** Marks who may use a route. In this app, a route without it is open to admins only.

## Services and testing

**Business logic:** Rules that belong to this business, such as working out the next visits of a weekly job. Saving a client is not business logic.

**Service:** A class for logic that doesn't belong to one endpoint. Controllers call it.

**Pure function:** Its result depends only on its inputs, and it changes nothing else. The scheduling code is pure, so its tests need no database.

**Unit test:** Checks one small piece by itself.

**Integration test:** Checks several real parts together, here the whole API with a real PostgreSQL database.

**End-to-end test:** Uses the app like a person would, through a browser. This project doesn't have any yet.

**Testing pyramid:** The advice to have many unit tests, fewer integration tests, and very few end-to-end tests.

**xUnit:** The .NET test framework used here. `[Fact]` marks one test case, and `[Theory]` runs the same test with several inputs.

**Arrange, act, assert:** The usual order inside a test: set up, run, check.

**Edge case:** Input at a limit, such as a count of zero or a series that crosses into a new year.

**Code coverage:** The share of the code that ran during the tests. It says nothing about whether the results were checked well.

**Mocking:** Replacing a dependency with a fake that returns what the test wants. The first sign-in tests did this, until tests of the whole app replaced them.

**EF Core InMemory provider:** A fake database for tests. It is fast, but it has no locks and doesn't enforce foreign keys, so the booking tests use PostgreSQL.

**`WebApplicationFactory`:** Runs the whole app inside a test, so requests go through every layer.

**CI (Continuous Integration):** Building and testing every change automatically. GitHub Actions does it on each pull request.

## Frontend

**SPA (Single Page Application):** A site that loads one page and changes screens with JavaScript. `web/` is one.

**CORS (Cross-Origin Resource Sharing):** Browsers stop a page on one address from calling an API on another unless that API allows it. Needed in development, where the site and API use different ports.

**XSS (Cross-Site Scripting):** Getting your own script to run inside someone else's page. It could read `localStorage`, so the JWT is kept in memory instead.

**React context:** Shares a value with many components without passing it through each one. It holds the sign-in session.

**Uncontrolled form:** The browser holds what you type, and React reads it when you submit.

**i18n (internationalization):** Preparing an app for more than one language. The code asks for a key like `nav.clients`, and the language file supplies the text.

**Locale:** A language plus regional habits. `es-US` is Spanish text with US dollars.

**`DateOnly`:** A date with no time or time zone. A visit belongs to a day.

**`timestamptz`:** PostgreSQL's type for an exact moment, stored in UTC.

**Idempotent:** Doing it twice has the same effect as doing it once. Deleting a client is. Generating visits isn't, since each call adds the next ones.

**WCAG 2.1 AA:** The common accessibility standard: enough contrast, full keyboard use, visible focus, labeled fields.

**Live region:** Part of a page that screen readers read aloud when it changes, such as "Trabajo completado."

**Focus trap:** Keeps the keyboard inside an open dialog. The browser's `<dialog>` element does this.

## Phase 3: Security

**Access token and refresh token:** The access token works for 15 minutes and goes with every request. The refresh token lasts 30 days and is only used to get a new access token. A stolen access token soon stops working, and a sign-in can be cancelled.

**HttpOnly, Secure, SameSite:** Cookie settings. Scripts can't read it, it only travels over https, and other sites can't send it.

**CSRF (Cross-Site Request Forgery):** Another site making your browser send a request with your cookies. `SameSite=Strict` blocks it.

**SQL injection:** Typing SQL into a form so the database runs it. EF Core sends values separately from the query, so they are never run.

**Rate limiting:** Capping how often someone can try something. Sign-in allows five tries a minute.

**Account lockout:** Blocking an account after failed tries. Not used, because a stranger could lock my dad out on purpose.

**Encryption at rest and in transit:** At rest protects stored data, such as a stolen backup. In transit protects data on the network, which is what https does.

**AES-256-GCM:** Encryption with one secret key that also notices if the data was changed.

**Nonce:** A random value used once per encryption, so the same phone number never looks the same twice.

**Hashing and encryption:** A hash can't be undone, encryption can with the key. Passwords are hashed because they only need comparing. Phone numbers are encrypted because my dad has to read them.

**User-secrets:** A .NET tool that keeps settings outside the project folder, so they can't be committed by accident.

**PII (Personally Identifiable Information):** Data that points to a person, such as a name, phone number or address.

## Phase 4: Client portal

**RBAC (Role-Based Access Control):** Giving access by role. The roles are Admin and Client.

**IDOR (Insecure Direct Object Reference):** Changing an id in a request and seeing someone else's data. The query filters prevent it.

**Global query filter:** A condition EF Core adds to every query on a table. It limits clients to their own records.

**Fallback policy:** The rule for a route that doesn't state one. Here it is admin only.

**Race condition:** A bug that depends on timing. Two people see one open spot and both take it.

**Transaction:** A group of changes that all happen or all fail.

**Row lock (`SELECT ... FOR UPDATE`):** Holds a row until the transaction ends. Anyone else who wants to lock it waits.

**Pessimistic and optimistic locking:** Pessimistic makes others wait. Optimistic lets everyone go ahead and refuses the save if the data changed. Booking uses the first, and editing a job uses the second.

**Concurrency token:** The column EF Core checks for optimistic locking. Here it is the job's status.

**Unique constraint:** A database rule against duplicates. It can enforce one booking per slot, but not "at most 10".

**Deadlock:** Two transactions waiting on each other forever. Always taking locks in the same order avoids it.

**Read committed:** PostgreSQL's default. Each statement sees everything saved before it started, so counting after getting the lock is accurate.

**One-time token:** A random secret that works once. Used for invitation links.

**URL fragment:** The part of an address after `#`. Browsers don't send it to the server.

## Phase 5: Performance and Docker

**Cache:** A saved answer, so the work isn't repeated.

**Cache invalidation:** Throwing the saved answer away when the data changes.

**Structured logging:** Logs written as named fields, so they can be searched.

**Trace id:** A code given to one request and written on all of its log lines.

**Health check:** An address that says whether the app is working. Here it is `/health`.

**Image and container:** An image is the packaged app. A container is a running copy of it.

**Multi-stage build:** Building in one image and copying only the result into a smaller one.

**Docker Compose:** Starts several containers together, here the app and its database.

**Volume:** Storage outside the containers, so data survives when they are removed.

**Staging:** A practice copy set up like the real one, with made-up data.

**CD (Continuous Delivery):** Every tested version is ready to release, and a person decides when.

**Reverse proxy:** A server in front of the app that handles https. The app then sees the proxy's address unless the proxy passes on the visitor's.

**Content Security Policy:** Tells the browser where scripts, images and fonts may come from.
