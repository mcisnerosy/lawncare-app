namespace LawnCareApp.Models;

public enum JobStatus
{
    Scheduled,
    Completed,
    Cancelled
}

public enum RecurrencePattern
{
    None,
    Weekly,
    Biweekly
}

public class Job
{
    public int Id { get; set; }
    public int PropertyId { get; set; }
    public Property? Property { get; set; }

    public DateTime ScheduledDate { get; set; }
    public JobStatus Status { get; set; } = JobStatus.Scheduled;
    public RecurrencePattern Recurrence { get; set; } = RecurrencePattern.None;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Payment> Payments { get; set; } = new();
}