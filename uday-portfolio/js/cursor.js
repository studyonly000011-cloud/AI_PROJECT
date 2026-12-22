/* ==========================================================================
   CURSOR.JS — Custom cursor (dot + lagging ring) & magnetic buttons
   Automatically disabled on touch devices / coarse pointers.
   ========================================================================== */

export function initCursorAndMagnetics() {
  const canHover = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!canHover) return;

  const dot = document.getElementById("cursor-dot");
  const ring = document.getElementById("cursor-ring");
  const label = document.getElementById("cursor-label");
  if (!dot || !ring || !label) return;

  document.body.classList.add("has-custom-cursor");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let ringX = mouseX;
  let ringY = mouseY;

  window.addEventListener(
    "pointermove",
    (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      dot.style.left = `${mouseX}px`;
      dot.style.top = `${mouseY}px`;
    },
    { passive: true }
  );

  // Smooth lagging ring loop
  const renderRing = () => {
    const speed = reducedMotion ? 1 : 0.16;
    ringX += (mouseX - ringX) * speed;
    ringY += (mouseY - ringY) * speed;
    ring.style.left = `${ringX}px`;
    ring.style.top = `${ringY}px`;
    requestAnimationFrame(renderRing);
  };
  requestAnimationFrame(renderRing);

  const setMode = (mode) => {
    ring.classList.remove("is-hover", "is-view", "is-drag");
    dot.classList.remove("is-hidden");
    label.textContent = "";

    if (mode === "hover") {
      ring.classList.add("is-hover");
    } else if (mode === "view") {
      ring.classList.add("is-view");
      dot.classList.add("is-hidden");
      label.textContent = "View";
    } else if (mode === "drag") {
      ring.classList.add("is-drag");
      dot.classList.add("is-hidden");
      label.textContent = "Drag";
    }
  };

  // Delegate hover states cleanly so dynamically rendered cards work automatically
  document.addEventListener("pointerover", (e) => {
    const target = e.target;
    if (!target || typeof target.closest !== "function") return;

    if (target.closest("a, button, input, textarea, .skill-chip")) {
      const viewCard = target.closest('[data-cursor-mode="view"]');
      if (viewCard && !target.closest(".project-actions a")) {
        setMode("view");
      } else {
        setMode("hover");
      }
      return;
    }

    if (target.closest('[data-cursor-mode="view"]')) {
      setMode("view");
      return;
    }

    if (target.closest('[data-cursor-mode="drag"]')) {
      setMode("drag");
      return;
    }

    setMode("default");
  });

  document.addEventListener("mouseleave", () => {
    dot.style.opacity = "0";
    ring.style.opacity = "0";
  });

  document.addEventListener("mouseenter", () => {
    dot.style.opacity = "";
    ring.style.opacity = "";
  });

  // Magnetic buttons
  if (reducedMotion) return;
  document.querySelectorAll(".magnetic").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      el.style.transform = `translate3d(${relX * 0.22}px, ${relY * 0.22}px, 0)`;
    });

    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    });
  });
}
