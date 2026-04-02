using System.ComponentModel.DataAnnotations;

namespace Quickshare.Models.Entities;

public class DailyStat
{
    [Key]
    public DateTime Date { get; set; }

    [Required]
    public int DailyUploads { get; set; } = 0;

    [Required]
    public int DailyDownloads { get; set; } = 0;

    [Required]
    public long TotalUploadedBytes { get; set; } = 0;

    [Required]
    public long TotalDownloadedBytes { get; set; } = 0;
}
