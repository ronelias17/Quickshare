using System.Text.Json;
using Quickshare.DAL;
using Quickshare.Models.DTOs.Groups;
using Quickshare.Models.Entities;

namespace Quickshare.Services;

public class GroupService : IGroupService
{
    private readonly GroupDAL _groupDAL;
    private const int MaxGroupsPerUser = 5;

    public GroupService(GroupDAL groupDAL)
    {
        _groupDAL = groupDAL;
    }

    public async Task<GroupsResponse> GetUserGroupsAsync(string userId)
    {
        var groups = await _groupDAL.GetByOwnerAsync(userId);

        var groupDtos = groups.Select(g => new GroupDto
        {
            GroupName = g.GroupName,
            Members = JsonSerializer.Deserialize<List<GroupMemberDto>>(g.Members, new JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new(),
            UpdatedAt = g.UpdatedAt
        }).ToList();

        return new GroupsResponse { Count = groupDtos.Count, Groups = groupDtos };
    }

    public async Task<bool> CreateOrUpdateGroupAsync(string userId, CreateGroupRequest request)
    {
        var existingGroup = await _groupDAL.GetByOwnerAndNameAsync(userId, request.GroupName);
        var membersJson = JsonSerializer.Serialize(request.Members.Select(m => new { name = m.Name.Trim(), email = m.Email.Trim().ToLower() }));

        if (existingGroup == null)
        {
            var count = await _groupDAL.CountByOwnerAsync(userId);
            if (count >= MaxGroupsPerUser)
                throw new InvalidOperationException($"Limit reached. You cannot create more than {MaxGroupsPerUser} groups.");

            await _groupDAL.InsertAsync(new Group
            {
                OwnerId = userId,
                GroupName = request.GroupName.Trim(),
                Members = membersJson,
                UpdatedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds()
            });
        }
        else
        {
            existingGroup.Members = membersJson;
            existingGroup.UpdatedAt = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
            await _groupDAL.UpdateAsync(existingGroup);
        }

        return true;
    }

    public async Task<bool> DeleteGroupAsync(string userId, string groupName)
    {
        return await _groupDAL.DeleteAsync(userId, groupName);
    }
}
