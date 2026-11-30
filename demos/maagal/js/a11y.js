/* Accessibility menu: text size, high contrast, stop motion, highlight links. Saved per visitor. */
(function () {
  const KEY = "maagal-a11y";
  const root = document.documentElement;
  const toggle = document.getElementById("a11y-toggle");
  const panel = document.getElementById("a11y-panel");

  /** Reads saved choices (storage may be blocked, so it never throws). */
  const load = () => {
    try {
      return JSON.parse(localStorage.getItem(KEY) || "{}");
    } catch (e) {
      return {};
    }
  };
  let state = load();

  /** Applies the choices to <html> and saves them. */
  function apply() {
    root.style.setProperty("--text-scale", state.size || 1);
    state.contrast ? (root.dataset.contrast = "high") : delete root.dataset.contrast;
    state.motion ? (root.dataset.motion = "off") : delete root.dataset.motion;
    state.links ? (root.dataset.links = "on") : delete root.dataset.links;
    panel.querySelectorAll("input[data-a11y]").forEach((input) => (input.checked = !!state[input.dataset.a11y]));
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch (e) {}
  }

  /** Opens or closes the panel; Esc closes and returns focus. */
  function setOpen(open) {
    panel.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open) panel.querySelector("button, input").focus();
  }

  toggle.addEventListener("click", () => setOpen(panel.hidden));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!panel.hidden && !panel.contains(e.target) && !toggle.contains(e.target)) setOpen(false);
  });

  panel.addEventListener("click", (e) => {
    const b = e.target.closest("button[data-a11y]");
    if (!b) return;
    const size = Number(state.size || 1);
    if (b.dataset.a11y === "bigger") state.size = Math.min(1.4, +(size + 0.1).toFixed(2));
    if (b.dataset.a11y === "smaller") state.size = Math.max(0.9, +(size - 0.1).toFixed(2));
    if (b.dataset.a11y === "reset") state = {};
    apply();
    window.dispatchEvent(new Event("resize"));
  });
  panel.addEventListener("change", (e) => {
    const input = e.target.closest("input[data-a11y]");
    if (!input) return;
    state[input.dataset.a11y] = input.checked;
    apply();
  });

  apply();
})();
