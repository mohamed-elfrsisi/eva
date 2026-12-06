namespace FocusFlow.Tests.Policies;

public class OwnershipPolicyTests
{
    private sealed record Member(string UserId, bool Active);

    [Fact]
    public void Selects_first_eligible_member_in_supplied_order()
    {
        var members = new[]
        {
            new Member("b", true),
            new Member("a", true)
        };

        var selected = OwnershipPolicy.SelectEarliestEligible(members, m => m.UserId, m => m.Active, "owner");

        Assert.Equal("b", selected!.UserId);
    }

    [Fact]
    public void Skips_previous_owner_and_inactive_members()
    {
        var members = new[]
        {
            new Member("owner", true),
            new Member("inactive", false),
            new Member("next", true)
        };

        var selected = OwnershipPolicy.SelectEarliestEligible(members, m => m.UserId, m => m.Active, "owner");

        Assert.Equal("next", selected!.UserId);
    }

    [Fact]
    public void Returns_default_when_no_member_is_eligible()
    {
        var members = new[] { new Member("owner", true), new Member("inactive", false) };

        var selected = OwnershipPolicy.SelectEarliestEligible(members, m => m.UserId, m => m.Active, "owner");

        Assert.Null(selected);
    }

    [Fact]
    public void Null_exclusion_allows_all_eligible_members()
    {
        var members = new[] { new Member("first", true), new Member("second", true) };

        var selected = OwnershipPolicy.SelectEarliestEligible(members, m => m.UserId, m => m.Active, null);

        Assert.Equal("first", selected!.UserId);
    }
}
