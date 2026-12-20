using System.ComponentModel.DataAnnotations;
using LawnCareApp.Models;

namespace LawnCareApp.Dtos;

public record JobDto(
    int Id,
    int PropertyId,
    DateOnly ScheduledDate,
    JobStatus Status,
    RecurrencePattern Recurrence,
    string? Notes,
    DateTime CreatedAt
);

public record CreateJobDto(
    int PropertyId,
    [ReasonableDate] DateOnly ScheduledDate,
    JobStatus Status,
    RecurrencePattern Recurrence,
    [MaxLength(1000)] string? Notes = null
);

public record UpdateJobDto(
    [ReasonableDate] DateOnly ScheduledDate,
    JobStatus Status,
    RecurrencePattern Recurrence,
    [MaxLength(1000)] string? Notes = null
);

public record GenerateOccurrencesDto(
    [Range(1, 52)] int Count
);