# Learning log

What I decided while building this app and why, oldest first. When two entries disagree, the newer one is how the app works today.

If you only read a few, read 41 (security), 42 (client portal) and 44 (Docker and caching).

## Phase 1: Data, API and sign-in

### 1. .NET, the SDK and the runtime

.NET is the platform and C# is the language. The SDK is what you need to build software, and the runtime is the smaller part that only runs it. I'm on .NET 10, which is a long-term support version, supported until November 2028.

### 2. ASP.NET Core

Microsoft's web framework. A request goes through a series of steps (logging, sign-in checks, routing), reaches your code, and a response comes back:

```
Request → middleware → controller → response
```

It can return JSON (Web API) or build HTML pages on the server (MVC, Razor Pages, Blazor). This app is a Web API.

### 3. Four projects at first (changed in entry 26)

I started with Clean Architecture, which splits the backend into four projects:

- **Domain:** the entities, with no outside packages
- **Application:** business rules
- **Infrastructure:** EF Core and PostgreSQL
- **Api:** controllers and HTTP

Dependencies only point inward, toward Domain. Business rules can then be tested without a database, and changing the database touches one project.

### 4. React instead of pages built on the server

MVC would have been less work: one codebase and no CORS to set up. I chose React because the app needs an admin side and a client side using the same API, switching languages is easier in the browser, and a separate frontend is common in full stack jobs. The cost is two codebases to run and build.

### 5. Other ways to build screens in ASP.NET Core

| Option | How it works | Why not here |
|---|---|---|
| MVC | Server builds full HTML pages | The API and the pages end up mixed |
| Razor Pages | Like MVC, with one file per page | Same |
| Blazor | Screens written in C# | Fewer jobs and libraries than React |
| Web Forms | From 2002, Windows only | Only found in old systems now |

For a small team that only writes C#, Razor Pages or Blazor would be a sensible choice.

### 6. The setup commands

- `dotnet new sln` creates a solution, which is a list of projects that build together.
- `dotnet new webapi` creates a project that can run and listen for requests.
- `dotnet new classlib` creates a project with only code, for others to use.
- `dotnet sln add` puts a project on the list.
- `dotnet add reference` lets one project use another's code. Being in the same solution isn't enough.

### 7. The data model

```
Client → many Properties → many Jobs → many Payments
```

A job can have several payments because someone might pay part in cash and part by Venmo.

- **Ids are integers.** They are easy to read while debugging. GUIDs help when several systems create ids separately, which isn't the case here.
- **Money is `decimal`.** `double` can't store 0.1 exactly, so totals drift.
- **Optional fields are marked with `?`.** Not every client has an email, and the compiler warns me if I forget.
- **Times are stored in UTC.** The server's local time would break as soon as the app ran in another time zone.
- **Lists start empty, not null,** so adding to a new client's list doesn't crash.
- **Each enum sits next to the class that uses it.** Three small enums didn't need a folder.

### 8. Payment methods are stored as text

The methods are Cash, Venmo, Check, Zelle and DirectDeposit.

EF Core stores an enum as a number by default, based on its position in the list. If someone reorders the list later, old payments silently change method. Storing the name avoids that, and the table is readable on its own. It takes a little more space, which doesn't matter at this size.

### 9. PostgreSQL

- **SQLite** allows one write at a time, and Phase 4 is about several clients booking at once.
- **MongoDB** suits data without a fixed shape. Clients, properties, jobs and payments are clearly linked tables.
- **SQL Server** would work, but it costs money at scale and ties the project to Microsoft.
- **MySQL** would also have worked. I prefer PostgreSQL for its data rules and complex queries.

PostgreSQL is free and has the row locks Phase 4 needs.

### 10. Installing EF Core

- `Microsoft.EntityFrameworkCore` is the library.
- `Npgsql.EntityFrameworkCore.PostgreSQL` teaches it PostgreSQL.
- `Microsoft.EntityFrameworkCore.Design` creates migrations. It goes in the project that can run.
- `dotnet-ef` is the command line tool, installed once per computer.

### 11. Bug: using a variable before it exists

The build failed with `CS0841` because I had pasted the database setup above the line that creates `builder`. `Program.cs` runs from top to bottom, so `builder` has to come first.

### 12. A warning about a vulnerable package

The build warned (`NU1903`) that `Microsoft.OpenApi` 2.0.0 had a known security problem. It didn't stop the build, and the app only ran on my computer, so I left it for later. Entry 40 updated the packages, and `dotnet list package --vulnerable` now finds nothing.

