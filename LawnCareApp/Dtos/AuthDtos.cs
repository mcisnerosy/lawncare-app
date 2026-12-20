using System.ComponentModel.DataAnnotations;

namespace LawnCareApp.Dtos;

public record LoginDto(
    [Required, MaxLength(256)] string Username,
    [Required, MaxLength(128)] string Password
);

public record ChangePasswordDto(
    [Required, MaxLength(128)] string CurrentPassword,
    [Required, MinLength(12), MaxLength(128)] string NewPassword
);

public record AccessTokenDto(
    string Token,
    string Role
);

public record CheckInvitationDto(
    [Required, MaxLength(128)] string Token
);

// Username is null until the client has chosen one.
public record InvitationDto(
    string FirstName,
    string? Username
);

public record AcceptInvitationDto(
    [Required, MaxLength(128)] string Token,
    [Required, MinLength(12), MaxLength(128)] string Password,
    [MaxLength(256)] string? Username = null
);
