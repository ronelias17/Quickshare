using System.ComponentModel.DataAnnotations;

namespace Quickshare.Models.DTOs.Files;

public class UploadRequest
{
    [Required]
    [MaxLength(500)]
    public string Filename { get; set; } = string.Empty;

    [Required]
    [MaxLength(255)]
    public string FileType { get; set; } = string.Empty;

    [Required]
    public long FileSize { get; set; }

    [Required]
    [MaxLength(10)]
    public string TimeLimit { get; set; } = "1h";

    public int MaxDownloads { get; set; } = 1;

    [MaxLength(10)]
    public string? PinCode { get; set; }

    [MaxLength(255)]
    public string? GroupName { get; set; }
}
