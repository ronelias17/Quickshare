using Quickshare.Models.DTOs.Files;

namespace Quickshare.Services;

public interface IFileService
{
    Task<UploadResponse> InitiateUploadAsync(UploadRequest request, string? userId, string? userName);
    Task<bool> CompleteUploadAsync(string fileId, Stream fileStream, string? userId);
    Task<FileMetadataResponse?> GetFileMetadataAsync(string fileId);
    Task<DownloadResponse?> GetDownloadUrlAsync(string fileId, string? pinCode);
    Task<Stream?> GetFileStreamAsync(string fileId, string? token);
    Task<UserFilesResponse> GetUserFilesAsync(string userId);
    Task<bool> DeleteFileAsync(string fileId, string userId);
    Task CleanupExpiredFilesAsync();
}
