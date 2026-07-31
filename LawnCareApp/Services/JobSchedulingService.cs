using LawnCareApp.Models;

namespace LawnCareApp.Services;

public class JobSchedulingService
{
    // Pure calculation only, no DbContext. Keeps the date math fully unit-testable
    // without a database, and leaves persisting the results to whatever calls this.
    public List<DateTime> GenerateUpcomingOccurrences(DateTime startDate, RecurrencePattern recurrence, int count)
    {
        if (count <= 0)
        {
            return new List<DateTime>();
        }

        var intervalDays = recurrence switch
        {
            RecurrencePattern.Weekly => 7,
            RecurrencePattern.Biweekly => 14,
            RecurrencePattern.None => 0,
            _ => throw new ArgumentOutOfRangeException(nameof(recurrence), recurrence, "Unhandled recurrence pattern.")
        };

        if (intervalDays == 0)
        {
            return new List<DateTime>();
        }

        var occurrences = new List<DateTime>();

        for (int i = 1; i <= count; i++)
        {
            occurrences.Add(startDate.AddDays(intervalDays * i));
        }

        return occurrences;
    }
}
