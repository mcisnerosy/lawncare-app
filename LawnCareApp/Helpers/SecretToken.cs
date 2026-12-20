using System.Security.Cryptography;
using System.Text;

namespace LawnCareApp.Helpers;

// Random one-time values handed to a person while the database keeps only their hash.
public static class SecretToken
{
    public static string Create()
    {
        return Convert.ToHexString(RandomNumberGenerator.GetBytes(32));
    }

    // A fast hash is safe here because the token is 32 random bytes, not a guessable password.
    public static string Hash(string token)
    {
        return Convert.ToHexString(SHA256.HashData(Encoding.UTF8.GetBytes(token)));
    }
}
