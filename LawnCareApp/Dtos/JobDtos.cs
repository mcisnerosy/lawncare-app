using System.ComponentModel.DataAnnotations;
using LawnCareApp.Models;

namespace LawnCareApp.Dtos;

public record JobDto(
    int Id,
    int PropertyId,
    DateTime ScheduledDate,
    JobStatus Status,
    RecurrencePattern Recurrence,
    string? Notes,
    DateTime CreatedAt
);

public record CreateJobDto(
    [Required] int PropertyId,
    [Required] DateTime ScheduledDate,
    JobStatus Status,
    RecurrencePattern Recurrence,
    string? Notes
);

public record UpdateJobDto(
    [Required] DateTime ScheduledDate,
    JobStatus Status,
    RecurrencePattern Recurrence,
    string? Notes
);

public record GenerateOccurrencesDto(
    [Range(1, 52)] int Count
);