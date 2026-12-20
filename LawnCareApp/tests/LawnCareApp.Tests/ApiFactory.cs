using System.Net.Http.Headers;
using System.Net.Http.Json;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Infrastructure;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;

namespace LawnCareApp.Tests;

// Runs the whole app in memory, middleware included, with a throwaway database.
public class ApiFactory : WebApplicationFactory<Program>
{
    public const string Username = "admin";
    public const string Password = "correct horse battery";

    private readonly string _databaseName = Guid.NewGuid().ToString();

    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        // Not Development, so real user-secrets are never loaded.
        builder.UseEnvironment("Testing");
        builder.UseSetting("ConnectionStrings:DefaultConnection", "unused");
        builder.UseSetting("Jwt:Key", "test-signing-key-thats-long-enough-for-hmacsha256");
        builder.UseSetting("Encryption:Key", TestDatabase.EncryptionKey);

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
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<IdentityUser>>();
        var result = await userManager.CreateAsync(new IdentityUser { UserName = Username }, Password);
        Assert.True(result.Succeeded);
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
