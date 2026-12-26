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
    private readonly InvitationService _invitationService;
    private readonly IWebHostEnvironment _environment;

    public AuthController(
        UserManager<IdentityUser> userManager,
        SessionService sessionService,
        InvitationService invitationService,
        IWebHostEnvironment environment)
    {
        _userManager = userManager;
        _sessionService = sessionService;
        _invitationService = invitationService;
        _environment = environment;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [EnableRateLimiting("password")]
    public async Task<ActionResult<AccessTokenDto>> Login(LoginDto request)
    {
        var user = await _userManager.FindByNameAsync(request.Username);

        if (user is null)
        {
            // As slow as checking a real password, so the timing doesn't reveal which usernames exist.
            _userManager.PasswordHasher.HashPassword(new IdentityUser(), request.Password);
        }

        if (user is null || !await _userManager.CheckPasswordAsync(user, request.Password))
        {
            return Problem("Invalid username or password.", statusCode: StatusCodes.Status401Unauthorized);
        }

        return await StartSessionAsync(user);
    }

    // Trades the cookie for a new access token, which is what keeps a refreshed page signed in.
    [HttpPost("refresh")]
    [AllowAnonymous]
    public async Task<ActionResult<AccessTokenDto>> Refresh()
    {
        var refreshToken = Request.Cookies[RefreshCookie];
        var user = refreshToken is null ? null : await _sessionService.FindUserAsync(refreshToken);

        if (user is null)
        {
            return Unauthorized();
        }

        return await _sessionService.CreateAccessTokenAsync(user);
    }

    [HttpPost("logout")]
    [AllowAnonymous]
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
        await _invitationService.CancelForUserAsync(user);

        return await StartSessionAsync(user);
    }

    // Both invitation calls use POST, because addresses end up in logs and this token is a secret.
    [HttpPost("check-invitation")]
    [AllowAnonymous]
    public async Task<ActionResult<InvitationDto>> CheckInvitation(CheckInvitationDto request)
    {
        var invitation = await _invitationService.FindAsync(request.Token);

        return invitation is null ? NotFound() : invitation;
    }

    [HttpPost("accept-invitation")]
    [AllowAnonymous]
    [EnableRateLimiting("password")]
    public async Task<ActionResult<AccessTokenDto>> AcceptInvitation(AcceptInvitationDto request)
    {
        var (user, result) = await _invitationService.AcceptAsync(request);

        if (user is null)
        {
            return NotFound();
        }

        if (!result.Succeeded)
        {
            foreach (var error in result.Errors)
            {
                var field = error.Code.StartsWith("Password") ? nameof(request.Password) : nameof(request.Username);
                ModelState.AddModelError(field, error.Description);
            }

            return ValidationProblem();
        }

        return await StartSessionAsync(user);
    }

    private async Task<AccessTokenDto> StartSessionAsync(IdentityUser user)
    {
        var options = CreateCookieOptions();
        options.MaxAge = SessionService.RefreshTokenLifetime;
        Response.Cookies.Append(RefreshCookie, await _sessionService.CreateRefreshTokenAsync(user), options);

        return await _sessionService.CreateAccessTokenAsync(user);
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
