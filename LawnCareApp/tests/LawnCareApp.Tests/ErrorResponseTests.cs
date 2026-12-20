using System.Net;
using System.Net.Http.Json;

namespace LawnCareApp.Tests;

public class ErrorResponseTests
{
    private static void AssertProblem(HttpStatusCode expected, HttpResponseMessage response)
    {
        Assert.Equal(expected, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }

    [Theory]
    [InlineData("/api/clients")]
    [InlineData("/api/properties")]
    [InlineData("/api/jobs")]
    [InlineData("/api/payments")]
    public async Task DataEndpoints_RequireALogin(string path)
    {
        using var factory = new ApiFactory();

        AssertProblem(HttpStatusCode.Unauthorized, await factory.CreateBrowser().GetAsync(path));
    }

    [Fact]
    public async Task MissingRecordAndMissingRoute_UseTheSameErrorShape()
    {
        using var factory = new ApiFactory();
        var client = await factory.CreateSignedInBrowserAsync();

        AssertProblem(HttpStatusCode.NotFound, await client.GetAsync("/api/clients/999"));
        AssertProblem(HttpStatusCode.NotFound, await client.GetAsync("/api/nothing-here"));
    }

    [Theory]
    // Missing date.
    [InlineData("""{"propertyId":1,"period":"Morning","status":"Scheduled","recurrence":"None"}""")]
    // Year typo.
    [InlineData("""{"propertyId":1,"scheduledDate":"0206-01-05","period":"Morning","status":"Scheduled","recurrence":"None"}""")]
    // Status by number, including one that doesn't exist.
    [InlineData("""{"propertyId":1,"scheduledDate":"2026-12-24","status":99,"recurrence":"None"}""")]
    // Unknown property.
    [InlineData("""{"propertyId":999,"scheduledDate":"2026-12-24","period":"Morning","status":"Scheduled","recurrence":"None"}""")]
    public async Task InvalidJobs_AreRejected(string json)
    {
        using var factory = new ApiFactory();
        var client = await factory.CreateSignedInBrowserAsync();

        var content = new StringContent(json, System.Text.Encoding.UTF8, "application/json");

        AssertProblem(HttpStatusCode.BadRequest, await client.PostAsync("/api/jobs", content));
    }

    [Fact]
    public async Task OptionalFields_CanBeLeftOut()
    {
        using var factory = new ApiFactory();
        var client = await factory.CreateSignedInBrowserAsync();

        var response = await client.PostAsJsonAsync(
            "/api/clients", new { firstName = "Ana", lastName = "Ruiz", phoneNumber = "574-555-0123" });

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
    }
}
