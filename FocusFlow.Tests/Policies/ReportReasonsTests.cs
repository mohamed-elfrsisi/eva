namespace FocusFlow.Tests.Policies;

public class ReportReasonsTests
{
    [Fact]
    public void Message_and_team_reason_sets_are_non_empty_and_unique()
    {
        Assert.NotEmpty(ReportReasons.MessageReasons);
        Assert.NotEmpty(ReportReasons.TeamReasons);
        Assert.Equal(ReportReasons.MessageReasons.Count, ReportReasons.MessageReasons.Distinct().Count());
        Assert.Equal(ReportReasons.TeamReasons.Count, ReportReasons.TeamReasons.Distinct().Count());
    }
}
