using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Testcontainers.MsSql;

namespace FocusFlow.Tests.Infrastructure;

public sealed class TestDatabase : IAsyncDisposable
{
    private readonly SqlServerFixture _fixture;
    private readonly string _databaseName;

    public TestDatabase(SqlServerFixture fixture)
    {
        _fixture = fixture;
        _databaseName = "FocusFlowTest_" + Guid.NewGuid().ToString("N");
        ConnectionString = fixture.CreateConnectionString(_databaseName);
    }

    public string ConnectionString { get; }

    public async Task InitializeAsync()
    {
        await using var context = CreateContext();
        await context.Database.EnsureCreatedAsync();
    }

    public FocusFlowDbContext CreateContext()
        => new(new DbContextOptionsBuilder<FocusFlowDbContext>()
            .UseSqlServer(ConnectionString)
            .Options);

    public UnitOfWork CreateUnitOfWork(FocusFlowDbContext context) => TestUnitOfWork.Create(context);

    public async ValueTask DisposeAsync()
    {
        await using var context = CreateContext();
        await context.Database.EnsureDeletedAsync();
    }
}
