using BCrypt.Net;
using Quickshare.DAL;
using Quickshare.Models.DTOs.Auth;
using Quickshare.Models.Entities;
using Quickshare.Models.Enums;

namespace Quickshare.Services;

public class AuthService : IAuthService
{
    private readonly UserDAL _userDAL;
    private readonly ITokenService _tokenService;
    private readonly IEmailService _emailService;

    public AuthService(UserDAL userDAL, ITokenService tokenService, IEmailService emailService)
    {
        _userDAL = userDAL;
        _tokenService = tokenService;
        _emailService = emailService;
    }

    public async Task<AuthResponse> RegisterAsync(RegisterRequest request)
    {
        try
        {
            if (await _userDAL.EmailExistsAsync(request.Email))
                return new AuthResponse { Success = false, Message = "User Already Exists, Please Login" };

            var verificationCode = GenerateVerificationCode();
            var user = new User
            {
                Id = Guid.NewGuid().ToString(),
                Email = request.Email.ToLower().Trim(),
                Name = request.Name.Trim(),
                PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.Password, workFactor: 12),
                UserType = UserType.REGISTERED,
                EmailVerified = false,
                VerificationCode = verificationCode,
                VerificationCodeExpires = DateTime.UtcNow.AddHours(24),
                IsActive = true
            };

            await _userDAL.InsertAsync(user);
            await _emailService.SendVerificationCodeAsync(user.Email, verificationCode, user.Name);

            return new AuthResponse { Success = true, Message = "Registration successful. Please verify your email.", RequiresVerification = true };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[REGISTER ERROR] {ex.GetType().Name}: {ex.Message}");
            return new AuthResponse { Success = false, Message = $"Registration failed: {ex.Message}" };
        }
    }

    public async Task<AuthResponse> VerifyEmailAsync(VerifyEmailRequest request)
    {
        try
        {
            var user = await _userDAL.GetByEmailAsync(request.Email);
            if (user == null) return new AuthResponse { Success = false, Message = "User not found." };
            if (user.EmailVerified) return new AuthResponse { Success = true, Message = "Email already verified." };
            if (user.VerificationCode != request.Code) return new AuthResponse { Success = false, Message = "Invalid verification code." };
            if (user.VerificationCodeExpires < DateTime.UtcNow) return new AuthResponse { Success = false, Message = "Verification code expired. Please request a new one." };

            user.EmailVerified = true;
            user.VerificationCode = null;
            user.VerificationCodeExpires = null;
            await _userDAL.UpdateAsync(user);
            await _emailService.SendWelcomeEmailAsync(user.Email, user.Name);

            return new AuthResponse { Success = true, Message = "Email verified successfully! You can now log in." };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[VERIFY ERROR] {ex.GetType().Name}: {ex.Message}");
            return new AuthResponse { Success = false, Message = $"Verification failed: {ex.Message}" };
        }
    }

    public async Task<AuthResponse> LoginAsync(LoginRequest request)
    {
        try
        {
            var user = await _userDAL.GetByEmailAsync(request.Email);
            if (user == null) return new AuthResponse { Success = false, Message = "Invalid email or password." };
            if (!user.EmailVerified) return new AuthResponse { Success = false, Message = "Please verify your email to continue.", RequiresVerification = true };
            if (!BCrypt.Net.BCrypt.Verify(request.Password, user.PasswordHash)) return new AuthResponse { Success = false, Message = "Invalid email or password." };

            var accessToken = _tokenService.GenerateAccessToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken();
            user.RefreshToken = refreshToken;
            user.RefreshTokenExpires = DateTime.UtcNow.AddDays(7);
            await _userDAL.UpdateAsync(user);

            return new AuthResponse
            {
                Success = true, Message = "Login successful",
                Token = accessToken, RefreshToken = refreshToken,
                User = MapUserDto(user)
            };
        }
        catch (Exception ex)
        {
            Console.WriteLine($"[LOGIN ERROR] {ex.GetType().Name}: {ex.Message}");
            return new AuthResponse { Success = false, Message = $"Login failed: {ex.Message}" };
        }
    }

    public async Task<AuthResponse> RefreshTokenAsync(string refreshToken)
    {
        try
        {
            var user = await _userDAL.GetByRefreshTokenAsync(refreshToken);
            if (user == null) return new AuthResponse { Success = false, Message = "Invalid refresh token." };
            if (user.RefreshTokenExpires == null || user.RefreshTokenExpires < DateTime.UtcNow) return new AuthResponse { Success = false, Message = "Refresh token expired. Please log in again." };
            if (!user.IsActive || !user.EmailVerified) return new AuthResponse { Success = false, Message = "User account is not active." };

            var newAccessToken = _tokenService.GenerateAccessToken(user);
            
            user.RefreshTokenExpires = DateTime.UtcNow.AddDays(7);
            await _userDAL.UpdateAsync(user);

            return new AuthResponse { Success = true, Message = "Token refreshed successfully", Token = newAccessToken, RefreshToken = user.RefreshToken, User = MapUserDto(user) };
        }
        catch (Exception)
        {
            return new AuthResponse { Success = false, Message = "Token refresh failed. Please try again." };
        }
    }

    public async Task ResendVerificationCodeAsync(string email)
    {
        var user = await _userDAL.GetByEmailAsync(email);
        if (user == null || user.EmailVerified) return;

        var verificationCode = GenerateVerificationCode();
        user.VerificationCode = verificationCode;
        user.VerificationCodeExpires = DateTime.UtcNow.AddHours(24);
        await _userDAL.UpdateAsync(user);
        await _emailService.SendVerificationCodeAsync(user.Email, verificationCode, user.Name);
    }
    
    public async Task<AuthResponse> LogoutAsync(string userId)
    {
        try
        {
            var user = await _userDAL.GetByIdAsync(userId);
            if (user == null) return new AuthResponse { Success = false, Message = "User not found." };
            
            user.RefreshToken = null;
            user.RefreshTokenExpires = null;
            await _userDAL.UpdateAsync(user);
            
            return new AuthResponse { Success = true, Message = "Logged out successfully." };
        }
        catch (Exception)
        {
            return new AuthResponse { Success = false, Message = "Logout failed. Please try again." };
        }
    }

    public async Task<AuthResponse> UpdateUserAsync(string userId, UpdateUserRequest request)
    {
        try
        {
            var user = await _userDAL.GetByIdAsync(userId);
            if (user == null) return new AuthResponse { Success = false, Message = "User not found." };

            if (!string.IsNullOrWhiteSpace(request.Name)) user.Name = request.Name.Trim();

            if (!string.IsNullOrWhiteSpace(request.Email) && !request.Email.Equals(user.Email, StringComparison.OrdinalIgnoreCase))
            {
                if (await _userDAL.EmailExistsAsync(request.Email)) return new AuthResponse { Success = false, Message = "Email is already in use." };
                user.Email = request.Email.ToLower().Trim();
                user.EmailVerified = false;
                var newCode = GenerateVerificationCode();
                user.VerificationCode = newCode;
                user.VerificationCodeExpires = DateTime.UtcNow.AddHours(24);
                await _emailService.SendVerificationCodeAsync(user.Email, newCode, user.Name);
            }

            await _userDAL.UpdateAsync(user);
            return new AuthResponse { Success = true, Message = "Profile updated successfully.", User = MapUserDto(user) };
        }
        catch (Exception)
        {
            return new AuthResponse { Success = false, Message = "Profile update failed. Please try again." };
        }
    }

    public async Task<AuthResponse> ChangePasswordAsync(string userId, ChangePasswordRequest request)
    {
        try
        {
            var user = await _userDAL.GetByIdAsync(userId);
            if (user == null) return new AuthResponse { Success = false, Message = "User not found." };
            if (!BCrypt.Net.BCrypt.Verify(request.CurrentPassword, user.PasswordHash)) return new AuthResponse { Success = false, Message = "Current password is incorrect." };

            user.PasswordHash = BCrypt.Net.BCrypt.HashPassword(request.NewPassword, workFactor: 12);
            user.RefreshToken = null;
            user.RefreshTokenExpires = null;
            await _userDAL.UpdateAsync(user);

            return new AuthResponse { Success = true, Message = "Password changed successfully. Please log in again." };
        }
        catch (Exception)
        {
            return new AuthResponse { Success = false, Message = "Password change failed. Please try again." };
        }
    }

    public async Task<AuthResponse> DeleteUserAsync(string userId)
    {
        try
        {
            var user = await _userDAL.GetByIdAsync(userId);
            if (user == null) return new AuthResponse { Success = false, Message = "User not found." };

            user.IsActive = false;
            user.Email = $"deleted_{user.Id}_{user.Email}";
            user.RefreshToken = null;
            user.RefreshTokenExpires = null;
            await _userDAL.UpdateAsync(user);

            return new AuthResponse { Success = true, Message = "Account deleted successfully." };
        }
        catch (Exception)
        {
            return new AuthResponse { Success = false, Message = "Account deletion failed. Please try again." };
        }
    }

    public async Task<UserDto?> GetUserByIdAsync(string userId)
    {
        try
        {
            var user = await _userDAL.GetByIdAsync(userId);
            if (user == null || !user.IsActive) return null;
            return MapUserDto(user);
        }
        catch (Exception) { return null; }
    }

    private static UserDto MapUserDto(User user) => new()
    {
        Id = user.Id,
        Email = user.Email,
        Name = user.Name,
        UserType = user.UserType.ToString(),
        IsAdmin = user.UserType == UserType.ADMIN
    };

    private static string GenerateVerificationCode() => new Random().Next(100000, 999999).ToString();
}
