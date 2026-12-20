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
    string Token
);
