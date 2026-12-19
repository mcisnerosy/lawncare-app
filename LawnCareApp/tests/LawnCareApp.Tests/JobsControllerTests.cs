using LawnCareApp.Controllers;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public class JobsControllerTests
{
    private static readonly DateOnly Today = DateTime.UtcNow.ToDateOnly();

    private static LawnCareDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<LawnCareDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new LawnCareDbContext(options);
    }

    private static JobsController CreateController(LawnCareDbContext context)
    {
        return new JobsController(context, new JobSchedulingService());
    }

    [Fact]
    public async Task CreateJob_ReturnsBadRequest_WhenPropertyDoesNotExist()
    {
        using var context = CreateContext();
        var controller = CreateController(context);

        var request = new CreateJobDto(999, Today, JobStatus.Scheduled, RecurrencePattern.None, null);

        var result = await controller.CreateJob(request);

        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task CreateJob_ReturnsCreated_WhenPropertyExists()
    {
        using var context = CreateContext();
        context.Properties.Add(new Property { Id = 1, ClientId = 1, Street = "123 Main St", City = "Austin", State = "TX", ZipCode = "78701" });
        await context.SaveChangesAsync();

        var controller = CreateController(context);
        var request = new CreateJobDto(1, Today, JobStatus.Scheduled, RecurrencePattern.Weekly, null);

        var result = await controller.CreateJob(request);

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var dto = Assert.IsType<JobDto>(created.Value);
        Assert.Equal(RecurrencePattern.Weekly, dto.Recurrence);
    }

    [Fact]
    public async Task GetJob_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = CreateController(context);

        var result = await controller.GetJob(999);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task GenerateOccurrences_ReturnsNotFound_WhenJobMissing()
    {
        using var context = CreateContext();
        var controller = CreateController(context);

        var result = await controller.GenerateOccurrences(999, new GenerateOccurrencesDto(3));

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task GenerateOccurrences_CreatesJobsWithNoneRecurrence()
    {
        using var context = CreateContext();
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = Today.ToUtcMidnight(), Recurrence = RecurrencePattern.Weekly });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        var result = await controller.GenerateOccurrences(1, new GenerateOccurrencesDto(3));

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var jobs = Assert.IsType<List<JobDto>>(ok.Value);

        Assert.Equal(3, jobs.Count);
        Assert.All(jobs, j => Assert.Equal(RecurrencePattern.None, j.Recurrence));
        Assert.Equal([Today.AddDays(7), Today.AddDays(14), Today.AddDays(21)], jobs.Select(j => j.ScheduledDate));
    }

    [Fact]
    public async Task GenerateOccurrences_ExtendsTheSeries_WhenCalledTwice()
    {
        using var context = CreateContext();
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = Today.ToUtcMidnight(), Recurrence = RecurrencePattern.Weekly });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        await controller.GenerateOccurrences(1, new GenerateOccurrencesDto(2));
        await controller.GenerateOccurrences(1, new GenerateOccurrencesDto(2));

        var dates = await context.Jobs.Select(j => j.ScheduledDate).ToListAsync();
        Assert.Equal(5, dates.Count);
        Assert.Equal(5, dates.Distinct().Count());
    }

    [Fact]
    public async Task UpdateJob_MarksJobComplete()
    {
        using var context = CreateContext();
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = Today.ToUtcMidnight() });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        await controller.UpdateJob(1, new UpdateJobDto(Today, JobStatus.Completed, RecurrencePattern.None, null));

        var job = await context.Jobs.SingleAsync();
        Assert.Equal(JobStatus.Completed, job.Status);
        Assert.Equal(DateTimeKind.Utc, job.ScheduledDate.Kind);
    }

    [Fact]
    public async Task DeleteJob_RemovesJob_WhenExists()
    {
        using var context = CreateContext();
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = DateTime.UtcNow });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        var result = await controller.DeleteJob(1);

        Assert.IsType<NoContentResult>(result);
        Assert.Empty(context.Jobs);
    }
}
