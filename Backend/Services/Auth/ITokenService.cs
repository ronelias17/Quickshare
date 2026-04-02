using Quickshare.Models.Entities;

namespace Quickshare.Services;

public interface ITokenService
{
    string GenerateAccessToken(User user);
    string GenerateRefreshToken();
    string GeneratePasswordResetToken(User user);
    bool ValidateToken(string token);
}
