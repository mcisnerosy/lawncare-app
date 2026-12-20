using LawnCareApp.Dtos;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;

namespace LawnCareApp.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private const string RefreshCookie = "refreshToken";

    private readonly UserManager<IdentityUser> _userManager;
    private readonly SessionService _sessionService;
    private readonly IWebHostEnvironment _environment;

    public AuthController(
        UserManager<IdentityUser> userManager,
        SessionService sessionService,
        IWebHostEnvironment environment)
    {
        _userManager = userManager;
        _sessionService = sessionService;
        _environment = environment;
    }

    [HttpPost("login")]
    [EnableRateLimiting("password")]
    public async Task<ActionResult<AccessTokenDto>> Login(LoginDto request)
    {
        var user = await _userManager.FindByNameAsync(request.Username);

        if (user is null || !await _userManager.CheckPasswordAsync(user, request.Password))
        {
            return Problem("Invalid username or password.", statusCode: StatusCodes.Status401Unauthorized);
        }

        return await StartSessionAsync(user);
    }

    // Trades the cookie for a new access token, which is what keeps a refreshed page signed in.
    [HttpPost("refresh")]
    public async Task<ActionResult<AccessTokenDto>> Refresh()
    {
        var refreshToken = Request.Cookies[RefreshCookie];
        var user = refreshToken is null ? null : await _sessionService.FindUserAsync(refreshToken);

        if (user is null)
        {
            return Unauthorized();
        }

        return new AccessTokenDto(_sessionService.CreateAccessToken(user));
    }

    [HttpPost("logout")]
    public async Task<IActionResult> Logout()
    {
        if (Request.Cookies[RefreshCookie] is { } refreshToken)
        {
            await _sessionService.EndSessionAsync(refreshToken);
        }

        Response.Cookies.Delete(RefreshCookie, CreateCookieOptions());

        return NoContent();
    }

    [HttpPost("change-password")]
    [Authorize]
    [EnableRateLimiting("password")]
    public async Task<ActionResult<AccessTokenDto>> ChangePassword(ChangePasswordDto request)
    {
        var user = await _userManager.GetUserAsync(User);

        if (user is null)
        {
            return Unauthorized();
        }

        var result = await _userManager.ChangePasswordAsync(user, request.CurrentPassword, request.NewPassword);

        foreach (var error in result.Errors)
        {
            var field = error.Code == nameof(IdentityErrorDescriber.PasswordMismatch)
                ? nameof(request.CurrentPassword)
                : nameof(request.NewPassword);

            ModelState.AddModelError(field, error.Description);
        }

        if (!result.Succeeded)
        {
            return ValidationProblem();
        }

        // Whoever knew the old password is signed out everywhere, then this browser starts fresh.
        await _sessionService.EndAllSessionsAsync(user);

        return await StartSessionAsync(user);
    }

    private async Task<AccessTokenDto> StartSessionAsync(IdentityUser user)
    {
        var options = CreateCookieOptions();
        options.MaxAge = SessionService.RefreshTokenLifetime;
        Response.Cookies.Append(RefreshCookie, await _sessionService.CreateRefreshTokenAsync(user), options);

        return new AccessTokenDto(_sessionService.CreateAccessToken(user));
    }

    private CookieOptions CreateCookieOptions()
    {
        return new CookieOptions
        {
            // Scripts can't read it, other sites can't send it, and only auth requests include it.
            HttpOnly = true,
            SameSite = SameSiteMode.Strict,
            Path = "/api/auth",
            // Local development runs on plain http, where some browsers refuse Secure cookies.
            Secure = !_environment.IsDevelopment()
        };
    }
}
