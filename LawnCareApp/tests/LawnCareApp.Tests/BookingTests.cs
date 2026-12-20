using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

// The test app allows one visit per slot. Each test books its own day so they don't collide.
public class BookingTests(PostgresFixture app) : IClassFixture<PostgresFixture>
{
    private static readonly DateOnly Today = DateTime.UtcNow.ToDateOnly();

    private static Task<HttpResponseMessage> RequestVisitAsync(
        TestClient client, DateOnly date, VisitPeriod period = VisitPeriod.Morning)
    {
        return client.Browser.PostAsJsonAsync("/api/portal/visits",
            new { client.PropertyId, date, period = period.ToString() });
    }

    private static async Task<string?> ReadCodeAsync(HttpResponseMessage response)
    {
        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
        return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("code").GetString();
    }

    // The proof this phase asks for: many clients, one spot, all at the same moment.
    [Fact]
    public async Task SimultaneousRequests_ForTheLastSpot_HaveExactlyOneWinner()
    {
        var date = PostgresFixture.OpenDay(5);
        var clients = new List<TestClient>();

        for (int i = 0; i < 10; i++)
        {
            clients.Add(await app.AddClientAsync());
        }

        var responses = await Task.WhenAll(clients.Select(client => RequestVisitAsync(client, date)));

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.Created);

        foreach (var loser in responses.Where(r => r.StatusCode != HttpStatusCode.Created))
        {
            Assert.Equal("SlotFull", await ReadCodeAsync(loser));
        }

