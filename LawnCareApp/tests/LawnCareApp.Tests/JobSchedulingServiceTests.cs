using LawnCareApp.Models;
using LawnCareApp.Services;

namespace LawnCareApp.Tests;

public class JobSchedulingServiceTests
{
    private readonly JobSchedulingService _service = new();

    [Fact]
    public void WeeklyRecurrence_GeneratesDatesSevenDaysApart()
    {
        var start = new DateTime(2026, 8, 1);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, 3);

        Assert.Equal(3, results.Count);
        Assert.Equal(new DateTime(2026, 8, 8), results[0]);
        Assert.Equal(new DateTime(2026, 8, 15), results[1]);
        Assert.Equal(new DateTime(2026, 8, 22), results[2]);
    }

    [Fact]
    public void BiweeklyRecurrence_GeneratesDatesFourteenDaysApart()
    {
        var start = new DateTime(2026, 8, 1);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Biweekly, 2);

        Assert.Equal(2, results.Count);
        Assert.Equal(new DateTime(2026, 8, 15), results[0]);
        Assert.Equal(new DateTime(2026, 8, 29), results[1]);
    }

    [Fact]
    public void NoneRecurrence_GeneratesNoOccurrences()
    {
        var start = new DateTime(2026, 8, 1);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.None, 5);

        Assert.Empty(results);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void NonPositiveCount_GeneratesNoOccurrences(int count)
    {
        var start = new DateTime(2026, 8, 1);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, count);

        Assert.Empty(results);
    }

    [Fact]
    public void GeneratedDates_NeverIncludeTheOriginalStartDate()
    {
        var start = new DateTime(2026, 8, 1);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, 1);

        Assert.DoesNotContain(start, results);
    }

    [Fact]
    public void WeeklyRecurrence_CrossesAMonthBoundaryCorrectly()
    {
        var start = new DateTime(2026, 1, 29);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, 1);

        Assert.Equal(new DateTime(2026, 2, 5), results[0]);
    }

    [Fact]
    public void WeeklyRecurrence_CrossesAYearBoundaryCorrectly()
    {
        var start = new DateTime(2026, 12, 29);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, 1);

        Assert.Equal(new DateTime(2027, 1, 5), results[0]);
    }

    [Fact]
    public void WeeklyRecurrence_LandsCorrectlyOnLeapDay()
    {
        var start = new DateTime(2028, 2, 22);

        var results = _service.GenerateUpcomingOccurrences(start, RecurrencePattern.Weekly, 1);

        Assert.Equal(new DateTime(2028, 2, 29), results[0]);
    }
}