### 13. The first migration

`dotnet ef migrations add InitialCreate` compares my classes with the last known tables and writes C# code for the difference. It doesn't touch the database.

With four projects, the command needed to know two things: where the `DbContext` was (`--project`) and which project to start to read the settings (`--startup-project`). With one project, neither is needed.

### 14. Applying it

`dotnet ef database update` runs the migration. The first time, it printed an error about a missing table called `__EFMigrationsHistory`. That is normal: EF Core looks for its own history table, doesn't find it, and creates it.

I checked the tables in PostgreSQL directly with `psql lawncareapp -c "\dt"`.

### 15. DTOs

A DTO defines exactly what goes in or out of an endpoint. Returning the entities themselves causes two problems:

- **Loops.** A client has properties, and each property has a client, so turning them into JSON never ends and throws an error. There is a setting that hides the error, but then the field quietly comes back as `null`.
- **Exposing too much.** A private field added later would go out to every caller. In the other direction, a caller could send their own `id` and overwrite a row. `CreateClientDto` has no `Id`, so that can't happen.

### 16. Bug: every route returned 404

The controller compiled, but every request returned 404. The project template uses a different routing style and never looks for controllers. Two lines were missing from `Program.cs`: `AddControllers()`, which finds them, and `MapControllers()`, which connects them to addresses.

### 17. Clients work end to end

I created, read, updated and deleted a client through the running API and checked each step in PostgreSQL. The same moment showed as 06:58 with a `Z` in the API (UTC) and 01:58 in `psql` (Central time), so times are stored correctly.

### 18. How a change reaches the database

Every write has two steps. First you change things in memory, then `SaveChangesAsync()` turns the changes into SQL.

- **Create:** `Add` marks the object as new. Its `Id` only exists after saving, because PostgreSQL assigns it.
- **Update:** `FindAsync` loads the row, and EF Core remembers how it looked. On save, it updates only the columns that changed.
- **Delete:** `Remove` marks the row, and saving deletes it.

Reads don't need the second step.

### 19. Properties, and two bugs

**Duplicate types.** The build failed with `CS0101` because I had pasted the DTOs into the controller's file. Searching for `record PropertyDto` showed it in two files.

**Connection refused.** PostgreSQL wasn't running when I came back to the project. `brew services start` fixed it.

Creating a property for a client that doesn't exist returns a clear 400, because the API checks before saving.

### 20. Jobs, and a server that hadn't restarted

Enums were showing up in the API as numbers. One setting in `Program.cs` (`JsonStringEnumConverter`) makes them names everywhere. I also stored job status and recurrence as text, for the reasons in entry 8, which needed a migration.

The new jobs address returned 404 even though the code was right. The server had started before that controller existed, and controllers are found once, at startup. Restarting fixed it.

### 21. Payments

`[Required]` only checks that a value is there, so a payment of -10 would have been accepted. `[Range(0.01, 100000)]` rejects it.

I noticed that errors came in two formats, JSON for some and plain text for others. Entry 41 gave them all one format.

### 22. LINQ

I write queries in C#, and EF Core turns them into SQL. This:

```csharp
await _dbContext.Properties.AnyAsync(p => p.Id == request.PropertyId);
```

becomes roughly this:

```sql
SELECT EXISTS(SELECT 1 FROM "Properties" WHERE "Id" = @propertyId)
```

The value is sent separately from the query, which is what prevents SQL injection. LINQ covered everything until the row locks in Phase 4, which needed real SQL.

### 23. Cookies or JWT

HTTP doesn't remember anything between requests, so each one has to prove that you signed in. There are two common ways:

- **A session cookie.** The server keeps a list of who is signed in, and the browser sends an id on every request.
- **A JWT.** The server signs a note saying who you are, and the app sends it with every request. The server checks the signature and doesn't need a list.

I chose JWT because the website and the API are separate apps on different addresses, where cookies need more setup. Its weakness is that you can't cancel one before it expires. Entry 41 fixes that by adding a refresh token in a cookie.

Identity is a separate piece. It stores users and hashes passwords, and works with either option.

### 24. Building sign-in

Identity added seven tables of its own. `LawnCareDbContext` now inherits from `IdentityDbContext`, and it has to call the base `OnModelCreating` or those tables are never set up.

**Bug:** creating an account crashed because the `Jwt` settings were never saved to the settings file, so the key was null. The `!` in my code had only silenced the compiler's warning. The app now refuses to start if a secret is missing.

