using System.ComponentModel.DataAnnotations;
using LawnCareApp.Models;

namespace LawnCareApp.Dtos;

public record JobDto(
    int Id,
    int PropertyId,
    DateOnly ScheduledDate,
    VisitPeriod Period,
    JobStatus Status,
    RecurrencePattern Recurrence,
    string? Notes,
    DateTime CreatedAt
);

public record CreateJobDto(
    int PropertyId,
    [ReasonableDate] DateOnly ScheduledDate,
    [EnumDataType(typeof(VisitPeriod))] VisitPeriod Period,
    [EnumDataType(typeof(JobStatus))] JobStatus Status,
    [EnumDataType(typeof(RecurrencePattern))] RecurrencePattern Recurrence,
    [MaxLength(1000)] string? Notes = null
);

// PreviousStatus is the status the editor saw, so an old form can't undo a newer change.
public record UpdateJobDto(
    [ReasonableDate] DateOnly ScheduledDate,
    [EnumDataType(typeof(VisitPeriod))] VisitPeriod Period,
    [EnumDataType(typeof(JobStatus))] JobStatus PreviousStatus,
    [EnumDataType(typeof(JobStatus))] JobStatus Status,
    [EnumDataType(typeof(RecurrencePattern))] RecurrencePattern Recurrence,
    [MaxLength(1000)] string? Notes = null
);

public record GenerateOccurrencesDto(
    [Range(1, 52)] int Count
);