using LawnCareApp.Data;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Helpers;

// Maintenance tasks run from the server's command line. Creating admins lives here
// instead of in the API, so nobody can do it over the network.
public static class AdminCommands
{
    public static async Task<int> RunAsync(IServiceProvider services, string[] args)
    {
        using var scope = services.CreateScope();

        switch (args)
        {
            case ["set-admin-password", var username]:
                return await SetAdminPasswordAsync(scope.ServiceProvider, username);

            case ["encrypt-existing"]:
                return await EncryptExistingAsync(scope.ServiceProvider);

            // Creates or updates the tables. Outside development nobody runs "dotnet ef".
            case ["migrate"]:
                await scope.ServiceProvider.GetRequiredService<LawnCareDbContext>().Database.MigrateAsync();
                return 0;

            case ["seed-demo"]:
                return await DemoData.SeedAsync(scope.ServiceProvider);

            default:
                Console.Error.WriteLine("Commands: set-admin-password <username>, encrypt-existing, migrate, seed-demo");
                return 1;
        }
    }

    // Creates the account when it doesn't exist yet, otherwise replaces its password.
    private static async Task<int> SetAdminPasswordAsync(IServiceProvider services, string username)
    {
        var userManager = services.GetRequiredService<UserManager<IdentityUser>>();
        var password = ReadPassword();
        var user = await userManager.FindByNameAsync(username);
        IdentityResult result;

        if (user is null)
        {
            var admin = new IdentityUser { UserName = username };
            result = await userManager.CreateAsync(admin, password);

            if (result.Succeeded)
            {
                result = await userManager.AddToRoleAsync(admin, Roles.Admin);
            }
        }
        else if (!await userManager.IsInRoleAsync(user, Roles.Admin))
        {
            Console.Error.WriteLine($"{username} is a client's login. Send that client a new link instead.");
            return 1;
        }
        else
        {
            var resetToken = await userManager.GeneratePasswordResetTokenAsync(user);
            result = await userManager.ResetPasswordAsync(user, resetToken, password);
        }

        if (!result.Succeeded)
        {
            Console.Error.WriteLine(string.Join(Environment.NewLine, result.Errors.Select(e => e.Description)));
            return 1;
        }

        if (user is not null)
        {
            await services.GetRequiredService<SessionService>().EndAllSessionsAsync(user);
        }

        Console.WriteLine($"{(user is null ? "Created" : "Updated")} {username}.");
        return 0;
    }

    // Saving a row encrypts it. Safe to run more than once.
    private static async Task<int> EncryptExistingAsync(IServiceProvider services)
    {
        var dbContext = services.GetRequiredService<LawnCareDbContext>();
        var clients = await dbContext.Clients.ToListAsync();
        var properties = await dbContext.Properties.ToListAsync();

        // EF Core skips unchanged rows, so they are marked as changed on purpose.
        dbContext.UpdateRange(clients);
        dbContext.UpdateRange(properties);
        await dbContext.SaveChangesAsync();

        Console.WriteLine($"Encrypted {clients.Count} clients and {properties.Count} properties.");
        return 0;
    }

    // Reads without showing the password, or from a pipe when scripted.
    private static string ReadPassword()
    {
        if (Console.IsInputRedirected)
        {
            return Console.ReadLine() ?? string.Empty;
        }

        Console.Write("New password (at least 12 characters): ");
        var password = string.Empty;

        while (true)
        {
            var key = Console.ReadKey(intercept: true);

            if (key.Key == ConsoleKey.Enter)
            {
                Console.WriteLine();
                return password;
            }

            if (key.Key == ConsoleKey.Backspace)
            {
                password = password.Length > 0 ? password[..^1] : password;
            }
            else if (!char.IsControl(key.KeyChar))
            {
                password += key.KeyChar;
            }
        }
    }
}
