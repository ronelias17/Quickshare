using Microsoft.Data.SqlClient;
using Quickshare.Models.Entities;
using Quickshare.Models.Enums;

namespace Quickshare.DAL;

public class FileDAL : DBServices
{
    public FileDAL(IConfiguration config) : base(config) { }

    public async Task<FileRecord?> GetByIdAsync(string id)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetFileById", con, new() { { "@Id", id } });
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? MapFile(reader) : null;
    }

    public async Task<FileRecord?> GetByIdWithOwnerAsync(string id)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetFileByIdWithOwner", con, new() { { "@Id", id } });
        using var reader = await cmd.ExecuteReaderAsync();
        if (!await reader.ReadAsync()) return null;

        var file = MapFile(reader);

        if (reader["OwnerName"] != DBNull.Value)
        {
            file.Owner = new User
            {
                Id = file.OwnerId ?? "",
                Name = (string)reader["OwnerName"],
                Email = reader["OwnerEmail"] as string ?? ""
            };
        }
        if (reader["GroupName"] != DBNull.Value)
        {
            file.DistributionGroup = new Group
            {
                Id = file.DistributionGroupId ?? 0,
                GroupName = (string)reader["GroupName"],
                Members = reader["GroupMembers"] as string ?? "[]"
            };
        }
        return file;
    }

    public async Task<IEnumerable<FileRecord>> GetByOwnerIdAsync(string ownerId)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetFilesByOwner", con, new() { { "@OwnerId", ownerId } });
        using var reader = await cmd.ExecuteReaderAsync();
        var files = new List<FileRecord>();
        while (await reader.ReadAsync())
        {
            var file = MapFile(reader);
            if (reader["GroupName"] != DBNull.Value)
                file.DistributionGroup = new Group { GroupName = (string)reader["GroupName"], OwnerId = ownerId };
            files.Add(file);
        }
        return files;
    }

    public async Task<IEnumerable<FileRecord>> GetExpiredFilesAsync(long currentUnixTime)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetExpiredFiles", con, new() { { "@CurrentUnixTime", currentUnixTime } });
        using var reader = await cmd.ExecuteReaderAsync();
        var files = new List<FileRecord>();
        while (await reader.ReadAsync())
        {
            var file = MapFile(reader);
            if (reader["CleanupAction"] != DBNull.Value)
                file.CleanupAction = (string)reader["CleanupAction"];
            files.Add(file);
        }
        return files;
    }

    public async Task InsertAsync(FileRecord file)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_InsertFile", con, new()
        {
            { "@Id", file.Id },
            { "@OwnerId", (object?)file.OwnerId ?? DBNull.Value },
            { "@Filename", file.Filename },
            { "@FileSize", file.FileSize },
            { "@FileType", file.FileType },
            { "@StoragePath", file.StoragePath },
            { "@Status", file.Status.ToString() },
            { "@UploadDate", file.UploadDate },
            { "@FileExpiresAt", file.FileExpiresAt },
            { "@DownloadsMax", file.DownloadsMax },
            { "@DownloadsCurrent", file.DownloadsCurrent },
            { "@PinCode", (object?)file.PinCode ?? DBNull.Value },
            { "@DistributionGroupId", (object?)file.DistributionGroupId ?? DBNull.Value },
            { "@TTL", file.TTL }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task UpdateAsync(FileRecord file)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_UpdateFile", con, new()
        {
            { "@Id", file.Id },
            { "@Status", file.Status.ToString() },
            { "@DownloadsCurrent", file.DownloadsCurrent }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task<bool> DeleteAsync(string fileId, string userId)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_DeleteFile", con, new()
        {
            { "@Id", fileId },
            { "@OwnerId", userId }
        });
        var rows = await cmd.ExecuteScalarAsync();
        return rows != null && Convert.ToInt32(rows) > 0;
    }

    public async Task DeleteFromDBAsync(string fileId)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_DeleteFileFromDB", con, new() { { "@Id", fileId } });
        await cmd.ExecuteNonQueryAsync();
    }

    private static FileRecord MapFile(SqlDataReader r) => new()
    {
        Id = (string)r["Id"],
        OwnerId = r["OwnerId"] as string,
        Filename = (string)r["Filename"],
        FileSize = (long)r["FileSize"],
        FileType = (string)r["FileType"],
        StoragePath = (string)r["StoragePath"],
        Status = Enum.Parse<FileStatus>((string)r["Status"]),
        UploadDate = (long)r["UploadDate"],
        FileExpiresAt = (long)r["FileExpiresAt"],
        DownloadsMax = (int)r["DownloadsMax"],
        DownloadsCurrent = (int)r["DownloadsCurrent"],
        PinCode = r["PinCode"] as string,
        DistributionGroupId = r["DistributionGroupId"] == DBNull.Value ? null : (int?)Convert.ToInt32(r["DistributionGroupId"]),
        TTL = (DateTime)r["TTL"]
    };
}
