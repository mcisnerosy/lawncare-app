using System.Security.Claims;
using LawnCareApp.Models;

namespace LawnCareApp.Services;

// Who is making the current request. The database filters depend on this.
public class CurrentUser
{
    private readonly IHttpContextAccessor _httpContextAccessor;

    public CurrentUser(IHttpContextAccessor httpContextAccessor)
    {
        _httpContextAccessor = httpContextAccessor;
    }

    public string? Id => _httpContextAccessor.HttpContext?.User.FindFirstValue(ClaimTypes.NameIdentifier);

    // Code running outside a web request is a maintenance command on the server itself.
    public bool SeesEverything =>
        _httpContextAccessor.HttpContext is not { } context || context.User.IsInRole(Roles.Admin);
}
