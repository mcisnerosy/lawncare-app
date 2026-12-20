using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using LawnCareApp.Data;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using System.Security.Claims;

namespace LawnCareApp.Tests;

public class AccessTests(PostgresFixture app) : IClassFixture<PostgresFixture>
{
    private static readonly DateOnly Today = DateTime.UtcNow.ToDateOnly();

    [Theory]
    [InlineData("/api/clients")]
    [InlineData("/api/properties")]
    [InlineData("/api/jobs")]
    [InlineData("/api/payments")]
    [InlineData("/api/availability")]
    public async Task AdminRoutes_RefuseClients(string path)
    {
        var client = await app.AddClientAsync();

        Assert.Equal(HttpStatusCode.Forbidden, (await client.Browser.GetAsync(path)).StatusCode);
    }

    [Fact]
    public async Task AdminActions_RefuseClients()
    {
        var client = await app.AddClientAsync();
        var jobId = await app.AddJobAsync(client.PropertyId, Today.AddDays(3), JobStatus.Requested);

        Assert.Equal(HttpStatusCode.Forbidden,
            (await client.Browser.PostAsync($"/api/jobs/{jobId}/approve", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Forbidden,
            (await client.Browser.PostAsync($"/api/clients/{client.ClientId}/invitation", null)).StatusCode);
    }

    [Fact]
    public async Task Portal_ShowsOnlyTheClientsOwnRecords()
    {
        var mine = await app.AddClientAsync();
        var other = await app.AddClientAsync();
        var myJob = await app.AddJobAsync(mine.PropertyId, Today, JobStatus.Completed);
        var otherJob = await app.AddJobAsync(other.PropertyId, Today, JobStatus.Completed);

        await app.UseDatabaseAsync(async database =>
        {
            database.AddRange(
                new Payment { JobId = myJob, Amount = 40, PaidOn = Today.ToUtcMidnight() },
                new Payment { JobId = otherJob, Amount = 99, PaidOn = Today.ToUtcMidnight() });
            await database.SaveChangesAsync();
        });

        var portal = await mine.Browser.GetFromJsonAsync<JsonElement>("/api/portal");

        Assert.Equal(mine.PropertyId, Assert.Single(portal.GetProperty("properties").EnumerateArray()).GetProperty("id").GetInt32());
        Assert.Equal(myJob, Assert.Single(portal.GetProperty("visits").EnumerateArray()).GetProperty("id").GetInt32());
        Assert.Equal(40, Assert.Single(portal.GetProperty("payments").EnumerateArray()).GetProperty("amount").GetDecimal());
    }

    [Fact]
    public async Task AClient_CannotBookOrCancelForSomeoneElse()
    {
        var mine = await app.AddClientAsync();
        var other = await app.AddClientAsync();
        var otherJob = await app.AddJobAsync(other.PropertyId, Today.AddDays(4), JobStatus.Requested);

        var booking = await mine.Browser.PostAsJsonAsync("/api/portal/visits",
            new { other.PropertyId, date = PostgresFixture.OpenDay(9), period = "Morning" });
        var cancel = await mine.Browser.PostAsync($"/api/portal/visits/{otherJob}/cancel", null);

        Assert.Equal(HttpStatusCode.Conflict, booking.StatusCode);
        Assert.Contains("PropertyNotFound", await booking.Content.ReadAsStringAsync());
        Assert.Equal(HttpStatusCode.Conflict, cancel.StatusCode);
        await app.UseDatabaseAsync(async database =>
            Assert.Equal(JobStatus.Requested, (await database.Jobs.SingleAsync(j => j.Id == otherJob)).Status));
    }

    // Goes below the controllers: even a query with no checks at all finds nothing.
    [Fact]
    public async Task TheDatabaseLayer_HidesEverything_FromARequestWithNoUser()
    {
        var client = await app.AddClientAsync();
        await app.AddJobAsync(client.PropertyId, Today);
        // A client with no login must not match a visitor with no login.
        await app.UseDatabaseAsync(async database =>
        {
            database.Add(new Client { FirstName = "No", LastName = "Login", PhoneNumber = "317-555-0101" });
            await database.SaveChangesAsync();
        });

        app.Factory.Services.GetRequiredService<IHttpContextAccessor>().HttpContext =
            new DefaultHttpContext { User = new ClaimsPrincipal(new ClaimsIdentity()) };

        await app.UseDatabaseAsync(async database =>
        {
            Assert.Empty(await database.Clients.ToListAsync());
            Assert.Empty(await database.Properties.ToListAsync());
            Assert.Empty(await database.Jobs.ToListAsync());
        });
    }
}
