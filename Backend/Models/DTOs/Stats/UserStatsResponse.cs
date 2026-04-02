namespace Quickshare.Models.DTOs.Stats;

public class UserStatsResponse
{
    public LifetimeStats Lifetime { get; set; } = new();
    public List<DailyHistory> History { get; set; } = new();
}

public class LifetimeStats
{
    public int TotalUploads { get; set; }
    public int TotalDownloads { get; set; }
    public long TotalUploadTraffic { get; set; }
    public long TotalDownloadTraffic { get; set; }
}

public class DailyHistory
{
    public string Date { get; set; } = string.Empty;
    public int DailyUploads { get; set; }
    public int DailyDownloads { get; set; }
    public long TotalUploadedBytes { get; set; }
    public long TotalDownloadedBytes { get; set; }
}
