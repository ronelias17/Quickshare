using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Security.Claims;
using Quickshare.Models.DTOs.Files;
using Quickshare.Services;

namespace Quickshare.Controllers;

[ApiController]
[Route("api/[controller]")]
public class FilesController : ControllerBase
{
    private readonly IFileService _fileService;

    public FilesController(IFileService fileService)
    {
        _fileService = fileService;
    }

    /// <summary>Initiates a public file upload request. </summary> 
    [HttpPost("upload")]
    [AllowAnonymous]
    public async Task<IActionResult> InitiateUpload([FromBody] UploadRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new { error = "Invalid request data." });
            }

            var response = await _fileService.InitiateUploadAsync(request, null, null);
            return Ok(response);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex) { Console.WriteLine($"[UPLOAD ERROR] {ex.GetType().Name}: {ex.Message}"); return StatusCode(500, new { error = ex.Message }); }
    }

    /// <summary>Initiates a file upload for registered users.</summary>
    [HttpPost("upload/user")]
    [Authorize]
    public async Task<IActionResult> InitiateUserUpload([FromBody] UploadRequest request)
    {
        try
        {
            if (!ModelState.IsValid)
            {
                return BadRequest(new { error = "Invalid request data." });
            }

            var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                        User.FindFirst("sub")?.Value;
            var userName = User.FindFirst("name")?.Value;

            if (string.IsNullOrEmpty(userId))
            {
                return Unauthorized(new { error = "Invalid token" });
            }

            var response = await _fileService.InitiateUploadAsync(request, userId, userName);
            return Ok(response);
        }
        catch (InvalidOperationException ex)
        {
            return BadRequest(new { error = ex.Message });
        }
        catch (Exception ex) { Console.WriteLine($"[UPLOAD ERROR] {ex.GetType().Name}: {ex.Message}"); return StatusCode(500, new { error = ex.Message }); }
    }

    /// <summary>Streams the actual file content to storage.</summary>
    [HttpPut("upload/stream/{fileId}")]
    [AllowAnonymous]
    [RequestSizeLimit(524288000)] // 500MB
    [RequestFormLimits(MultipartBodyLengthLimit = 524288000)] // 500MB
    public async Task<IActionResult> UploadFile(string fileId, IFormFile file)
    {
        try
        {
            if (file == null || file.Length == 0)
            {
                return BadRequest(new { error = "No file uploaded." });
            }

            using var stream = file.OpenReadStream();
            var success = await _fileService.CompleteUploadAsync(fileId, stream, null);

            if (!success)
            {
                return NotFound(new { error = "File record not found or already processed." });
            }

            return Ok(new { success = true, message = "File uploaded successfully." });
        }
        catch (Exception ex) { Console.WriteLine($"[UPLOAD ERROR] {ex.GetType().Name}: {ex.Message}"); return StatusCode(500, new { error = ex.Message }); }
    }

    /// <summary>Retrieves metadata for a specific file.</summary>
    [HttpGet("metadata/{fileId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetFileMetadata(string fileId)
    {
        var metadata = await _fileService.GetFileMetadataAsync(fileId);

        if (metadata == null)
        {
            return NotFound(new { error = "File not found." });
        }

        // Check if expired
        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        if (metadata.FileExpiresAt < now)
        {
            return StatusCode(410, new { error = "File has expired." });
        }

        return Ok(metadata);
    }

    /// <summary>Verifies PIN and returns a download link.</summary>
    [HttpPost("download/verify/{fileId}")]
    [AllowAnonymous]
    public async Task<IActionResult> GetDownloadUrl(string fileId, [FromBody] VerifyDownloadRequest request)
    {
        var pinCode = request.PinCode;

        // Fetch metadata first to give precise error messages
        var metadata = await _fileService.GetFileMetadataAsync(fileId);
        if (metadata == null)
            return NotFound(new { error = "File not found." });

        var now = DateTimeOffset.UtcNow.ToUnixTimeSeconds();
        if (metadata.FileExpiresAt < now)
            return StatusCode(410, new { error = "File has expired." });

        if (metadata.DownloadsMax != -1 && metadata.DownloadsCurrent >= metadata.DownloadsMax)
            return StatusCode(410, new { error = "Download limit reached." });

        if (metadata.IsPinLocked && string.IsNullOrEmpty(pinCode))
            return Unauthorized(new { error = "PIN code required.", pinRequired = true });

        var result = await _fileService.GetDownloadUrlAsync(fileId, pinCode);

        if (result == null)
            return Unauthorized(new { error = "Incorrect PIN code.", pinRequired = true });

        return Ok(result);
    }

    /// <summary>Streams the file content for downloading.</summary>
    [HttpGet("download/stream/{fileId}")]
    [AllowAnonymous]
    public async Task<IActionResult> DownloadFile(string fileId, [FromQuery] string? token = null)
    {

        var stream = await _fileService.GetFileStreamAsync(fileId, token);

        if (stream == null)
        {
            return NotFound(new { error = "File not found or access denied." });
        }

        // Get metadata for filename
        var metadata = await _fileService.GetFileMetadataAsync(fileId);
        var filename = metadata?.Filename ?? fileId;

        return File(stream, "application/octet-stream", filename);
    }

    /// <summary>Lists all files owned by the current user.</summary>
    [HttpGet("user")]
    [Authorize]
    public async Task<IActionResult> GetUserFiles()
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                    User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var files = await _fileService.GetUserFilesAsync(userId);
        return Ok(files);
    }

    /// <summary>Deletes a file owned by the current user.</summary>
    [HttpDelete("{fileId}")]
    [Authorize]
    public async Task<IActionResult> DeleteFile(string fileId)
    {
        var userId = User.FindFirst(ClaimTypes.NameIdentifier)?.Value ??
                    User.FindFirst("sub")?.Value;

        if (string.IsNullOrEmpty(userId))
        {
            return Unauthorized(new { error = "Invalid token" });
        }

        var success = await _fileService.DeleteFileAsync(fileId, userId);

        if (!success)
        {
            return NotFound(new { error = "File not found or you don't have permission." });
        }

        return Ok(new { message = "File deleted successfully.", fileId });
    }
}

