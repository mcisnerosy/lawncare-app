namespace LawnCareApp.Models;

public class Property
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public Client? Client { get; set; }

    public string Street { get; set; } = string.Empty;
    public string City { get; set; } = string.Empty;
    public string State { get; set; } = string.Empty;
    public string ZipCode { get; set; } = string.Empty;
    public string? AccessNotes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Job> Jobs { get; set; } = new();
}