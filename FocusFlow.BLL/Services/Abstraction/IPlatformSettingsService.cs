namespace FocusFlow.BLL.Services.Abstraction;

public interface IPlatformSettingsService
{
    Task<PlatformSettingsDto> GetAsync(CancellationToken cancellationToken = default);
    Task<PlatformSettingsDto> UpdateAsync(string adminUserId, UpdatePlatformSettingsRequest request, CancellationToken cancellationToken = default);
}

