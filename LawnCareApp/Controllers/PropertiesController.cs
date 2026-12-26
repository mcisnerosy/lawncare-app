using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Data;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LawnCareApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
[ClearsOpenSlots]
public class PropertiesController : ControllerBase
{
    private readonly LawnCareDbContext _dbContext;

    public PropertiesController(LawnCareDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<ActionResult<List<PropertyDto>>> GetProperties()
    {
        var properties = await _dbContext.Properties
            .Select(p => ToDto(p))
            .ToListAsync();

        return Ok(properties);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<PropertyDto>> GetProperty(int id)
    {
        var property = await _dbContext.Properties.FindAsync(id);

        if (property is null)
        {
            return NotFound();
        }

        return Ok(ToDto(property));
    }

    [HttpPost]
    public async Task<ActionResult<PropertyDto>> CreateProperty(CreatePropertyDto request)
    {
        var clientExists = await _dbContext.Clients.AnyAsync(c => c.Id == request.ClientId);

        if (!clientExists)
        {
            ModelState.AddModelError(nameof(request.ClientId), $"No client exists with Id {request.ClientId}.");
            return ValidationProblem();
        }

        var property = new Property
        {
            ClientId = request.ClientId,
            Street = request.Street,
            City = request.City,
            State = request.State,
            ZipCode = request.ZipCode,
            AccessNotes = request.AccessNotes,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Properties.Add(property);
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(nameof(GetProperty), new { id = property.Id }, ToDto(property));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateProperty(int id, UpdatePropertyDto request)
    {
        var property = await _dbContext.Properties.FindAsync(id);

        if (property is null)
        {
            return NotFound();
        }

        property.Street = request.Street;
        property.City = request.City;
        property.State = request.State;
        property.ZipCode = request.ZipCode;
        property.AccessNotes = request.AccessNotes;

        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteProperty(int id)
    {
        var property = await _dbContext.Properties.FindAsync(id);

        if (property is null)
        {
            return NotFound();
        }

        _dbContext.Properties.Remove(property);
        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    private static PropertyDto ToDto(Property property)
    {
        return new PropertyDto(property.Id, property.ClientId, property.Street, property.City, property.State, property.ZipCode, property.AccessNotes, property.CreatedAt);
    }
}