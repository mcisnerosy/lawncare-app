using System.Security.Cryptography;
using System.Text;

namespace LawnCareApp.Services;

// Encrypts single database values with AES-256-GCM, which also detects tampering.
// Stored format: "enc:v1:" + base64(nonce + tag + ciphertext).
public class FieldEncryptor
{
    private const string Prefix = "enc:v1:";
    private static readonly int NonceSize = AesGcm.NonceByteSizes.MaxSize;
    private static readonly int TagSize = AesGcm.TagByteSizes.MaxSize;

    private readonly byte[] _key;

    public FieldEncryptor(string base64Key)
    {
        _key = Convert.FromBase64String(base64Key);

        if (_key.Length != 32)
        {
            throw new InvalidOperationException("Encryption:Key must be 32 random bytes in base64.");
        }
    }

    public string Encrypt(string plainText)
    {
        var plainBytes = Encoding.UTF8.GetBytes(plainText);
        var result = new byte[NonceSize + TagSize + plainBytes.Length];
        var nonce = result.AsSpan(0, NonceSize);
        var tag = result.AsSpan(NonceSize, TagSize);
        var cipherBytes = result.AsSpan(NonceSize + TagSize);

        // A fresh random nonce means equal values never look equal in the database.
        RandomNumberGenerator.Fill(nonce);

        using var aes = new AesGcm(_key, TagSize);
        aes.Encrypt(nonce, plainBytes, cipherBytes, tag);

        return Prefix + Convert.ToBase64String(result);
    }

    public string Decrypt(string storedText)
    {
        // Rows saved before encryption existed have no prefix and are readable as they are.
        if (!storedText.StartsWith(Prefix, StringComparison.Ordinal))
        {
            return storedText;
        }

        var stored = Convert.FromBase64String(storedText[Prefix.Length..]);
        var nonce = stored.AsSpan(0, NonceSize);
        var tag = stored.AsSpan(NonceSize, TagSize);
        var cipherBytes = stored.AsSpan(NonceSize + TagSize);
        var plainBytes = new byte[cipherBytes.Length];

        using var aes = new AesGcm(_key, TagSize);
        aes.Decrypt(nonce, cipherBytes, tag, plainBytes);

        return Encoding.UTF8.GetString(plainBytes);
    }
}
