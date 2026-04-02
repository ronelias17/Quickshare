using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using System.Text;
using Quickshare.DAL;
using Quickshare.Services;
using Quickshare.BackgroundServices;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddMemoryCache();

// JWT Authentication
var secretKey = builder.Configuration["Jwt:SecretKey"]
    ?? throw new InvalidOperationException("JWT Secret Key not configured");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ValidateIssuer = true,
        ValidIssuer = builder.Configuration["Jwt:Issuer"] ?? "QuickShare",
        ValidateAudience = true,
        ValidAudience = builder.Configuration["Jwt:Audience"] ?? "QuickShareUsers",
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero
    };
});

builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy => policy.RequireClaim("userType", "ADMIN"));
});

// DAL — injectable, scoped per request
builder.Services.AddScoped<UserDAL>();
builder.Services.AddScoped<FileDAL>();
builder.Services.AddScoped<GroupDAL>();
builder.Services.AddScoped<StatsDAL>();

// Services
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<ITokenService, TokenService>();
builder.Services.AddScoped<IEmailService, EmailService>();
builder.Services.AddScoped<IStorageService, StorageService>();
builder.Services.AddScoped<IFileService, FileService>();
builder.Services.AddScoped<IGroupService, GroupService>();
builder.Services.AddScoped<IStatsService, StatsService>();

// Background Services
builder.Services.AddHostedService<FileCleanupService>();

// CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
        policy.AllowAnyOrigin().AllowAnyMethod().AllowAnyHeader());
});

var app = builder.Build();

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// --- Infrastructure & Security ---
// If you use Nginx/Docker for SSL later, you might want to comment this out 
// if Nginx handles the HTTPS termination for you (to avoid redirect loops).
if (!app.Environment.IsDevelopment())
{
    app.UseHttpsRedirection();
}

app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ── Startup DB connectivity check ────────────────────────────────────────
try
{
    var connStr = app.Configuration.GetConnectionString("DefaultConnection")!;
    using var con = new Microsoft.Data.SqlClient.SqlConnection(connStr);
    await con.OpenAsync();
    Console.WriteLine("✅ MSSQL connection successful.");
}
catch (Exception ex)
{
    Console.WriteLine($"❌ CRITICAL: MSSQL connection FAILED: {ex.Message}");
    Console.WriteLine("The application will now shut down as the database is unreachable.");
    throw; // Stop the application from starting
}

app.Run();
