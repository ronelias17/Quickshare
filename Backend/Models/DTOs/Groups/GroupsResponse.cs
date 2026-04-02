namespace Quickshare.Models.DTOs.Groups;

public class GroupsResponse
{
    public int Count { get; set; }
    public List<GroupDto> Groups { get; set; } = new();
}
