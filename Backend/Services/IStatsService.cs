using Quickshare.Models.DTOs.Stats;

namespace Quickshare.Services;

public interface IStatsService
{
    Task<UserStatsResponse> GetUserStatsAsync(string userId);
    Task<AdminStatsResponse> GetAdminStatsAsync();
}
