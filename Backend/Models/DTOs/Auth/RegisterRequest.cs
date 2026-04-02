using System.ComponentModel.DataAnnotations;

namespace Quickshare.Models.DTOs.Auth;

public class RegisterRequest
{
    [Required]
    [MaxLength(255)]
    [RegularExpression(@"^[A-Za-z\s]+$", ErrorMessage = "Name can only contain letters and spaces.")]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(8)]
    public string Password { get; set; } = string.Empty;
}
