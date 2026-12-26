using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Services;

public enum BookingProblem
{
    PropertyNotFound,
    DateUnavailable,
    PropertyAlreadyBooked,
    TooManyRequests,
    SlotFull
}

public class BookingService
{
    private const int BookingWindowDays = 30;

    // How far ahead the admin can plan time off.
    private const int AvailabilityDays = 180;

    // Stops one client from holding the whole schedule with unanswered requests.
    private const int MaxOpenRequests = 3;

    private static readonly JobStatus[] StatusesHoldingASpot =
        [JobStatus.Requested, JobStatus.Scheduled, JobStatus.Completed];

    private readonly LawnCareDbContext _dbContext;
    private readonly BusinessCalendar _calendar;
    private readonly OpenSlotsCache _openSlots;
    private readonly int _slotCapacity;

    // Days clients can't request. The admin can still schedule work on them.
    private readonly DayOfWeek[] _closedDays;

    public BookingService(LawnCareDbContext dbContext, BusinessCalendar calendar, OpenSlotsCache openSlots, IConfiguration configuration)
    {
        _dbContext = dbContext;
        _calendar = calendar;
        _openSlots = openSlots;
        _slotCapacity = configuration.GetValue<int>("Booking:SlotCapacity");
        _closedDays = configuration.GetSection("Booking:ClosedDays").Get<DayOfWeek[]>() ?? [];
    }

    // Only for showing the calendar. Booking checks the database again under a lock.
    public Task<List<SlotDto>> GetOpenSlotsAsync()
    {
        return _openSlots.GetAsync(_calendar.Today, LoadOpenSlotsAsync);
    }

    private async Task<List<SlotDto>> LoadOpenSlotsAsync()
    {
        var firstDay = _calendar.Today.AddDays(1);
        var lastDay = _calendar.Today.AddDays(BookingWindowDays);

        var taken = await JobsHoldingASpot(firstDay, lastDay)
            .Select(j => new { j.ScheduledDate, j.Period })
            .ToListAsync();

        var countBySlot = taken.CountBy(j => new SlotDto(j.ScheduledDate.ToDateOnly(), j.Period)).ToDictionary();

        var closed = await GetClosedSlotsAsync(firstDay, lastDay);

        return WorkingDays(BookingWindowDays)
            .SelectMany(date => Enum.GetValues<VisitPeriod>().Select(period => new SlotDto(date, period)))
            .Where(slot => !closed.Contains(slot) && countBySlot.GetValueOrDefault(slot) < _slotCapacity)
            .ToList();
    }

    public async Task<List<DayAvailabilityDto>> GetAvailabilityAsync()
    {
        var closed = await GetClosedSlotsAsync(_calendar.Today, _calendar.Today.AddDays(AvailabilityDays));
        var closedByDate = closed.ToLookup(slot => slot.Date, slot => slot.Period);

        return WorkingDays(AvailabilityDays)
            .Select(date => new DayAvailabilityDto(date, closedByDate[date].Order().ToList()))
            .ToList();
    }

    // Waits for any booking that holds one of these slots, then later bookings see the change.
    public async Task SetClosedPeriodsAsync(DateOnly date, List<VisitPeriod> closedPeriods)
    {
        var periods = Enum.GetNames<VisitPeriod>();
        var closed = closedPeriods.Select(period => period.ToString()).ToArray();

        await _dbContext.Database.ExecuteSqlAsync(
            $"""
            INSERT INTO "ScheduleSlots" ("Date", "Period", "IsClosed")
            SELECT {date}, period, period = ANY({closed}) FROM unnest({periods}) AS period
            ON CONFLICT ("Date", "Period") DO UPDATE SET "IsClosed" = EXCLUDED."IsClosed"
            """);
    }

