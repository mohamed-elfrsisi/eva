/* Bootstrap for the stand-alone /friends page (no team context). */
(function () {
  "use strict";
  const C = window.Community;
  C.mountFriends(document.getElementById("friends-root"));
  C.hub.start();
  C.on("ConnectionState", (state) => {
    const badge = document.getElementById("friends-conn");
    if (badge) { badge.textContent = state === "connected" ? "Live" : state === "reconnecting" ? "Reconnecting…" : "Offline"; badge.className = "badge " + (state === "connected" ? "badge-success" : ""); }
  });
})();
