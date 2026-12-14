"use strict";
(() => {
  const root = document.documentElement;
  const halo = document.getElementById("cursor");
  const pill = document.getElementById("cursor-tip");
  const glyph = pill.querySelector("use");
  const label = pill.querySelector("span");
  const search = document.getElementById("search");
  const motion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
  const hints = {
    projects: ["folder", "2 demos", "blue"],
    about: ["about", "Read profile", "coral"],
    practice: ["code", "3 code samples", "violet"],
    resume: ["resume", "Preview résumé", "red"],
    terminal: ["terminal", "Try a command", "mint"],
    digitlens: ["grid", "Test the model", "mint"],
    campusroute: ["folder", "Compare routes", "blue"]
  };
  const actionable = 'button, a[href], summary, .options label';
  const enabled = () => root.classList.contains("smart") && motion.matches && !search.open;
  let frame = 0, previous = null;

  function hide() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = null;
    halo.hidden = true;
  }

  function describe(target, moving) {
    if (target.matches("[data-drag]")) {
      return ["move", moving ? "Moving window" : "Drag to move", "violet"];
    }
    if (target.matches(".file-item, .shortcut-item")) return hints[target.dataset.open];
    if (target.matches(".dock-item")) return; // The dock already has its own labels.
    if (target.matches("a[download]")) return ["resume", "Download PDF", "red"];
    if (target.matches('a[href$=".pdf"]')) return ["resume", "Open PDF", "red"];
    if (target.matches('a[href^="https://github.com/"]')) return ["external", "View on GitHub", "violet"];
    if (target.matches('a[href^="https://www.linkedin.com/"]')) return ["external", "Open LinkedIn", "blue"];
    if (target.matches('a[href="./digitlens/"]')) return ["grid", "Try drawing", "mint"];
  }

  function paint(event) {
    frame = 0;
    const node = event.target;
    if (!enabled() || !node.isConnected || node.closest(".console, input:not([type=checkbox]), [hidden], [inert]")) {
      hide();
      return;
    }
    const control = node.closest(actionable);
    const handle = !control && innerWidth >= 626 && !node.closest(".maximized") && node.closest("[data-drag]");
    const moving = Boolean(handle && (event.buttons & 1));
    if (event.buttons && !moving) return hide(); // Leave text selection unobstructed.
    const target = control?.disabled ? null : control || handle || null;
    const x = event.clientX, y = event.clientY;
    if (target !== previous || halo.hidden || halo.classList.contains("moving") !== moving) {
      previous = target;
      const hint = target && describe(target, moving);
      halo.dataset.tone = hint ? hint[2] : "blue";
      halo.classList.toggle("active", Boolean(target));
      halo.classList.toggle("moving", moving);
      pill.hidden = !hint;
      if (hint) {
        glyph.setAttribute("href", "./art/icons.svg#" + hint[0]);
        label.textContent = hint[1];
      }
    }
    // The browser draws the actual pointer. Only the glow and hint move here.
    halo.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    halo.classList.toggle("left", x > innerWidth - 175);
    halo.classList.toggle("below", y < 50);
    halo.hidden = false;
    if (!root.classList.contains("mouse")) root.classList.add("mouse");
  }

  document.addEventListener("pointermove", event => {
    if (event.pointerType !== "mouse" || !enabled()) return hide();
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => paint(event));
  }, {passive:true});

  document.addEventListener("pointerdown", event => {
    hide();
    if (event.pointerType !== "mouse") root.classList.remove("mouse");
    if (!enabled() || !event.isPrimary || event.button !== 0 ||
        !event.target.closest(actionable) || event.target.closest(":disabled")) return;
    const wave = document.createElement("i");
    wave.className = "cursor-wave";
    wave.setAttribute("aria-hidden","true");
    wave.style.left = event.clientX + "px";
    wave.style.top = event.clientY + "px";
    document.body.append(wave);
    setTimeout(() => wave.remove(), 420);
  }, {passive:true});

  // Do not leave a hint behind after the target moves or a keyboard user takes over.
  document.addEventListener("pointerout", event => { if (!event.relatedTarget) hide(); });
  for (const name of ["pointerup", "pointercancel", "keydown", "scroll", "visibilitychange"]) {
    document.addEventListener(name, hide, {capture:true, passive:true});
  }
  for (const name of ["resize", "blur", "hashchange"]) window.addEventListener(name, hide);
  motion.addEventListener("change", hide);
})();
