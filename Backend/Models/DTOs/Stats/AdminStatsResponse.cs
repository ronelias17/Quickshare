namespace Quickshare.Models.DTOs.Stats;

public class AdminStatsResponse
{
    public List<DailyStatDto> History { get; set; } = new();
}

public class DailyStatDto
{
    public string Date { get; set; } = string.Empty;
    public int DailyUploads { get; set; }
    public int DailyDownloads { get; set; }
    public long TotalUploadedBytes { get; set; }
    public long TotalDownloadedBytes { get; set; }
}
