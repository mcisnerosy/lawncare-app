using System.Collections.Concurrent;
using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace LawnCareApp.Tests;

public class LoggingTests
{
    // Keeps every log line, together with the scopes that hold the TraceId.
    private class LogRecorder : ILoggerProvider, ISupportExternalScope, ILogger
    {
        private IExternalScopeProvider _scopes = new LoggerExternalScopeProvider();

        public ConcurrentQueue<string> Lines { get; } = new();

        public ILogger CreateLogger(string category) => this;
        public void SetScopeProvider(IExternalScopeProvider scopes) => _scopes = scopes;
        public IDisposable? BeginScope<TState>(TState state) where TState : notnull => _scopes.Push(state);
        public bool IsEnabled(LogLevel level) => true;
        public void Dispose() { }

        public void Log<TState>(LogLevel level, EventId id, TState state, Exception? error, Func<TState, Exception?, string> format)
        {
            var line = $"{level} {format(state, error)} {error}";
            _scopes.ForEachScope((scope, _) => line += $" {scope}", state);
            Lines.Enqueue(line);
        }
    }

    [Fact]
    public async Task Requests_AreLogged_WithoutPrivateDetails()
    {
        var logs = new LogRecorder();
        using var app = new ApiFactory();
        using var factory = app.WithWebHostBuilder(builder => builder.ConfigureLogging(logging => logging.AddProvider(logs)));
        var browser = factory.CreateClient();

        await browser.PostAsJsonAsync("/api/auth/login?secret=in-the-address", new { username = "someone", password = "my secret password" });

        var all = string.Join('\n', logs.Lines);
        Assert.Contains("/api/auth/login", all);
        Assert.Contains("401", all);
        Assert.DoesNotContain("my secret password", all);
        Assert.DoesNotContain("someone", all);
        Assert.DoesNotContain("in-the-address", all);
    }

    // Nothing answers on port 1, so every query fails.
    [Fact]
    public async Task WhenTheDatabaseIsDown_TheErrorCodeMatchesTheLog()
    {
        var logs = new LogRecorder();
        using var app = new ApiFactory("Host=localhost;Port=1;Database=none;Username=none");
        using var factory = app.WithWebHostBuilder(builder => builder.ConfigureLogging(logging => logging.AddProvider(logs)));
        var browser = factory.CreateClient();

        var response = await browser.PostAsJsonAsync("/api/auth/login", new { username = "someone", password = "my secret password" });
        var problem = await response.Content.ReadFromJsonAsync<JsonElement>();
        var errorCode = problem.GetProperty("traceId").GetString()!.Split('-')[1];

        Assert.Equal(HttpStatusCode.InternalServerError, response.StatusCode);
        Assert.Contains(logs.Lines, line => line.StartsWith("Error") && line.Contains(errorCode));
        Assert.Equal(HttpStatusCode.ServiceUnavailable, (await browser.GetAsync("/health")).StatusCode);
    }
}
