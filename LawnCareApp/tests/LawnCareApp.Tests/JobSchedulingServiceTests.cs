using LawnCareApp.Models;
using LawnCareApp.Services;

namespace LawnCareApp.Tests;

public class JobSchedulingServiceTests
{
    private readonly JobSchedulingService _service = new();

    // Most tests only care about the date math, so nothing is skipped here.
    private List<DateOnly> Generate(DateOnly start, RecurrencePattern recurrence, int count)
    {
        return _service.GenerateUpcomingOccurrences(start, recurrence, count, start, new HashSet<DateOnly>());
    }

    [Fact]
    public void WeeklyRecurrence_GeneratesDatesSevenDaysApart()
    {
        var start = new DateOnly(2026, 8, 1);

        var results = Generate(start, RecurrencePattern.Weekly, 3);

        Assert.Equal(3, results.Count);
        Assert.Equal(new DateOnly(2026, 8, 8), results[0]);
        Assert.Equal(new DateOnly(2026, 8, 15), results[1]);
        Assert.Equal(new DateOnly(2026, 8, 22), results[2]);
    }

    [Fact]
    public void BiweeklyRecurrence_GeneratesDatesFourteenDaysApart()
    {
        var start = new DateOnly(2026, 8, 1);

        var results = Generate(start, RecurrencePattern.Biweekly, 2);

        Assert.Equal(2, results.Count);
        Assert.Equal(new DateOnly(2026, 8, 15), results[0]);
        Assert.Equal(new DateOnly(2026, 8, 29), results[1]);
    }

    [Fact]
    public void NoneRecurrence_GeneratesNoOccurrences()
    {
        var start = new DateOnly(2026, 8, 1);

        var results = Generate(start, RecurrencePattern.None, 5);

        Assert.Empty(results);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void NonPositiveCount_GeneratesNoOccurrences(int count)
    {
        var start = new DateOnly(2026, 8, 1);

        var results = Generate(start, RecurrencePattern.Weekly, count);

        Assert.Empty(results);
    }

    [Fact]
    public void GeneratedDates_NeverIncludeTheOriginalStartDate()
    {
        var start = new DateOnly(2026, 8, 1);

        var results = Generate(start, RecurrencePattern.Weekly, 1);

        Assert.DoesNotContain(start, results);
    }

    [Fact]
    public void WeeklyRecurrence_CrossesAMonthBoundaryCorrectly()
    {
        var start = new DateOnly(2026, 1, 29);

        var results = Generate(start, RecurrencePattern.Weekly, 1);

        Assert.Equal(new DateOnly(2026, 2, 5), results[0]);
    }

    [Fact]
    public void WeeklyRecurrence_CrossesAYearBoundaryCorrectly()
    {
        var start = new DateOnly(2026, 12, 29);

        var results = Generate(start, RecurrencePattern.Weekly, 1);

        Assert.Equal(new DateOnly(2027, 1, 5), results[0]);
    }

    [Fact]
    public void WeeklyRecurrence_LandsCorrectlyOnLeapDay()
    {
        var start = new DateOnly(2028, 2, 22);

        var results = Generate(start, RecurrencePattern.Weekly, 1);

        Assert.Equal(new DateOnly(2028, 2, 29), results[0]);
    }

    [Fact]
    public void PastDates_AreSkipped_AndTheSeriesKeepsItsWeekday()
    {
        var start = new DateOnly(2026, 8, 1);
        var today = new DateOnly(2026, 12, 19);

        var results = _service.GenerateUpcomingOccurrences(
            start, RecurrencePattern.Biweekly, 2, today, new HashSet<DateOnly>());

        Assert.Equal([new DateOnly(2026, 12, 19), new DateOnly(2027, 1, 2)], results);
    }

    [Fact]
    public void TakenDates_AreSkipped_AndTheCountIsStillReached()
    {
        var start = new DateOnly(2026, 8, 1);
        var taken = new HashSet<DateOnly> { new(2026, 8, 8), new(2026, 8, 22) };

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, 2, start, taken);

        Assert.Equal([new DateOnly(2026, 8, 15), new DateOnly(2026, 8, 29)], results);
    }
}
