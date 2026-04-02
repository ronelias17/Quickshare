using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Quickshare.Models.DTOs.Groups;
using Quickshare.Services;

namespace Quickshare.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class GroupsController : ControllerBase
{
    private readonly IGroupService _groupService;

    public GroupsController(IGroupService groupService)
    {
        _groupService = groupService;
    }

    /// <summary>Retrieves all groups owned by the current user.</summary>
    [HttpGet]
    public async Task<IActionResult> GetGroups()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                    User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var groups = await _groupService.GetUserGroupsAsync(userId);
        return Ok(groups);
    }

    /// <summary>Creates or updates a distribution group.</summary>
    [HttpPut]
    public async Task<IActionResult> CreateOrUpdateGroup([FromBody] CreateGroupRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new { error = "Invalid request data." });
            }

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                        User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { error = "Invalid token" });
            }

            await _groupService.CreateOrUpdateGroupAsync(userId, request);

            return Ok(new
            {
                message = "Group saved successfully",
                groupName = request.GroupName
            });
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception)
        {
            return StatusCode(500, new { error = "Internal server error" });
        }
    }

    /// <summary>Deletes a distribution group by name.</summary>
    [HttpDelete("{name}")]
    public async Task<IActionResult> DeleteGroup(string name)
    {
        try
        {
            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                        User.FindFirst("sub")?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { error = "Invalid token" });
            }

            var success = await _groupService.DeleteGroupAsync(userId, name);

            if (!success)
            {
                return NotFound(new { error = "Group not found." });
            }

            return Ok(new { message = "Group deleted successfully." });
        }
        catch (Exception ex)
        {
            return StatusCode(500, new { error = "Failed to delete group. Ensure no active files are solely dependent on it.", detail = ex.Message });
        }
    }
}
