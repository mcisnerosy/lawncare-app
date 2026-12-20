namespace LawnCareApp.Models;

// One morning, afternoon or evening. Bookings for the same slot lock its row and take turns.
// How full it is comes from counting jobs, so it isn't stored here.
public class ScheduleSlot
{
    public DateOnly Date { get; set; }
    public VisitPeriod Period { get; set; }

    // The admin took this time off. Only stops client requests.
    public bool IsClosed { get; set; }
}
