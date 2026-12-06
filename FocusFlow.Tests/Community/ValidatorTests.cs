namespace FocusFlow.Tests.Community;

public class ValidatorTests
{
    [Theory]
    [InlineData("👍")]
    [InlineData("❤️")]
    [InlineData("👨‍👩‍👧")]
    public void Emoji_accepts_symbols(string emoji) => Assert.Equal(emoji, EmojiValidator.Validate(emoji));

    [Theory]
    [InlineData("")]
    [InlineData("a")]
    [InlineData("1")]
    [InlineData("👍 👍")]
    public void Emoji_rejects_text(string value) => Assert.Throws<ValidationException>(() => EmojiValidator.Validate(value));

    [Fact]
    public void Nickname_strips_at_sign() => Assert.Equal("sara_1", NicknameValidator.Validate("@sara_1"));

    [Theory]
    [InlineData("ab")]
    [InlineData("has space")]
    [InlineData("bad!chars")]
    public void Nickname_rejects_invalid(string value) => Assert.Throws<ValidationException>(() => NicknameValidator.Validate(value));
}
