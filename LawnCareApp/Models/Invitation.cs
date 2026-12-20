namespace LawnCareApp.Models;

// A one-time link that lets a client create their login, or reset a forgotten password.
public class Invitation
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public Client? Client { get; set; }

    // Only the hash is stored, so a stolen database can't be used to accept it.
    public string TokenHash { get; set; } = string.Empty;
    public DateTime ExpiresAt { get; set; }
}