Anyone holding a JWT can read what's inside. The signature only proves nobody changed it, so nothing private goes in.

### 25. All routes need sign-in

I added `[Authorize]` to every controller except the sign-in one. Creating accounts was still open to anyone, because there was no other way to make the first one. Entry 41 closed that.

### 26. One project instead of four

I merged the four projects into one with folders: `Controllers`, `Dtos`, `Models`, `Data`, `Services`, `Helpers`. Four projects were more structure than an app this size needed.

What I gave up: before, the compiler stopped an entity from using EF Core, because that project didn't have the package. Now it is only a habit. There are no `Views` or `Areas` folders, since those are for apps that build HTML.

**The risky part was the migrations.** EF Core keeps a snapshot of the tables that includes class names as plain text. If I had renamed the namespaces and not that text, the next migration could have dropped and recreated all four tables. I updated both together and ran `dotnet ef migrations has-pending-model-changes`, which found no changes.

## Phase 2: Scheduling and admin screens

### 27. The first business rule

Until now the code only saved and loaded data. "A weekly job on this date, so when are the next visits?" is the first rule about lawn care.

It lives in `JobSchedulingService`, which only does date math. It gets a start date and returns a list of dates, and the controller saves them. That way it can be tested without a database. A job that doesn't repeat returns an empty list, not an error.

### 28. First tests

- **Unit tests** check one small piece and run in milliseconds.
- **Integration tests** check several pieces together.
- **End-to-end tests** use the app through a browser, and are the slowest.

The usual advice is many of the first, fewer of the second, very few of the third. I started with 8 unit tests for the scheduling: weekly, every two weeks, no repeat, a count of zero or less, and series that cross into a new month or year.

### 29. Leap years

.NET handles leap days by itself, but a weekly job will land on February 29 sooner or later, so I added a test: a visit on February 22, 2028 plus one week is February 29.

### 30. Simpler folder names

I dropped the `src/` folder and the `.Api` ending. Names were changed first and files moved second, so if something broke I'd know which step did it.

It did break. A .NET project compiles every `.cs` file under its folder, and the tests were now inside the app's folder, so the app tried to compile them. Three `Remove="tests/**"` lines in `LawnCareApp.csproj` fixed it.

### 31. An endpoint that creates the visits

`POST /api/jobs/{id}/generate-occurrences` creates up to 52 visits. The new visits are marked as not repeating. Otherwise, running it on one of them would start a second, overlapping series.

### 32. Tests for controllers

These use EF Core's in-memory database, a fake that needs no setup. Two limits: it doesn't enforce foreign keys, and calling a controller directly skips the sign-in check. Phases 3 and 4 added tests that cover both.

### 33. More controller tests

The same kind of tests for clients, jobs and payments. 30 tests in total.

### 34. Tests for sign-in (replaced in entry 41)

Identity's `UserManager` was hard to create in a test, so I used Moq to make a fake one. Phase 3 replaced these with tests that run the whole app, and Moq was removed.

### 35. Git and automatic tests

The project got a git repository and a GitHub Actions workflow that builds and tests every change.

My mistake: the first commit included `appsettings.json` with the real signing key.

### 36. Removing the key from history

Nothing had been pushed yet, so I rewrote that one commit and searched the repository to make sure the key was gone. Deleting it in a new commit would have left it in the history. Then I pushed to a private GitHub repository, and the first automatic run passed.

### 37. Design choices before writing React

I worked from wireframes, then a detailed design.

- Public Sans for all text. Entry 43 added a second font for headings.
- Green for completed jobs, even though it matches the brand color.
- No focus outlines for the time being. Entry 40 put them back.
- The design file had a made-up business name. The real one is Cisneros Landscaping.

### 38. Starting the React app

The frontend is in `web/`, next to the backend folder, built with Vite and TypeScript. I didn't use Next.js because a private admin tool doesn't need pages built on the server.

- All requests go through one function, `apiFetch`, which adds the token.
- `AuthContext` holds the sign-in state.
- `ProtectedRoute` sends signed-out visitors to the login page.
- `Skeleton` shows gray shapes while data loads.

The API needed a CORS rule to accept requests from the website's address. Browsers enforce this and `curl` doesn't, which is why it only showed up now. The token was in `localStorage` at this point. Entry 40 moved it.

### 39. The dashboard

The dashboard loads clients, properties, jobs and payments and does the counting in the browser. A separate summary endpoint can come later if this gets slow.

The design had a "recent activity" panel. I left it out because the app doesn't record activity, and I didn't want to show fake data.

