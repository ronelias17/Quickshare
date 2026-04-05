using Quickshare.Models.DTOs.Auth;

namespace Quickshare.Services;

public interface IAuthService
{
    Task<AuthResponse> RegisterAsync(RegisterRequest request);
    Task<AuthResponse> VerifyEmailAsync(VerifyEmailRequest request);
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<AuthResponse> RefreshTokenAsync(string refreshToken);
    Task<AuthResponse> LogoutAsync(string userId);
    Task ResendVerificationCodeAsync(string email);

    // User management
    Task<AuthResponse> UpdateUserAsync(string userId, UpdateUserRequest request);
    Task<AuthResponse> ChangePasswordAsync(string userId, ChangePasswordRequest request);
    Task<AuthResponse> DeleteUserAsync(string userId);
    Task<UserDto?> GetUserByIdAsync(string userId);
}
