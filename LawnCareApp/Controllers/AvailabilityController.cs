using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace LawnCareApp.Controllers;

// Days and parts of days the business is closed to client requests.
[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
[ClearsOpenSlots]
public class AvailabilityController : ControllerBase
{
    private readonly BookingService _bookingService;

    public AvailabilityController(BookingService bookingService)
    {
        _bookingService = bookingService;
    }

    [HttpGet]
    public async Task<ActionResult<List<DayAvailabilityDto>>> GetAvailability()
    {
        return await _bookingService.GetAvailabilityAsync();
    }

    [HttpPut("{date}")]
    public async Task<IActionResult> SetClosedPeriods([ReasonableDate] DateOnly date, SetClosedPeriodsDto request)
    {
        if (!request.ClosedPeriods.All(Enum.IsDefined))
        {
            ModelState.AddModelError(nameof(request.ClosedPeriods), "Unknown time of day.");
            return ValidationProblem(ModelState);
        }

        await _bookingService.SetClosedPeriodsAsync(date, request.ClosedPeriods);

        return NoContent();
    }
}
