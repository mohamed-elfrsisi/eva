namespace FocusFlow.BLL.Services.Abstraction;

public interface IAdminPerformanceService
{
    Task<AdminPerformanceDto> GetPerformanceAsync(CancellationToken cancellationToken = default);
    Task<AdminPerformanceCheckDto> RunCheckAsync(string mode, CancellationToken cancellationToken = default);
}

public interface IRequestMetricsCollector
{
    void Record(string method, string path, double elapsedMs, int statusCode);
    void RecordCheck(AdminPerformanceCheckDto check);
    IReadOnlyList<AdminPerformanceCheckDto> GetRecentChecks();
    RequestMetricsSnapshot Snapshot();
}

public record RequestMetricSample(string Method, string Path, double ElapsedMs, int StatusCode, DateTime AtUtc);

public record RequestMetricsSnapshot(
    DateTime StartedAt,
    int TotalRequests,
    TimeSpan Uptime,
    IReadOnlyList<RequestMetricSample> Recent,
    long ProcessMemoryBytes,
    int ThreadCount);
