using System.Net;
using System.Net.Http.Json;
using LawnCareApp.Dtos;
using Microsoft.AspNetCore.Mvc;

namespace LawnCareApp.Tests;

public class AuthTests
{
    [Fact]
    public async Task Login_ReturnsTokenAndProtectedCookie()
    {
        using var factory = new ApiFactory();
        await factory.AddAdminAsync();

        var response = await ApiFactory.LoginAsync(factory.CreateBrowser());

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.NotEmpty((await response.Content.ReadFromJsonAsync<AccessTokenDto>())!.Token);

        var cookie = Assert.Single(response.Headers.GetValues("Set-Cookie")).ToLowerInvariant();
        Assert.Contains("httponly", cookie);
        Assert.Contains("secure", cookie);
        Assert.Contains("samesite=strict", cookie);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenPasswordIsWrong()
    {
        using var factory = new ApiFactory();
        await factory.AddAdminAsync();

        var response = await ApiFactory.LoginAsync(factory.CreateBrowser(), "wrong password");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Login_IsBlocked_AfterFiveTriesInAMinute()
    {
        using var factory = new ApiFactory();
        await factory.AddAdminAsync();
        var client = factory.CreateBrowser();

        for (int i = 0; i < 5; i++)
        {
            await ApiFactory.LoginAsync(client, "wrong password");
        }

        // Even the right password has to wait.
        var response = await ApiFactory.LoginAsync(client);

        Assert.Equal(HttpStatusCode.TooManyRequests, response.StatusCode);
    }

    [Fact]
    public async Task Register_IsNotOpenToStrangers()
    {
        using var factory = new ApiFactory();

        var response = await factory.CreateBrowser()
            .PostAsJsonAsync("/api/auth/register", new { username = "intruder", password = "long enough password" });

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task Refresh_WorksUntilLogout()
    {
        using var factory = new ApiFactory();
        var client = await factory.CreateSignedInBrowserAsync();

        var beforeLogout = await client.PostAsync("/api/auth/refresh", null);
        await client.PostAsync("/api/auth/logout", null);
        var afterLogout = await client.PostAsync("/api/auth/refresh", null);

        Assert.Equal(HttpStatusCode.OK, beforeLogout.StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, afterLogout.StatusCode);
    }

    [Fact]
    public async Task Logout_CancelsTheSessionOnTheServer_NotJustTheCookie()
    {
        using var factory = new ApiFactory();
        await factory.AddAdminAsync();
        var client = factory.CreateBrowser();
        var login = await ApiFactory.LoginAsync(client);
        var stolenCookie = login.Headers.GetValues("Set-Cookie").Single().Split(';')[0];

        await client.PostAsync("/api/auth/logout", null);

        var request = new HttpRequestMessage(HttpMethod.Post, "/api/auth/refresh");
        request.Headers.Add("Cookie", stolenCookie);
        var response = await factory.CreateBrowser().SendAsync(request);

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    [Fact]
    public async Task ChangePassword_SignsOutOtherBrowsers_AndKeepsThisOne()
    {
        using var factory = new ApiFactory();
        var client = await factory.CreateSignedInBrowserAsync();
        var otherBrowser = factory.CreateBrowser();
        await ApiFactory.LoginAsync(otherBrowser);

        var change = await client.PostAsJsonAsync(
            "/api/auth/change-password", new ChangePasswordDto(ApiFactory.Password, "a brand new password"));

        Assert.Equal(HttpStatusCode.OK, change.StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await client.PostAsync("/api/auth/refresh", null)).StatusCode);
        Assert.Equal(HttpStatusCode.Unauthorized, (await otherBrowser.PostAsync("/api/auth/refresh", null)).StatusCode);
    }

    [Fact]
    public async Task ChangePassword_NamesTheWrongField()
    {
        using var factory = new ApiFactory();
        var client = await factory.CreateSignedInBrowserAsync();

        var response = await client.PostAsJsonAsync(
            "/api/auth/change-password", new ChangePasswordDto("not my password", "a brand new password"));

        var problem = await response.Content.ReadFromJsonAsync<ValidationProblemDetails>();
        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("CurrentPassword", Assert.Single(problem!.Errors).Key);
    }
}
