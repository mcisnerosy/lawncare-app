using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Controllers;

// Everything a signed-in client can do. No query here mentions the client's id:
// LawnCareDbContext already limits every one of them to the client's own records.
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Client)]
[ClearsOpenSlots]
public class PortalController : ControllerBase
{
    private readonly LawnCareDbContext _dbContext;
    private readonly BookingService _bookingService;

    public PortalController(LawnCareDbContext dbContext, BookingService bookingService)
    {
        _dbContext = dbContext;
        _bookingService = bookingService;
    }

    [HttpGet]
    public async Task<ActionResult<PortalDto>> GetPortal()
    {
        var client = await _dbContext.Clients.SingleOrDefaultAsync();

        if (client is null)
        {
            return NotFound();
        }

        var properties = await _dbContext.Properties.ToListAsync();
        var jobs = await _dbContext.Jobs.OrderBy(j => j.ScheduledDate).ToListAsync();
        var payments = await _dbContext.Payments.OrderByDescending(p => p.PaidOn).ToListAsync();

        return new PortalDto(
            client.FirstName,
            properties.Select(p => new PortalPropertyDto(p.Id, p.Street, p.City)).ToList(),
            jobs.Select(ToVisit).ToList(),
            payments.Select(p => new PortalPaymentDto(p.Id, p.JobId, p.Amount, p.Method, p.PaidOn.ToDateOnly())).ToList());
    }

    [HttpGet("slots")]
    public async Task<ActionResult<List<SlotDto>>> GetOpenSlots()
    {
        return await _bookingService.GetOpenSlotsAsync();
    }

    [HttpPost("visits")]
    public async Task<ActionResult<PortalVisitDto>> RequestVisit(RequestVisitDto request)
    {
        var (job, problem) = await _bookingService.RequestVisitAsync(request);

        if (job is null)
        {
            return Problem(
                "The visit could not be booked.",
                statusCode: StatusCodes.Status409Conflict,
                // Tells the app which explanation to show in the client's language.
                extensions: new Dictionary<string, object?> { ["code"] = problem.ToString() });
        }

        return StatusCode(StatusCodes.Status201Created, ToVisit(job));
    }

    [HttpPost("visits/{id}/cancel")]
    public async Task<IActionResult> CancelRequest(int id)
    {
        return await _bookingService.AnswerRequestAsync(id, JobStatus.Cancelled) ? NoContent() : Conflict();
    }

    private static PortalVisitDto ToVisit(Job job)
    {
        return new PortalVisitDto(job.Id, job.PropertyId, job.ScheduledDate.ToDateOnly(), job.Period, job.Status);
    }
}
