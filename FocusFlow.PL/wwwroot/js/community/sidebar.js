/* Left sidebar: category/channel tree, voice participants, and owner management dialogs. */
(function () {
  "use strict";
  const C = window.Community;
  const collapsed = new Set();

  function channelForm(existing, categories, defaults) {
    const name = UI.el("input", { class: "input", type: "text", maxlength: "60", value: existing ? existing.name : "", placeholder: "new-channel" });
    const topic = UI.el("input", { class: "input", type: "text", maxlength: "250", value: existing && existing.topic ? existing.topic : "", placeholder: "What is this channel about?" });
    const type = UI.el("select", { class: "select", disabled: !!existing }, ["Text", "Voice"].map((value) =>
      UI.el("option", { value, text: value, selected: (existing ? existing.type : defaults.type) === value })));
    const options = [UI.el("option", { value: "", text: "No category" })].concat(categories.map((category) =>
      UI.el("option", { value: String(category.categoryId), text: category.name, selected: (existing ? existing.categoryId : defaults.categoryId) === category.categoryId })));
    const category = UI.el("select", { class: "select" }, options);
    const form = UI.el("form", null, [UI.field("Name", name), UI.field("Type", type), UI.field("Category", category), UI.field("Topic (optional)", topic)]);
    form.addEventListener("submit", (event) => event.preventDefault());
    return { form, name, topic, type, category };
  }

  function createChannel(defaults) {
    const f = channelForm(null, C.state.layout.categories, defaults);
    UI.modal({
      title: "Create channel", body: f.form,
      actions: [{ label: "Cancel", className: "btn-ghost" }, {
        label: "Create", className: "btn-primary",
        onClick: async ({ button }) => {
          if (!f.name.value.trim()) { UI.showFieldError(f.name, "Enter a name."); return false; }
          UI.setLoading(button, true, "Creating…");
          try {
            await Api.post(C.teamPath("/channels"), {
              name: f.name.value, type: f.type.value, topic: f.topic.value || null,
              categoryId: f.category.value ? Number(f.category.value) : null
            });
          } catch (error) { C.fail(error); UI.setLoading(button, false); return false; }
        }
      }]
    });
  }

  function editChannel(channel) {
    const f = channelForm(channel, C.state.layout.categories, {});
    UI.modal({
      title: "Edit channel", body: f.form,
      actions: [{ label: "Cancel", className: "btn-ghost" }, {
        label: "Save", className: "btn-primary",
        onClick: async ({ button }) => {
          UI.setLoading(button, true, "Saving…");
          try {
            await Api.patch(C.channelPath(channel.channelId), {
              name: f.name.value, topic: f.topic.value, categoryId: f.category.value ? Number(f.category.value) : null,
              clearCategory: f.category.value ? null : true
            });
          } catch (error) { C.fail(error); UI.setLoading(button, false); return false; }
        }
      }]
    });
  }

  async function deleteChannel(channel) {
    const ok = await UI.confirmDialog({ title: "Delete channel?", message: "“" + channel.name + "” and all of its messages will be removed.", confirmLabel: "Delete channel" });
    if (!ok) return;
    try { await Api.del(C.channelPath(channel.channelId)); } catch (error) { C.fail(error); }
  }

  function categoryDialog(category) {
    const name = UI.el("input", { class: "input", type: "text", maxlength: "60", value: category ? category.name : "" });
    const form = UI.el("form", null, [UI.field("Category name", name)]);
    form.addEventListener("submit", (event) => event.preventDefault());
    UI.modal({
      title: category ? "Rename category" : "Create category", body: form,
      actions: [{ label: "Cancel", className: "btn-ghost" }, {
        label: category ? "Save" : "Create", className: "btn-primary",
        onClick: async ({ button }) => {
          if (!name.value.trim()) { UI.showFieldError(name, "Enter a name."); return false; }
          UI.setLoading(button, true, "…");
          try {
            if (category) await Api.put(C.teamPath("/channels/categories/" + category.categoryId), { name: name.value });
            else await Api.post(C.teamPath("/channels/categories"), { name: name.value });
          } catch (error) { C.fail(error); UI.setLoading(button, false); return false; }
        }
      }]
    });
  }

  async function deleteCategory(category) {
    const ok = await UI.confirmDialog({ title: "Delete category?", message: "Channels inside “" + category.name + "” are kept and moved out of the category.", confirmLabel: "Delete category" });
    if (!ok) return;
    try { await Api.del(C.teamPath("/channels/categories/" + category.categoryId)); } catch (error) { C.fail(error); }
  }

  function iconButton(label, text, handler) {
    const button = UI.el("button", { type: "button", class: "cm-icon-btn", title: label, "aria-label": label, text });
    button.addEventListener("click", (event) => { event.stopPropagation(); handler(); });
    return button;
  }

  function voiceParticipants(channel) {
    const people = C.state.voice[channel.channelId] || [];
    if (!people.length) return null;
    return UI.el("ul", { class: "cm-voice-people" }, people.map((person) => UI.el("li", null, [
      UI.el("span", { class: "cm-voice-name", text: person.name + (C.isMe(person.userId) ? " (you)" : "") }),
      person.isSharingScreen ? UI.el("span", { class: "cm-voice-flag", title: "Sharing screen", text: "🖥" }) : null,
      person.isMuted ? UI.el("span", { class: "cm-voice-flag", title: "Muted", text: "🔇" }) : null
    ])));
  }

  function channelRow(channel) {
    const isVoice = channel.type === "Voice";
    const active = !isVoice && C.state.channelId === channel.channelId;
    const inVoice = isVoice && C.voice && C.voice.channelId === channel.channelId;
    const unread = C.state.unread[channel.channelId] || 0;
    const row = UI.el("div", { class: "cm-channel" + (active ? " active" : "") + (inVoice ? " in-voice" : "") + (unread ? " has-unread" : ""), role: "button", tabindex: "0" }, [
      UI.el("span", { class: "cm-channel-icon", "aria-hidden": "true", text: isVoice ? "🔊" : "#" }),
      UI.el("span", { class: "cm-channel-name", text: channel.name }),
      unread ? UI.el("span", { class: "cm-unread", text: unread > 99 ? "99+" : String(unread) }) : null,
      C.state.isOwner ? UI.el("span", { class: "cm-channel-tools" }, [
        iconButton("Edit channel", "✎", () => editChannel(channel)),
        iconButton("Delete channel", "🗑", () => deleteChannel(channel))
      ]) : null
    ]);
    const activate = () => (isVoice ? C.voice.toggle(channel) : C.selectChannel(channel.channelId));
    row.addEventListener("click", activate);
    row.addEventListener("keydown", (event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); activate(); } });
    const wrap = UI.el("div", { class: "cm-channel-wrap" }, [row]);
    if (channel.topic && !isVoice) row.title = channel.topic;
    if (isVoice) { const people = voiceParticipants(channel); if (people) wrap.appendChild(people); }
    return wrap;
  }

  C.renderSidebar = function () {
    const host = document.getElementById("cm-channels");
    const layout = C.state.layout;
    if (!host || !layout) return;
    UI.clear(host);
    layout.categories.forEach((category) => {
      const isCollapsed = collapsed.has(category.categoryId);
      const head = UI.el("div", { class: "cm-category-head" }, [
        UI.el("button", { type: "button", class: "cm-category-toggle", "aria-expanded": String(!isCollapsed) }, [
          UI.el("span", { class: "cm-caret", text: isCollapsed ? "▸" : "▾" }), UI.el("span", { text: category.name })
        ]),
        C.state.isOwner ? UI.el("span", { class: "cm-category-tools" }, [
          iconButton("Add channel", "+", () => createChannel({ categoryId: category.categoryId, type: "Text" })),
          iconButton("Rename category", "✎", () => categoryDialog(category)),
          iconButton("Delete category", "🗑", () => deleteCategory(category))
        ]) : null
      ]);
      head.querySelector(".cm-category-toggle").addEventListener("click", () => {
        if (collapsed.has(category.categoryId)) collapsed.delete(category.categoryId); else collapsed.add(category.categoryId);
        C.renderSidebar();
      });
      host.appendChild(head);
      if (!isCollapsed) category.channels.forEach((channel) => host.appendChild(channelRow(channel)));
    });
    if (layout.uncategorized.length) {
      host.appendChild(UI.el("div", { class: "cm-category-head" }, [UI.el("span", { class: "cm-category-label", text: "Other channels" })]));
      layout.uncategorized.forEach((channel) => host.appendChild(channelRow(channel)));
    }
    if (C.state.isOwner) {
      host.appendChild(UI.el("div", { class: "cm-owner-actions" }, [
        (() => { const b = UI.el("button", { type: "button", class: "btn btn-sm", text: "+ Channel" }); b.addEventListener("click", () => createChannel({ type: "Text" })); return b; })(),
        (() => { const b = UI.el("button", { type: "button", class: "btn btn-sm", text: "+ Category" }); b.addEventListener("click", () => categoryDialog(null)); return b; })()
      ]));
    }
  };

  C.on("Unread", C.renderSidebar);
  C.on("Voice", C.renderSidebar);
})();
