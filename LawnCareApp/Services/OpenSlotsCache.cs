using LawnCareApp.Dtos;
using Microsoft.Extensions.Caching.Memory;

namespace LawnCareApp.Services;

// Remembers the open times on the booking calendar, the same list for every client.
// Nothing personal is ever stored here.
public class OpenSlotsCache
{
    // A safety net for changes made outside the app, such as directly in the database.
    private static readonly TimeSpan Lifetime = TimeSpan.FromMinutes(1);

    private readonly IMemoryCache _cache;
    private int _version;

    public OpenSlotsCache(IMemoryCache cache)
    {
        _cache = cache;
    }

    // The version is read before loading. A list that was already loading when something
    // changed is saved under the old version, where nobody looks anymore.
    public async Task<List<SlotDto>> GetAsync(DateOnly today, Func<Task<List<SlotDto>>> load)
    {
        var key = (nameof(OpenSlotsCache), today, Volatile.Read(ref _version));

        return (await _cache.GetOrCreateAsync(key, entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = Lifetime;
            return load();
        }))!;
    }

    public void Clear()
    {
        Interlocked.Increment(ref _version);
    }
}
