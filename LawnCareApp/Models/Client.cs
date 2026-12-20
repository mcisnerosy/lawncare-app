using Microsoft.AspNetCore.Identity;

namespace LawnCareApp.Models;

public class Client
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string? Email { get; set; }

    // The login this client uses in the portal, if they have one.
    public string? UserId { get; set; }
    public IdentityUser? User { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Property> Properties { get; set; } = new();
}