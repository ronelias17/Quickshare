using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Quickshare.Models.Entities;

public class UserDailyStat
{
    [Required]
    [MaxLength(36)]
    public string UserId { get; set; } = string.Empty;

    [ForeignKey("UserId")]
    public User User { get; set; } = null!;

    [Required]
    public DateTime Date { get; set; }

    [Required]
    public int DailyUploads { get; set; } = 0;

    [Required]
    public int DailyDownloads { get; set; } = 0;

    [Required]
    public long TotalUploadedBytes { get; set; } = 0;

    [Required]
    public long TotalDownloadedBytes { get; set; } = 0;

    [Key]
    public int Id { get; set; }
}
