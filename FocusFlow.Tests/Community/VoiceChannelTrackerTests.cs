namespace FocusFlow.Tests.Community;

public class VoiceChannelTrackerTests
{
    [Fact]
    public void Join_respects_capacity_and_duplicate_users()
    {
        var tracker = new VoiceChannelTracker();
        Assert.Equal(VoiceJoinStatus.Joined, tracker.Join(1, 10, "u1", "One", "c1", 2).Status);
        Assert.Equal(VoiceJoinStatus.AlreadyConnected, tracker.Join(1, 10, "u1", "One", "c1b", 2).Status);
        Assert.Equal(VoiceJoinStatus.Joined, tracker.Join(1, 10, "u2", "Two", "c2", 2).Status);
        Assert.Equal(VoiceJoinStatus.Full, tracker.Join(1, 10, "u3", "Three", "c3", 2).Status);
    }

    [Fact]
    public void Switching_channels_reports_the_previous_session_and_peers_share_a_channel()
    {
        var tracker = new VoiceChannelTracker();
        tracker.Join(1, 10, "u1", "One", "c1", 8);
        tracker.Join(1, 10, "u2", "Two", "c2", 8);
        Assert.True(tracker.ArePeers("c1", "c2"));

        var moved = tracker.Join(1, 11, "u1", "One", "c1", 8);
        Assert.Equal(10, moved.Left!.ChannelId);
        Assert.False(tracker.ArePeers("c1", "c2"));
    }

    [Fact]
    public void Leave_and_state_updates_are_tracked()
    {
        var tracker = new VoiceChannelTracker();
        tracker.Join(1, 10, "u1", "One", "c1", 8);
        tracker.SetState("c1", true, true);
        var participant = Assert.Single(tracker.GetParticipants(10));
        Assert.True(participant.IsMuted);
        Assert.True(participant.IsSharingScreen);

        Assert.NotNull(tracker.Leave("c1"));
        Assert.Empty(tracker.GetParticipants(10));
        Assert.Null(tracker.GetChannelOfUser("u1"));
    }
}
