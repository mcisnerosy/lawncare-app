using System.Net.Http.Headers;
using System.Net.Http.Json;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace LawnCareApp.Tests;

// Runs the whole app in memory, middleware included. Uses a throwaway in-memory
// database, unless a test needs the real locks that only PostgreSQL has.
public class ApiFactory(string? postgresConnection = null) : WebApplicationFactory<Program>
{
    public const string Username = "admin";
    public const string Password = "correct horse battery";

    private readonly string _databaseName = Guid.NewGuid().ToString();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Not Development, so real user-secrets are never loaded.
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", postgresConnection ?? "unused");
        builder.UseSetting("Jwt:Key", "test-signing-key-thats-long-enough-for-hmacsha256");
        builder.UseSetting("Encryption:Key", TestDatabase.EncryptionKey);

        // One spot per slot makes every booking a race.
        builder.UseSetting("Booking:SlotCapacity", "1");
        // The tests count days in UTC, so they pass at any hour.
        builder.UseSetting("Booking:TimeZone", "UTC");

        if (postgresConnection is not null)
        {
            return;
        }

        builder.ConfigureTestServices(services =>
        {
            services.RemoveAll<IDbContextOptionsConfiguration<LawnCareDbContext>>();
            services.RemoveAll<DbContextOptions<LawnCareDbContext>>();
            services.AddDbContext<LawnCareDbContext>(options => options.UseInMemoryDatabase(_databaseName));
        });
    }

    // Https, because the refresh cookie is marked Secure outside Development.
    public HttpClient CreateBrowser()
    {
        return CreateClient(new WebApplicationFactoryClientOptions { BaseAddress = new Uri("https://localhost") });
    }

    public async Task AddAdminAsync()
    {
        using var scope = Services.CreateScope();
        // Creates the roles in the in-memory database. PostgreSQL has them from the migrations.
        await scope.ServiceProvider.GetRequiredService<LawnCareDbContext>().Database.EnsureCreatedAsync();

        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var admin = new IdentityUser { UserName = Username };
        Assert.True((await userManager.CreateAsync(admin, Password)).Succeeded);
        Assert.True((await userManager.AddToRoleAsync(admin, Roles.Admin)).Succeeded);
    }

    public static Task<HttpResponseMessage> LoginAsync(HttpClient client, string password = Password)
    {
        return client.PostAsJsonAsync("/api/auth/login", new LoginDto(Username, password));
    }

    public async Task<HttpClient> CreateSignedInBrowserAsync()
    {
        await AddAdminAsync();
        var client = CreateBrowser();
        var response = await LoginAsync(client);
        var session = await response.Content.ReadFromJsonAsync<AccessTokenDto>();
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", session!.Token);
        return client;
    }
}
