using Microsoft.Data.SqlClient;
using Quickshare.Models.Entities;
using Quickshare.Models.DTOs.Stats;

namespace Quickshare.DAL;

public class StatsDAL : DBServices
{
    public StatsDAL(IConfiguration config) : base(config) { }

    public async Task<IEnumerable<DailyStat>> GetGlobalStatsAsync(DateTime fromDate)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetGlobalDailyStats", con, new()
        {
            { "@FromDate", fromDate.ToString("yyyy-MM-dd") }
        });
        using var reader = await cmd.ExecuteReaderAsync();
        var stats = new List<DailyStat>();
        while (await reader.ReadAsync())
        {
            stats.Add(new DailyStat
            {
                Date = (DateTime)reader["Date"],
                DailyUploads = (int)reader["DailyUploads"],
                DailyDownloads = (int)reader["DailyDownloads"],
                TotalUploadedBytes = (long)reader["TotalUploadedBytes"],
                TotalDownloadedBytes = (long)reader["TotalDownloadedBytes"]
            });
        }
        return stats;
    }

    public async Task UpsertGlobalStatAsync(DateTime date, int uploadDelta, int downloadDelta, long uploadBytesDelta, long downloadBytesDelta)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_UpsertGlobalDailyStat", con, new()
        {
            { "@Date", date.ToString("yyyy-MM-dd") },
            { "@UploadDelta", uploadDelta },
            { "@DownloadDelta", downloadDelta },
            { "@UploadBytesDelta", uploadBytesDelta },
            { "@DownloadBytesDelta", downloadBytesDelta }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<IEnumerable<UserDailyStat>> GetUserStatsAsync(string userId, DateTime fromDate)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetUserDailyStats", con, new()
        {
            { "@UserId", userId },
            { "@FromDate", fromDate.ToString("yyyy-MM-dd") }
        });
        using var reader = await cmd.ExecuteReaderAsync();
        var stats = new List<UserDailyStat>();
        while (await reader.ReadAsync())
        {
            stats.Add(new UserDailyStat
            {
                Id = (int)reader["Id"],
                UserId = (string)reader["UserId"],
                Date = (DateTime)reader["Date"],
                DailyUploads = (int)reader["DailyUploads"],
                DailyDownloads = (int)reader["DailyDownloads"],
                TotalUploadedBytes = (long)reader["TotalUploadedBytes"],
                TotalDownloadedBytes = (long)reader["TotalDownloadedBytes"]
            });
        }
        return stats;
    }

    public async Task UpsertUserStatAsync(string userId, DateTime date, int uploadDelta, int downloadDelta, long uploadBytesDelta, long downloadBytesDelta)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_UpsertUserDailyStat", con, new()
        {
            { "@UserId", userId },
            { "@Date", date.ToString("yyyy-MM-dd") },
            { "@UploadDelta", uploadDelta },
            { "@DownloadDelta", downloadDelta },
            { "@UploadBytesDelta", uploadBytesDelta },
            { "@DownloadBytesDelta", downloadBytesDelta }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<LifetimeStats> GetUserLifetimeStatsAsync(string userId)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetLifetimeUserStats", con, new()
        {
            { "@UserId", userId }
        });
        using var reader = await cmd.ExecuteReaderAsync();
        if (await reader.ReadAsync())
        {
            return new LifetimeStats
            {
                TotalUploads = (int)reader["TotalUploads"],
                TotalDownloads = (int)reader["TotalDownloads"],
                TotalUploadTraffic = (long)reader["TotalUploadTraffic"],
                TotalDownloadTraffic = (long)reader["TotalDownloadTraffic"]
            };
        }
        return new LifetimeStats();
    }
}
