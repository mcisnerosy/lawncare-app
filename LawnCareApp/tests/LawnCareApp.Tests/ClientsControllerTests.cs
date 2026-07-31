using LawnCareApp.Controllers;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public class ClientsControllerTests
{
    private static LawnCareDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<LawnCareDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new LawnCareDbContext(options);
    }

    [Fact]
    public async Task CreateClient_ReturnsCreatedWithCorrectData()
    {
        using var context = CreateContext();
        var controller = new ClientsController(context);

        var request = new CreateClientDto("Jane", "Doe", "5551234567", "jane@example.com");

        var result = await controller.CreateClient(request);

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var dto = Assert.IsType<ClientDto>(created.Value);
        Assert.Equal("Jane", dto.FirstName);
        Assert.Equal("jane@example.com", dto.Email);
    }

    [Fact]
    public async Task GetClient_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = new ClientsController(context);

        var result = await controller.GetClient(999);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task UpdateClient_UpdatesFields_WhenExists()
    {
        using var context = CreateContext();
        context.Clients.Add(new Client { Id = 1, FirstName = "Jane", LastName = "Doe", PhoneNumber = "5551234567" });
        await context.SaveChangesAsync();

        var controller = new ClientsController(context);
        var request = new UpdateClientDto("Janet", "Doe", "5559876543", null);

        var result = await controller.UpdateClient(1, request);

        Assert.IsType<NoContentResult>(result);
        Assert.Equal("Janet", context.Clients.Find(1)!.FirstName);
    }

    [Fact]
    public async Task DeleteClient_RemovesClient_WhenExists()
    {
        using var context = CreateContext();
        context.Clients.Add(new Client { Id = 1, FirstName = "Jane", LastName = "Doe", PhoneNumber = "5551234567" });
        await context.SaveChangesAsync();

        var controller = new ClientsController(context);

        var result = await controller.DeleteClient(1);

        Assert.IsType<NoContentResult>(result);
        Assert.Empty(context.Clients);
    }

    [Fact]
    public async Task DeleteClient_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = new ClientsController(context);

        var result = await controller.DeleteClient(999);

        Assert.IsType<NotFoundResult>(result);
    }
}
