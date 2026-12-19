using LawnCareApp.Controllers;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public class PaymentsControllerTests
{
    private static LawnCareDbContext CreateContext()
    {
        var options = new DbContextOptionsBuilder<LawnCareDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        return new LawnCareDbContext(options);
    }

    [Fact]
    public async Task CreatePayment_ReturnsBadRequest_WhenJobDoesNotExist()
    {
        using var context = CreateContext();
        var controller = new PaymentsController(context);

        var request = new CreatePaymentDto(999, 50.00m, PaymentMethod.Cash, new DateOnly(2026, 8, 1));

        var result = await controller.CreatePayment(request);

        Assert.IsType<BadRequestObjectResult>(result.Result);
    }

    [Fact]
    public async Task CreatePayment_ReturnsCreated_WhenJobExists()
    {
        using var context = CreateContext();
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = DateTime.UtcNow });
        await context.SaveChangesAsync();

        var controller = new PaymentsController(context);
        var request = new CreatePaymentDto(1, 75.50m, PaymentMethod.Venmo, new DateOnly(2026, 8, 1));

        var result = await controller.CreatePayment(request);

        var created = Assert.IsType<CreatedAtActionResult>(result.Result);
        var dto = Assert.IsType<PaymentDto>(created.Value);
        Assert.Equal(75.50m, dto.Amount);
        Assert.Equal(PaymentMethod.Venmo, dto.Method);
    }

    [Fact]
    public async Task GetPayment_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = new PaymentsController(context);

        var result = await controller.GetPayment(999);

        Assert.IsType<NotFoundResult>(result.Result);
    }

    [Fact]
    public async Task DeletePayment_RemovesPayment_WhenExists()
    {
        using var context = CreateContext();
        context.Jobs.Add(new Job { Id = 1, PropertyId = 1, ScheduledDate = DateTime.UtcNow });
        context.Payments.Add(new Payment { Id = 1, JobId = 1, Amount = 40m, Method = PaymentMethod.Cash, PaidOn = DateTime.UtcNow });
        await context.SaveChangesAsync();

        var controller = new PaymentsController(context);

        var result = await controller.DeletePayment(1);

        Assert.IsType<NoContentResult>(result);
        Assert.Empty(context.Payments);
    }

    [Fact]
    public async Task DeletePayment_ReturnsNotFound_WhenMissing()
    {
        using var context = CreateContext();
        var controller = new PaymentsController(context);

        var result = await controller.DeletePayment(999);

        Assert.IsType<NotFoundResult>(result);
    }
}
