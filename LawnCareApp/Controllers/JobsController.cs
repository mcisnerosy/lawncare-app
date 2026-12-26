using LawnCareApp.Dtos;
using LawnCareApp.Models;
using LawnCareApp.Data;
using LawnCareApp.Helpers;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LawnCareApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
[ClearsOpenSlots]
public class JobsController : ControllerBase
{
    private readonly LawnCareDbContext _dbContext;
    private readonly JobSchedulingService _schedulingService;
    private readonly BookingService _bookingService;
    private readonly BusinessCalendar _calendar;

    public JobsController(
        LawnCareDbContext dbContext,
        JobSchedulingService schedulingService,
        BookingService bookingService,
        BusinessCalendar calendar)
    {
        _dbContext = dbContext;
        _schedulingService = schedulingService;
        _bookingService = bookingService;
        _calendar = calendar;
    }

    [HttpGet]
    public async Task<ActionResult<List<JobDto>>> GetJobs()
    {
        var jobs = await _dbContext.Jobs
            .Select(j => ToDto(j))
            .ToListAsync();

        return Ok(jobs);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<JobDto>> GetJob(int id)
    {
        var job = await _dbContext.Jobs.FindAsync(id);

        if (job is null)
        {
            return NotFound();
        }

        return Ok(ToDto(job));
    }

    [HttpPost]
    public async Task<ActionResult<JobDto>> CreateJob(CreateJobDto request)
    {
        var propertyExists = await _dbContext.Properties.AnyAsync(p => p.Id == request.PropertyId);

        if (!propertyExists)
        {
            ModelState.AddModelError(nameof(request.PropertyId), $"No property exists with Id {request.PropertyId}.");
            return ValidationProblem();
        }

        var job = new Job
        {
            PropertyId = request.PropertyId,
            ScheduledDate = request.ScheduledDate.ToUtcMidnight(),
            Period = request.Period,
            Status = request.Status,
            Recurrence = request.Recurrence,
            Notes = request.Notes,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Jobs.Add(job);
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(nameof(GetJob), new { id = job.Id }, ToDto(job));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateJob(int id, UpdateJobDto request)
    {
        var job = await _dbContext.Jobs.FindAsync(id);

        if (job is null)
        {
            return NotFound();
        }

        job.ScheduledDate = request.ScheduledDate.ToUtcMidnight();
        job.Period = request.Period;
        job.Status = request.Status;
        _dbContext.Entry(job).Property(j => j.Status).OriginalValue = request.PreviousStatus;
        job.Recurrence = request.Recurrence;
        job.Notes = request.Notes;

        try
        {
            await _dbContext.SaveChangesAsync();
        }
        catch (DbUpdateConcurrencyException)
        {
            return Conflict();
        }

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteJob(int id)
    {
        var job = await _dbContext.Jobs.FindAsync(id);

        if (job is null)
        {
            return NotFound();
        }

        _dbContext.Jobs.Remove(job);
        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    [HttpPost("{id}/generate-occurrences")]
    public async Task<ActionResult<List<JobDto>>> GenerateOccurrences(int id, GenerateOccurrencesDto request)
    {
        var job = await _dbContext.Jobs.FindAsync(id);

        if (job is null)
        {
            return NotFound();
        }

        // Takes turns with a second click and with this client's own requests, so each
        // one sees the dates the other just added.
        await using var transaction = await _dbContext.Database.BeginTransactionAsync();
        await _dbContext.Database.ExecuteSqlAsync(
            $"""
            SELECT 1 FROM "Clients"
            WHERE "Id" = (SELECT "ClientId" FROM "Properties" WHERE "Id" = {job.PropertyId})
            FOR UPDATE
            """);

        // Any existing visit to the property blocks its date, including cancelled ones,
        // so generating again extends the series instead of duplicating it.
        var existingDates = await _dbContext.Jobs
            .Where(j => j.PropertyId == job.PropertyId && j.Status != JobStatus.Declined)
            .Select(j => j.ScheduledDate)
            .ToListAsync();

        var dates = _schedulingService.GenerateUpcomingOccurrences(
            job.ScheduledDate.ToDateOnly(),
            job.Recurrence,
            request.Count,
            earliestDate: _calendar.Today,
            takenDates: existingDates.Select(d => d.ToDateOnly()).ToHashSet());

        var newJobs = dates.Select(date => new Job
        {
            PropertyId = job.PropertyId,
            ScheduledDate = date.ToUtcMidnight(),
            Period = job.Period,
            Status = JobStatus.Scheduled,
            Recurrence = RecurrencePattern.None,
            Notes = job.Notes,
            CreatedAt = DateTime.UtcNow
        }).ToList();

        _dbContext.Jobs.AddRange(newJobs);
        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        return Ok(newJobs.Select(ToDto).ToList());
    }

    [HttpPost("{id}/approve")]
    public async Task<IActionResult> ApproveRequest(int id)
    {
        return await _bookingService.AnswerRequestAsync(id, JobStatus.Scheduled) ? NoContent() : Conflict();
    }

    [HttpPost("{id}/decline")]
    public async Task<IActionResult> DeclineRequest(int id)
    {
        return await _bookingService.AnswerRequestAsync(id, JobStatus.Declined) ? NoContent() : Conflict();
    }

    private static JobDto ToDto(Job job)
    {
        return new JobDto(job.Id, job.PropertyId, job.ScheduledDate.ToDateOnly(), job.Period, job.Status, job.Recurrence, job.Notes, job.CreatedAt);
    }
}