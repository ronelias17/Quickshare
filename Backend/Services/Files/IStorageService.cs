namespace Quickshare.Services;

public interface IStorageService
{
    Task SaveFileAsync(string fileId, string? userId, Stream fileStream, string fileName);
    Task<Stream?> GetFileAsync(string fileId, string? userId);
    Task DeleteFileAsync(string fileId, string? userId);
    Task<bool> FileExistsAsync(string fileId, string? userId);
    string GetStoragePath(string fileId, string? userId);
    long GetMaxFileSize(bool isAuthenticated);
    Dictionary<string, int> GetAllowedTimeLimits(bool isAuthenticated);
}
