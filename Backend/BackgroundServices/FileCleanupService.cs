using Quickshare.Services;

namespace Quickshare.BackgroundServices;

public class FileCleanupService : BackgroundService
{
    private readonly IServiceScopeFactory _scopeFactory;
    private readonly ILogger<FileCleanupService> _logger;

    public FileCleanupService(IServiceScopeFactory scopeFactory, ILogger<FileCleanupService> logger)
    {
        _scopeFactory = scopeFactory;
        _logger = logger;
    }

    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        _logger.LogInformation("File Cleanup Background Service is starting.");

        // Initial delay to let the system stabilize
        await Task.Delay(TimeSpan.FromSeconds(30), stoppingToken);

        using PeriodicTimer timer = new PeriodicTimer(TimeSpan.FromMinutes(30));

        try
        {
            // Initial run immediately after the small startup delay
            await DoCleanupAsync();

            while (await timer.WaitForNextTickAsync(stoppingToken))
            {
                await DoCleanupAsync();
            }
        }
        catch (OperationCanceledException)
        {
            _logger.LogInformation("File Cleanup Background Service is stopping.");
        }
    }

    private async Task DoCleanupAsync()
    {
        _logger.LogInformation("Starting expired file cleanup cycle...");
        try
        {
            using (var scope = _scopeFactory.CreateScope())
            {
                var fileService = scope.ServiceProvider.GetRequiredService<IFileService>();
                await fileService.CleanupExpiredFilesAsync();
            }
            _logger.LogInformation("Cleanup cycle finished successfully.");
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Error occurred during file cleanup cycle.");
        }
    }
}
