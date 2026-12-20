using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using LawnCareApp.Data;
using LawnCareApp.Dtos;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace LawnCareApp.Services;

// A session is a short-lived access token (JWT) for API calls, plus a long-lived
// refresh token that can get new access tokens and can be cancelled.
public class SessionService
{
    public static readonly TimeSpan RefreshTokenLifetime = TimeSpan.FromDays(30);

    // A JWT can't be cancelled, so this is the longest a removed session keeps working.
    private static readonly TimeSpan AccessTokenLifetime = TimeSpan.FromMinutes(15);

    private readonly LawnCareDbContext _dbContext;
    private readonly UserManager<IdentityUser> _userManager;
    private readonly IConfiguration _configuration;

    public SessionService(
        LawnCareDbContext dbContext,
        UserManager<IdentityUser> userManager,
        IConfiguration configuration)
    {
        _dbContext = dbContext;
        _userManager = userManager;
        _configuration = configuration;
    }

    public async Task<AccessTokenDto> CreateAccessTokenAsync(IdentityUser user)
    {
        var role = (await _userManager.GetRolesAsync(user)).Single();
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(_configuration["Jwt:Key"]!));

        var token = new JwtSecurityToken(
            issuer: _configuration["Jwt:Issuer"],
            audience: _configuration["Jwt:Audience"],
            claims:
            [
                new Claim(ClaimTypes.NameIdentifier, user.Id),
                new Claim(ClaimTypes.Name, user.UserName!),
                new Claim(ClaimTypes.Role, role)
            ],
            expires: DateTime.UtcNow.Add(AccessTokenLifetime),
            signingCredentials: new SigningCredentials(key, SecurityAlgorithms.HmacSha256));

        return new AccessTokenDto(new JwtSecurityTokenHandler().WriteToken(token), role);
    }

    public async Task<string> CreateRefreshTokenAsync(IdentityUser user)
    {
        var expiredTokens = await _dbContext.RefreshTokens
            .Where(t => t.UserId == user.Id && t.ExpiresAt <= DateTime.UtcNow)
            .ToListAsync();

        _dbContext.RefreshTokens.RemoveRange(expiredTokens);

        var token = SecretToken.Create();

        _dbContext.RefreshTokens.Add(new RefreshToken
        {
            UserId = user.Id,
            TokenHash = SecretToken.Hash(token),
            ExpiresAt = DateTime.UtcNow.Add(RefreshTokenLifetime)
        });

        await _dbContext.SaveChangesAsync();

        return token;
    }

    public async Task<IdentityUser?> FindUserAsync(string refreshToken)
    {
        var tokenHash = SecretToken.Hash(refreshToken);

        return await _dbContext.RefreshTokens
            .Where(t => t.TokenHash == tokenHash && t.ExpiresAt > DateTime.UtcNow)
            .Select(t => t.User)
            .SingleOrDefaultAsync();
    }

    public async Task EndSessionAsync(string refreshToken)
    {
        var tokenHash = SecretToken.Hash(refreshToken);
        var tokens = await _dbContext.RefreshTokens.Where(t => t.TokenHash == tokenHash).ToListAsync();

        _dbContext.RefreshTokens.RemoveRange(tokens);
        await _dbContext.SaveChangesAsync();
    }

    public async Task EndAllSessionsAsync(IdentityUser user)
    {
        var tokens = await _dbContext.RefreshTokens.Where(t => t.UserId == user.Id).ToListAsync();

        _dbContext.RefreshTokens.RemoveRange(tokens);
        await _dbContext.SaveChangesAsync();
    }
}