### 40. Phase 2 finished

**Built:** screens for clients, properties, jobs, and payments with create, edit, and delete; mark a job complete; generate upcoming visits; record payments; Spanish by default with an English toggle. 39 backend tests pass.

**Generating visits now extends a series instead of duplicating it.** The service walks the series from its start date and returns the next N dates that are not in the past and not already taken by a visit to that property. It is still a pure function: the controller passes in today's date and the taken dates, so tests need no clock or database. Tradeoff: a property can't get two generated visits on one day, and two simultaneous requests could still both insert the same date. Phase 4 fixed that with a lock.

**Dates are calendar dates in the API.** A visit happens on a day, not at an instant. Sending midnight UTC made US browsers show the day before, so DTOs now use `DateOnly` ("2026-12-19"). The column stays `timestamptz` holding midnight UTC, which avoided a migration and leaves room for times of day in Phase 4.

**The JWT moved from `localStorage` to a variable in memory** (reverses entry 38). Injected scripts can't lift it from storage, but a refresh signs you out. Login returns you to the page you were on. A 401 on a request that carried a token ends the session with a message.

**One load, shared by every screen.** The app shell fetches all four lists once and reloads them after each change. Very little code and no stale screens, but it fetches everything each time. Fine for one business, and paging or per-screen requests are the next step if it slows down.

**One form component.** Each form is a list of fields. Labels, checks, error messages and moving to the first mistake are written once. The browser decides what is valid, the app supplies the translated message. Tradeoff: unusual layouts would not fit this shape.

**Accessibility:** focus outlines are back (reverses the deferral in entry 37) and the amber status color was darkened from 3.6:1 contrast to meet the 4.5:1 minimum. Checked with axe (no violations found), keyboard, and 320px and 375px widths. Automated checks only catch part of WCAG, and I haven't tried a screen reader yet.

**Libraries added:** i18next and react-i18next, both MIT. Public Sans, already in use, is under the SIL Open Font License. Microsoft packages moved to 10.0.16 for security advisories.

**Known gaps:** jobs have no price, so any payment marks a job as paid and partial payments are not detected. "Overdue" means completed and unpaid, with no grace period. Text inside general API errors is English, the UI shows its own translated messages instead.

## Phase 3: Security

### 41. Sessions, encryption and input checks

**Sessions are now two tokens.** The access token (JWT) lasts 15 minutes instead of 8 hours and stays in memory. A refresh token lasts 30 days in a cookie that scripts can't read (`HttpOnly`), other sites can't send (`SameSite=Strict`), and only `/api/auth` receives. Refreshing the page trades the cookie for a new access token, so it no longer signs you out (fixes the gap from entry 40). The server stores only a hash of each refresh token, and deleting the row ends that session. Tradeoff: the server now keeps some session state, which plain JWTs avoid. In return, a login can be cancelled. A removed session can still work for up to 15 minutes.

**Refresh tokens are not rotated.** Issuing a new one on every use would help detect theft, but two open tabs refreshing together would sign each other out. The `HttpOnly` cookie and server-side cancelling were judged enough for this app.

**Registration is gone from the API.** Accounts are created with `set-admin-password` on the server's command line, which also resets a forgotten password. Tradeoff: it needs access to the server.

**Login is limited to five tries a minute per address.** Account lockout was left out on purpose: it would let a stranger lock the only admin out. Behind a proxy, the visitor's real address has to be passed on, or everyone shares one limit.

**Password rules:** at least 12 characters, with no forced symbols. Length does more for strength, and phrases are easier to remember.

**Encryption at rest:** client phone numbers, emails, and property access notes are encrypted with AES-256-GCM before they reach the database. An EF Core value converter does it, so no other code changed. Each value gets its own random nonce, and tampered data is rejected. Tradeoffs: those columns can't be searched or sorted in SQL, and losing the key means losing the data. It protects a stolen database or backup, not a hacked server, since the server holds the key. Names and street addresses are not encrypted.

**Secrets left `appsettings.json`** for user-secrets in development and environment variables elsewhere. The file holds no secrets now, so it is committed again. User-secrets are not encrypted, they are simply kept outside the repository.

**One error shape:** every error is ProblemDetails, including 401, 404, 429, and unexpected exceptions, which never expose internal details.

**Validation:** missing required fields, impossible dates, unknown or numeric enum values, and overly long text are rejected with a 400.

