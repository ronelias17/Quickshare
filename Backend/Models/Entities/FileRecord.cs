using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using Quickshare.Models.Enums;

namespace Quickshare.Models.Entities;

public class FileRecord
{
    [Key]
    [MaxLength(8)]
    public string Id { get; set; } = string.Empty;

    [MaxLength(36)]
    public string? OwnerId { get; set; }

    [ForeignKey("OwnerId")]
    public User? Owner { get; set; }

    [Required]
    [MaxLength(500)]
    public string Filename { get; set; } = string.Empty;

    [Required]
    public long FileSize { get; set; }

    [Required]
    [MaxLength(255)]
    public string FileType { get; set; } = string.Empty;

    [Required]
    [MaxLength(1000)]
    public string StoragePath { get; set; } = string.Empty;

    [Required]
    public FileStatus Status { get; set; } = FileStatus.PENDING;

    [Required]
    public long UploadDate { get; set; }

    [Required]
    public long FileExpiresAt { get; set; }

    [Required]
    public int DownloadsMax { get; set; } = 1;

    [Required]
    public int DownloadsCurrent { get; set; } = 0;

    [MaxLength(10)]
    public string? PinCode { get; set; }

    public int? DistributionGroupId { get; set; }

    [ForeignKey("DistributionGroupId")]
    public Group? DistributionGroup { get; set; }

    [Required]
    public DateTime TTL { get; set; }

    [NotMapped]
    public string? CleanupAction { get; set; }
}
