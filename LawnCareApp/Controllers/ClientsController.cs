using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Data;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Authorization;

namespace LawnCareApp.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Admin)]
[ClearsOpenSlots]
public class ClientsController : ControllerBase
{
    private readonly LawnCareDbContext _dbContext;

    public ClientsController(LawnCareDbContext dbContext)
    {
        _dbContext = dbContext;
    }

    [HttpGet]
    public async Task<ActionResult<List<ClientDto>>> GetClients()
    {
        var clients = await _dbContext.Clients
            .Select(c => ToDto(c))
            .ToListAsync();

        return Ok(clients);
    }

    [HttpGet("{id}")]
    public async Task<ActionResult<ClientDto>> GetClient(int id)
    {
        var client = await _dbContext.Clients.FindAsync(id);

        if (client is null)
        {
            return NotFound();
        }

        return Ok(ToDto(client));
    }

    [HttpPost]
    public async Task<ActionResult<ClientDto>> CreateClient(CreateClientDto request)
    {
        var client = new Client
        {
            FirstName = request.FirstName,
            LastName = request.LastName,
            PhoneNumber = request.PhoneNumber,
            Email = request.Email,
            CreatedAt = DateTime.UtcNow
        };

        _dbContext.Clients.Add(client);
        await _dbContext.SaveChangesAsync();

        return CreatedAtAction(nameof(GetClient), new { id = client.Id }, ToDto(client));
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> UpdateClient(int id, UpdateClientDto request)
    {
        var client = await _dbContext.Clients.FindAsync(id);

        if (client is null)
        {
            return NotFound();
        }

        client.FirstName = request.FirstName;
        client.LastName = request.LastName;
        client.PhoneNumber = request.PhoneNumber;
        client.Email = request.Email;

        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteClient(int id)
    {
        var client = await _dbContext.Clients.FindAsync(id);

        if (client is null)
        {
            return NotFound();
        }

        _dbContext.Clients.Remove(client);

        // A removed client must not be able to keep signing in.
        if (await _dbContext.Users.FindAsync(client.UserId) is { } login)
        {
            _dbContext.Users.Remove(login);
        }

        await _dbContext.SaveChangesAsync();

        return NoContent();
    }

    [HttpPost("{id}/invitation")]
    public async Task<ActionResult<InvitationTokenDto>> CreateInvitation(
        int id,
        [FromServices] InvitationService invitationService)
    {
        if (!await _dbContext.Clients.AnyAsync(c => c.Id == id))
        {
            return NotFound();
        }

        return new InvitationTokenDto(await invitationService.CreateAsync(id));
    }

    private static ClientDto ToDto(Client client)
    {
        return new ClientDto(client.Id, client.FirstName, client.LastName, client.PhoneNumber, client.Email, client.UserId != null, client.CreatedAt);
    }
}