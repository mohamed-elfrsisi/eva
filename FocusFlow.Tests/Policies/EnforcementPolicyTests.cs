namespace FocusFlow.Tests.Policies;

public class EnforcementPolicyTests
{
    [Theory]
    [InlineData(0, 1)]
    [InlineData(1, 2)]
    [InlineData(5, 6)]
    public void NextWarningNumber_increments_active_count(int active, int expected)
        => Assert.Equal(expected, EnforcementPolicy.NextWarningNumber(active));

    [Theory]
    [InlineData(3, false, 0, true)]
    [InlineData(4, false, 0, true)]
    [InlineData(2, true, 2, true)]
    [InlineData(2, false, 2, false)]
    [InlineData(1, true, 1, false)]
    [InlineData(1, false, 0, false)]
    public void ShouldBan_applies_warning_and_strike_thresholds(int warningNumber, bool isStrike, int activeStrikes, bool expected)
        => Assert.Equal(expected, EnforcementPolicy.ShouldBan(warningNumber, isStrike, activeStrikes));
}