    public async Task<(Job? Job, BookingProblem? Problem)> RequestVisitAsync(RequestVisitDto request)
    {
        if (request.Date <= _calendar.Today
            || request.Date > _calendar.Today.AddDays(BookingWindowDays)
            || _closedDays.Contains(request.Date.DayOfWeek))
        {
            return (null, BookingProblem.DateUnavailable);
        }

        // Clients only see their own properties, so anyone else's counts as not found.
        var property = await _dbContext.Properties.SingleOrDefaultAsync(p => p.Id == request.PropertyId);

        if (property is null)
        {
            return (null, BookingProblem.PropertyNotFound);
        }

        // Leaving early without committing undoes everything, including the locks.
        await using var transaction = await _dbContext.Database.BeginTransactionAsync();

        // Always client first, then slot. Taking locks in one order prevents deadlocks.
        await _dbContext.Database.ExecuteSqlAsync(
            $"""SELECT 1 FROM "Clients" WHERE "Id" = {property.ClientId} FOR UPDATE""");

        var openRequests = await _dbContext.Jobs.CountAsync(j =>
            j.Property!.ClientId == property.ClientId && j.Status == JobStatus.Requested);

        if (openRequests >= MaxOpenRequests)
        {
            return (null, BookingProblem.TooManyRequests);
        }

        if (await JobsHoldingASpot(request.Date, request.Date).AnyAsync(j => j.PropertyId == property.Id))
        {
            return (null, BookingProblem.PropertyAlreadyBooked);
        }

        await LockSlotAsync(request.Date, request.Period);

        // Read after the lock, so a time the admin just closed is included.
        if ((await GetClosedSlotsAsync(request.Date, request.Date)).Contains(new SlotDto(request.Date, request.Period)))
        {
            return (null, BookingProblem.DateUnavailable);
        }

        // Counted after the lock, so a booking that finished a moment ago is included.
        var spotsTaken = await JobsHoldingASpot(request.Date, request.Date).CountAsync(j => j.Period == request.Period);

        if (spotsTaken >= _slotCapacity)
        {
            return (null, BookingProblem.SlotFull);
        }

        var job = new Job
        {
            PropertyId = property.Id,
            ScheduledDate = request.Date.ToUtcMidnight(),
            Period = request.Period,
            Status = JobStatus.Requested,
            Notes = request.Notes
        };

        _dbContext.Jobs.Add(job);
        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        return (job, null);
    }

    // Answers a request only if it is still open. Checking and changing in one statement
    // means an approval and a cancellation at the same moment can't both succeed.
    public async Task<bool> AnswerRequestAsync(int jobId, JobStatus answer)
    {
        var changed = await _dbContext.Jobs
            .Where(j => j.Id == jobId && j.Status == JobStatus.Requested)
            .ExecuteUpdateAsync(update => update.SetProperty(j => j.Status, answer));

        return changed == 1;
    }

    // Everyone else asking for this slot waits here until the transaction ends.
    private async Task LockSlotAsync(DateOnly date, VisitPeriod period)
    {
        var periodName = period.ToString();

        await _dbContext.Database.ExecuteSqlAsync(
            $"""INSERT INTO "ScheduleSlots" ("Date", "Period", "IsClosed") VALUES ({date}, {periodName}, false) ON CONFLICT DO NOTHING""");

        await _dbContext.Database.ExecuteSqlAsync(
            $"""SELECT 1 FROM "ScheduleSlots" WHERE "Date" = {date} AND "Period" = {periodName} FOR UPDATE""");
    }

    // The next days from tomorrow on, without the weekdays that are always closed.
    private IEnumerable<DateOnly> WorkingDays(int count)
    {
        return Enumerable.Range(1, count)
            .Select(_calendar.Today.AddDays)
            .Where(date => !_closedDays.Contains(date.DayOfWeek));
    }

    private Task<HashSet<SlotDto>> GetClosedSlotsAsync(DateOnly firstDay, DateOnly lastDay)
    {
        return _dbContext.ScheduleSlots
            .Where(s => s.IsClosed && s.Date >= firstDay && s.Date <= lastDay)
            .Select(s => new SlotDto(s.Date, s.Period))
            .ToHashSetAsync();
    }

    // Skips the per-client filter on purpose: other clients' visits fill slots too.
    // Only use it for counting, never to return another client's details.
    private IQueryable<Job> JobsHoldingASpot(DateOnly firstDay, DateOnly lastDay)
    {
        var start = firstDay.ToUtcMidnight();
        var end = lastDay.AddDays(1).ToUtcMidnight();

        return _dbContext.Jobs
            .IgnoreQueryFilters()
            .Where(j => j.ScheduledDate >= start && j.ScheduledDate < end && StatusesHoldingASpot.Contains(j.Status));
    }
}
