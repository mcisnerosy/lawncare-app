using LawnCareApp.Models;

namespace LawnCareApp.Services;

public class JobSchedulingService
{
    // Pure calculation only, no DbContext. Keeps the date math fully unit-testable
    // without a database, and leaves persisting the results to whatever calls this.
    // Walks the series from startDate and returns the next open dates, skipping any
    // that are before earliestDate or already taken.
    public List<DateOnly> GenerateUpcomingOccurrences(
        DateOnly startDate,
        RecurrencePattern recurrence,
        int count,
        DateOnly earliestDate,
        IReadOnlySet<DateOnly> takenDates)
    {
        var intervalDays = recurrence switch
        {
            RecurrencePattern.Weekly => 7,
            RecurrencePattern.Biweekly => 14,
            RecurrencePattern.None => 0,
            _ => throw new ArgumentOutOfRangeException(nameof(recurrence), recurrence, "Unhandled recurrence pattern.")
        };

        var occurrences = new List<DateOnly>();

        if (intervalDays == 0)
        {
            return occurrences;
        }

        var date = startDate.AddDays(intervalDays);

        while (occurrences.Count < count)
        {
            if (date >= earliestDate && !takenDates.Contains(date))
            {
                occurrences.Add(date);
            }

            date = date.AddDays(intervalDays);
        }

        return occurrences;
    }
}
