using Microsoft.AspNetCore.Identity;

namespace LawnCareApp.Models;

// One signed-in browser. Deleting the row signs that browser out.
public class RefreshToken
{
    public int Id { get; set; }
    public string UserId { get; set; } = string.Empty;
    public IdentityUser? User { get; set; }

    // Only the hash is stored, so a stolen database can't be used to sign in.
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}