**Tests:** 57 in total. The new ones start the whole app in memory with `WebApplicationFactory`, so they cover cookies, rate limits, and error shapes that calling a controller directly skips. They replaced the mocked auth tests, and Moq was removed. Added `Microsoft.AspNetCore.Mvc.Testing` (MIT).

## Phase 4: Client portal

### 42. Client accounts and booking

**Two roles, closed by default.** Every account is an Admin or a Client, and the role travels inside the JWT. Each controller names the role it allows, and a route that forgets to is admin only. Accounts that existed before this phase became admins in the migration.

**Clients only see their own data.** `LawnCareDbContext` uses EF Core global query filters, which add a condition to every query. A new screen that forgets to check still can't leak another client's records. Tradeoff: the rule is invisible where queries are written, and raw SQL skips it. One query turns the filter off on purpose: counting how full a slot is has to include everyone's visits. It only returns counts, never details.

**A request is a job with the status Requested, not a separate table.** The booking and the schedule entry are the same row, so they can't disagree. A request holds its spot until it is approved, declined, or cancelled. Approving changes the status only if it is still Requested, in a single statement, so an approval and a cancellation at the same moment can't both work.

**Double bookings are prevented with row locks.** A slot is a date plus morning, afternoon or evening, and holds up to 10 visits (`Booking:SlotCapacity`). A unique constraint can enforce one booking per slot but not "at most 10", so each slot has a row that a booking locks with `SELECT ... FOR UPDATE` before counting. Others wait, then count again and see the new booking. Everything happens in one transaction, so a failure leaves nothing behind. Locks are always taken in the same order, client then slot, which prevents deadlocks. The admin can still overfill a slot on purpose.

**Invitations instead of open sign-up.** The admin creates a link that works once and expires in 7 days, and the client picks their own password. The same link type resets a forgotten password. Only the token's hash is stored, and it sits after the `#` in the address, which browsers never send to a server. Tradeoff: the admin sends it by hand, because the app can't send email.

**Booking rules picked as defaults:** up to 30 days ahead, starting tomorrow, one visit per property per day, and at most 3 open requests per client so nobody can hold the whole calendar. "Today" uses the business's time zone (`Booking:TimeZone`), because the server's UTC date is already tomorrow during a US evening.

**Clients pick a day on a calendar, then a time.** It replaced one long list of every open time. The calendar is a small component of our own, so no library was added. Each open day is a radio button, which gives arrow key support for free. Full or closed times are shown as not available, and the API still makes the final decision.

**The admin closes days or parts of days on an availability page.** Closing sets a column on the same slot row that bookings lock, so a request can't slip in while a time is being closed. A separate table of days off was considered, but it would have needed its own lock. Closing never cancels existing jobs: the page lists them so the admin decides.

**Evenings were added as a third time of day, with no migration.** The period is stored as text, so a new enum value was enough. The cost is that the database itself doesn't limit which words are allowed, only the app does. Every time of day shares one limit of 10. It is only a safety cap: how much work to take on is the admin's call, made by approving requests and closing times.

**The admin calendar uses color plus bars.** Color shows open, partly closed or closed. Three small bars show which part of the day is open, because color alone would leave out people who can't tell the colors apart (WCAG 1.4.1).

**A third enum value opened a hole, found in review.** The JSON converter accepts combined names such as "Afternoon, Evening" and adds their numbers: 1 + 2 = 3, which isn't a period. With only two periods every sum was still valid. A client could have saved such a visit, and then every job list would have failed to load. I wrote a test that failed because of it, then fixed it with `[EnumDataType]` on each request type. Adding an enum value can change what counts as valid input.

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

## Public website and new design

### 43. New look and public pages

