using FocusFlow.BLL.Security;

namespace FocusFlow.PL.Controllers;

[ApiController]
[Authorize(Policy = Permissions.ViewDashboard)]
[EnableRateLimiting("admin")]
[Route("api/admin/settings")]
public class AdminSettingsController : ControllerBase
{
    private readonly IPlatformSettingsService _settings;

    public AdminSettingsController(IPlatformSettingsService settings)
    {
        _settings = settings;
    }

    [HttpGet]
    public async Task<IActionResult> Get(CancellationToken cancellationToken)
        => Ok(await _settings.GetAsync(cancellationToken));

    [HttpPut]
    [Authorize(Policy = Permissions.ManagePlatformSettings)]
    public async Task<IActionResult> Update([FromBody] UpdatePlatformSettingsRequest request, CancellationToken cancellationToken)
        => Ok(await _settings.UpdateAsync(User.GetUserId(), request, cancellationToken));
}

