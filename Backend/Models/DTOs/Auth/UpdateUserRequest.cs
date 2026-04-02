namespace Quickshare.Models.DTOs.Auth;

public class UpdateUserRequest
{
    public string? Name { get; set; }
    public string? Email { get; set; }
}

public class ChangePasswordRequest
{
    public string CurrentPassword { get; set; } = string.Empty;
    public string NewPassword { get; set; } = string.Empty;
}
