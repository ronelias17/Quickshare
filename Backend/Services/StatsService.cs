using Quickshare.DAL;
using Quickshare.Models.DTOs.Stats;

namespace Quickshare.Services;

public class StatsService : IStatsService
{
    private readonly StatsDAL _statsDAL;
    private readonly FileDAL _fileDAL;

    public StatsService(StatsDAL statsDAL, FileDAL fileDAL)
    {
        _statsDAL = statsDAL;
        _fileDAL = fileDAL;
    }

    public async Task<UserStatsResponse> GetUserStatsAsync(string userId)
    {
        var dates = Enumerable.Range(0, 7)
            .Select(i => DateTime.UtcNow.Date.AddDays(-i))
            .Reverse().ToList();

        var userStats = await _statsDAL.GetUserStatsAsync(userId, dates.First());
        var statsByDate = userStats.ToDictionary(s => s.Date.Date, s => s);

        var history = new List<DailyHistory>();
        var totalUploads = 0;
        var totalUploadTraffic = 0L;

        foreach (var date in dates)
        {
            if (statsByDate.TryGetValue(date, out var stat))
            {
                history.Add(new DailyHistory 
                { 
                    Date = date.ToString("yyyy-MM-dd"), 
                    DailyUploads = stat.DailyUploads, 
                    DailyDownloads = stat.DailyDownloads, 
                    TotalUploadedBytes = stat.TotalUploadedBytes, 
                    TotalDownloadedBytes = stat.TotalDownloadedBytes 
                });
                totalUploads += stat.DailyUploads;
                totalUploadTraffic += stat.TotalUploadedBytes;
            }
            else
            {
                history.Add(new DailyHistory { Date = date.ToString("yyyy-MM-dd"), DailyUploads = 0, DailyDownloads = 0, TotalUploadedBytes = 0, TotalDownloadedBytes = 0 });
            }
        }

        var lifetime = await _statsDAL.GetUserLifetimeStatsAsync(userId);
        
        return new UserStatsResponse
        {
            Lifetime = lifetime,
            History = history
        };
    }

    public async Task<AdminStatsResponse> GetAdminStatsAsync()
    {
        var dates = Enumerable.Range(0, 7)
            .Select(i => DateTime.UtcNow.Date.AddDays(-i))
            .Reverse().ToList();

        var globalStats = await _statsDAL.GetGlobalStatsAsync(dates.First());
        var statsByDate = globalStats.ToDictionary(s => s.Date.Date, s => s);

        var history = new List<DailyStatDto>();
        foreach (var date in dates)
        {
            if (statsByDate.TryGetValue(date, out var stat))
                history.Add(new DailyStatDto { Date = date.ToString("yyyy-MM-dd"), DailyUploads = stat.DailyUploads, DailyDownloads = stat.DailyDownloads, TotalUploadedBytes = stat.TotalUploadedBytes, TotalDownloadedBytes = stat.TotalDownloadedBytes });
            else
                history.Add(new DailyStatDto { Date = date.ToString("yyyy-MM-dd"), DailyUploads = 0, DailyDownloads = 0, TotalUploadedBytes = 0, TotalDownloadedBytes = 0 });
        }

        return new AdminStatsResponse { History = history };
    }
}
