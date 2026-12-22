/* ==========================================================================
   MAIN.JS — Entry point that boots the entire portfolio cleanly
   ========================================================================== */

import { renderSite, initUIInteractions, showToast } from "./ui.js";
import { initCursorAndMagnetics } from "./cursor.js";
import { initHero3D } from "./hero3d.js";
import { runLoader, initAnimations, playHeroEntrance } from "./animations.js";
import { toggleSound, playHover, playClick, playChime, playExplode } from "./sound.js";

function initSoundToggle() {
  const btn = document.getElementById("sound-toggle");
  const icon = document.getElementById("sound-icon");
  const state = document.getElementById("sound-state");
  if (!btn || !icon || !state) return;

  btn.addEventListener("click", () => {
    const isOn = toggleSound();
    btn.setAttribute("aria-pressed", String(isOn));
    btn.setAttribute("title", isOn ? "Sound: On" : "Sound: Off");
    icon.className = isOn ? "ph ph-speaker-high" : "ph ph-speaker-simple-slash";
    state.textContent = isOn ? "On" : "Off";
    showToast(isOn ? "Sound effects turned on." : "Sound effects muted.", isOn ? "ph-speaker-high" : "ph-speaker-simple-slash");
  });

  // Gentle hover/click sound hooks across interactive controls
  document.addEventListener("pointerenter", (e) => {
    if (e.target && typeof e.target.closest === "function" && e.target.closest("a, button")) {
      playHover();
    }
  }, true);

  document.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => playClick());
  });
}

// Secret easter egg: typing "uday" explodes and regroups the 3D shapes
function initEasterEgg(hero3d) {
  const secret = "uday";
  let buffer = "";

  document.addEventListener("keydown", (e) => {
    // Ignore typing inside form inputs
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;
    if (e.key.length !== 1) return;

    buffer = (buffer + e.key.toLowerCase()).slice(-secret.length);
    if (buffer === secret) {
      buffer = "";
      if (hero3d && typeof hero3d.explode === "function") {
        hero3d.explode();
      } else {
        showToast("Boom! Uday mode activated.", "ph-sparkle");
      }
    }
  });
}

// Boot sequence
function boot() {
  // 1. Render all text, links, cards, and sections from config.js
  renderSite();

  // 2. Wire interactive UI (menu, FAQ, toast, form, tilt cards, draggable chips)
  initUIInteractions();

  // 3. Start custom cursor & magnetic buttons (desktop only)
  initCursorAndMagnetics();

  // 4. Hook up Web Audio sound toggle (OFF by default)
  initSoundToggle();

  // 5. Initialize interactive Three.js hero scene (wrapped safely so loader always finishes)
  const paletteNameEl = document.getElementById("palette-name");
  let hero3d = null;
  try {
    hero3d = initHero3D({
      onPaletteChange: (palette) => {
        if (paletteNameEl) paletteNameEl.textContent = palette.name;
        playChime();
        showToast(`Palette switched to ${palette.name}`, "ph-palette");
      },
      onExplode: () => {
        playExplode();
        showToast("Boom! You found the secret \"uday\" easter egg.", "ph-shooting-star");
      },
    });
  } catch (err) {
    console.warn("Hero 3D scene failed to start — using CSS fallback.", err);
  }

  // 6. Listen for "uday" easter egg keystrokes
  initEasterEgg(hero3d);

  // 7. Start Lenis + GSAP ScrollTrigger + velocity marquee
  initAnimations();

  // 8. Run loading curtain (max 3s) and trigger hero reveal entrance
  runLoader(() => {
    playHeroEntrance();
  });
}

// ES modules are deferred by default, so DOM is ready once parsed
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", boot);
} else {
  boot();
}
