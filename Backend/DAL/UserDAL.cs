using Microsoft.Data.SqlClient;
using Quickshare.Models.Entities;
using Quickshare.Models.Enums;

namespace Quickshare.DAL;

public class UserDAL : DBServices
{
    public UserDAL(IConfiguration config) : base(config) { }

    public async Task<User?> GetByIdAsync(string id)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetUserById", con, new() { { "@Id", id } });
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? MapUser(reader) : null;
    }

    public async Task<User?> GetByEmailAsync(string email)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetUserByEmail", con, new() { { "@Email", email } });
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? MapUser(reader) : null;
    }

    public async Task<User?> GetByRefreshTokenAsync(string refreshToken)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_GetUserByRefreshToken", con, new() { { "@RefreshToken", refreshToken } });
        using var reader = await cmd.ExecuteReaderAsync();
        return await reader.ReadAsync() ? MapUser(reader) : null;
    }

    public async Task<bool> EmailExistsAsync(string email)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_EmailExists", con, new() { { "@Email", email } });
        var result = await cmd.ExecuteScalarAsync();
        return result != null && Convert.ToBoolean(result);
    }

    public async Task InsertAsync(User user)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_InsertUser", con, new()
        {
            { "@Id", user.Id },
            { "@Email", user.Email },
            { "@Name", user.Name },
            { "@PasswordHash", user.PasswordHash },
            { "@UserType", user.UserType.ToString() },
            { "@EmailVerified", user.EmailVerified },
            { "@VerificationCode", (object?)user.VerificationCode ?? DBNull.Value },
            { "@VerificationCodeExpires", (object?)user.VerificationCodeExpires ?? DBNull.Value },
            { "@IsActive", user.IsActive }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    public async Task UpdateAsync(User user)
    {
        using var con = Connect();
        using var cmd = CreateCommandWithSP("sp_UpdateUser", con, new()
        {
            { "@Id", user.Id },
            { "@Email", user.Email },
            { "@Name", user.Name },
            { "@PasswordHash", user.PasswordHash },
            { "@UserType", user.UserType.ToString() },
            { "@EmailVerified", user.EmailVerified },
            { "@VerificationCode", (object?)user.VerificationCode ?? DBNull.Value },
            { "@VerificationCodeExpires", (object?)user.VerificationCodeExpires ?? DBNull.Value },
            { "@IsActive", user.IsActive },
            { "@RefreshToken", (object?)user.RefreshToken ?? DBNull.Value },
            { "@RefreshTokenExpires", (object?)user.RefreshTokenExpires ?? DBNull.Value }
        });
        await cmd.ExecuteNonQueryAsync();
    }

    private static User MapUser(SqlDataReader r) => new()
    {
        Id = (string)r["Id"],
        Email = (string)r["Email"],
        Name = (string)r["Name"],
        PasswordHash = (string)r["PasswordHash"],
        UserType = Enum.Parse<UserType>((string)r["UserType"]),
        EmailVerified = (bool)r["EmailVerified"],
        VerificationCode = r["VerificationCode"] as string,
        VerificationCodeExpires = r["VerificationCodeExpires"] as DateTime?,
        CreatedAt = (DateTime)r["CreatedAt"],
        UpdatedAt = (DateTime)r["UpdatedAt"],
        IsActive = (bool)r["IsActive"],
        RefreshToken = r["RefreshToken"] as string,
        RefreshTokenExpires = r["RefreshTokenExpires"] as DateTime?
    };
}
