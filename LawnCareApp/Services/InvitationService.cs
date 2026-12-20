using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Services;

public class InvitationService
{
    private static readonly TimeSpan Lifetime = TimeSpan.FromDays(7);

    private readonly LawnCareDbContext _dbContext;
    private readonly UserManager<IdentityUser> _userManager;
    private readonly SessionService _sessionService;

    public InvitationService(
        LawnCareDbContext dbContext,
        UserManager<IdentityUser> userManager,
        SessionService sessionService)
    {
        _dbContext = dbContext;
        _userManager = userManager;
        _sessionService = sessionService;
    }

    // A new link replaces any earlier one for the same client.
    public async Task<string> CreateAsync(int clientId)
    {
        // Two clicks at the same moment take turns, so the second replaces the first one's link.
        await using var transaction = await _dbContext.Database.BeginTransactionAsync();
        await _dbContext.Database.ExecuteSqlAsync(
            $"""SELECT 1 FROM "Clients" WHERE "Id" = {clientId} FOR UPDATE""");

        var token = SecretToken.Create();
        var earlier = await _dbContext.Invitations.Where(i => i.ClientId == clientId).ToListAsync();

        _dbContext.Invitations.RemoveRange(earlier);
        _dbContext.Invitations.Add(new Invitation
        {
            ClientId = clientId,
            TokenHash = SecretToken.Hash(token),
            ExpiresAt = DateTime.UtcNow.Add(Lifetime)
        });

        await _dbContext.SaveChangesAsync();
        await transaction.CommitAsync();

        return token;
    }

    // An unused reset link must not outlive a password change. Clients can't see
    // invitations, so the filter is skipped and the user id narrows it down instead.
    public async Task CancelForUserAsync(IdentityUser user)
    {
        var unused = await _dbContext.Invitations
            .IgnoreQueryFilters()
            .Where(i => i.Client!.UserId == user.Id)
            .ToListAsync();

        _dbContext.Invitations.RemoveRange(unused);
        await _dbContext.SaveChangesAsync();
    }

    public async Task<InvitationDto?> FindAsync(string token)
    {
        var client = await ValidInvitations(token).Select(i => i.Client).SingleOrDefaultAsync();

        if (client is null)
        {
            return null;
        }

        var user = client.UserId is null ? null : await _userManager.FindByIdAsync(client.UserId);

        return new InvitationDto(client.FirstName, user?.UserName);
    }

    // Returns no user when the link is invalid, or a failed result when the
    // username or password was refused. The link still works after a refusal.
    public async Task<(IdentityUser? User, IdentityResult Result)> AcceptAsync(AcceptInvitationDto request)
    {
        await using var transaction = await _dbContext.Database.BeginTransactionAsync();

        var client = await ValidInvitations(request.Token).Select(i => i.Client).SingleOrDefaultAsync();

        // Deleting is what claims the link. If two people use it at once, only one delete finds the row.
        if (client is null || await ValidInvitations(request.Token).ExecuteDeleteAsync() == 0)
        {
            return (null, IdentityResult.Success);
        }

        var user = client.UserId is null ? null : await _userManager.FindByIdAsync(client.UserId);
        IdentityResult result;

        if (user is null)
        {
            user = new IdentityUser { UserName = request.Username };
            result = await _userManager.CreateAsync(user, request.Password);

            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(user, Roles.Client);
                client.UserId = user.Id;
                await _dbContext.SaveChangesAsync();
            }
        }
        else
        {
            var resetToken = await _userManager.GeneratePasswordResetTokenAsync(user);
            result = await _userManager.ResetPasswordAsync(user, resetToken, request.Password);
            await _sessionService.EndAllSessionsAsync(user);
        }

        if (result.Succeeded)
        {
            await transaction.CommitAsync();
        }

        return (user, result);
    }

    // The person accepting isn't signed in, so the filters would hide everything.
    // Knowing the secret token is what gives access here.
    private IQueryable<Invitation> ValidInvitations(string token)
    {
        var tokenHash = SecretToken.Hash(token);

        return _dbContext.Invitations
            .IgnoreQueryFilters()
            .Where(i => i.TokenHash == tokenHash && i.ExpiresAt > DateTime.UtcNow);
    }
}
