namespace LawnCareApp.Services;

// The server clock is UTC, which is already tomorrow during a US evening.
public class BusinessCalendar
{
    private readonly TimeZoneInfo _timeZone;

    public BusinessCalendar(IConfiguration configuration)
    {
        _timeZone = TimeZoneInfo.FindSystemTimeZoneById(configuration["Booking:TimeZone"]!);
    }

    public DateOnly Today => DateOnly.FromDateTime(TimeZoneInfo.ConvertTimeFromUtc(DateTime.UtcNow, _timeZone));
}
