using System.Net;
using System.Net.Mail;

namespace Quickshare.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _configuration;

    public EmailService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public async Task SendVerificationCodeAsync(string toEmail, string code, string name)
    {
        var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
        var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
        var smtpUser = _configuration["Smtp:Username"] ?? throw new InvalidOperationException("SMTP Username not configured");
        var smtpPass = _configuration["Smtp:Password"] ?? throw new InvalidOperationException("SMTP Password not configured");
        var fromEmail = _configuration["Smtp:FromEmail"] ?? smtpUser;
        var fromName = _configuration["Smtp:FromName"] ?? "QuickShare";

        var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(smtpUser, smtpPass),
            EnableSsl = true
        };

        var subject = "Verify Your QuickShare Account";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Hello {name},</h2>
                <p>Thank you for registering with QuickShare!</p>
                <p>Your verification code is:</p>
                <h1 style='color: #2563eb; font-size: 32px; letter-spacing: 4px;'>{code}</h1>
                <p>This code will expire in 24 hours.</p>
                <p>If you didn't request this, please ignore this email.</p>
                <hr/>
                <p style='font-size: 12px; color: #666;'>QuickShare Team</p>
            </body>
            </html>";

        var message = new MailMessage
        {
            From = new MailAddress(fromEmail, fromName),
            Subject = subject,
            Body = body,
            IsBodyHtml = true
        };
        message.To.Add(toEmail);

        try
        {
            await client.SendMailAsync(message);
        }
        catch (Exception)
        {
            throw;
        }
    }

    public async Task SendWelcomeEmailAsync(string toEmail, string name)
    {
        var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
        var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
        var smtpUser = _configuration["Smtp:Username"] ?? throw new InvalidOperationException("SMTP Username not configured");
        var smtpPass = _configuration["Smtp:Password"] ?? throw new InvalidOperationException("SMTP Password not configured");
        var fromEmail = _configuration["Smtp:FromEmail"] ?? smtpUser;
        var fromName = _configuration["Smtp:FromName"] ?? "QuickShare";

        var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(smtpUser, smtpPass),
            EnableSsl = true
        };

        var subject = "Welcome to QuickShare!";
        var frontendUrl = _configuration["FrontendBaseUrl"] ?? "http://localhost:5173";
        var body = $@"
            <html>
            <body style='font-family: Arial, sans-serif;'>
                <h2>Welcome to QuickShare, {name}! 🎉</h2>
                <p>Your account has been successfully verified.</p>
                <p>You can now:</p>
                <ul>
                    <li>Upload files up to 500MB</li>
                    <li>Set expiration times up to 24 hours</li>
                    <li>Create distribution groups</li>
                </ul>
                <p><a href='{frontendUrl}' style='color: #2563eb;'>Start Sharing Now</a></p>
                <hr/>
                <p style='font-size: 12px; color: #666;'>QuickShare Team</p>
            </body>
            </html>";

        var message = new MailMessage
        {
            From = new MailAddress(fromEmail, fromName),
            Subject = subject,
            Body = body,
            IsBodyHtml = true
        };
        message.To.Add(toEmail);

        try
        {
            await client.SendMailAsync(message);
        }
        catch (Exception)
        {
            throw;
        }
    }

    public async Task SendDistributionEmailAsync(string toEmail, string subject, string senderDisplay, string filename, string downloadLink, string? pinCode, long uploadDate, long expiresAt, DateTime ttlTimestamp, int maxDownloads)
    {
        var smtpHost = _configuration["Smtp:Host"] ?? "smtp.gmail.com";
        var smtpPort = int.Parse(_configuration["Smtp:Port"] ?? "587");
        var smtpUser = _configuration["Smtp:Username"] ?? throw new InvalidOperationException("SMTP Username not configured");
        var smtpPass = _configuration["Smtp:Password"] ?? throw new InvalidOperationException("SMTP Password not configured");
        var fromEmail = _configuration["Smtp:FromEmail"] ?? smtpUser;
        var fromName = _configuration["Smtp:FromName"] ?? "QuickShare";

        var client = new SmtpClient(smtpHost, smtpPort)
        {
            Credentials = new NetworkCredential(smtpUser, smtpPass),
            EnableSsl = true
        };

        var durationSeconds = expiresAt - uploadDate;
        var durationMinutes = durationSeconds / 60;
        var validityStr = durationMinutes >= 60 
            ? $"{durationMinutes / 60} Hour{(durationMinutes / 60 > 1 ? "s" : "")}"
            : $"{durationMinutes} Minute{(durationMinutes > 1 ? "s" : "")}";

        var deletionDate = ttlTimestamp.ToString("yyyy-MM-dd HH:mm 'GMT'");

        var limitHtmlLine = "";
        if (maxDownloads != -1)
        {
            limitHtmlLine = $"<p style='margin: 0; font-size: 14px; color: #555;'>⬇️ Limit: Max {maxDownloads} downloads</p>";
        }

        var pinSectionHtml = "";
        if (!string.IsNullOrEmpty(pinCode))
        {
            pinSectionHtml = $@"
            <div style='background-color: #fff3cd; color: #856404; padding: 10px; border-radius: 5px; margin-top: 10px; border: 1px solid #ffeeba;'>
                🔒 <strong>PIN Protected:</strong> Use code <span style='font-size: 18px; font-weight: bold; letter-spacing: 2px;'>{pinCode}</span> to unlock.
            </div>";
        }

        var qrSafeLink = Uri.EscapeDataString(downloadLink);

        var body = $@"
        <html>
          <body style='font-family: Arial, sans-serif; color: #333;'>
            <div style='max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #ddd; border-radius: 10px;'>
              <h2 style='color: #007bff;'>🚀 QuickShare Notification</h2>
              <p><strong>{senderDisplay}</strong> has shared a file with you.</p>
              
              <div style='background-color: #f9f9f9; padding: 15px; border-radius: 5px; margin: 20px 0;'>
                <p style='margin: 0; font-size: 16px;'>📄 <strong>File:</strong> {filename}</p>
                <p style='margin: 5px 0 0 0; font-size: 14px; color: #555;'>⏳ Lifetime: {validityStr}</p>
                {limitHtmlLine}
                {pinSectionHtml}
              </div>

              <div style='text-align: center; margin: 30px 0;'>
                <p>Scan to Download:</p>
                <img src='https://api.qrserver.com/v1/create-qr-code/?size=150x150&data={qrSafeLink}' 
                     alt='QR Code' style='border: 5px solid #fff; box-shadow: 0 0 10px rgba(0,0,0,0.1);' />
                <br/><br/>
                <a href='{downloadLink}' style='background-color: #28a745; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; font-weight: bold;'>Download File</a>
              </div>
              
              <p style='font-size: 12px; color: #777;'>Link expires on {deletionDate}.</p>
            </div>
          </body>
        </html>";

        var message = new MailMessage
        {
            From = new MailAddress(fromEmail, fromName),
            Subject = subject,
            Body = body,
            IsBodyHtml = true
        };
        message.To.Add(toEmail);

        try
        {
            await client.SendMailAsync(message);
        }
        catch (Exception)
        {
            throw;
        }
    }
}
