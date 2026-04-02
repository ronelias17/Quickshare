using Quickshare.Models.DTOs.Groups;

namespace Quickshare.Services;

public interface IGroupService
{
    Task<GroupsResponse> GetUserGroupsAsync(string userId);
    Task<bool> CreateOrUpdateGroupAsync(string userId, CreateGroupRequest request);
    Task<bool> DeleteGroupAsync(string userId, string groupName);
}
