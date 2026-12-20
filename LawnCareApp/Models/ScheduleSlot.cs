namespace LawnCareApp.Models;

// One morning or afternoon. Holds no counts: the row exists so that bookings for
// the same slot can lock it and take turns.
public class ScheduleSlot
{
    public DateOnly Date { get; set; }
    public VisitPeriod Period { get; set; }
}
