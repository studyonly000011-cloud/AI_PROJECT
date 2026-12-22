/* ==========================================================================
   ANIMATIONS.JS — Loader, Lenis smooth scroll, GSAP ScrollTrigger reveals,
   scroll-velocity marquee, timeline draw line & navbar scroll spy.
   Safe fallback: if any CDN script fails, all content remains visible.
   ========================================================================== */

let lenisInstance = null;
let scrollVelocity = 0;

// 1) Loading Screen (0 to 100 counter, name reveal, curtain exit; ALWAYS < 3s)
export function runLoader(onComplete) {
  const loader = document.getElementById("loader");
  const countEl = document.getElementById("loader-count");
  const barEl = document.getElementById("loader-bar-fill");

  if (!loader) {
    if (typeof onComplete === "function") onComplete();
    return;
  }

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) {
    loader.classList.add("is-done");
    if (typeof onComplete === "function") onComplete();
    return;
  }

  document.body.classList.add("is-locked");
  requestAnimationFrame(() => loader.classList.add("is-revealed"));

  const duration = 1250; // Counter duration (ms)
  const start = performance.now();
  let exited = false;

  const exitLoader = () => {
    if (exited) return;
    exited = true;
    if (countEl) countEl.textContent = "100";
    if (barEl) barEl.style.transform = "scaleX(1)";
    loader.classList.add("is-exiting");
    document.body.classList.remove("is-locked");
    if (typeof onComplete === "function") onComplete();
    setTimeout(() => loader.classList.add("is-done"), 900);
  };

  // Hard safety timer — never longer than 3 seconds under any condition
  setTimeout(exitLoader, 2400);

  const step = (now) => {
    if (exited) return;
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const num = Math.round(eased * 100);
    if (countEl) countEl.textContent = String(num).padStart(2, "0");
    if (barEl) barEl.style.transform = `scaleX(${eased})`;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      setTimeout(exitLoader, 160);
    }
  };
  requestAnimationFrame(step);
}

