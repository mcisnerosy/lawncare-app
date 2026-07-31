using System.ComponentModel.DataAnnotations;

namespace LawnCareApp.Dtos;

public record PropertyDto(
    int Id,
    int ClientId,
    string Street,
    string City,
    string State,
    string ZipCode,
    string? AccessNotes,
    DateTime CreatedAt
);

public record CreatePropertyDto(
    [Required] int ClientId,
    [Required, MaxLength(100)] string Street,
    [Required, MaxLength(50)] string City,
    [Required, MaxLength(2)] string State,
    [Required, MaxLength(10)] string ZipCode,
    string? AccessNotes
);

public record UpdatePropertyDto(
    [Required, MaxLength(100)] string Street,
    [Required, MaxLength(50)] string City,
    [Required, MaxLength(2)] string State,
    [Required, MaxLength(10)] string ZipCode,
    string? AccessNotes
);