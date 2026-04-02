using Microsoft.Data.SqlClient;
using System.Data;

namespace Quickshare.DAL;

public class DBServices
{
    private readonly string _connectionString;

    public DBServices(IConfiguration config)
    {
        _connectionString = config.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' not found.");
    }

    protected SqlConnection Connect()
    {
        var con = new SqlConnection(_connectionString);
        con.Open();
        return con;
    }

    protected static SqlCommand CreateCommandWithSP(
        string spName,
        SqlConnection con,
        Dictionary<string, object?> paramDic)
    {
        var cmd = new SqlCommand
        {
            Connection = con,
            CommandText = spName,
            CommandTimeout = 30,
            CommandType = CommandType.StoredProcedure
        };

        foreach (var param in paramDic)
        {
            cmd.Parameters.AddWithValue(param.Key, param.Value ?? DBNull.Value);
        }

        return cmd;
    }
}
