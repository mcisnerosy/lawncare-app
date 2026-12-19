using LawnCareApp.Data;
using LawnCareApp.Services;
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

        return new LawnCareDbContext(options, new FieldEncryptor(EncryptionKey));
    }
}
