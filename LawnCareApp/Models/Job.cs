namespace LawnCareApp.Models;

public enum JobStatus
{
    // Asked for by a client and waiting for an answer. Already holds its spot.
    Requested,
    Scheduled,
    Completed,
    Cancelled,
    Declined
}

public enum VisitPeriod
{
    Morning,
    Afternoon,
    Evening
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
    public VisitPeriod Period { get; set; } = VisitPeriod.Morning;
    public JobStatus Status { get; set; } = JobStatus.Scheduled;
    public RecurrencePattern Recurrence { get; set; } = RecurrencePattern.None;
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public List<Payment> Payments { get; set; } = new();
}