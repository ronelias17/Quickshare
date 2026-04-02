using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Quickshare.Models.DTOs.Stats;
using Quickshare.Services;

namespace Quickshare.Controllers;

[ApiController]
[Route("api/[controller]")]
public class StatsController : ControllerBase
{
    private readonly IStatsService _statsService;

    public StatsController(IStatsService statsService)
    {
        _statsService = statsService;
    }

    /// <summary>Retrieves statistics for the current user.</summary>
    [HttpGet("user")]
    [Authorize]
    public async Task<IActionResult> GetUserStats()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                    User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var stats = await _statsService.GetUserStatsAsync(userId);
        return Ok(stats);
    }

    /// <summary>Retrieves global application statistics for administrators.</summary>
    [HttpGet("admin")]
    [Authorize]
    public async Task<IActionResult> GetAdminStats()
    {
        // Check if user is admin
        var userType = User.FindFirst("userType")?.Value;
        if (userType != "ADMIN")
        {
            return Forbid();
        }

        var stats = await _statsService.GetAdminStatsAsync();
        return Ok(stats);
    }
}
