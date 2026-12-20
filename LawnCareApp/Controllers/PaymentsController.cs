using LawnCareApp.Dtos;
using LawnCareApp.Models;
using LawnCareApp.Data;
using LawnCareApp.Helpers;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LawnCareApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
public class PaymentsController : ControllerBase
{
    private readonly LawnCareDbContext _dbContext;

    public PaymentsController(LawnCareDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<ActionResult<List<PaymentDto>>> GetPayments()
    {
        var payments = await _dbContext.Payments
            .Select(p => ToDto(p))
            .ToListAsync();

        return Ok(payments);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PaymentDto>> GetPayment(int id)
    {
        var payment = await _dbContext.Payments.FindAsync(id);

        if (payment is null)
        {
            return NotFound();
        }

        return Ok(ToDto(payment));
    }

    [HttpPost]
    public async Task<ActionResult<PaymentDto>> CreatePayment(CreatePaymentDto request)
    {
        var jobExists = await _dbContext.Jobs.AnyAsync(j => j.Id == request.JobId);

        if (!jobExists)
        {
            ModelState.AddModelError(nameof(request.JobId), $"No job exists with Id {request.JobId}.");
            return ValidationProblem();
        }

        var payment = new Payment
        {
            JobId = request.JobId,
            Amount = request.Amount,
            Method = request.Method,
            PaidOn = request.PaidOn.ToUtcMidnight(),
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Payments.Add(payment);
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPayment), new { id = payment.Id }, ToDto(payment));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdatePayment(int id, UpdatePaymentDto request)
    {
        var payment = await _dbContext.Payments.FindAsync(id);

        if (payment is null)
        {
            return NotFound();
        }

        payment.Amount = request.Amount;
        payment.Method = request.Method;
        payment.PaidOn = request.PaidOn.ToUtcMidnight();

        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePayment(int id)
    {
        var payment = await _dbContext.Payments.FindAsync(id);

        if (payment is null)
        {
            return NotFound();
        }

        _dbContext.Payments.Remove(payment);
        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    private static PaymentDto ToDto(Payment payment)
    {
        return new PaymentDto(payment.Id, payment.JobId, payment.Amount, payment.Method, payment.PaidOn.ToDateOnly(), payment.CreatedAt);
    }
}