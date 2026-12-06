namespace FocusFlow.Tests.Community;

public class PresenceTrackerTests
{
    [Fact]
    public void User_is_online_until_the_last_connection_closes()
    {
        var tracker = new PresenceTracker();
        Assert.True(tracker.UserConnected("u1", "a"));
        Assert.False(tracker.UserConnected("u1", "b"));
        Assert.True(tracker.IsOnline("u1"));

        Assert.False(tracker.UserDisconnected("u1", "a"));
        Assert.True(tracker.IsOnline("u1"));
        Assert.True(tracker.UserDisconnected("u1", "b"));
        Assert.False(tracker.IsOnline("u1"));
    }
}
