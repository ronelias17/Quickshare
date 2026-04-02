using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace Quickshare.Models.Entities;

public class Group
{
    [Key]
    public int Id { get; set; }

    [Required]
    [MaxLength(36)]
    public string OwnerId { get; set; } = string.Empty;

    [ForeignKey("OwnerId")]
    public User Owner { get; set; } = null!;

    [Required]
    [MaxLength(255)]
    public string GroupName { get; set; } = string.Empty;

    [Required]
    public string Members { get; set; } = "[]"; // JSON array of emails

    [Required]
    public long UpdatedAt { get; set; }

    // Navigation properties
    public ICollection<FileRecord> Files { get; set; } = new List<FileRecord>();
}
