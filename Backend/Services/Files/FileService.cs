using Microsoft.Extensions.Caching.Memory;
using Quickshare.DAL;
using Quickshare.Models.DTOs.Files;
using Quickshare.Models.Entities;
using Quickshare.Models.Enums;
using Quickshare.Helpers;

namespace Quickshare.Services;

public class FileService : IFileService
{
    private readonly FileDAL _fileDAL;
    private readonly GroupDAL _groupDAL;
    private readonly StatsDAL _statsDAL;
    private readonly IStorageService _storageService;
    private readonly IConfiguration _configuration;
    private readonly IEmailService _emailService;
    private readonly IMemoryCache _memoryCache;

    public FileService(
        FileDAL fileDAL, GroupDAL groupDAL, StatsDAL statsDAL,
        IStorageService storageService, IConfiguration configuration,
        IEmailService emailService, IMemoryCache memoryCache)
    {
        _fileDAL = fileDAL;
        _groupDAL = groupDAL;
        _statsDAL = statsDAL;
        _storageService = storageService;
        _configuration = configuration;
        _emailService = emailService;
        _memoryCache = memoryCache;
    }

    public async Task<UploadResponse> InitiateUploadAsync(UploadRequest request, string? userId, string? userName)
    {
        var isAuthenticated = !string.IsNullOrEmpty(userId);

        var maxSize = _storageService.GetMaxFileSize(isAuthenticated);
        if (request.FileSize > maxSize)
            throw new InvalidOperationException($"File too large. Your limit is {maxSize / (1024 * 1024)}MB");

        var allowedLimits = _storageService.GetAllowedTimeLimits(isAuthenticated);
        if (!allowedLimits.ContainsKey(request.TimeLimit))
            throw new InvalidOperationException($"Invalid time limit. Allowed: {string.Join(", ", allowedLimits.Keys)}");

        // Generate unique file ID
        string fileId = "";
        for (int attempts = 0; attempts < 3; attempts++)
        {
            fileId = IdGenerator.GenerateSecureId();
            if (await _fileDAL.GetByIdAsync(fileId) == null) break;
            if (attempts == 2) throw new InvalidOperationException("Could not generate unique file ID");
        }

        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var durationSeconds = allowedLimits[request.TimeLimit];
        var expiresAt = now + durationSeconds;
        var ttl = DateTime.UtcNow.AddDays(isAuthenticated ? 30 : 2);

        int? groupId = null;
        if (!string.IsNullOrEmpty(request.GroupName) && isAuthenticated)
        {
            var group = await _groupDAL.GetByOwnerAndNameAsync(userId!, request.GroupName);
            if (group != null) groupId = group.Id;
        }

        var fileRecord = new FileRecord
        {
            Id = fileId, OwnerId = userId, Filename = request.Filename,
            FileSize = request.FileSize, FileType = request.FileType,
            StoragePath = _storageService.GetStoragePath(fileId, userId),
            Status = FileStatus.PENDING, UploadDate = now, FileExpiresAt = expiresAt,
            DownloadsMax = request.MaxDownloads, DownloadsCurrent = 0,
            PinCode = request.PinCode, DistributionGroupId = groupId, TTL = ttl
        };

        await _fileDAL.InsertAsync(fileRecord);

        var baseUrl = _configuration["ApiBaseUrl"] ?? "http://localhost:5000";
        return new UploadResponse { FileId = fileId, UploadUrl = $"{baseUrl}/api/Files/upload/stream/{fileId}", ExpiresAt = expiresAt };
    }

    public async Task<bool> CompleteUploadAsync(string fileId, Stream fileStream, string? userId)
    {
        var file = await _fileDAL.GetByIdWithOwnerAsync(fileId);
        if (file == null || file.Status != FileStatus.PENDING) return false;

        await _storageService.SaveFileAsync(fileId, file.OwnerId, fileStream, file.Filename);
        file.Status = FileStatus.ACTIVE;
        await _fileDAL.UpdateAsync(file);

        await _statsDAL.UpsertGlobalStatAsync(DateTime.UtcNow.Date, 1, 0, file.FileSize, 0);
        if (!string.IsNullOrEmpty(file.OwnerId))
            await _statsDAL.UpsertUserStatAsync(file.OwnerId, DateTime.UtcNow.Date, 1, 0, file.FileSize, 0);

        // Distribution email
        if (file.DistributionGroup != null)
        {
            var senderDisplay = file.Owner?.Name ?? file.Owner?.Email ?? "QuickShare User";
            var frontendUrl = _configuration["FrontendBaseUrl"] ?? "http://localhost:5173";
            var downloadLink = $"{frontendUrl}/#/download/{file.Id}";
            var pinIcon = string.IsNullOrEmpty(file.PinCode) ? "" : "🔒 ";
            var subject = $"{pinIcon}QuickShare: New File from {senderDisplay}";

            var members = new List<Models.DTOs.Groups.GroupMemberDto>();
            try { members = System.Text.Json.JsonSerializer.Deserialize<List<Models.DTOs.Groups.GroupMemberDto>>(file.DistributionGroup.Members, new System.Text.Json.JsonSerializerOptions { PropertyNameCaseInsensitive = true }) ?? new(); }
            catch { }

            var emailTasks = members
                .Where(m => !string.IsNullOrEmpty(m.Email))
                .Select(m => _emailService.SendDistributionEmailAsync(m.Email, subject, senderDisplay, file.Filename, downloadLink, file.PinCode, file.UploadDate, file.FileExpiresAt, file.TTL, file.DownloadsMax))
                .ToList();

            try { await Task.WhenAll(emailTasks); } catch (Exception ex) { Console.WriteLine($"Distribution Email Failed: {ex.Message}"); }
        }

        return true;
    }

