using System.ComponentModel.DataAnnotations;

namespace LawnCareApp.Dtos;

public record ClientDto(
    int Id,
    string FirstName,
    string LastName,
    string PhoneNumber,
    string? Email,
    DateTime CreatedAt
);

public record CreateClientDto(
    [Required, MaxLength(50)] string FirstName,
    [Required, MaxLength(50)] string LastName,
    [Required, Phone] string PhoneNumber,
    [EmailAddress] string? Email
);

public record UpdateClientDto(
    [Required, MaxLength(50)] string FirstName,
    [Required, MaxLength(50)] string LastName,
    [Required, Phone] string PhoneNumber,
    [EmailAddress] string? Email
);