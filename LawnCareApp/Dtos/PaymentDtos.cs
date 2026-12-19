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
    [Required] int JobId,
    [Required, Range(0.01, 100000)] decimal Amount,
    [Required] PaymentMethod Method,
    [Required] DateOnly PaidOn
);

public record UpdatePaymentDto(
    [Required, Range(0.01, 100000)] decimal Amount,
    [Required] PaymentMethod Method,
    [Required] DateOnly PaidOn
);