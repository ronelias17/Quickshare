using Microsoft.Data.SqlClient;
using Quickshare.Models.Entities;

namespace Quickshare.DAL;

public class GroupDAL : DBServices
{
    public GroupDAL(IConfiguration config) : base(config) { }

    public async Task<IEnumerable<Group>> GetByOwnerAsync(string ownerId)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetGroupsByOwner", con, new() { { "@OwnerId", ownerId } });
        using var reader = await cmd.ExecuteReaderAsync();
        var groups = new List<Group>();
        while (await reader.ReadAsync()) groups.Add(MapGroup(reader));
        return groups;
    }

    public async Task<Group?> GetByOwnerAndNameAsync(string ownerId, string groupName)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetGroupByOwnerAndName", con, new()
        {
            { "@OwnerId", ownerId },
            { "@GroupName", groupName }
        });
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? MapGroup(reader) : null;
    }

    public async Task<int> CountByOwnerAsync(string ownerId)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_CountGroupsByOwner", con, new() { { "@OwnerId", ownerId } });
        var result = await cmd.ExecuteScalarAsync();
        return result == null ? 0 : Convert.ToInt32(result);
    }

    public async Task InsertAsync(Group group)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_InsertGroup", con, new()
        {
            { "@OwnerId", group.OwnerId },
            { "@GroupName", group.GroupName },
            { "@Members", group.Members },
            { "@UpdatedAt", group.UpdatedAt }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task UpdateAsync(Group group)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_UpdateGroup", con, new()
        {
            { "@OwnerId", group.OwnerId },
            { "@GroupName", group.GroupName },
            { "@Members", group.Members },
            { "@UpdatedAt", group.UpdatedAt }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<bool> DeleteAsync(string ownerId, string groupName)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_DeleteGroup", con, new()
        {
            { "@OwnerId", ownerId },
            { "@GroupName", groupName }
        });
        var rows = await cmd.ExecuteScalarAsync();
        return rows != null && Convert.ToInt32(rows) > 0;
    }

    private static Group MapGroup(SqlDataReader r) => new()
    {
        Id = (int)r["Id"],
        OwnerId = (string)r["OwnerId"],
        GroupName = (string)r["GroupName"],
        Members = (string)r["Members"],
        UpdatedAt = (long)r["UpdatedAt"]
    };
}
