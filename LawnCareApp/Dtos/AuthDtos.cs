using System.ComponentModel.DataAnnotations;

namespace LawnCareApp.Dtos;

public record RegisterDto(
    [Required] string Username,
    [Required, MinLength(8)] string Password
);

public record LoginDto(
    [Required] string Username,
    [Required] string Password
);

public record AuthResponseDto(
    string Token,
    DateTime ExpiresAt
);