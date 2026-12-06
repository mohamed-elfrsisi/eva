namespace FocusFlow.Tests.Infrastructure;

internal static class TestUnitOfWork
{
    public static UnitOfWork Create(FocusFlowDbContext context)
        => new(
            context,
            new UserRepository(context),
            new UserTokenRepository(context),
            new GenericRepository<ExternalLogin>(context),
            new TaskRepository(context),
            new GoalRepository(context),
            new LibraryRepository(context),
            new TeamRepository(context),
            new SessionRepository(context),
            new NotificationRepository(context),
            new GenericRepository<SessionParticipant>(context),
            new GenericRepository<SessionTask>(context),
            new GenericRepository<TeamMember>(context),
            new GenericRepository<TeamInvitation>(context),
            new GenericRepository<TeamMessage>(context),
            new GenericRepository<TeamTask>(context),
            new GenericRepository<AuditLog>(context),
            new GenericRepository<EmailLog>(context),
            new GenericRepository<AuthEvent>(context),
            new GenericRepository<Report>(context),
            new GenericRepository<ModerationCase>(context),
            new GenericRepository<UserWarning>(context),
            new GenericRepository<UserRestriction>(context),
            new GenericRepository<ModerationAppeal>(context),
            new GenericRepository<MessageInspection>(context),
            new GenericRepository<PageVisit>(context),
            new GenericRepository<PlatformSetting>(context),
            new ChannelRepository(context),
            new ChannelMessageRepository(context),
            new GenericRepository<ChannelCategory>(context),
            new GenericRepository<ChannelThread>(context),
            new GenericRepository<MessageReaction>(context),
            new GenericRepository<SpamIncident>(context),
            new GenericRepository<DirectConversation>(context),
            new DirectMessageRepository(context),
            new FriendshipRepository(context));
}
