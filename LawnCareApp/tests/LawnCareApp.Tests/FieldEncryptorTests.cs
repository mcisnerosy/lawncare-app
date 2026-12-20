using System.Security.Cryptography;
using LawnCareApp.Services;

namespace LawnCareApp.Tests;

public class FieldEncryptorTests
{
    private readonly FieldEncryptor _encryptor = new(TestDatabase.EncryptionKey);

    [Fact]
    public void EncryptedText_IsUnreadable_AndDecryptsBack()
    {
        var stored = _encryptor.Encrypt("Código del portón: 1234");

        Assert.DoesNotContain("1234", stored);
        Assert.Equal("Código del portón: 1234", _encryptor.Decrypt(stored));
    }

    [Fact]
    public void SameText_NeverEncryptsToTheSameValue()
    {
        Assert.NotEqual(_encryptor.Encrypt("574-555-0123"), _encryptor.Encrypt("574-555-0123"));
    }

    [Fact]
    public void ChangedData_IsRejected()
    {
        var stored = _encryptor.Encrypt("574-555-0123");
        var tampered = stored[..^4] + (stored.EndsWith("AAAA") ? "BBBB" : "AAAA");

        Assert.ThrowsAny<CryptographicException>(() => _encryptor.Decrypt(tampered));
    }

    [Fact]
    public void ADifferentKey_CannotDecrypt()
    {
        var otherKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32));

        Assert.ThrowsAny<CryptographicException>(() => new FieldEncryptor(otherKey).Decrypt(_encryptor.Encrypt("secret")));
    }

    [Fact]
    public void TextSavedBeforeEncryption_IsStillReadable()
    {
        Assert.Equal("574-555-0123", _encryptor.Decrypt("574-555-0123"));
    }
}
