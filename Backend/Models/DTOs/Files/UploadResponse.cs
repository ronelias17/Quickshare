namespace Quickshare.Models.DTOs.Files;

public class UploadResponse
{
    public string FileId { get; set; } = string.Empty;
    public string UploadUrl { get; set; } = string.Empty;
    public long ExpiresAt { get; set; }
}
