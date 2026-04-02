namespace Quickshare.Services;

public class StorageService : IStorageService
{
    private readonly IConfiguration _configuration;
    private readonly string _storageBasePath;

    // Tier configuration
    private static readonly Dictionary<string, int> FreeTimeLimits = new()
    {
        ["10m"] = 600,
        ["30m"] = 1800,
        ["1h"] = 3600
    };

    private static readonly Dictionary<string, int> RegisteredTimeLimits = new()
    {
        ["10m"] = 600,
        ["30m"] = 1800,
        ["1h"] = 3600,
        ["4h"] = 14400,
        ["12h"] = 43200,
        ["24h"] = 86400
    };

    public StorageService(IConfiguration configuration)
    {
        _configuration = configuration;
        _storageBasePath = configuration["Storage:BasePath"] ?? Path.Combine(Directory.GetCurrentDirectory(), "storage");

        // Ensure storage directories exist
        EnsureDirectoryExists(Path.Combine(_storageBasePath, "public"));
        EnsureDirectoryExists(Path.Combine(_storageBasePath, "users"));
    }

    public async Task SaveFileAsync(string fileId, string? userId, Stream fileStream, string fileName)
    {
        var directoryPath = GetDirectoryPath(fileId, userId);
        EnsureDirectoryExists(directoryPath);

        var filePath = Path.Combine(directoryPath, fileName);

        using (var fileStream2 = new FileStream(filePath, FileMode.Create, FileAccess.Write))
        {
            await fileStream.CopyToAsync(fileStream2);
        }
    }

    public Task<Stream?> GetFileAsync(string fileId, string? userId)
    {
        var directoryPath = GetDirectoryPath(fileId, userId);
        var directoryInfo = new DirectoryInfo(directoryPath);

        if (!directoryInfo.Exists)
        {
            return Task.FromResult<Stream?>(null);
        }

        // Find the file in the directory (should be only one)
        var files = directoryInfo.GetFiles();
        if (files.Length == 0)
        {
            return Task.FromResult<Stream?>(null);
        }

        var filePath = files[0].FullName;
        var stream = new FileStream(filePath, FileMode.Open, FileAccess.Read, FileShare.Read, bufferSize: 4096, useAsync: true);
        return Task.FromResult<Stream?>(stream);
    }

    public Task DeleteFileAsync(string fileId, string? userId)
    {
        var directoryPath = GetDirectoryPath(fileId, userId);

        if (Directory.Exists(directoryPath))
        {
            try
            {
                Directory.Delete(directoryPath, recursive: true);
            }
            catch (Exception)
            {
                // Ignore cleanup errors
            }
        }

        return Task.CompletedTask;
    }

    public Task<bool> FileExistsAsync(string fileId, string? userId)
    {
        var directoryPath = GetDirectoryPath(fileId, userId);
        var directoryInfo = new DirectoryInfo(directoryPath);

        if (!directoryInfo.Exists)
        {
            return Task.FromResult(false);
        }

        var files = directoryInfo.GetFiles();
        return Task.FromResult(files.Length > 0);
    }

    public string GetStoragePath(string fileId, string? userId)
    {
        return GetDirectoryPath(fileId, userId);
    }

    public long GetMaxFileSize(bool isAuthenticated)
    {
        return isAuthenticated ? 500 * 1024 * 1024 : 50 * 1024 * 1024; // 500MB or 50MB
    }

    public Dictionary<string, int> GetAllowedTimeLimits(bool isAuthenticated)
    {
        return isAuthenticated ? RegisteredTimeLimits : FreeTimeLimits;
    }

    private string GetDirectoryPath(string fileId, string? userId)
    {
        if (string.IsNullOrEmpty(userId))
        {
            return Path.Combine(_storageBasePath, "public", fileId);
        }

        return Path.Combine(_storageBasePath, "users", userId, fileId);
    }

    private void EnsureDirectoryExists(string path)
    {
        if (!Directory.Exists(path))
        {
            Directory.CreateDirectory(path);
        }
    }
}
