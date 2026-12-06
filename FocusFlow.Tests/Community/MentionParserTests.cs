namespace FocusFlow.Tests.Community;

public class MentionParserTests
{
    [Fact]
    public void Extracts_distinct_nicknames_case_insensitively()
    {
        var result = MentionParser.ExtractNicknames("hi @Sara_1 and @sara_1, also @bob.k!");
        Assert.Equal(2, result.Count);
        Assert.Contains("bob.k", result, StringComparer.OrdinalIgnoreCase);
    }

    [Fact]
    public void Ignores_email_addresses_and_short_handles()
    {
        Assert.Empty(MentionParser.ExtractNicknames("mail me at someone@example.com or @ab"));
    }
}
