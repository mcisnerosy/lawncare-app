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
    int ClientId,
    [Required, MaxLength(100)] string Street,
    [Required, MaxLength(50)] string City,
    [Required, RegularExpression("[A-Za-z]{2}")] string State,
    [Required, RegularExpression("[0-9]{5}(-[0-9]{4})?")] string ZipCode,
    [MaxLength(1000)] string? AccessNotes = null
);

public record UpdatePropertyDto(
    [Required, MaxLength(100)] string Street,
    [Required, MaxLength(50)] string City,
    [Required, RegularExpression("[A-Za-z]{2}")] string State,
    [Required, RegularExpression("[0-9]{5}(-[0-9]{4})?")] string ZipCode,
    [MaxLength(1000)] string? AccessNotes = null
);