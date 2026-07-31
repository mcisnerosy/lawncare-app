using LawnCareApp.Controllers;
using LawnCareApp.Dtos;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Moq;

namespace LawnCareApp.Tests;

public class AuthControllerTests
{
    // UserManager has a heavy constructor (store, hashers, validators, etc.), but its methods
    // are virtual, so Moq can fake it without needing any of that real machinery.
    private static Mock<UserManager<IdentityUser>> CreateUserManagerMock()
    {
        var store = new Mock<IUserStore<IdentityUser>>();
        return new Mock<UserManager<IdentityUser>>(store.Object, null!, null!, null!, null!, null!, null!, null!, null!);
    }

    private static IConfiguration CreateConfiguration()
    {
        var settings = new Dictionary<string, string?>
        {
            ["Jwt:Key"] = "test-signing-key-thats-long-enough-for-hmacsha256",
            ["Jwt:Issuer"] = "LawnCareApp",
            ["Jwt:Audience"] = "LawnCareApp"
        };

        return new ConfigurationBuilder().AddInMemoryCollection(settings).Build();
    }

    [Fact]
    public async Task Register_ReturnsOk_WhenCreationSucceeds()
    {
        var userManagerMock = CreateUserManagerMock();
        userManagerMock
            .Setup(m => m.CreateAsync(It.IsAny<IdentityUser>(), It.IsAny<string>()))
            .ReturnsAsync(IdentityResult.Success);

        var controller = new AuthController(userManagerMock.Object, CreateConfiguration());

        var result = await controller.Register(new RegisterDto("newadmin", "Password123!"));

        Assert.IsType<OkObjectResult>(result);
    }

    [Fact]
    public async Task Register_ReturnsBadRequest_WhenCreationFails()
    {
        var userManagerMock = CreateUserManagerMock();
        userManagerMock
            .Setup(m => m.CreateAsync(It.IsAny<IdentityUser>(), It.IsAny<string>()))
            .ReturnsAsync(IdentityResult.Failed(new IdentityError { Description = "Password too weak." }));

        var controller = new AuthController(userManagerMock.Object, CreateConfiguration());

        var result = await controller.Register(new RegisterDto("newadmin", "weak"));

        Assert.IsType<BadRequestObjectResult>(result);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenUserDoesNotExist()
    {
        var userManagerMock = CreateUserManagerMock();
        userManagerMock
            .Setup(m => m.FindByNameAsync(It.IsAny<string>()))
            .ReturnsAsync((IdentityUser?)null);

        var controller = new AuthController(userManagerMock.Object, CreateConfiguration());

        var result = await controller.Login(new LoginDto("nobody", "whatever"));

        Assert.IsType<UnauthorizedObjectResult>(result.Result);
    }

    [Fact]
    public async Task Login_ReturnsUnauthorized_WhenPasswordIsWrong()
    {
        var user = new IdentityUser { UserName = "testadmin" };

        var userManagerMock = CreateUserManagerMock();
        userManagerMock.Setup(m => m.FindByNameAsync("testadmin")).ReturnsAsync(user);
        userManagerMock.Setup(m => m.CheckPasswordAsync(user, It.IsAny<string>())).ReturnsAsync(false);

        var controller = new AuthController(userManagerMock.Object, CreateConfiguration());

        var result = await controller.Login(new LoginDto("testadmin", "wrongpassword"));

        Assert.IsType<UnauthorizedObjectResult>(result.Result);
    }

    [Fact]
    public async Task Login_ReturnsToken_WhenCredentialsAreValid()
    {
        var user = new IdentityUser { Id = "user-1", UserName = "testadmin" };

        var userManagerMock = CreateUserManagerMock();
        userManagerMock.Setup(m => m.FindByNameAsync("testadmin")).ReturnsAsync(user);
        userManagerMock.Setup(m => m.CheckPasswordAsync(user, "correctpassword")).ReturnsAsync(true);

        var controller = new AuthController(userManagerMock.Object, CreateConfiguration());

        var result = await controller.Login(new LoginDto("testadmin", "correctpassword"));

        var ok = Assert.IsType<OkObjectResult>(result.Result);
        var response = Assert.IsType<AuthResponseDto>(ok.Value);

        Assert.False(string.IsNullOrEmpty(response.Token));
        Assert.True(response.ExpiresAt > DateTime.UtcNow.AddHours(7));
        Assert.True(response.ExpiresAt < DateTime.UtcNow.AddHours(9));
    }
}
