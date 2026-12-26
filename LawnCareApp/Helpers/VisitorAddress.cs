using System.Net;
using System.Net.Sockets;

namespace LawnCareApp.Helpers;

// Names the network a request came from, for counting sign-in tries.
public static class VisitorAddress
{
    public static string GroupOf(IPAddress? address)
    {
        if (address is null)
        {
            return "unknown";
        }

        // Servers often write an IPv4 address in the IPv6 format.
        if (address.IsIPv4MappedToIPv6)
        {
            address = address.MapToIPv4();
        }

        if (address.AddressFamily == AddressFamily.InterNetwork)
        {
            return address.ToString();
        }

        // One home gets a huge range of IPv6 addresses that share the first 8 bytes. Counting
        // each one separately would give a password guesser unlimited tries.
        return Convert.ToHexString(address.GetAddressBytes()[..8]);
    }
}
