using System.Text;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using LawnCareApp.Data;
using LawnCareApp.Helpers;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.HttpLogging;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// Secrets come from user-secrets in development and environment variables elsewhere.
// Stopping here beats failing later with a confusing error.
string GetRequiredSetting(string name)
{
    return builder.Configuration[name]
        ?? throw new InvalidOperationException($"Missing setting '{name}'. See README.md for setup.");
}

var connectionString = GetRequiredSetting("ConnectionStrings:DefaultConnection");
var jwtKey = GetRequiredSetting("Jwt:Key");
var encryptionKey = GetRequiredSetting("Encryption:Key");

// One JSON object per line, so a log tool can search by field. Development keeps the readable format.
if (!builder.Environment.IsDevelopment())
{
    // The scopes hold the TraceId, which matches the error code people see on the screen.
    builder.Logging.AddJsonConsole(options => options.IncludeScopes = true);
}

// One line for each request. Bodies, headers and addresses stay out, they hold passwords and client details.
builder.Services.AddHttpLogging(options =>
{
    options.LoggingFields = HttpLoggingFields.RequestMethod | HttpLoggingFields.RequestPath
        | HttpLoggingFields.ResponseStatusCode | HttpLoggingFields.Duration;
    options.CombineLogs = true;
});

builder.Services.AddOpenApi();
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        // Enums travel by name only, a bare number would bypass the list of valid names.
        // Combined names such as "Afternoon, Evening" still get through, so request types check those.
        options.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter(allowIntegerValues: false));
        // A missing date or id is an error instead of silently becoming year 1 or zero.
        options.JsonSerializerOptions.RespectRequiredConstructorParameters = true;
    });

// Every error, including exceptions and empty 401 or 404 responses, uses the ProblemDetails shape.
builder.Services.AddProblemDetails();

builder.Services.AddSingleton(new FieldEncryptor(encryptionKey));
builder.Services.AddDbContext<LawnCareDbContext>(options => options.UseNpgsql(connectionString));

builder.Services.AddHttpContextAccessor();
builder.Services.AddSingleton<CurrentUser>();
builder.Services.AddSingleton<BusinessCalendar>();
builder.Services.AddMemoryCache();
builder.Services.AddSingleton<OpenSlotsCache>();
builder.Services.AddSingleton<JobSchedulingService>();
builder.Services.AddScoped<SessionService>();
builder.Services.AddScoped<BookingService>();
builder.Services.AddScoped<InvitationService>();

builder.Services.AddCors(options =>
{
    options.AddDefaultPolicy(policy =>
    {
        policy.WithOrigins(builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
              .AllowAnyHeader()
              .AllowAnyMethod()
              // Lets the browser send the refresh token cookie.
              .AllowCredentials();
    });
});

// Slows down password guessing: five tries a minute for each address.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("password", context => RateLimitPartition.GetFixedWindowLimiter(
        VisitorAddress.GroupOf(context.Connection.RemoteIpAddress),
        _ => new FixedWindowRateLimiterOptions { PermitLimit = 5, Window = TimeSpan.FromMinutes(1) }));
});

builder.Services.AddIdentity<IdentityUser, IdentityRole>(options =>
    {
        // Length protects better than forced symbols, and is easier to remember.
        options.Password.RequiredLength = 12;
        options.Password.RequireDigit = false;
        options.Password.RequireLowercase = false;
        options.Password.RequireUppercase = false;
        options.Password.RequireNonAlphanumeric = false;
    })
    .AddEntityFrameworkStores<LawnCareDbContext>()
    .AddDefaultTokenProviders();

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuer = true,
        ValidateAudience = true,
        ValidateLifetime = true,
        ValidateIssuerSigningKey = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"],
        ValidAudience = builder.Configuration["Jwt:Audience"],
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey)),
        // The default of five extra minutes is too generous for a 15 minute token.
        ClockSkew = TimeSpan.FromSeconds(30)
    };
});

// A route that forgets to say who may use it is closed to everyone except admins.
builder.Services.AddAuthorizationBuilder()
    .SetFallbackPolicy(new AuthorizationPolicyBuilder().RequireRole(Roles.Admin).Build());

var app = builder.Build();

// "dotnet run -- <command>" runs a maintenance task instead of starting the website.
if (args.Length > 0 && !args[0].StartsWith('-'))
{
    return await AdminCommands.RunAsync(app.Services, args);
}

if (!app.Environment.IsDevelopment())
{
    // After the first visit, browsers only use https.
    app.UseHsts();
}

app.Use((context, next) =>
{
    // Only runs scripts that come from this site, and keeps other sites from showing it in a frame.
    context.Response.Headers.ContentSecurityPolicy =
        "default-src 'self'; img-src 'self' data:; font-src 'self' data:; frame-ancestors 'none'";
    context.Response.Headers.XContentTypeOptions = "nosniff";
    return next(context);
});

// The Docker image includes the finished website. In development, Vite serves it instead.
var hasWebsite = app.Environment.WebRootFileProvider.GetFileInfo("index.html").Exists;

if (hasWebsite)
{
    app.UseStaticFiles();
}

app.UseHttpLogging();
app.UseExceptionHandler();
app.UseStatusCodePages();

if (app.Environment.IsDevelopment())
{
    app.MapOpenApi().AllowAnonymous();
}

app.UseHttpsRedirection();

app.UseCors();
app.UseRateLimiter();

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// Tells the hosting service whether the app can reach its database.
app.MapGet("/health", async (LawnCareDbContext database, CancellationToken cancellation) =>
        await database.Database.CanConnectAsync(cancellation) ? Results.Ok() : Results.StatusCode(503))
    .AllowAnonymous()
    .WithHttpLogging(HttpLoggingFields.None);

if (hasWebsite)
{
    // The website handles its own addresses, such as /faq. Unknown API addresses stay a 404.
    app.MapFallbackToFile("index.html").AllowAnonymous();
    app.MapFallback("/api/{*path}", () => Results.NotFound());
}

app.Run();
return 0;

// Lets the test project start the whole app.
public partial class Program;
