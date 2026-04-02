using System.ComponentModel.DataAnnotations;

namespace Quickshare.Models.DTOs.Auth;

public class RefreshTokenRequest
{
    [Required]
    public string RefreshToken { get; set; } = string.Empty;
}