**One frame for signing in and invitations.** `AuthFrame` draws the full-screen layout, picture and title, so both pages match. The photo (`web/src/assets/login.jpg`) is by Annie Spratt on Unsplash (https://unsplash.com/photos/EEgrny85f6w). The Unsplash License allows free commercial use without credit. It is stored in the project, so the page doesn't depend on another site.

**Signing in always opens the dashboard.** Before, the app sent people back to the page they were on when they signed out. The cost: after a session expires, they also start from the dashboard.

**No underlines, by choice.** Links and text buttons stand out by color and weight instead. Underlines are the clearest sign of a link for people who can't tell colors apart, so links are bold instead. Form fields changed from a bottom line to a full box.

**A public site now comes before the login.** Home, About and FAQ are open to everyone at `/`, `/about` and `/faq`. The signed-in dashboard moved from `/` to `/portal`, so one address never means two different pages. The header's portal button goes to `/portal`, which sends signed-out visitors to the login.

**The public text only says what the app or the owner confirmed.** Phone and email live in `web/src/data/business.ts` and stay hidden while empty.

**The design is minimal on purpose.** Few fonts, black on white, square corners and plain text tabs. Green is only for the logo, buttons and links. The public pages lead with the company name and simple rows of facts, because a visitor mainly wants to know what he does, where, and how to call.

**Drawings instead of stock photos.** The mower, edger, sprayer, truck, sun and calendar in `web/src/components/Drawings.tsx` were drawn for this project as SVG, so they need no license and stay sharp at any size. Real photos of finished jobs can replace them later.

**The drawings move, using only CSS.** On the home page the mower drives across and cuts the grass: the tall grass is clipped with the same timing as the mower, so the cut stays under it. No animation library is needed. Each animation plays once and ends within 5 seconds, which WCAG requires unless there is a pause button. People who turn animations off on their device see the finished drawing.

**Each home section has its own drawing, which waits until it is on the screen.** `HomeSection` uses the browser's `IntersectionObserver`: the animation stays paused on its first frame until 75% of the drawing is visible, then plays once. Without this, the lower drawings would finish before anyone scrolled to them.

**Headers on the public and sign-in pages use Libre Baskerville.** The logo is a picture, so it has no font of its own, and this was the closest match out of twelve compared side by side. It is under the SIL Open Font License, which allows commercial use. The rest of the text stays in Public Sans, which is easier to read when small.

## Phase 5: Performance and Docker

### 44. Caching, logs and Docker

**Only the booking calendar is cached.** Every client sees the same list of open times, and building it means counting a month of visits. Clients' own visits and payments are not cached: those queries are small, and one mistake in a cache key would show a person someone else's data.

**Changes clear the cache in one place.** Controllers that can open or fill a time carry `[ClearsOpenSlots]`. It runs after the change is saved and before the answer is sent, so whoever made the change already sees the new calendar. This includes deleting a client or a property, because the database deletes their visits too.

**The cache has a version number.** Clearing it isn't enough. A list can be loading at the very moment something changes. It would then be saved after the clearing, already out of date. Each change raises the version, and that late list lands under the old version, where nobody looks. A one minute limit covers changes made outside the app.

**The cache can never cause a double booking.** It only draws the calendar. Booking still locks the slot and counts in the database.

**Logs are JSON outside development, using only what .NET includes.** One object per line lets a log tool search by field. Each request logs its method, path, status and duration. Bodies, headers and query strings are left out, because they hold passwords, tokens and client details. A test signs in and checks that none of it reaches the logs.

**A server error shows a short code.** It is the start of the trace id that every log line of that request carries, so one phone call from a client is enough to find the error. A service that sends alerts, such as Sentry, can come later.

**One Docker image holds the website and the API.** They share one address, so production needs no CORS and the refresh cookie stays on one site. The website can't be released without the API, which is fine for one person. The image is built in stages, so the build tools are left behind, and it doesn't run as root.

**`compose.yaml` is the staging copy.** It starts PostgreSQL in a container, creates the tables, adds invented clients and starts the app. It has its own keys and its own database. The `seed-demo` command refuses to run outside Staging or on a database that already has clients, so it can't touch real records.

**Tables are updated by a command, not when the app starts.** Two copies starting together would both try, and a failed migration would take the site down.

**Releases need a person.** `release.yml` only runs when someone presses the button on GitHub, and it stops unless that version passed its tests. GitHub's approval rules for private repositories need a paid plan, and a manual start gives the same control. Images are named after their commit, so going back means picking an earlier one.

**Also changed:** the business time zone was Indianapolis, an hour ahead of Northwest Arkansas. Fonts come from the project, so Google no longer sees visitors. Invitation tokens leave the address bar when the page opens.

**Browsers get stricter rules, because the API now serves the pages.** A Content Security Policy only lets scripts from this site run, and stops other sites from showing the app in a frame. After one visit over https, browsers refuse plain http.

**Sign-in tries are counted per network.** One home has a huge range of IPv6 addresses, so counting each address would give a password guesser unlimited tries. A wrong username now takes as long as a wrong password, so the timing doesn't reveal who has an account.

**Tests:** 97 in total. `[ClearsOpenSlots]` was removed from the clients, properties, jobs and portal controllers one at a time to confirm that a test fails without it.

**Known limits:** the cache lives in one running copy of the app. With several, a change could take up to a minute to show on the others.
