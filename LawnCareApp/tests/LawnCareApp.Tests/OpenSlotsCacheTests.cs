using System.Net.Http.Json;
using System.Text.Json;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.Extensions.Caching.Memory;

namespace LawnCareApp.Tests;

public class OpenSlotsCacheTests(PostgresFixture app) : IClassFixture<PostgresFixture>
{
    private static readonly DateOnly Day = PostgresFixture.OpenDay(3);

    private static async Task<bool> IsMorningOpenAsync(TestClient client)
    {
        var slots = await client.Browser.GetFromJsonAsync<JsonElement>("/api/portal/slots");

        return slots.EnumerateArray().Any(s =>
            s.GetProperty("date").GetString() == Day.ToString("yyyy-MM-dd") && s.GetProperty("period").GetString() == "Morning");
    }

    private static object JobOn(int propertyId, string status, string previousStatus = "Scheduled")
    {
        return new { propertyId, scheduledDate = Day, period = "Morning", status, previousStatus, recurrence = "None" };
    }

    // The test app allows one visit per slot, so every change opens or fills the morning.
    [Fact]
    public async Task EveryKindOfChange_ShowsOnTheCalendarRightAway()
    {
        var reader = await app.AddClientAsync();
        var booker = await app.AddClientAsync();
        var admin = await app.SignInAdminAsync();

        async Task<int> AddJobAsync(int propertyId)
        {
            var response = await admin.PostAsJsonAsync("/api/jobs", JobOn(propertyId, "Scheduled"));
            return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
        }

        async Task<int> RequestAsync()
        {
            var response = await booker.Browser.PostAsJsonAsync("/api/portal/visits",
                new { booker.PropertyId, date = Day, period = "Morning" });
            return (await response.Content.ReadFromJsonAsync<JsonElement>()).GetProperty("id").GetInt32();
        }

        Assert.True(await IsMorningOpenAsync(reader));

        var jobId = await AddJobAsync(booker.PropertyId);
        Assert.False(await IsMorningOpenAsync(reader));

        await admin.PutAsJsonAsync($"/api/jobs/{jobId}", JobOn(booker.PropertyId, "Cancelled"));
        Assert.True(await IsMorningOpenAsync(reader));

        await admin.PutAsJsonAsync($"/api/jobs/{jobId}", JobOn(booker.PropertyId, "Scheduled", "Cancelled"));
        Assert.False(await IsMorningOpenAsync(reader));

        await admin.DeleteAsync($"/api/jobs/{jobId}");
        Assert.True(await IsMorningOpenAsync(reader));

        var requestId = await RequestAsync();
        Assert.False(await IsMorningOpenAsync(reader));

        await admin.PostAsync($"/api/jobs/{requestId}/decline", null);
        Assert.True(await IsMorningOpenAsync(reader));

        requestId = await RequestAsync();
        Assert.False(await IsMorningOpenAsync(reader));

        await booker.Browser.PostAsync($"/api/portal/visits/{requestId}/cancel", null);
        Assert.True(await IsMorningOpenAsync(reader));

        // Deleting a property or a client also deletes their visits.
        await AddJobAsync(booker.PropertyId);
        Assert.False(await IsMorningOpenAsync(reader));

        await admin.DeleteAsync($"/api/properties/{booker.PropertyId}");
        Assert.True(await IsMorningOpenAsync(reader));

        var leaving = await app.AddClientAsync();
        await AddJobAsync(leaving.PropertyId);
        Assert.False(await IsMorningOpenAsync(reader));

        await admin.DeleteAsync($"/api/clients/{leaving.ClientId}");
        Assert.True(await IsMorningOpenAsync(reader));
    }

    [Fact]
    public async Task TheList_IsLoadedOnce_UntilCleared()
    {
        var cache = new OpenSlotsCache(new MemoryCache(new MemoryCacheOptions()));
        var loads = 0;

        Task<List<SlotDto>> LoadAsync()
        {
            loads++;
            return Task.FromResult(new List<SlotDto>());
        }

        await cache.GetAsync(Day, LoadAsync);
        await cache.GetAsync(Day, LoadAsync);
        Assert.Equal(1, loads);

        cache.Clear();
        await cache.GetAsync(Day, LoadAsync);
        Assert.Equal(2, loads);
    }

    // Without the version, the old list would be saved after the change and shown to everyone.
    [Fact]
    public async Task AListThatWasLoadingDuringAChange_IsNotReused()
    {
        var cache = new OpenSlotsCache(new MemoryCache(new MemoryCacheOptions()));
        var slowLoad = new TaskCompletionSource<List<SlotDto>>();

        var firstReader = cache.GetAsync(Day, () => slowLoad.Task);
        cache.Clear();
        slowLoad.SetResult([new SlotDto(Day, VisitPeriod.Morning)]);
        await firstReader;

        Assert.Empty(await cache.GetAsync(Day, () => Task.FromResult(new List<SlotDto>())));
    }
}