    public async Task<FileMetadataResponse?> GetFileMetadataAsync(string fileId)
    {
        var file = await _fileDAL.GetByIdWithOwnerAsync(fileId);
        if (file == null || file.Status != FileStatus.ACTIVE) return null;

        return new FileMetadataResponse
        {
            Filename = file.Filename, FileSize = file.FileSize, UploadDate = file.UploadDate,
            FileExpiresAt = file.FileExpiresAt, DownloadsMax = file.DownloadsMax,
            DownloadsCurrent = file.DownloadsCurrent, FileType = file.FileType,
            OwnerId = file.OwnerId, OwnerName = file.Owner?.Name,
            IsPinLocked = !string.IsNullOrEmpty(file.PinCode)
        };
    }

    public async Task<DownloadResponse?> GetDownloadUrlAsync(string fileId, string? pinCode)
    {
        var file = await _fileDAL.GetByIdAsync(fileId);
        if (file == null || file.Status != FileStatus.ACTIVE) return null;

        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        if (file.FileExpiresAt < now) return null;

        if (!string.IsNullOrEmpty(file.PinCode) && (string.IsNullOrEmpty(pinCode) || pinCode.Trim() != file.PinCode.Trim()))
            return null;

        if (file.DownloadsMax != -1 && file.DownloadsCurrent >= file.DownloadsMax) return null;

        file.DownloadsCurrent++;
        await _fileDAL.UpdateAsync(file);

        await _statsDAL.UpsertGlobalStatAsync(DateTime.UtcNow.Date, 0, 1, 0, file.FileSize);
        
        if (!string.IsNullOrEmpty(file.OwnerId))
            await _statsDAL.UpsertUserStatAsync(file.OwnerId, DateTime.UtcNow.Date, 0, 1, 0, file.FileSize);

        var token = Guid.NewGuid().ToString("N");
        _memoryCache.Set($"dl_route_{token}", fileId, TimeSpan.FromSeconds(60));

        var baseUrl = _configuration["ApiBaseUrl"] ?? "http://localhost:5000";
        return new DownloadResponse { DownloadUrl = $"{baseUrl}/api/Files/download/stream/{fileId}?token={token}" };
    }

    public async Task<Stream?> GetFileStreamAsync(string fileId, string? token)
    {
        var file = await _fileDAL.GetByIdAsync(fileId);
        if (file == null || file.Status != FileStatus.ACTIVE) return null;

        if (string.IsNullOrEmpty(token) || !_memoryCache.TryGetValue($"dl_route_{token}", out string? cachedFileId) || cachedFileId != fileId)
            return null;

        _memoryCache.Remove($"dl_route_{token}");
        return await _storageService.GetFileAsync(fileId, file.OwnerId);
    }

    public async Task<UserFilesResponse> GetUserFilesAsync(string userId)
    {
        var files = await _fileDAL.GetByOwnerIdAsync(userId);
        var fileDtos = files.Select(f => new UserFileDto
        {
            FileId = f.Id, Filename = f.Filename, FileSize = f.FileSize,
            UploadDate = f.UploadDate, Status = f.Status.ToString(),
            DownloadsCurrent = f.DownloadsCurrent, DownloadsMax = f.DownloadsMax,
            FileExpiresAt = f.FileExpiresAt, DistributedGroup = f.DistributionGroup?.GroupName,
            PinCode = f.PinCode
        }).ToList();

        return new UserFilesResponse { UserId = userId, Count = fileDtos.Count, Files = fileDtos };
    }

    public async Task<bool> DeleteFileAsync(string fileId, string userId)
    {
        var file = await _fileDAL.GetByIdAsync(fileId);
        if (file == null || file.OwnerId != userId) return false;

        await _storageService.DeleteFileAsync(fileId, file.OwnerId);
        return await _fileDAL.DeleteAsync(fileId, userId);
    }

    public async Task CleanupExpiredFilesAsync()
    {
        var nowUnix = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        var nowDateTime = DateTime.UtcNow;

        var expiredFiles = await _fileDAL.GetExpiredFilesAsync(nowUnix);
        
        foreach (var file in expiredFiles)
        {
            try
            {
                // Stage 2: Database Registry Deletion (TTL passed)
                if (file.TTL < nowDateTime || file.CleanupAction == "DELETE_REGISTRY")
                {
                    // Ensure file is deleted from storage first (as a safety measure)
                    await _storageService.DeleteFileAsync(file.Id, file.OwnerId);
                    await _fileDAL.DeleteFromDBAsync(file.Id);
                    continue; // Done with this one
                }

                // Stage 1: Storage Cleanup (FileExpiresAt passed, but TTL hasn't)
                if (file.Status == FileStatus.ACTIVE && (file.FileExpiresAt < nowUnix || file.CleanupAction == "DELETE_FILE"))
                {
                    await _storageService.DeleteFileAsync(file.Id, file.OwnerId);
                    file.Status = FileStatus.EXPIRED;
                    await _fileDAL.UpdateAsync(file);
                }
            }
            catch (Exception ex)
            {
                // Log and continue to next file
                Console.WriteLine($"[CLEANUP ERROR] File {file.Id}: {ex.Message}");
            }
        }
    }
}
