using LawnCareApp.Data;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Helpers;

// Invented clients for the practice copy of the app. The phone numbers and email
// addresses are reserved for examples, so they can't belong to anyone.
public static class DemoData
{
    private static readonly (string FirstName, string LastName, string Street, string City, string ZipCode)[] People =
    [
        ("Ana", "Ejemplo", "100 Demo St", "Springdale", "72764"),
        ("Ben", "Sample", "200 Demo Ave", "Fayetteville", "72701"),
        ("Carla", "Prueba", "300 Demo Rd", "Rogers", "72756"),
        ("Dan", "Placeholder", "400 Demo Ln", "Bentonville", "72712"),
        ("Elena", "Muestra", "500 Demo Ct", "Lowell", "72745")
    ];

    public static async Task<int> SeedAsync(IServiceProvider services)
    {
        // Two locks: only the practice copy, and only while it is empty.
        if (!services.GetRequiredService<IHostEnvironment>().IsStaging())
        {
            Console.Error.WriteLine("Made-up data is only allowed in Staging.");
            return 1;
        }

        var dbContext = services.GetRequiredService<LawnCareDbContext>();
        await dbContext.Database.MigrateAsync();

        if (await dbContext.Clients.AnyAsync())
        {
            Console.WriteLine("The database already has clients. Nothing was added.");
            return 0;
        }

        // Everything or nothing, so a failed start can simply be tried again.
        await using var transaction = await dbContext.Database.BeginTransactionAsync();

        await AddLoginAsync(services, "demo-admin", Roles.Admin);
        var clientLogin = await AddLoginAsync(services, "demo-client", Roles.Client);
        var today = services.GetRequiredService<BusinessCalendar>().Today;

        for (int i = 0; i < People.Length; i++)
        {
            var person = People[i];

            dbContext.Add(new Property
            {
                Street = person.Street,
                City = person.City,
                State = "AR",
                ZipCode = person.ZipCode,
                AccessNotes = "Made-up note: the gate is on the left.",
                Client = new Client
                {
                    FirstName = person.FirstName,
                    LastName = person.LastName,
                    PhoneNumber = $"479-555-01{i:00}",
                    Email = $"{person.FirstName.ToLowerInvariant()}@example.com",
                    // Only the first client can sign in.
                    UserId = i == 0 ? clientLogin.Id : null
                },
                Jobs =
                [
                    // The last client's finished visit stays unpaid, so the dashboard has something to show.
                    CreateJob(today.AddDays(-7 - i), JobStatus.Completed, isPaid: i < People.Length - 1),
                    CreateJob(today.AddDays(1 + i), JobStatus.Scheduled),
                    CreateJob(today.AddDays(10 + i), i < 2 ? JobStatus.Requested : JobStatus.Scheduled)
                ]
            });
        }

        await dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        Console.WriteLine("Added made-up clients and the logins demo-admin and demo-client.");
        return 0;
    }

    private static Job CreateJob(DateOnly date, JobStatus status, bool isPaid = false)
    {
        return new Job
        {
            ScheduledDate = date.ToUtcMidnight(),
            Status = status,
            Payments = isPaid ? [new Payment { Amount = 45, Method = PaymentMethod.Cash, PaidOn = date.ToUtcMidnight() }] : []
        };
    }

    private static async Task<IdentityUser> AddLoginAsync(IServiceProvider services, string username, string role)
    {
        var password = services.GetRequiredService<IConfiguration>()["Demo:Password"]
            ?? throw new InvalidOperationException("Missing setting 'Demo:Password'.");
        var userManager = services.GetRequiredService<UserManager<IdentityUser>>();
        var user = new IdentityUser { UserName = username };
        var result = await userManager.CreateAsync(user, password);

        if (result.Succeeded)
        {
            result = await userManager.AddToRoleAsync(user, role);
        }

        return result.Succeeded
            ? user
            : throw new InvalidOperationException(string.Join(" ", result.Errors.Select(e => e.Description)));
    }
}