        await app.UseDatabaseAsync(async database =>
            Assert.Equal(1, await database.Jobs.CountAsync(j => j.ScheduledDate == date.ToUtcMidnight())));
    }

    [Fact]
    public async Task SimultaneousRequests_FromOneClient_BookThePropertyOnce()
    {
        var client = await app.AddClientAsync();

        var responses = await Task.WhenAll(
            RequestVisitAsync(client, PostgresFixture.OpenDay(6), VisitPeriod.Morning),
            RequestVisitAsync(client, PostgresFixture.OpenDay(6), VisitPeriod.Afternoon));

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.Created);
        Assert.Equal("PropertyAlreadyBooked",
            await ReadCodeAsync(responses.Single(r => r.StatusCode != HttpStatusCode.Created)));
    }

    [Fact]
    public async Task DecliningARequest_FreesItsSpot()
    {
        var date = PostgresFixture.OpenDay(7);
        var first = await app.AddClientAsync();
        var second = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();

        var visit = await (await RequestVisitAsync(first, date)).Content.ReadFromJsonAsync<JsonElement>();
        Assert.Equal("SlotFull", await ReadCodeAsync(await RequestVisitAsync(second, date)));

        await admin.PostAsync($"/api/jobs/{visit.GetProperty("id").GetInt32()}/decline", null);

        Assert.Equal(HttpStatusCode.Created, (await RequestVisitAsync(second, date)).StatusCode);
    }

    [Fact]
    public async Task ApprovingAndCancelling_AtTheSameTime_OnlyOneWorks()
    {
        var client = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();
        var jobId = await app.AddJobAsync(client.PropertyId, PostgresFixture.OpenDay(8), JobStatus.Requested);

        var responses = await Task.WhenAll(
            admin.PostAsync($"/api/jobs/{jobId}/approve", null),
            client.Browser.PostAsync($"/api/portal/visits/{jobId}/cancel", null));

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.NoContent);
        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.Conflict);
    }

    [Fact]
    public async Task SavingAnOldForm_DoesNotUndoACancellation()
    {
        var client = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();
        var jobId = await app.AddJobAsync(client.PropertyId, Today.AddDays(100), JobStatus.Requested);

        await client.Browser.PostAsync($"/api/portal/visits/{jobId}/cancel", null);
        var save = await admin.PutAsJsonAsync($"/api/jobs/{jobId}", new
        {
            scheduledDate = Today.AddDays(100), period = "Morning", recurrence = "None",
            previousStatus = "Requested", status = "Scheduled", notes = "Bring the ladder"
        });

        Assert.Equal(HttpStatusCode.Conflict, save.StatusCode);
        await app.UseDatabaseAsync(async database =>
            Assert.Equal(JobStatus.Cancelled, (await database.Jobs.SingleAsync(j => j.Id == jobId)).Status));
    }

    [Fact]
    public async Task GeneratingAndRequesting_AtTheSameTime_BookTheDayOnce()
    {
        var client = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();
        var date = PostgresFixture.OpenDay(17);
        // Cancelled, so the starting visit doesn't use up a slot another test needs.
        var jobId = await app.AddJobAsync(
            client.PropertyId, date.AddDays(-7), JobStatus.Cancelled, RecurrencePattern.Weekly);

        await Task.WhenAll(
            admin.PostAsJsonAsync($"/api/jobs/{jobId}/generate-occurrences", new GenerateOccurrencesDto(1)),
            RequestVisitAsync(client, date, VisitPeriod.Afternoon));

        await app.UseDatabaseAsync(async database =>
            Assert.Equal(1, await database.Jobs.CountAsync(j =>
                j.PropertyId == client.PropertyId && j.ScheduledDate == date.ToUtcMidnight())));
    }

    [Fact]
    public async Task AClient_CannotHoldMoreThanThreeOpenRequests()
    {
        var client = await app.AddClientAsync();

        for (int day = 10; day < 13; day++)
        {
            Assert.Equal(HttpStatusCode.Created, (await RequestVisitAsync(client, PostgresFixture.OpenDay(day))).StatusCode);
        }

        Assert.Equal("TooManyRequests", await ReadCodeAsync(await RequestVisitAsync(client, PostgresFixture.OpenDay(13))));
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(60)]
    public async Task DatesOutsideTheBookingWindow_AreRefused(int daysFromToday)
    {
        var client = await app.AddClientAsync();

        Assert.Equal("DateUnavailable", await ReadCodeAsync(await RequestVisitAsync(client, Today.AddDays(daysFromToday))));
    }

    [Fact]
    public async Task Sundays_AreNotOfferedOrAccepted()
    {
        var client = await app.AddClientAsync();
        var sunday = Enumerable.Range(2, 7).Select(Today.AddDays).Single(date => date.DayOfWeek == DayOfWeek.Sunday);

        var slots = await client.Browser.GetFromJsonAsync<List<JsonElement>>("/api/portal/slots");

        Assert.NotEmpty(slots!);
        Assert.DoesNotContain(slots!, s =>
            DateOnly.Parse(s.GetProperty("date").GetString()!).DayOfWeek == DayOfWeek.Sunday);
        Assert.Equal("DateUnavailable", await ReadCodeAsync(await RequestVisitAsync(client, sunday)));
    }

    [Fact]
    public async Task AClosedTime_IsHiddenAndRefused_UntilItIsOpenedAgain()
    {
        var date = PostgresFixture.OpenDay(19);
        var client = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();

        async Task<string[]> ReadOpenPeriodsAsync()
        {
            var slots = await client.Browser.GetFromJsonAsync<JsonElement>("/api/portal/slots");
            return slots.EnumerateArray()
                .Where(s => s.GetProperty("date").GetString() == date.ToString("yyyy-MM-dd"))
                .Select(s => s.GetProperty("period").GetString()!).ToArray();
        }

        var path = $"/api/availability/{date:yyyy-MM-dd}";
        await admin.PutAsJsonAsync(path, new { closedPeriods = new[] { "Morning" } });

        Assert.Equal(["Afternoon", "Evening"], await ReadOpenPeriodsAsync());
        Assert.Equal("DateUnavailable", await ReadCodeAsync(await RequestVisitAsync(client, date)));

        await admin.PutAsJsonAsync(path, new { closedPeriods = Array.Empty<string>() });

        Assert.Equal(["Morning", "Afternoon", "Evening"], await ReadOpenPeriodsAsync());
        Assert.Equal(HttpStatusCode.Created, (await RequestVisitAsync(client, date)).StatusCode);
    }

    // JSON lets enum names be combined, such as "Afternoon, Evening", which adds up to a
    // value that doesn't exist. One saved job like that would break every job list.
    [Fact]
    public async Task CombinedEnumNames_AreRefusedEverywhere()
    {
        var date = PostgresFixture.OpenDay(20);
        var client = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();
        var combined = "Afternoon, Evening";

        async Task<HttpStatusCode> AddJobAsync(string period, string status, string recurrence)
        {
            var job = new { client.PropertyId, scheduledDate = date, period, status, recurrence };
            return (await admin.PostAsJsonAsync("/api/jobs", job)).StatusCode;
        }

        var request = await client.Browser.PostAsJsonAsync("/api/portal/visits",
            new { client.PropertyId, date, period = combined });
        var closing = await admin.PutAsJsonAsync($"/api/availability/{date:yyyy-MM-dd}",
            new { closedPeriods = new[] { combined } });

        Assert.Equal(HttpStatusCode.BadRequest, request.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, closing.StatusCode);
        Assert.Equal(HttpStatusCode.BadRequest, await AddJobAsync(combined, "Scheduled", "None"));
        Assert.Equal(HttpStatusCode.BadRequest, await AddJobAsync("Morning", "Cancelled, Declined", "None"));
        Assert.Equal(HttpStatusCode.BadRequest, await AddJobAsync("Morning", "Scheduled", "Weekly, Biweekly"));
        Assert.Equal(HttpStatusCode.OK, (await admin.GetAsync("/api/jobs")).StatusCode);
    }

    [Fact]
    public async Task OpenSlots_LeaveOutFullOnes_WithoutSayingWhoBookedThem()
    {
        var date = PostgresFixture.OpenDay(15);
        var other = await app.AddClientAsync();
        await app.AddJobAsync(other.PropertyId, date);

        var client = await app.AddClientAsync();
        var slots = await client.Browser.GetFromJsonAsync<JsonElement>("/api/portal/slots");
        var periods = slots.EnumerateArray()
            .Where(s => s.GetProperty("date").GetString() == date.ToString("yyyy-MM-dd"))
            .Select(s => s.GetProperty("period").GetString());

        Assert.Equal(["Afternoon", "Evening"], periods);
    }

    [Fact]
    public async Task GeneratingVisits_TwiceAtOnce_ExtendsTheSeriesWithoutDuplicates()
    {
        var client = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();
        // Far ahead, so it doesn't use up slots the other tests need.
        var start = Today.AddDays(100);
        var jobId = await app.AddJobAsync(client.PropertyId, start, recurrence: RecurrencePattern.Weekly);
        var request = new GenerateOccurrencesDto(3);

        await Task.WhenAll(
            admin.PostAsJsonAsync($"/api/jobs/{jobId}/generate-occurrences", request),
            admin.PostAsJsonAsync($"/api/jobs/{jobId}/generate-occurrences", request));

        await app.UseDatabaseAsync(async database =>
        {
            var jobs = await database.Jobs.Where(j => j.PropertyId == client.PropertyId)
                .OrderBy(j => j.ScheduledDate).ToListAsync();

            Assert.Equal(Enumerable.Range(0, 7).Select(week => start.AddDays(week * 7)),
                jobs.Select(j => j.ScheduledDate.ToDateOnly()));
            Assert.All(jobs.Skip(1), j => Assert.Equal(RecurrencePattern.None, j.Recurrence));
        });
    }
}
