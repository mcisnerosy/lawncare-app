namespace LawnCareApp.Helpers;

public static class DateOnlyExtensions
{
    // PostgreSQL timestamptz columns only accept UTC values, so calendar dates
    // are stored as midnight UTC and turned back into plain dates on the way out.
    public static DateTime ToUtcMidnight(this DateOnly date)
    {
        return date.ToDateTime(TimeOnly.MinValue, DateTimeKind.Utc);
    }

    public static DateOnly ToDateOnly(this DateTime dateTime)
    {
        return DateOnly.FromDateTime(dateTime);
    }
}
