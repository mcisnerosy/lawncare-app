using System.Net.Http.Headers;
using LawnCareApp.Data;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using Npgsql;

namespace LawnCareApp.Tests;

public record TestClient(HttpClient Browser, int ClientId, int PropertyId);

// Runs the app on a new PostgreSQL database that is deleted afterwards. Needed for
// anything that depends on real locks and transactions, which the in-memory one lacks.
public class PostgresFixture : IAsyncLifetime
{
    // The nth upcoming day clients can book, so tests pass on any day of the week.
    public static DateOnly OpenDay(int n)
    {
        var today = DateTime.UtcNow.ToDateOnly();

        return Enumerable.Range(1, 30).Select(today.AddDays)
            .Where(date => date.DayOfWeek != DayOfWeek.Sunday).ElementAt(n - 1);
    }

    public ApiFactory Factory { get; private set; } = null!;

    public async Task InitializeAsync()
    {
        var server = Environment.GetEnvironmentVariable("TEST_POSTGRES")
            ?? $"Host=localhost;Username={Environment.UserName}";

        // The random name means this can never touch an existing database.
        var connection = new NpgsqlConnectionStringBuilder(server) { Database = $"lawncareapp_test_{Guid.NewGuid():N}" };

        Factory = new ApiFactory(connection.ConnectionString);
        await UseDatabaseAsync(database => database.Database.MigrateAsync());
        await Factory.AddAdminAsync();
    }

    public async Task DisposeAsync()
    {
        await UseDatabaseAsync(database => database.Database.EnsureDeletedAsync());
        await Factory.DisposeAsync();
    }

    public async Task UseDatabaseAsync(Func<LawnCareDbContext, Task> action)
    {
        using var scope = Factory.Services.CreateScope();
        await action(scope.ServiceProvider.GetRequiredService<LawnCareDbContext>());
        // Changes made here skip the API, which normally does this.
        scope.ServiceProvider.GetRequiredService<OpenSlotsCache>().Clear();
    }

    public async Task<HttpClient> SignInAdminAsync()
    {
        using var scope = Factory.Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();

        return await CreateBrowserAsync(scope, (await users.FindByNameAsync(ApiFactory.Username))!);
    }

    // A client with one property and a working login.
    public async Task<TestClient> AddClientAsync()
    {
        using var scope = Factory.Services.CreateScope();
        var users = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var database = scope.ServiceProvider.GetRequiredService<LawnCareDbContext>();

        var user = new IdentityUser { UserName = $"client{Guid.NewGuid():N}" };
        Assert.True((await users.CreateAsync(user, ApiFactory.Password)).Succeeded);
        Assert.True((await users.AddToRoleAsync(user, Roles.Client)).Succeeded);

        var client = new Client { FirstName = "Test", LastName = "Client", PhoneNumber = "317-555-0100", UserId = user.Id };
        var property = new Property { Client = client, Street = "1 Main St", City = "Indianapolis", State = "IN", ZipCode = "46201" };
        database.Add(property);
        await database.SaveChangesAsync();

        return new TestClient(await CreateBrowserAsync(scope, user), client.Id, property.Id);
    }

    public async Task<int> AddJobAsync(int propertyId, DateOnly date, JobStatus status = JobStatus.Scheduled,
        RecurrencePattern recurrence = RecurrencePattern.None)
    {
        var job = new Job { PropertyId = propertyId, ScheduledDate = date.ToUtcMidnight(), Status = status, Recurrence = recurrence };

        await UseDatabaseAsync(async database =>
        {
            database.Add(job);
            await database.SaveChangesAsync();
        });

        return job.Id;
    }

    // Skips the login page, whose rate limit would stop a test that needs many clients.
    private async Task<HttpClient> CreateBrowserAsync(IServiceScope scope, IdentityUser user)
    {
        var sessions = scope.ServiceProvider.GetRequiredService<SessionService>();
        var browser = Factory.CreateBrowser();
        browser.DefaultRequestHeaders.Authorization =
            new AuthenticationHeaderValue("Bearer", (await sessions.CreateAccessTokenAsync(user)).Token);

        return browser;
    }
}
