using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using LawnCareApp.Dtos;
using LawnCareApp.Models;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

// A new app per test, because accepting an invitation is limited to five tries a minute.
public class InvitationTests : IAsyncLifetime
{
    private const string NewPassword = "a long new password";

    private readonly PostgresFixture _app = new();
    private int _clientId;

    public async Task InitializeAsync()
    {
        await _app.InitializeAsync();

        await _app.UseDatabaseAsync(async database =>
        {
            var client = new Client { FirstName = "Rosa", LastName = "Test", PhoneNumber = "317-555-0102" };
            database.Add(client);
            await database.SaveChangesAsync();
            _clientId = client.Id;
        });
    }

    public Task DisposeAsync()
    {
        return _app.DisposeAsync();
    }

    private async Task<string> InviteAsync()
    {
        var admin = await _app.SignInAdminAsync();
        var response = await admin.PostAsync($"/api/clients/{_clientId}/invitation", null);

        return (await response.Content.ReadFromJsonAsync<InvitationTokenDto>())!.Token;
    }

    private Task<HttpResponseMessage> AcceptAsync(string token, string? username = null, string password = NewPassword)
    {
        return _app.Factory.CreateBrowser()
            .PostAsJsonAsync("/api/auth/accept-invitation", new AcceptInvitationDto(token, password, username));
    }

    [Fact]
    public async Task Accepting_CreatesAClientLogin_AndUsesUpTheLink()
    {
        var token = await InviteAsync();

        var accepted = await AcceptAsync(token, "rosa");
        var again = await AcceptAsync(token, "intruder");

        Assert.Equal(Roles.Client, (await accepted.Content.ReadFromJsonAsync<AccessTokenDto>())!.Role);
        Assert.Equal(HttpStatusCode.NotFound, again.StatusCode);
    }

    [Fact]
    public async Task AcceptingTwiceAtOnce_CreatesOneLogin()
    {
        var token = await InviteAsync();

        var responses = await Task.WhenAll(AcceptAsync(token, "rosa"), AcceptAsync(token, "intruder"));

        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.OK);
        Assert.Single(responses, r => r.StatusCode == HttpStatusCode.NotFound);
    }

    [Fact]
    public async Task ATakenUsername_NamesTheField_AndTheLinkStillWorks()
    {
        var token = await InviteAsync();

        var taken = await AcceptAsync(token, ApiFactory.Username);
        var problem = await taken.Content.ReadFromJsonAsync<ValidationProblemDetails>();

        Assert.Equal("Username", Assert.Single(problem!.Errors).Key);
        Assert.Equal(HttpStatusCode.OK, (await AcceptAsync(token, "rosa")).StatusCode);
    }

    [Fact]
    public async Task ASecondInvitation_ResetsThePassword_AndReplacesTheFirstLink()
    {
        await AcceptAsync(await InviteAsync(), "rosa");
        var replaced = await InviteAsync();
        var current = await InviteAsync();

        Assert.Equal(HttpStatusCode.NotFound, (await AcceptAsync(replaced)).StatusCode);
        Assert.Equal(HttpStatusCode.OK, (await AcceptAsync(current, password: "another long password")).StatusCode);

        var login = await _app.Factory.CreateBrowser()
            .PostAsJsonAsync("/api/auth/login", new LoginDto("rosa", "another long password"));
        Assert.Equal(HttpStatusCode.OK, login.StatusCode);
    }

    [Fact]
    public async Task InvitingTwiceAtOnce_LeavesOneWorkingLink()
    {
        var tokens = await Task.WhenAll(InviteAsync(), InviteAsync());

        await _app.UseDatabaseAsync(async database => Assert.Equal(1, await database.Invitations.CountAsync()));
        Assert.Equal(2, tokens.Distinct().Count());
    }

    [Fact]
    public async Task ChangingThePassword_CancelsAnUnusedResetLink()
    {
        var accepted = await AcceptAsync(await InviteAsync(), "rosa");
        var session = await accepted.Content.ReadFromJsonAsync<AccessTokenDto>();
        var resetLink = await InviteAsync();

        var browser = _app.Factory.CreateBrowser();
        browser.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", session!.Token);
        var change = await browser.PostAsJsonAsync(
            "/api/auth/change-password", new ChangePasswordDto(NewPassword, "another long password"));

        Assert.Equal(HttpStatusCode.OK, change.StatusCode);
        Assert.Equal(HttpStatusCode.NotFound, (await AcceptAsync(resetLink)).StatusCode);
    }

    [Fact]
    public async Task AnExpiredLink_IsRefused()
    {
        var token = await InviteAsync();
        await _app.UseDatabaseAsync(database => database.Invitations
            .ExecuteUpdateAsync(update => update.SetProperty(i => i.ExpiresAt, DateTime.UtcNow.AddMinutes(-1))));

        Assert.Equal(HttpStatusCode.NotFound, (await AcceptAsync(token, "rosa")).StatusCode);
    }

    [Fact]
    public async Task DeletingAClient_RemovesTheirLogin()
    {
        await AcceptAsync(await InviteAsync(), "rosa");

        await (await _app.SignInAdminAsync()).DeleteAsync($"/api/clients/{_clientId}");

        await _app.UseDatabaseAsync(async database =>
            Assert.Equal(ApiFactory.Username, (await database.Users.SingleAsync()).UserName));
    }
}
