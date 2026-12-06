/* Right panel: team members split into online/offline, with owner moderation actions. */
(function () {
  "use strict";
  const C = window.Community;
  const expanded = new Set();

  const isMuted = (member) => member.mutedUntil && new Date(member.mutedUntil) > new Date();

  async function action(promise, ok) {
    try { await promise; if (ok) UI.toast(ok, "success"); } catch (error) { C.fail(error); }
  }

  function memberRow(member) {
    const you = C.isMe(member.userId);
    const row = UI.el("div", { class: "cm-member" + (member.isOnline ? " online" : "") }, [
      UI.el("div", { class: "cm-member-main" }, [
        UI.el("span", { class: "cm-avatar-wrap" }, [
          UI.avatarElement({ userId: member.userId, name: member.name, avatarUrl: member.avatarUrl }, "avatar-sm"),
          UI.el("span", { class: "cm-status-dot" + (member.isOnline ? " on" : ""), title: member.isOnline ? "Online" : "Offline" })
        ]),
        UI.el("div", { class: "cm-member-text" }, [
          UI.el("div", { class: "cm-member-name" }, [
            UI.el("span", { text: member.name + (you ? " (you)" : "") }),
            member.role === "Owner" ? UI.el("span", { class: "badge badge-primary", text: "Owner" }) : null,
            member.voiceChannelId ? UI.el("span", { title: "In a voice channel", text: "🎙" }) : null,
            isMuted(member) ? UI.el("span", { title: "Muted by spam protection or the owner", text: "🔇" }) : null
          ]),
          member.nickname ? UI.el("div", { class: "cm-member-nick small muted", text: "@" + member.nickname }) : null
        ])
      ])
    ]);
    row.querySelector(".cm-member-main").addEventListener("click", () => {
      if (you) return;
      if (expanded.has(member.userId)) expanded.delete(member.userId); else expanded.add(member.userId);
      C.renderMembers();
    });
    if (expanded.has(member.userId) && !you) {
      const buttons = [];
      const dm = UI.el("button", { type: "button", class: "btn btn-sm btn-primary", text: "Message" });
      dm.addEventListener("click", () => C.openDirectMessage(member.userId, member.name));
      const add = UI.el("button", { type: "button", class: "btn btn-sm", text: "Add friend" });
      add.addEventListener("click", () => action(Api.post("/friends/requests", { identifier: member.userId }), "Friend request sent."));
      buttons.push(dm, add);
      if (C.state.isOwner && member.role !== "Owner") {
        if (isMuted(member)) {
          const unmute = UI.el("button", { type: "button", class: "btn btn-sm", text: "Unmute" });
          unmute.addEventListener("click", () => action(Api.post(C.teamPath("/members/" + encodeURIComponent(member.userId) + "/unmute")), "Member unmuted."));
          buttons.push(unmute);
        } else {
          const mute = UI.el("button", { type: "button", class: "btn btn-sm btn-ghost", text: "Mute 10 min" });
          mute.addEventListener("click", () => action(Api.post(C.teamPath("/members/" + encodeURIComponent(member.userId) + "/mute"), { minutes: 10 }), "Member muted for 10 minutes."));
          buttons.push(mute);
        }
      }
      row.appendChild(UI.el("div", { class: "cm-member-actions" }, buttons));
    }
    return row;
  }

  C.renderMembers = function () {
    const host = document.getElementById("cm-members");
    if (!host) return;
    UI.clear(host);
    const online = C.state.members.filter((m) => m.isOnline);
    const offline = C.state.members.filter((m) => !m.isOnline);
    host.appendChild(UI.el("div", { class: "cm-section-title", text: "Online — " + online.length }));
    online.forEach((member) => host.appendChild(memberRow(member)));
    host.appendChild(UI.el("div", { class: "cm-section-title", text: "Offline — " + offline.length }));
    offline.forEach((member) => host.appendChild(memberRow(member)));
    const badge = document.getElementById("cm-online-count");
    if (badge) badge.textContent = String(online.length);
  };

  C.loadMembers = async function () {
    try {
      C.state.members = await Api.get(C.teamPath("/members/presence"));
      C.renderMembers();
    } catch (error) { C.fail(error); }
  };

  C.on("PresenceChanged", (change) => {
    const member = C.state.members.find((m) => m.userId === change.userId);
    if (!member) return;
    member.isOnline = change.isOnline;
    C.state.members.sort((a, b) => Number(b.isOnline) - Number(a.isOnline) || a.name.localeCompare(b.name));
    C.renderMembers();
  });
  C.on("MemberMuteChanged", ({ teamId, userId, mutedUntil }) => {
    if (teamId !== C.state.teamId) return;
    const member = C.state.members.find((m) => m.userId === userId);
    if (member) { member.mutedUntil = mutedUntil; C.renderMembers(); }
    if (C.isMe(userId) && mutedUntil) UI.toast("You have been muted in this team.", "error");
  });
  C.on("VoiceStateChanged", () => {
    C.state.members.forEach((member) => {
      member.voiceChannelId = null;
      Object.entries(C.state.voice).forEach(([channelId, people]) => {
        if (people.some((p) => p.userId === member.userId)) member.voiceChannelId = Number(channelId);
      });
    });
    C.renderMembers();
  });
})();
