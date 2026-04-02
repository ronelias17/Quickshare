namespace Quickshare.Models.DTOs.Files;

public class FileMetadataResponse
{
    public string Filename { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public long UploadDate { get; set; }
    public long FileExpiresAt { get; set; }
    public int DownloadsMax { get; set; }
    public int DownloadsCurrent { get; set; }
    public string FileType { get; set; } = string.Empty;
    public string? OwnerId { get; set; }
    public string? OwnerName { get; set; }
    public bool IsPinLocked { get; set; }
}
