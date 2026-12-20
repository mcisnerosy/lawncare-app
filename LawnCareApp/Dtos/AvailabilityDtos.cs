using System.ComponentModel.DataAnnotations;
using LawnCareApp.Models;

namespace LawnCareApp.Dtos;

public record DayAvailabilityDto(DateOnly Date, List<VisitPeriod> ClosedPeriods);

// Replaces what was closed that day. An empty list opens the whole day.
public record SetClosedPeriodsDto([Required] List<VisitPeriod> ClosedPeriods);
