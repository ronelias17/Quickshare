namespace Quickshare.Models.DTOs.Groups;

public class GroupDto
{
    public string GroupName { get; set; } = string.Empty;
    public List<GroupMemberDto> Members { get; set; } = new();
    public long UpdatedAt { get; set; }
}
