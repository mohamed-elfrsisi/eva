/* Progressive enhancement for the Razor login/register pages. The forms work without JavaScript. */
(function () {
  "use strict";

  function passwordScore(value) {
    let score = 0;
    if (value.length >= 8) score++;
    if (/\p{Lu}/u.test(value) && /\p{Ll}/u.test(value)) score++;
    if (/\d/.test(value)) score++;
    if (/[^\p{L}\d]/u.test(value)) score++;
    return score;
  }

  const bemo = document.getElementById("bemo");
  const bemoSpeech = document.getElementById("bemo-speech");
  const bemoEmail = document.querySelector("[data-bemo-email]");
  const bemoPassword = document.querySelector("[data-bemo-password]");
  const bemoForm = document.querySelector("[data-bemo-form]") || document.querySelector(".auth-form");
  let bemoPasswordVisible = false;
  let bemoSpeechTimer;

  function bemoReact(mood, message) {
    if (!bemo || !bemoSpeech) return;
    bemo.dataset.mood = mood;
    bemo.classList.remove("react");
    void bemo.offsetWidth;
    bemo.classList.add("react");
    window.clearTimeout(bemoSpeechTimer);
    bemoSpeech.textContent = message;
    bemoSpeech.classList.remove("visible");
    void bemoSpeech.offsetWidth;
    bemoSpeech.classList.add("visible");
    bemoSpeechTimer = window.setTimeout(() => bemoSpeech.classList.remove("visible"), 5200);
  }

  function bemoEmailName() {
    const value = String(bemoEmail && bemoEmail.value || "").trim();
    const name = value.split("@")[0].replace(/[^\p{L}\p{N}._-]/gu, "").slice(0, 22);
    return name || "friend";
  }

  function bemoPasswordMood() {
    if (!bemoPassword) return;
    const value = bemoPassword.value;
    if (bemoPasswordVisible) {
      bemoReact("wow", "Careful — your password is visible. I am looking away. Mostly.");
    } else if (value.length > 0) {
      const score = passwordScore(value);
      const note = score >= 3
        ? "Strong choice. I’ll still cover my eyes."
        : score >= 2
          ? "Password mode — I’ll cover my eyes. Promise."
          : "Short and sweet. A few more characters would be safer.";
      bemoReact("shy", note);
    } else {
      bemoReact("idle", "Your password stays between us. I won’t peek.");
    }
  }

  if (bemoEmail) {
    bemoEmail.addEventListener("focus", () => bemoReact("hello", "Hi there. Tell me who is focusing today."));
    bemoEmail.addEventListener("input", () => {
      if (!bemoEmail.value.trim()) {
        bemoReact("idle", "Hi, I’m Bemo — your AI study assistant.");
        return;
      }
      bemoReact("hello", "Welcome ya " + bemoEmailName() + " — I am Bemo, your AI assistant in this journey.");
    });
    bemoEmail.addEventListener("blur", () => {
      if (!bemoEmail.value.trim()) {
        bemoReact("idle", "Whenever you are ready. I will keep the focus room warm.");
      } else if (bemoEmail.validity && bemoEmail.validity.typeMismatch) {
        bemoReact("thinking", "That email looks a little lost. Try it once more?");
      } else {
        bemoReact("happy", "Nice to meet you, " + bemoEmailName() + ".");
      }
    });
  }

  if (bemoPassword) {
    bemoPassword.addEventListener("focus", bemoPasswordMood);
    bemoPassword.addEventListener("input", bemoPasswordMood);
    bemoPassword.addEventListener("blur", () => {
      if (!bemoPassword.value) bemoReact("thinking", "Empty password. I will guard the door anyway.");
      else if (!bemoPasswordVisible) bemoReact("shy", "I saw nothing. Your secret is safe.");
    });
    const warnCapsLock = (event) => {
      if (event.getModifierState && event.getModifierState("CapsLock")) {
        bemoReact("thinking", "Caps Lock is on. Tiny letters are safer here.");
      }
    };
    bemoPassword.addEventListener("keydown", warnCapsLock);
    bemoPassword.addEventListener("keyup", warnCapsLock);
  }

  if (bemoForm) {
    bemoForm.addEventListener("submit", () => {
      const hasPassword = Boolean(bemoForm.querySelector('input[type="password"]'));
      bemoReact("sending", hasPassword
        ? "Opening the focus room. Let’s go!"
        : "Sending your reset link. Hold tight for one second.");
    });
  }

  document.querySelectorAll("[data-toggle-password]").forEach((button) => {
    const input = button.closest(".input-wrap").querySelector("input");
    button.addEventListener("click", () => {
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      button.textContent = show ? "Hide" : "Show";
      button.setAttribute("aria-pressed", String(show));
      button.setAttribute("aria-label", show ? "Hide password" : "Show password");
      bemoPasswordVisible = show;
      if (show) bemoReact("wow", "Ooooh, that’s your password now. I saw nothing… maybe.");
      else if (bemoPassword && bemoPassword.value.length > 0) bemoReact("shy", "Covered again. Your secret is safe.");
      else bemoReact("idle", "Safe and covered. Ready when you are.");
    });
  });

  if (bemo) {
    let bemoGreetings = 0;
    const greetings = [
      ["hello", "Hey! Click me again if you want a little wave."],
      ["happy", "You’ve got this. One small step at a time."],
      ["wow", "Still here, still focused. I like your style."],
      ["thinking", "Deep thoughts only in this study room."]
    ];
    bemo.addEventListener("click", () => {
      const greeting = greetings[bemoGreetings++ % greetings.length];
      bemoReact(greeting[0], greeting[1]);
    });
  }

  const passwordInput = document.querySelector("[data-password-input]");
  const meter = document.querySelector("[data-password-meter]");
  const label = document.querySelector("[data-password-label]");
  if (passwordInput && meter) {
    const fill = meter.querySelector("span");
    const words = ["Too short", "Weak", "Fair", "Good", "Strong"];
    const colors = ["var(--c-danger)", "var(--c-danger)", "var(--c-medium)", "var(--c-success)", "var(--c-success)"];
    passwordInput.addEventListener("input", () => {
      const value = passwordInput.value;
      const score = value ? passwordScore(value) : 0;
      fill.style.width = (value ? Math.max(1, score) * 25 : 0) + "%";
      fill.style.background = colors[score];
      if (label && value) label.textContent = words[score];
    });
  }

  document.querySelectorAll("form[data-loading-text]").forEach((form) => {
    form.addEventListener("submit", (event) => {
      const submitter = event.submitter;
      if (submitter && submitter.hasAttribute("formnovalidate")) return;
      const button = submitter || form.querySelector("button[type=submit]");
      if (!button) return;
      button.dataset.label = button.textContent;
      button.textContent = form.dataset.loadingText;
      // Disable after the browser has collected the form data.
      setTimeout(() => { button.disabled = true; }, 0);
    });
  });

  // Restore buttons when the page is shown from the back/forward cache.
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    document.querySelectorAll("button[data-label]").forEach((button) => {
      button.textContent = button.dataset.label;
      button.disabled = false;
    });
  });
})();
