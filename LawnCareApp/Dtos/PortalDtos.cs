using System.ComponentModel.DataAnnotations;
using LawnCareApp.Models;

namespace LawnCareApp.Dtos;

// What a client can see. Job notes and access notes stay out, because they are the
// business's private notes.
public record PortalDto(
    string FirstName,
    List<PortalPropertyDto> Properties,
    List<PortalVisitDto> Visits,
    List<PortalPaymentDto> Payments
);

public record PortalPropertyDto(int Id, string Street, string City);

public record PortalVisitDto(int Id, int PropertyId, DateOnly Date, VisitPeriod Period, JobStatus Status);

public record PortalPaymentDto(int Id, int VisitId, decimal Amount, PaymentMethod Method, DateOnly PaidOn);

public record SlotDto(DateOnly Date, VisitPeriod Period);

public record RequestVisitDto(
    int PropertyId,
    DateOnly Date,
    [EnumDataType(typeof(VisitPeriod))] VisitPeriod Period,
    [MaxLength(1000)] string? Notes = null
);
