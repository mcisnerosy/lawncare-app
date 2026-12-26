using LawnCareApp.Helpers;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Hosting;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public class DemoDataTests(PostgresFixture app) : IClassFixture<PostgresFixture>
{
    [Fact]
    public async Task MadeUpData_IsRefusedOutsideStaging_AndAddedOnlyOnce()
    {
        Assert.Equal(1, await AdminCommands.RunAsync(app.Factory.Services, ["seed-demo"]));
        await app.UseDatabaseAsync(async database => Assert.False(await database.Clients.AnyAsync()));

        using var staging = app.Factory.WithWebHostBuilder(builder =>
        {
            builder.UseEnvironment("Staging");
            builder.UseSetting("Demo:Password", ApiFactory.Password);
        });

        Assert.Equal(0, await AdminCommands.RunAsync(staging.Services, ["seed-demo"]));
        Assert.Equal(0, await AdminCommands.RunAsync(staging.Services, ["seed-demo"]));

        await app.UseDatabaseAsync(async database =>
        {
            Assert.Equal(5, await database.Clients.CountAsync());
            Assert.Equal(2, await database.Jobs.CountAsync(j => j.Status == JobStatus.Requested));
        });
    }
}
