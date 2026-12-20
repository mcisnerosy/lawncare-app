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
[Authorize]
public class JobsController : ControllerBase
{
    private readonly LawnCareDbContext _dbContext;
    private readonly JobSchedulingService _schedulingService;

    public JobsController(LawnCareDbContext dbContext, JobSchedulingService schedulingService)
    {
        _dbContext = dbContext;
        _schedulingService = schedulingService;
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
        job.Status = request.Status;
        job.Recurrence = request.Recurrence;
        job.Notes = request.Notes;

        await _dbContext.SaveChangesAsync();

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

        // Any existing visit to the property blocks its date, including cancelled ones,
        // so generating again extends the series instead of duplicating it.
        var existingDates = await _dbContext.Jobs
            .Where(j => j.PropertyId == job.PropertyId)
            .Select(j => j.ScheduledDate)
            .ToListAsync();

        var dates = _schedulingService.GenerateUpcomingOccurrences(
            job.ScheduledDate.ToDateOnly(),
            job.Recurrence,
            request.Count,
            earliestDate: DateTime.UtcNow.ToDateOnly(),
            takenDates: existingDates.Select(d => d.ToDateOnly()).ToHashSet());

        var newJobs = dates.Select(date => new Job
        {
            PropertyId = job.PropertyId,
            ScheduledDate = date.ToUtcMidnight(),
            Status = JobStatus.Scheduled,
            Recurrence = RecurrencePattern.None,
            Notes = job.Notes,
            CreatedAt = DateTime.UtcNow
        }).ToList();

        _dbContext.Jobs.AddRange(newJobs);
        await _dbContext.SaveChangesAsync();

        return Ok(newJobs.Select(ToDto).ToList());
    }

    private static JobDto ToDto(Job job)
    {
        return new JobDto(job.Id, job.PropertyId, job.ScheduledDate.ToDateOnly(), job.Status, job.Recurrence, job.Notes, job.CreatedAt);
    }
}