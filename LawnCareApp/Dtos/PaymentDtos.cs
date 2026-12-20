using System.ComponentModel.DataAnnotations;
using LawnCareApp.Models;

namespace LawnCareApp.Dtos;

public record PaymentDto(
    int Id,
    int JobId,
    decimal Amount,
    PaymentMethod Method,
    DateOnly PaidOn,
    DateTime CreatedAt
);

public record CreatePaymentDto(
    int JobId,
    [Range(0.01, 100000)] decimal Amount,
    [EnumDataType(typeof(PaymentMethod))] PaymentMethod Method,
    [ReasonableDate] DateOnly PaidOn
);

public record UpdatePaymentDto(
    [Range(0.01, 100000)] decimal Amount,
    [EnumDataType(typeof(PaymentMethod))] PaymentMethod Method,
    [ReasonableDate] DateOnly PaidOn
);