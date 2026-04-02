namespace Quickshare.Models.DTOs.Files;

public class UserFilesResponse
{
    public string UserId { get; set; } = string.Empty;
    public int Count { get; set; }
    public List<UserFileDto> Files { get; set; } = new();
}
