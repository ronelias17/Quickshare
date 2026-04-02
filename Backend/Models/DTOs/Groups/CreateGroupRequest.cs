using System.ComponentModel.DataAnnotations;

namespace Quickshare.Models.DTOs.Groups;

public class CreateGroupRequest
{
    [Required]
    [MaxLength(255)]
    [RegularExpression(@"^[a-zA-Z0-9\s]+$", ErrorMessage = "Group name can only contain letters, numbers, and spaces.")]
    public string GroupName { get; set; } = string.Empty;

    [Required]
    public List<GroupMemberDto> Members { get; set; } = new();
}
