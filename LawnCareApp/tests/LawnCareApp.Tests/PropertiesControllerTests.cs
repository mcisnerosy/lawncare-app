using LawnCareApp.Controllers;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public class PropertiesControllerTests
{
    // Fresh in-memory database per test, unique name each time, so tests don't leak state into each other.
    private static LawnCareDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<LawnCareDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new LawnCareDbContext(options);
    }

    [Fact]
    public async Task CreateProperty_ReturnsBadRequest_WhenClientDoesNotExist()
    {
        using var context = CreateContext();
        var controller = new PropertiesController(context);

        var request = new CreatePropertyDto(999, "123 Main St", "Austin", "TX", "78701", null);

        var result = await controller.CreateProperty(request);

        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task CreateProperty_ReturnsCreated_WhenClientExists()
    {
        using var context = CreateContext();
        context.Clients.Add(new Client { Id = 1, FirstName = "Test", LastName = "Client", PhoneNumber = "5551234567" });
        await context.SaveChangesAsync();

        var controller = new PropertiesController(context);
        var request = new CreatePropertyDto(1, "123 Main St", "Austin", "TX", "78701", null);

        var result = await controller.CreateProperty(request);

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var dto = Assert.IsType<PropertyDto>(created.Value);
        Assert.Equal(1, dto.ClientId);
    }

    [Fact]
    public async Task GetProperty_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = new PropertiesController(context);

        var result = await controller.GetProperty(999);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task DeleteProperty_RemovesProperty_WhenExists()
    {
        using var context = CreateContext();
        context.Clients.Add(new Client { Id = 1, FirstName = "Test", LastName = "Client", PhoneNumber = "5551234567" });
        context.Properties.Add(new Property { Id = 1, ClientId = 1, Street = "123 Main St", City = "Austin", State = "TX", ZipCode = "78701" });
        await context.SaveChangesAsync();

        var controller = new PropertiesController(context);

        var result = await controller.DeleteProperty(1);

        Assert.IsType<NoContentResult>(result);
        Assert.Empty(context.Properties);
    }

    [Fact]
    public async Task DeleteProperty_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = new PropertiesController(context);

        var result = await controller.DeleteProperty(999);

        Assert.IsType<NotFoundResult>(result);
    }
}
