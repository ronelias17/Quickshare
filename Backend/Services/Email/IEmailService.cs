namespace Quickshare.Services;

public interface IEmailService
{
    Task SendVerificationCodeAsync(string toEmail, string code, string name);
    Task SendWelcomeEmailAsync(string toEmail, string name);
    Task SendDistributionEmailAsync(string toEmail, string subject, string senderDisplay, string filename, string downloadLink, string? pinCode, long uploadDate, long expiresAt, DateTime ttlTimestamp, int maxDownloads);
}
