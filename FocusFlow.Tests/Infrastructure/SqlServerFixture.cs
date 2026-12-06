using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Testcontainers.MsSql;

namespace FocusFlow.Tests.Infrastructure;

/// <summary>
/// Starts one disposable SQL Server 2022 container for the whole test run. Service tests require
/// SQL Server because EF.Functions.DateDiffMinute is not supported by the SQLite provider.
/// </summary>
public sealed class SqlServerFixture : IAsyncLifetime
{
    static SqlServerFixture()
    {
        Environment.SetEnvironmentVariable("TESTCONTAINERS_RYUK_DISABLED", "true");
    }

    public MsSqlContainer Container { get; } =
        new MsSqlBuilder("mcr.microsoft.com/mssql/server:2022-latest").Build();

    public async Task InitializeAsync() => await Container.StartAsync();

    public async Task DisposeAsync() => await Container.DisposeAsync();

    public string CreateConnectionString(string databaseName)
    {
        var builder = new SqlConnectionStringBuilder(Container.GetConnectionString())
        {
            InitialCatalog = databaseName,
            TrustServerCertificate = true
        };
        return builder.ConnectionString;
    }
}
