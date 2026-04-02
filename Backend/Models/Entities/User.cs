using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Quickshare.Models.Enums;

namespace Quickshare.Models.Entities;

public class User
{
    [Key]
    [MaxLength(36)]
    public string Id { get; set; } = Guid.NewGuid().ToString();

    [Required]
    [MaxLength(255)]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [MaxLength(500)]
    public string PasswordHash { get; set; } = string.Empty;

    [Required]
    public UserType UserType { get; set; } = UserType.FREE;

    [Required]
    public bool EmailVerified { get; set; } = false;

    [MaxLength(10)]
    public string? VerificationCode { get; set; }

    public DateTime? VerificationCodeExpires { get; set; }

    [Required]
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    public bool IsActive { get; set; } = true;

    // Refresh token fields
    [MaxLength(500)]
    public string? RefreshToken { get; set; }

    public DateTime? RefreshTokenExpires { get; set; }

    // Navigation properties
    public ICollection<FileRecord> Files { get; set; } = new List<FileRecord>();
    public ICollection<Group> Groups { get; set; } = new List<Group>();
    public ICollection<UserDailyStat> DailyStats { get; set; } = new List<UserDailyStat>();
}
