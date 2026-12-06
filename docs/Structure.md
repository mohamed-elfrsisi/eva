# Project structure (after refactor)

Rules used everywhere: **one type per file**, **namespace = project name + folder path**, features grouped by domain
(`Accounts`, `Planning`, `Teams`, `Sessions`, `Community`, `Notifications`, `Moderation`, `Administration`, `Platform`).
Each project has a generated `GlobalUsing.cs` that imports its own namespaces, so moving a file never needs `using` edits.

```
FocusFlow.DAL                      data access (no references to BLL/PL)
  Entities/<Domain>/               one entity per file
  Enums/<Domain>/                  one enum per file
  Persistence/                     FocusFlowDbContext
  Persistence/Configurations/<Domain>/   one IEntityTypeConfiguration per entity
  Repositories/Abstractions/<Domain>/    interfaces   (Common = IGenericRepository)
  Repositories/Implementations/<Domain>/ classes
  UnitOfWorks/{Abstractions,Implementations}/
  Extensions/DataAccessExtensions.cs     AddDataAccess()
  Migrations/ Seed/

FocusFlow.BLL                      business rules (no ASP.NET)
  DTOs/<Domain>/                   one record per file (Administration has sub-folders)
  Services/Abstractions/<Domain>/  I*Service
  Services/Implementations/<Domain>/
  Mappers/ Validators/ Parsers/ Policies/ Calculators/ Security/ Options/ Models/
  Exceptions/ BackgroundServices/ Seed/
  Extensions/BusinessLayerExtensions.cs  AddBusinessLayer()

FocusFlow.PL                       presentation
  Controllers/<Domain>/            REST API
  Hubs/ (TeamHub, SessionHub, CommunityHub)  Hubs/Groups/   Realtime/ (SignalR notifiers)
  Pages/ (Razor Pages)             Pages/App = the app screens, Pages/Auth, Pages/Admin, Pages/Shared (layouts)
  Middleware/ Extensions/ Json/ Authorization/ Services/ Audience/
  wwwroot/js/community/            community front end (core, hub, chat, sidebar, members, friends, voice, spam, main)

FocusFlow.Tests                    xUnit (Policies, Services, Community, Infrastructure)
```

## Dependency rule
PL -> BLL -> DAL. BLL defines `ICommunityNotifier`; PL implements it with SignalR (`SignalRCommunityNotifier`).

## Razor Pages
`wwwroot/*.html` were converted to `Pages/App/*.cshtml` using `Pages/Shared/_AppLayout.cshtml`.
Routes are unchanged without the extension (`/dashboard`, `/tasks`, `/team-room?teamId=1` ...).
Old `*.html` URLs redirect to the new routes.
