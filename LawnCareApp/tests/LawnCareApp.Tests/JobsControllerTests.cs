using LawnCareApp.Controllers;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.Extensions.Configuration;

namespace LawnCareApp.Tests;

public class JobsControllerTests
{
    private static readonly DateOnly Today = DateTime.UtcNow.ToDateOnly();

    private static JobsController CreateController(LawnCareDbContext context)
    {
        var configuration = new ConfigurationBuilder()
            .AddInMemoryCollection(new Dictionary<string, string?> { ["Booking:TimeZone"] = "America/Chicago" })
            .Build();
        var calendar = new BusinessCalendar(configuration);
        var openSlots = new OpenSlotsCache(new MemoryCache(new MemoryCacheOptions()));

        return new JobsController(
            context, new JobSchedulingService(), new BookingService(context, calendar, openSlots, configuration), calendar);
    }

    [Fact]
    public async Task CreateJob_NamesTheInvalidField_WhenPropertyDoesNotExist()
    {
        using var context = TestDatabase.Create();
        var controller = CreateController(context);

        var request = new CreateJobDto(999, Today, VisitPeriod.Morning, JobStatus.Scheduled, RecurrencePattern.None, null);

        var result = await controller.CreateJob(request);

        var error = Assert.IsType<ObjectResult>(result.Result, exactMatch: false);
        var problem = Assert.IsType<ValidationProblemDetails>(error.Value);
        Assert.Contains("PropertyId", problem.Errors.Keys);
    }

    [Fact]
    public async Task CreateJob_ReturnsCreated_WhenPropertyExists()
    {
        using var context = TestDatabase.Create();
        context.Properties.Add(TestDatabase.CreateProperty());
        await context.SaveChangesAsync();

        var controller = CreateController(context);
        var request = new CreateJobDto(1, Today, VisitPeriod.Morning, JobStatus.Scheduled, RecurrencePattern.Weekly, null);

        var result = await controller.CreateJob(request);

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var dto = Assert.IsType<JobDto>(created.Value);
        Assert.Equal(RecurrencePattern.Weekly, dto.Recurrence);
    }

    [Fact]
    public async Task GetJob_ReturnsNotFound_WhenMissing()
    {
        using var context = TestDatabase.Create();
        var controller = CreateController(context);

        var result = await controller.GetJob(999);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task GenerateOccurrences_ReturnsNotFound_WhenJobMissing()
    {
        using var context = TestDatabase.Create();
        var controller = CreateController(context);

        var result = await controller.GenerateOccurrences(999, new GenerateOccurrencesDto(3));

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task UpdateJob_MarksJobComplete()
    {
        using var context = TestDatabase.Create();
        context.Properties.Add(TestDatabase.CreateProperty());
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = Today.ToUtcMidnight() });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        await controller.UpdateJob(1, new UpdateJobDto(Today, VisitPeriod.Morning, JobStatus.Scheduled, JobStatus.Completed, RecurrencePattern.None, null));

        var job = await context.Jobs.SingleAsync();
        Assert.Equal(JobStatus.Completed, job.Status);
        Assert.Equal(DateTimeKind.Utc, job.ScheduledDate.Kind);
    }

    [Fact]
    public async Task DeleteJob_RemovesJob_WhenExists()
    {
        using var context = TestDatabase.Create();
        context.Properties.Add(TestDatabase.CreateProperty());
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = DateTime.UtcNow });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        var result = await controller.DeleteJob(1);

        Assert.IsType<NoContentResult>(result);
        Assert.Empty(context.Jobs);
    }
}
