namespace FocusFlow.Tests.Policies;

public class AdminStatusTests
{
    [Fact]
    public void Active_user_without_ban_is_active()
        => Assert.Equal("Active", AdminStatus.Resolve(true, false));

    [Fact]
    public void Inactive_user_without_ban_is_suspended()
        => Assert.Equal("Suspended", AdminStatus.Resolve(false, false));

    [Fact]
    public void Active_ban_overrides_active_flag()
        => Assert.Equal("Banned", AdminStatus.Resolve(true, true));

    [Fact]
    public void Banned_user_is_banned_even_when_inactive()
        => Assert.Equal("Banned", AdminStatus.Resolve(false, true));
}
