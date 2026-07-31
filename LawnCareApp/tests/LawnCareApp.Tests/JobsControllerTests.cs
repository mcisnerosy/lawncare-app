using LawnCareApp.Controllers;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public class JobsControllerTests
{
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

        var request = new CreateJobDto(999, DateTime.UtcNow, JobStatus.Scheduled, RecurrencePattern.None, null);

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
        var request = new CreateJobDto(1, DateTime.UtcNow, JobStatus.Scheduled, RecurrencePattern.Weekly, null);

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
        var originalDate = new DateTime(2026, 8, 1);
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = originalDate, Recurrence = RecurrencePattern.Weekly });
        await context.SaveChangesAsync();

        var controller = CreateController(context);

        var result = await controller.GenerateOccurrences(1, new GenerateOccurrencesDto(3));

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var jobs = Assert.IsType<List<JobDto>>(ok.Value);

        Assert.Equal(3, jobs.Count);
        Assert.All(jobs, j => Assert.Equal(RecurrencePattern.None, j.Recurrence));
        Assert.Equal(new DateTime(2026, 8, 8), jobs[0].ScheduledDate);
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
