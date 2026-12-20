using LawnCareApp.Data;
using LawnCareApp.Models;
using LawnCareApp.Services;
using Microsoft.AspNetCore.Http;
using Microsoft.EntityFrameworkCore;

namespace LawnCareApp.Tests;

public static class TestDatabase
{
    // 32 zero bytes. Only ever protects made-up test data.
    public static readonly string EncryptionKey = Convert.ToBase64String(new byte[32]);

    // A unique name per call keeps tests from sharing data.
    public static LawnCareDbContext Create()
    {
        var options = new DbContextOptionsBuilder<LawnCareDbContext>()
            .UseInMemoryDatabase(Guid.NewGuid().ToString())
            .Options;

        // No web request means no filtering by client.
        var currentUser = new CurrentUser(new HttpContextAccessor());

        return new LawnCareDbContext(options, new FieldEncryptor(EncryptionKey), currentUser);
    }

    // Visits only load together with their property and client, so tests need all three.
    public static Property CreateProperty()
    {
        return new Property
        {
            Id = 1,
            Client = new Client { Id = 1, FirstName = "Test", LastName = "Client", PhoneNumber = "317-555-0100" },
            Street = "123 Main St",
            City = "Indianapolis",
            State = "IN",
            ZipCode = "46201"
        };
    }
}
