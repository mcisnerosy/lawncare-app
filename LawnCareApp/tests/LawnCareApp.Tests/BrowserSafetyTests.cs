using System.Net;
using LawnCareApp.Helpers;

namespace LawnCareApp.Tests;

public class BrowserSafetyTests
{
    [Theory]
    // The same home, whatever address it picks.
    [InlineData("2001:db8:1:2::1", "2001:db8:1:2:ffff::9", true)]
    [InlineData("2001:db8:1:2::1", "2001:db8:1:3::1", false)]
    // Different IPv4 visitors stay apart, also when written in the IPv6 format.
    [InlineData("::ffff:203.0.113.1", "::ffff:203.0.113.2", false)]
    [InlineData("::ffff:203.0.113.1", "203.0.113.1", true)]
    public void SignInTries_AreCountedPerNetwork(string first, string second, bool isSame)
    {
        Assert.Equal(isSame, VisitorAddress.GroupOf(IPAddress.Parse(first)) == VisitorAddress.GroupOf(IPAddress.Parse(second)));
    }

    [Fact]
    public async Task EveryAnswer_TellsBrowsersToRefuseFramesAndForeignScripts()
    {
        using var factory = new ApiFactory();

        var response = await factory.CreateBrowser().GetAsync("/api/clients");

        var policy = response.Headers.GetValues("Content-Security-Policy").Single();
        Assert.Contains("default-src 'self'", policy);
        Assert.Contains("frame-ancestors 'none'", policy);
        Assert.Equal("nosniff", response.Headers.GetValues("X-Content-Type-Options").Single());
    }
}
