# Community (Discord / Slack style team space)

Open `/community?teamId={id}` (button "Open community" in the team room).

| Feature | Where |
|---|---|
| Categories, text channels, voice channels (owner manages them) | `ChannelService`, `ChannelsController`, `js/community/sidebar.js` |
| Messages, edit, delete (soft), @mentions, emoji reactions | `ChannelMessageService`, `ReactionService` |
| Threads (nested chats: many per channel, each started from a message) | `ThreadService`, `js/community/main.js` |
| Spam tracking: rate limit, duplicates, links, caps, repeated chars; strikes -> auto mute; owner log, manual mute/unmute | `SpamGuard`, `SpamLogService`, `js/community/spam.js` |
| Online presence for all members, real time | `PresenceTracker`, `CommunityHub` |
| Notifications: mention, thread reply, DM (when offline), friend request/accepted, spam mute | existing bell via `INotificationService` |
| Friends by nickname or user id; private messages (friends or teammates) | `FriendService`, `DirectMessageService`, `/friends` page |
| Voice channels + screen share (WebRTC mesh, signaling through `CommunityHub`) | `VoiceChannelTracker`, `js/community/voice.js` |

## Configuration (`appsettings.json` -> `Community`)
`MaxVoiceParticipants` (mesh WebRTC, keep <= 8), `MaxMessageLength`, `IceServers` (add a TURN server for users behind strict NATs), and the `Spam` thresholds.

## Database
New tables: ChannelCategories, TeamChannels, ChannelThreads, ChannelMessages, MessageReactions, DirectConversations,
DirectMessages, Friendships, SpamIncidents. New columns: Users.Nickname (unique), TeamMembers.MutedUntil.
The Notification type check constraint gained six values.
After pulling these changes run:

    dotnet ef migrations add AddCommunity --project FocusFlow.DAL --startup-project FocusFlow.PL
    dotnet ef database update --project FocusFlow.DAL --startup-project FocusFlow.PL

Existing migrations were rewritten so their entity names match the new namespaces; the generated migration should contain only the new tables/columns.
