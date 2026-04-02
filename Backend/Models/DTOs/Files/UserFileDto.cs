namespace Quickshare.Models.DTOs.Files;

public class UserFileDto
{
    public string FileId { get; set; } = string.Empty;
    public string Filename { get; set; } = string.Empty;
    public long FileSize { get; set; }
    public long UploadDate { get; set; }
    public string Status { get; set; } = string.Empty;
    public int DownloadsCurrent { get; set; }
    public int DownloadsMax { get; set; }
    public long? FileExpiresAt { get; set; }
    public string? DistributedGroup { get; set; }
    public string? PinCode { get; set; }
}
