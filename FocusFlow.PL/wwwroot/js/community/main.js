/* Bootstrap for the /community page. */
(function () {
  "use strict";
  const C = window.Community;
  const $ = (id) => document.getElementById(id);
  let mainPane = null;
  let threadPane = null;
  let friendsPanel = null;

  function showRight(tab) {
    ["members", "thread", "friends"].forEach((name) => {
      $("cm-right-" + name).hidden = name !== tab;
      document.querySelector('[data-right-tab="' + name + '"]').classList.toggle("active", name === tab);
    });
    $("cm-right").classList.add("open");
  }

  function closeThread() {
    if (threadPane) { threadPane.destroy(); threadPane = null; }
    UI.clear($("cm-thread-body"));
    document.querySelector('[data-right-tab="thread"]').hidden = true;
    showRight("members");
  }

  async function openThread(message) {
    try {
      const thread = message.startedThreadId
        ? { threadId: message.startedThreadId, title: message.content.slice(0, 100), isArchived: false, channelId: message.channelId }
        : await Api.post(C.channelPath(message.channelId, "/messages/" + message.messageId + "/thread"), { title: null });
      if (threadPane) threadPane.destroy();
      $("cm-thread-title").textContent = thread.title;
      UI.clear($("cm-thread-body"));
      $("cm-thread-body").appendChild(UI.el("div", { class: "cm-thread-root" }, [
        UI.el("div", { class: "cm-author", text: message.senderName }), UI.el("div", { class: "cm-body" }, C.richText(message.content))]));
      threadPane = C.createPane({ channelId: message.channelId, threadId: thread.threadId, placeholder: "Reply in thread…" });
      $("cm-thread-body").appendChild(threadPane.root);
      document.querySelector('[data-right-tab="thread"]').hidden = false;
      $("cm-thread-archive").onclick = async () => {
        try { await Api.post(C.channelPath(message.channelId, "/threads/" + thread.threadId + "/archive")); UI.toast("Thread archived.", "success"); closeThread(); }
        catch (error) { C.fail(error); }
      };
      showRight("thread");
      threadPane.focus();
    } catch (error) { C.fail(error); }
  }

  async function listThreads() {
    if (!C.state.channelId) return;
    const channelId = C.state.channelId;
    const body = UI.el("div", null, UI.loadingBlock("Loading threads…"));
    const dialog = UI.modal({ title: "Threads", body, actions: [{ label: "Close", className: "btn-ghost" }] });
    try {
      const threads = await Api.get(C.channelPath(channelId, "/threads"));
      UI.clear(body);
      if (!threads.length) body.appendChild(UI.el("p", { class: "small muted", text: "No threads in this channel yet. Use 💬 on a message to start one." }));
      threads.forEach((thread) => {
        const row = UI.el("button", { type: "button", class: "cm-thread-row" }, [
          UI.el("strong", { text: thread.title }),
          UI.el("span", { class: "small muted", text: thread.replyCount + " replies · " + thread.createdByName + (thread.isArchived ? " · archived" : "") })]);
        row.addEventListener("click", async () => {
          dialog.close();
          const page = await Api.get(C.channelPath(channelId, "/messages?limit=100")).catch(() => []);
          const root = page.find((m) => m.messageId === thread.rootMessageId);
          openThread(root || { channelId, messageId: thread.rootMessageId, startedThreadId: thread.threadId, content: thread.title, senderName: thread.createdByName });
        });
        body.appendChild(row);
      });
    } catch (error) { UI.clear(body); body.appendChild(UI.errorBlock(error.message)); }
  }

  C.selectChannel = function (channelId) {
    const channel = C.channel(channelId);
    if (!channel || channel.type !== "Text") return;
    C.state.channelId = channel.channelId;
    C.state.unread[channel.channelId] = 0;
    if (mainPane) mainPane.destroy();
    $("cm-channel-title").textContent = "# " + channel.name;
    $("cm-channel-topic").textContent = channel.topic || "";
    mainPane = C.createPane({ channelId: channel.channelId, onOpenThread: openThread, placeholder: "Message #" + channel.name });
    $("cm-main-body").appendChild(mainPane.root);
    if (threadPane) closeThread();
    history.replaceState(null, "", "#channel=" + channel.channelId);
    $("cm-shell").classList.remove("sidebar-open");
    C.renderSidebar();
    mainPane.focus();
  };

  C.openDirectMessage = function (userId, name) {
    showRight("friends");
    if (friendsPanel) friendsPanel.openDm(userId, name);
  };

  async function loadLayout(selectDefault) {
    C.state.layout = await Api.get(C.teamPath("/channels"));
    C.state.isOwner = C.state.layout.isOwner;
    $("cm-owner-tools").hidden = !C.state.isOwner;
    C.renderSidebar();
    const current = C.channel(C.state.channelId);
    if (selectDefault || !current) {
      const wanted = Number((location.hash.match(/channel=(\d+)/) || [])[1]);
      const first = C.channel(wanted) || C.allChannels().find((c) => c.type === "Text");
      if (first) C.selectChannel(first.channelId);
    }
  }

  async function boot() {
    const status = $("cm-status");
    if (!C.state.teamId) { status.replaceChildren(UI.errorBlock("This community link is incomplete.", () => (location.href = "/teams"))); return; }
    try {
      const [room, config, voiceState] = await Promise.all([
        Api.get("/teams/" + C.state.teamId), Api.get("/community/config"), Api.get(C.teamPath("/voice"))]);
      C.state.config = config;
      voiceState.forEach((s) => { C.state.voice[s.channelId] = s.participants; });
      $("cm-team-name").textContent = room.teamName;
      document.title = room.teamName + " community — Focus Flow";
      $("cm-back").href = "/team-room?teamId=" + C.state.teamId;
      await loadLayout(true);
      await C.loadMembers();
      status.hidden = true;
      $("cm-shell").hidden = false;
      C.mountVoiceUi();
      friendsPanel = C.mountFriends($("cm-right-friends"));
      showRight("members");
      const connected = await C.hub.start();
      if (!connected) UI.toast("Live updates are unavailable. Reload the page to retry.", "error");
    } catch (error) {
      status.replaceChildren(UI.errorBlock(error.message, boot));
    }
  }

  C.on("LayoutChanged", ({ teamId }) => { if (teamId === C.state.teamId) loadLayout(false).catch(C.fail); });
  C.on("ConnectionState", (state) => {
    const badge = $("cm-conn");
    badge.textContent = state === "connected" ? "Live" : state === "reconnecting" ? "Reconnecting…" : "Offline";
    badge.className = "badge " + (state === "connected" ? "badge-success" : "");
  });
  C.on("Reconnected", () => { loadLayout(false).catch(() => {}); C.loadMembers(); mainPane && mainPane.destroy(); const id = C.state.channelId; C.state.channelId = null; if (id) C.selectChannel(id); });
  C.on("DmUnread", (count) => { const badge = $("cm-dm-badge"); badge.hidden = !count; badge.textContent = String(count); });

  document.querySelectorAll("[data-right-tab]").forEach((tab) => tab.addEventListener("click", () => showRight(tab.dataset.rightTab)));
  $("cm-threads-btn").addEventListener("click", listThreads);
  $("cm-thread-close").addEventListener("click", closeThread);
  $("cm-spam-btn").addEventListener("click", () => C.openSpamLog());
  $("cm-sidebar-toggle").addEventListener("click", () => $("cm-shell").classList.toggle("sidebar-open"));
  $("cm-right-toggle").addEventListener("click", () => $("cm-right").classList.toggle("open"));

  boot();
})();