// 2) Infinite Marquee speeding up with scroll velocity
function initVelocityMarquee() {
  const track = document.getElementById("marquee-track");
  if (!track) return;

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduced) return;

  let offset = 0;
  let lastTime = performance.now();

  const loop = (now) => {
    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    const firstGroup = track.firstElementChild;
    const groupWidth = firstGroup ? firstGroup.offsetWidth : 0;

    if (groupWidth > 0) {
      const baseSpeed = 62;
      const boost = Math.min(Math.abs(scrollVelocity) * 14, 340);
      offset += (baseSpeed + boost) * dt;
      if (offset >= groupWidth) offset -= groupWidth;
      track.style.transform = `translate3d(${-offset}px, 0, 0)`;
    }

    scrollVelocity *= 0.92;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

// 3) Split heading text into animatable word spans while preserving accessibility
function splitHeadingWords(el) {
  const text = el.textContent.trim();
  if (!text) return [];
  const words = text.split(/\s+/);
  el.innerHTML = words
    .map(
      (word) =>
        `<span class="reveal-word"><span class="reveal-word-inner">${word}</span></span>`
    )
    .join(" ");
  return el.querySelectorAll(".reveal-word-inner");
}

// 4) Main scroll, navbar, Lenis & GSAP initialization
export function initAnimations() {
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const navbar = document.getElementById("navbar");

  // Navbar backdrop on scroll + track native velocity fallback
  let lastScrollY = window.scrollY;
  window.addEventListener(
    "scroll",
    () => {
      const y = window.scrollY;
      if (navbar) navbar.classList.toggle("is-scrolled", y > 40);
      scrollVelocity = (y - lastScrollY) * 0.6;
      lastScrollY = y;
    },
    { passive: true }
  );

  initVelocityMarquee();

  // Active nav link highlight using IntersectionObserver
  const sections = document.querySelectorAll("main section[id]");
  const navLinks = document.querySelectorAll(".nav-link");
  const spyObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach((link) => {
            link.classList.toggle("is-active", link.getAttribute("href") === `#${id}`);
          });
        }
      });
    },
    { rootMargin: "-40% 0px -50% 0px" }
  );
  sections.forEach((sec) => spyObserver.observe(sec));

  // Initialize Lenis smooth scroll if available
  const hasLenis = typeof window.Lenis === "function";
  const hasGsap = typeof window.gsap !== "undefined";
  const hasScrollTrigger = typeof window.ScrollTrigger !== "undefined";

  if (hasLenis && !reduced) {
    lenisInstance = new window.Lenis({
      duration: 1.15,
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.2,
    });

    lenisInstance.on("scroll", (e) => {
      scrollVelocity = e.velocity * 0.9;
      if (hasScrollTrigger) window.ScrollTrigger.update();
    });

    if (hasGsap) {
      window.gsap.ticker.add((time) => lenisInstance.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        lenisInstance.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Smooth anchor link navigation through Lenis
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        const href = anchor.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        lenisInstance.scrollTo(target, { offset: -20 });
      });
    });
  }

  // Fallback timeline scroll progress if GSAP ScrollTrigger isn't loaded
  const timelineProgress = document.getElementById("timeline-progress");
  const timelineEl = document.getElementById("timeline");

  if (!hasGsap || !hasScrollTrigger || reduced) {
    if (timelineProgress && timelineEl) {
      const updateFallbackLine = () => {
        const rect = timelineEl.getBoundingClientRect();
        const progress = Math.max(
          0,
          Math.min(1, (window.innerHeight * 0.72 - rect.top) / Math.max(rect.height, 1))
        );
        timelineProgress.style.transform = `scaleY(${progress})`;
      };
      window.addEventListener("scroll", updateFallbackLine, { passive: true });
      updateFallbackLine();
    }
    return;
  }

  // Register GSAP ScrollTrigger safely
  const gsap = window.gsap;
  gsap.registerPlugin(window.ScrollTrigger);

  // Heading word reveals (using gsap.from so text stays visible if JS fails)
  document.querySelectorAll(".reveal-heading").forEach((heading) => {
    const words = splitHeadingWords(heading);
    if (!words.length) return;
    gsap.from(words, {
      yPercent: 110,
      opacity: 0,
      duration: 0.72,
      stagger: 0.045,
      ease: "power3.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger: heading,
        start: "top 88%",
        once: true,
      },
    });
  });

  // Subtle stagger reveals for cards & rows
  const staggerGroups = [
    { sel: ".about-copy p, .fact-row", trigger: "#about" },
    { sel: ".skill-group", trigger: "#skills" },
    { sel: ".project-row", trigger: "#work" },
    { sel: ".lab-card", trigger: "#lab" },
    { sel: ".service-card", trigger: "#services" },
    { sel: ".method-step", trigger: ".method-grid" },
    { sel: ".experience-card, .timeline-item", trigger: "#journey" },
    { sel: ".faq-item", trigger: "#faq" },
  ];

  staggerGroups.forEach(({ sel, trigger }) => {
    const nodes = document.querySelectorAll(sel);
    if (!nodes.length) return;
    gsap.from(nodes, {
      y: 28,
      opacity: 0,
      duration: 0.65,
      stagger: 0.07,
      ease: "power2.out",
      clearProps: "transform,opacity",
      scrollTrigger: {
        trigger,
        start: "top 82%",
        once: true,
      },
    });
  });

  // Drawing timeline progress line linked to scroll position
  if (timelineProgress && timelineEl) {
    gsap.to(timelineProgress, {
      scaleY: 1,
      ease: "none",
      scrollTrigger: {
        trigger: timelineEl,
        start: "top 72%",
        end: "bottom 62%",
        scrub: 0.4,
      },
    });
  }
}

export function playHeroEntrance() {
  const hasGsap = typeof window.gsap !== "undefined";
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!hasGsap || reduced) return;

  const gsap = window.gsap;
  const tl = gsap.timeline({ defaults: { ease: "power3.out" } });

  tl.from("#hero-badge, #palette-indicator", {
    y: -14,
    opacity: 0,
    duration: 0.55,
    stagger: 0.08,
    clearProps: "transform,opacity",
  })
    .from(
      "#hero-small-label",
      { y: 18, opacity: 0, duration: 0.5, clearProps: "transform,opacity" },
      "-=0.35"
    )
    .from(
      "#hero-title .line-inner",
      { yPercent: 108, opacity: 0, duration: 0.8, stagger: 0.1, clearProps: "transform,opacity" },
      "-=0.3"
    )
    .from(
      "#hero-subline, #hero-actions .btn, #hero-hint, .scroll-cue",
      { y: 20, opacity: 0, duration: 0.55, stagger: 0.06, clearProps: "transform,opacity" },
      "-=0.45"
    );
}
