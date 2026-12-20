using System.ComponentModel.DataAnnotations;

namespace LawnCareApp.Dtos;

public record ClientDto(
    int Id,
    string FirstName,
    string LastName,
    string PhoneNumber,
    string? Email,
    bool HasLogin,
    DateTime CreatedAt
);

// Returned once. The database keeps only its hash.
public record InvitationTokenDto(
    string Token
);

public record CreateClientDto(
    [Required, MaxLength(50)] string FirstName,
    [Required, MaxLength(50)] string LastName,
    [Required, Phone, MaxLength(20)] string PhoneNumber,
    [EmailAddress, MaxLength(254)] string? Email = null
);

public record UpdateClientDto(
    [Required, MaxLength(50)] string FirstName,
    [Required, MaxLength(50)] string LastName,
    [Required, Phone, MaxLength(20)] string PhoneNumber,
    [EmailAddress, MaxLength(254)] string? Email = null
);