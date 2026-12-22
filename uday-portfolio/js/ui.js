/* ==========================================================================
   UI.JS — Renders all sections from config.js + interactive UI widgets
   Includes: toast, menu, FAQ accordion, draggable skill chips, 3D tilt cards,
   floating project preview, copy email, and mailto contact form.
   ========================================================================== */

import { SITE_CONFIG } from "./config.js";
import { playClick, playHover } from "./sound.js";

// Small helper to escape HTML safely when building dynamic markup
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// ---------- Toast Notification ----------
export function showToast(message, icon = "ph-sparkle") {
  const container = document.getElementById("toast-container");
  if (!container) return;

  const toast = document.createElement("div");
  toast.className = "toast";
  toast.setAttribute("role", "status");
  toast.innerHTML = `<i class="ph ${escapeHtml(icon)}" aria-hidden="true"></i><span>${escapeHtml(message)}</span>`;

  // Keep max 2 visible at once
  while (container.children.length >= 2) {
    container.firstElementChild.remove();
  }

  container.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add("is-visible"));

  setTimeout(() => {
    toast.classList.remove("is-visible");
    setTimeout(() => toast.remove(), 350);
  }, 3200);
}

// ---------- Unique Animated Code Covers for Concept Lab ----------
function getConceptCoverMarkup(coverType) {
  switch (coverType) {
    case "orbit":
      return `
        <div class="cover-scene cover-orbit">
          <div class="orbit-ring r3"><span class="orbit-planet"></span></div>
          <div class="orbit-ring r2"><span class="orbit-planet"></span></div>
          <div class="orbit-ring r1"><span class="orbit-planet"></span></div>
          <div class="orbit-sun"></div>
          <div class="orbit-bars"><span></span><span></span><span></span><span></span><span></span></div>
        </div>
      `;
    case "bazaar":
      return `
        <div class="cover-scene cover-bazaar">
          <div class="bazaar-grid"></div>
          <div class="bazaar-cards">
            <div class="bazaar-tile"><div class="bazaar-tile-img"></div><div class="bazaar-tile-line"></div></div>
            <div class="bazaar-tile"><div class="bazaar-tile-img"></div><div class="bazaar-tile-line"></div></div>
            <div class="bazaar-tile"><div class="bazaar-tile-img"></div><div class="bazaar-tile-line"></div></div>
          </div>
        </div>
      `;
    case "pulse":
      return `
        <div class="cover-scene cover-pulse">
          <svg class="pulse-svg" viewBox="0 0 280 90" aria-hidden="true">
            <path class="pulse-line" d="M0 54 L52 54 L70 28 L88 76 L108 16 L128 66 L146 42 L168 54 L280 54"/>
          </svg>
          <div class="pulse-ring-badge"><span class="pulse-ring-dot"></span>LIVE PULSE UI</div>
        </div>
      `;
    case "skyline":
      return `
        <div class="cover-scene cover-skyline">
          <div class="sky-cloud"></div>
          <div class="sky-rain"><span></span><span></span><span></span></div>
          <div class="sky-buildings">
            <span class="sky-b b1"></span>
            <span class="sky-b b2"></span>
            <span class="sky-b b3"></span>
            <span class="sky-b b4"></span>
            <span class="sky-b b5"></span>
            <span class="sky-b b6"></span>
          </div>
        </div>
      `;
    case "inkwell":
      return `
        <div class="cover-scene cover-inkwell">
          <div class="ink-sheet">
            <div class="ink-line l1"></div>
            <div class="ink-line l2"></div>
            <div class="ink-line l3"></div>
            <div class="ink-caret-row"><div class="ink-line l4"></div><span class="ink-caret"></span></div>
          </div>
        </div>
      `;
    case "bytequest":
    default:
      return `
        <div class="cover-scene cover-bytequest">
          <div class="byte-frame">
            <div class="byte-prompt"><span>&gt; const level =</span><span>01</span></div>
            <div class="byte-options">
              <div class="byte-opt">A) let x</div>
              <div class="byte-opt is-win">B) ===</div>
              <div class="byte-opt">C) null</div>
              <div class="byte-opt">D) void</div>
            </div>
          </div>
        </div>
      `;
  }
}

// Floating preview card markup for Selected Work rows
function getProjectPreviewMarkup(project) {
  const stackLabel = project.stack.join(" · ");
  return `
    <div class="preview-art" data-theme="${escapeHtml(project.theme)}">
      <div class="preview-art-grid"></div>
      <div class="preview-art-top">
        <div class="preview-dots"><span></span><span></span><span></span></div>
        <span class="mono-label">${escapeHtml(project.index)}</span>
      </div>
      <div class="preview-art-ui">
        <div class="preview-bar w-90"></div>
        <div class="preview-bar w-60"></div>
        <div class="preview-bar w-80"></div>
        <div class="preview-bar w-45"></div>
      </div>
      <div>
        <div class="preview-art-title">${escapeHtml(project.title)}</div>
        <span class="mono-label">${escapeHtml(stackLabel)}</span>
      </div>
    </div>
  `;
}

// ---------- Render All Sections From Config ----------
export function renderSite() {
  const cfg = SITE_CONFIG;

  document.title = cfg.meta.siteTitle;
  document.querySelectorAll("[data-brand]").forEach((el) => {
    el.textContent = cfg.meta.brandText;
  });

  const navResume = document.getElementById("nav-resume");
  if (navResume) navResume.setAttribute("href", cfg.profile.resumeUrl);

  // Desktop nav
  const desktopNav = document.getElementById("desktop-nav");
  if (desktopNav) {
    desktopNav.innerHTML = cfg.nav
      .map(
        (item) =>
          `<a class="nav-link" href="${escapeHtml(item.href)}">${escapeHtml(item.label)}</a>`
      )
      .join("");
  }

  // Full-screen menu
  const menuLoc = document.getElementById("menu-location");
  if (menuLoc) menuLoc.textContent = cfg.profile.location;

  const menuLinks = document.getElementById("menu-links");
  if (menuLinks) {
    menuLinks.innerHTML = cfg.nav
      .map(
        (item, i) => `
          <a class="menu-link" href="${escapeHtml(item.href)}" style="transition-delay:${80 + i * 45}ms">
            <span class="menu-link-index">(${escapeHtml(item.index)})</span>
            <span>${escapeHtml(item.label)}</span>
          </a>`
      )
      .join("");
  }

  const menuFooter = document.getElementById("menu-footer");
  if (menuFooter) {
    menuFooter.innerHTML = `
      <span class="mono-label">${escapeHtml(cfg.profile.email)}</span>
      <div class="menu-socials">
        <a href="${escapeHtml(cfg.profile.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
          <i class="ph ph-github-logo" aria-hidden="true"></i> GitHub
        </a>
        <a href="${escapeHtml(cfg.profile.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">
          <i class="ph ph-linkedin-logo" aria-hidden="true"></i> LinkedIn
        </a>
        <a href="${escapeHtml(cfg.profile.resumeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm" download>
          <i class="ph ph-file-arrow-down" aria-hidden="true"></i> Resume
        </a>
      </div>
    `;
  }

  // Hero
  const setText = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  setText("hero-badge-text", cfg.hero.badge);
  setText("hero-small-label", cfg.hero.smallLabel);
  setText("hero-subline", cfg.hero.subline);

  const heroTitle = document.getElementById("hero-title");
  if (heroTitle) {
    heroTitle.innerHTML = cfg.hero.headingLines
      .map(
        (line, idx) =>
          `<span class="line-wrap"><span class="line-inner ${idx === 1 ? "hero-accent-line" : ""}">${escapeHtml(line)}</span></span>`
      )
      .join("");
  }

  const heroActions = document.getElementById("hero-actions");
  if (heroActions) {
    heroActions.innerHTML = `
      <a href="${escapeHtml(cfg.hero.primaryCta.href)}" class="btn btn-pop magnetic">
        <span>${escapeHtml(cfg.hero.primaryCta.label)}</span>
        <i class="ph ${escapeHtml(cfg.hero.primaryCta.icon)}" aria-hidden="true"></i>
      </a>
      <a href="${escapeHtml(cfg.hero.secondaryCta.href)}" class="btn btn-ghost magnetic">
        <i class="ph ${escapeHtml(cfg.hero.secondaryCta.icon)}" aria-hidden="true"></i>
        <span>${escapeHtml(cfg.hero.secondaryCta.label)}</span>
      </a>
    `;
  }

  // Marquee (duplicated twice for seamless infinite loop)
  const marqueeTrack = document.getElementById("marquee-track");
  if (marqueeTrack) {
    const itemsHtml = cfg.marquee
      .map(
        (word) =>
          `<span class="marquee-item"><span>${escapeHtml(word)}</span><i class="ph-fill ph-sparkle marquee-star" aria-hidden="true"></i></span>`
      )
      .join("");
    marqueeTrack.innerHTML = `<div class="marquee-group">${itemsHtml}</div><div class="marquee-group" aria-hidden="true">${itemsHtml}</div>`;
  }

  // About
  setText("about-label", cfg.about.label);
  setText("about-heading", cfg.about.heading);
  const aboutCopy = document.getElementById("about-copy");
  if (aboutCopy) {
    aboutCopy.innerHTML = cfg.about.paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
  }
  const aboutFacts = document.getElementById("about-facts");
  if (aboutFacts) {
    aboutFacts.innerHTML = cfg.about.facts
      .map(
        (f) => `
          <div class="fact-row">
            <div class="fact-icon"><i class="ph ${escapeHtml(f.icon)}" aria-hidden="true"></i></div>
            <div class="fact-meta">
              <span class="mono-label">${escapeHtml(f.label)}</span>
              <span class="fact-value">${escapeHtml(f.value)}</span>
            </div>
          </div>`
      )
      .join("");
  }

  // Skills (4 groups, NO percentage bars)
  setText("skills-label", cfg.skills.label);
  setText("skills-heading", cfg.skills.heading);
  setText("skills-note", cfg.skills.note);
  const skillsGrid = document.getElementById("skills-grid");
  if (skillsGrid) {
    skillsGrid.innerHTML = cfg.skills.groups
      .map(
        (group) => `
          <article class="skill-group" data-accent="${escapeHtml(group.accent)}">
            <div class="skill-group-header">
              <h3 class="skill-group-title">
                <i class="ph ${escapeHtml(group.icon)}" aria-hidden="true"></i>
                <span>${escapeHtml(group.title)}</span>
              </h3>
              <span class="mono-label">${group.items.length} items</span>
            </div>
            <div class="skill-chips">
              ${group.items
                .map(
                  (item) => `
                    <span class="skill-chip" tabindex="0">
                      <i class="ph ${escapeHtml(item.icon)}" aria-hidden="true"></i>
                      <span>${escapeHtml(item.name)}</span>
                    </span>`
                )
                .join("")}
            </div>
          </article>`
      )
      .join("");
  }

  // Selected Work (hide Live button automatically when live === "")
  setText("work-label", cfg.projects.label);
  setText("work-heading", cfg.projects.heading);
  setText("work-subheading", cfg.projects.subheading);
  const projectList = document.getElementById("project-list");
  if (projectList) {
    projectList.innerHTML = cfg.projects.items
      .map((proj) => {
        const liveBtn = proj.live
          ? `<a href="${escapeHtml(proj.live)}" target="_blank" rel="noopener noreferrer" class="btn btn-pop btn-sm magnetic">
               <i class="ph ph-arrow-up-right" aria-hidden="true"></i>
               <span>Live</span>
             </a>`
          : "";
        return `
          <article class="project-row" data-project-id="${escapeHtml(proj.id)}" data-cursor-mode="view">
            <span class="project-index">${escapeHtml(proj.index)}</span>
            <h3 class="project-title">${escapeHtml(proj.title)}</h3>
            <div class="project-meta">
              <p class="project-desc">${escapeHtml(proj.description)}</p>
              <div class="stack-tags">
                ${proj.stack.map((s) => `<span class="stack-tag">${escapeHtml(s)}</span>`).join("")}
              </div>
            </div>
            <div class="project-actions">
              ${liveBtn}
              <a href="${escapeHtml(proj.code)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm magnetic">
                <i class="ph ph-github-logo" aria-hidden="true"></i>
                <span>Code</span>
              </a>
            </div>
          </article>`;
      })
      .join("");
  }

  // Concept Lab (always shows visible "Concept" tag)
  setText("lab-label", cfg.conceptLab.label);
  setText("lab-heading", cfg.conceptLab.heading);
  setText("lab-subheading", cfg.conceptLab.subheading);
  const labGrid = document.getElementById("lab-grid");
  if (labGrid) {
    labGrid.innerHTML = cfg.conceptLab.items
      .map(
        (item) => `
          <button type="button" class="lab-card tilt-card" data-concept-id="${escapeHtml(item.id)}" data-cursor-mode="view">
            <div class="card-glare" aria-hidden="true"></div>
            <div class="lab-cover">
              <span class="lab-index-badge">${escapeHtml(item.index)}</span>
              <span class="concept-badge">
                <i class="ph ph-flask" aria-hidden="true"></i>
                ${escapeHtml(item.tag || "Concept")}
              </span>
              ${getConceptCoverMarkup(item.coverType)}
            </div>
            <div class="lab-body">
              <div class="lab-title-row">
                <h3 class="lab-title">${escapeHtml(item.title)}</h3>
                <i class="ph ph-arrow-up-right" aria-hidden="true"></i>
              </div>
              <p class="lab-subtitle">${escapeHtml(item.subtitle)}</p>
              <div class="lab-footer-line">
                <span class="mono-label">Design Idea</span>
                <span class="mono-label">Preview</span>
              </div>
            </div>
          </button>`
      )
      .join("");
  }

  // Services + Method
  setText("services-label", cfg.services.label);
  setText("services-heading", cfg.services.heading);
  const servicesGrid = document.getElementById("services-grid");
  if (servicesGrid) {
    servicesGrid.innerHTML = cfg.services.items
      .map(
        (svc) => `
          <article class="service-card tilt-card">
            <div class="card-glare" aria-hidden="true"></div>
            <div class="service-top">
              <div class="service-icon"><i class="ph ${escapeHtml(svc.icon)}" aria-hidden="true"></i></div>
              <span class="mono-label">(${escapeHtml(svc.index)})</span>
            </div>
            <h3 class="service-title">${escapeHtml(svc.title)}</h3>
            <p class="service-desc">${escapeHtml(svc.description)}</p>
          </article>`
      )
      .join("");
  }

  setText("method-label", cfg.method.label);
  const methodGrid = document.getElementById("method-grid");
  if (methodGrid) {
    methodGrid.innerHTML = cfg.method.steps
      .map(
        (step) => `
          <article class="method-step">
            <div class="method-step-top">
              <span class="mono-label">${escapeHtml(step.index)}</span>
              <i class="ph ${escapeHtml(step.icon)}" aria-hidden="true"></i>
            </div>
            <h3>${escapeHtml(step.title)}</h3>
            <p>${escapeHtml(step.description)}</p>
          </article>`
      )
      .join("");
  }

  // Experience + Journey
  setText("experience-label", cfg.experience.label);
  setText("experience-heading", cfg.experience.heading);
  const expList = document.getElementById("experience-list");
  if (expList) {
    expList.innerHTML = cfg.experience.items
      .map(
        (exp) => `
          <article class="experience-card">
            <div class="exp-top">
              <div class="exp-icon"><i class="ph ${escapeHtml(exp.icon)}" aria-hidden="true"></i></div>
              <span class="mono-label exp-duration">${escapeHtml(exp.duration)}</span>
            </div>
            <h3 class="exp-role">${escapeHtml(exp.role)}</h3>
            <p class="exp-summary">${escapeHtml(exp.summary)}</p>
          </article>`
      )
      .join("");
  }

  setText("journey-label", cfg.journey.label);
  setText("journey-heading", cfg.journey.heading);
  const timelineItems = document.getElementById("timeline-items");
  if (timelineItems) {
    timelineItems.innerHTML = cfg.journey.items
      .map(
        (item) => `
          <article class="timeline-item" data-status="${escapeHtml(item.status)}">
            <span class="timeline-dot" aria-hidden="true"></span>
            <span class="mono-label timeline-period">
              <i class="ph ${escapeHtml(item.icon)}" aria-hidden="true"></i>
              ${escapeHtml(item.period)}
            </span>
            <h3 class="timeline-title">${escapeHtml(item.title)}</h3>
            <p class="timeline-detail">${escapeHtml(item.detail)}</p>
          </article>`
      )
      .join("");
  }

  // FAQ
  setText("faq-label", cfg.faq.label);
  setText("faq-heading", cfg.faq.heading);
  const faqList = document.getElementById("faq-list");
  if (faqList) {
    faqList.innerHTML = cfg.faq.items
      .map(
        (item, i) => `
          <div class="faq-item ${i === 0 ? "is-open" : ""}">
            <button type="button" class="faq-trigger" aria-expanded="${i === 0 ? "true" : "false"}" aria-controls="faq-panel-${i}">
              <span class="faq-question">${escapeHtml(item.question)}</span>
              <span class="faq-icon" aria-hidden="true"><i class="ph ph-plus"></i></span>
            </button>
            <div class="faq-panel" id="faq-panel-${i}">
              <div class="faq-panel-inner">
                <p class="faq-answer">${escapeHtml(item.answer)}</p>
              </div>
            </div>
          </div>`
      )
      .join("");
  }

  // Contact
  setText("contact-label", cfg.contact.label);
  setText("contact-heading", cfg.contact.heading);
  setText("contact-subline", cfg.contact.subline);
  setText("contact-form-note", cfg.contact.formNote);

  const contactInfo = document.getElementById("contact-info");
  if (contactInfo) {
    contactInfo.innerHTML = `
      <div class="contact-card">
        <div class="contact-card-left">
          <div class="contact-card-icon"><i class="ph ph-envelope-simple" aria-hidden="true"></i></div>
          <div class="contact-card-text">
            <span class="mono-label">Email</span>
            <a href="mailto:${escapeHtml(cfg.profile.email)}" class="contact-card-value">${escapeHtml(cfg.profile.email)}</a>
          </div>
        </div>
        <button type="button" class="btn btn-outline btn-sm magnetic" id="copy-email-btn">
          <i class="ph ph-copy" aria-hidden="true"></i>
          <span>Copy</span>
        </button>
      </div>

      <div class="contact-card">
        <div class="contact-card-left">
          <div class="contact-card-icon"><i class="ph ph-phone" aria-hidden="true"></i></div>
          <div class="contact-card-text">
            <span class="mono-label">Phone</span>
            <a href="${escapeHtml(cfg.profile.phoneHref)}" class="contact-card-value">${escapeHtml(cfg.profile.phone)}</a>
          </div>
        </div>
        <a href="${escapeHtml(cfg.profile.phoneHref)}" class="btn btn-outline btn-sm magnetic">
          <i class="ph ph-phone-call" aria-hidden="true"></i>
          <span>Call</span>
        </a>
      </div>

      <div class="contact-card">
        <div class="contact-card-left">
          <div class="contact-card-icon"><i class="ph ph-map-pin" aria-hidden="true"></i></div>
          <div class="contact-card-text">
            <span class="mono-label">Location</span>
            <span class="contact-card-value">${escapeHtml(cfg.profile.location)}</span>
          </div>
        </div>
      </div>

      <div class="contact-links-row">
        <a href="${escapeHtml(cfg.profile.github)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost magnetic">
          <i class="ph ph-github-logo" aria-hidden="true"></i>
          <span>GitHub</span>
        </a>
        <a href="${escapeHtml(cfg.profile.linkedin)}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost magnetic">
          <i class="ph ph-linkedin-logo" aria-hidden="true"></i>
          <span>LinkedIn</span>
        </a>
        <a href="${escapeHtml(cfg.profile.resumeUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline magnetic" download>
          <i class="ph ph-file-arrow-down" aria-hidden="true"></i>
          <span>Resume</span>
        </a>
      </div>
    `;
  }

  // Footer
  const footerSocials = document.getElementById("footer-socials");
  if (footerSocials) {
    footerSocials.innerHTML = `
      <a href="${escapeHtml(cfg.profile.github)}" target="_blank" rel="noopener noreferrer" class="icon-btn magnetic" aria-label="GitHub profile">
        <i class="ph ph-github-logo" aria-hidden="true"></i>
        <span class="mono-label">GitHub</span>
      </a>
      <a href="${escapeHtml(cfg.profile.linkedin)}" target="_blank" rel="noopener noreferrer" class="icon-btn magnetic" aria-label="LinkedIn profile">
        <i class="ph ph-linkedin-logo" aria-hidden="true"></i>
        <span class="mono-label">LinkedIn</span>
      </a>
      <a href="mailto:${escapeHtml(cfg.profile.email)}" class="icon-btn magnetic" aria-label="Email Uday">
        <i class="ph ph-envelope-simple" aria-hidden="true"></i>
        <span class="mono-label">Email</span>
      </a>
    `;
  }

  const year = new Date().getFullYear();
  setText("footer-copy", `© ${year} ${cfg.profile.name} · ${cfg.profile.location}`);
}

// ---------- Wire Interactive UI Behaviors ----------
export function initUIInteractions() {
  initMenu();
  initFAQ();
  initConceptCards();
  initCopyEmail();
  initContactForm();
  initTiltAndGlare();
  initProjectFloatPreview();
  initDraggableSkillChips();
}

// Full-screen menu
function initMenu() {
  const toggleBtn = document.getElementById("menu-toggle");
  const menu = document.getElementById("fullscreen-menu");
  if (!toggleBtn || !menu) return;

  const toggleText = toggleBtn.querySelector(".menu-toggle-text");

  const setMenuState = (open) => {
    menu.classList.toggle("is-open", open);
    menu.setAttribute("aria-hidden", String(!open));
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");
    if (toggleText) toggleText.textContent = open ? "Close" : "Menu";
    document.body.classList.toggle("is-locked", open);
  };

  toggleBtn.addEventListener("click", () => {
    playClick();
    setMenuState(!menu.classList.contains("is-open"));
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      playClick();
      setMenuState(false);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("is-open")) {
      setMenuState(false);
      toggleBtn.focus();
    }
  });
}

// FAQ Accordion
function initFAQ() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const trigger = item.querySelector(".faq-trigger");
    if (!trigger) return;

    trigger.addEventListener("click", () => {
      playClick();
      const willOpen = !item.classList.contains("is-open");

      // Close sibling items for clean editorial rhythm
      items.forEach((other) => {
        other.classList.remove("is-open");
        const btn = other.querySelector(".faq-trigger");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });

      if (willOpen) {
        item.classList.add("is-open");
        trigger.setAttribute("aria-expanded", "true");
      }
    });
  });
}

// Concept Lab card toast
function initConceptCards() {
  document.querySelectorAll("[data-concept-id]").forEach((card) => {
    card.addEventListener("click", () => {
      playClick();
      showToast(SITE_CONFIG.conceptLab.toastMessage, "ph-flask");
    });
  });
}

// Copy email button
function initCopyEmail() {
  const btn = document.getElementById("copy-email-btn");
  if (!btn) return;

  btn.addEventListener("click", async () => {
    playClick();
    const email = SITE_CONFIG.profile.email;
    try {
      await navigator.clipboard.writeText(email);
      showToast(`Copied ${email}`, "ph-check-circle");
    } catch {
      // Fallback for older browsers
      const input = document.createElement("input");
      input.value = email;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
      showToast(`Copied ${email}`, "ph-check-circle");
    }
  });
}

// Contact form -> opens visitor's email client via mailto:
function initContactForm() {
  const form = document.getElementById("contact-form");
  if (!form) return;

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    playClick();

    const name = form.elements.name.value.trim();
    const email = form.elements.email.value.trim();
    const message = form.elements.message.value.trim();

    if (!name || !email || !message) {
      showToast("Please fill in your name, email, and message.", "ph-warning-circle");
      return;
    }

    const subject = encodeURIComponent(`Portfolio inquiry from ${name}`);
    const body = encodeURIComponent(`Hi Uday,\n\n${message}\n\n— ${name}\nReply to: ${email}`);
    const mailtoUrl = `mailto:${SITE_CONFIG.profile.email}?subject=${subject}&body=${body}`;

    showToast("Opening your email app...", "ph-envelope-open");
    window.location.href = mailtoUrl;
  });
}

// 3D Tilt + Moving Light Glare on cards (desktop fine pointer only)
function initTiltAndGlare() {
  const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!isDesktop || reduced) return;

  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("pointermove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = x / rect.width;
      const py = y / rect.height;

      const rotY = (px - 0.5) * 10;
      const rotX = (0.5 - py) * 10;

      card.style.setProperty("--glare-x", `${px * 100}%`);
      card.style.setProperty("--glare-y", `${py * 100}%`);
      card.style.transform = `perspective(900px) rotateX(${rotX}deg) rotateY(${rotY}deg) translateY(-4px)`;
    });

    card.addEventListener("pointerleave", () => {
      card.style.transform = "";
    });
  });

  // Moving spotlight glare on Selected Work rows
  document.querySelectorAll(".project-row").forEach((row) => {
    row.addEventListener("pointermove", (e) => {
      const rect = row.getBoundingClientRect();
      row.style.setProperty("--glare-x", `${((e.clientX - rect.left) / rect.width) * 100}%`);
      row.style.setProperty("--glare-y", `${((e.clientY - rect.top) / rect.height) * 100}%`);
    });
  });
}

// Floating preview card following cursor on Selected Work row hover
function initProjectFloatPreview() {
  const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const preview = document.getElementById("project-float-preview");
  const inner = document.getElementById("project-float-inner");
  if (!isDesktop || !preview || !inner) return;

  let curX = 0;
  let curY = 0;
  let targetX = 0;
  let targetY = 0;
  let active = false;
  let rafId = null;

  const tick = () => {
    curX += (targetX - curX) * 0.14;
    curY += (targetY - curY) * 0.14;
    preview.style.left = `${curX}px`;
    preview.style.top = `${curY}px`;
    if (active) {
      rafId = requestAnimationFrame(tick);
    } else {
      rafId = null;
    }
  };

  document.querySelectorAll(".project-row").forEach((row) => {
    const id = row.getAttribute("data-project-id");
    const project = SITE_CONFIG.projects.items.find((p) => p.id === id);
    if (!project) return;

    const getOffsetPos = (clientX, clientY) => {
      const clampedX = Math.min(window.innerWidth - 170, clientX + 175);
      const clampedY = Math.max(120, clientY - 75);
      return { x: clampedX, y: clampedY };
    };

    row.addEventListener("pointerenter", (e) => {
      playHover();
      inner.innerHTML = getProjectPreviewMarkup(project);
      const pos = getOffsetPos(e.clientX, e.clientY);
      targetX = pos.x;
      targetY = pos.y;
      curX = targetX;
      curY = targetY;
      active = true;
      preview.classList.add("is-visible");
      if (!rafId) rafId = requestAnimationFrame(tick);
    });

    row.addEventListener("pointermove", (e) => {
      const pos = getOffsetPos(e.clientX, e.clientY);
      targetX = pos.x;
      targetY = pos.y;
    });

    row.addEventListener("pointerleave", () => {
      active = false;
      preview.classList.remove("is-visible");
    });
  });
}

// Draggable Skill Chips (desktop only)
function initDraggableSkillChips() {
  const isDesktop = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const resetBtn = document.getElementById("reset-chips-btn");
  if (!isDesktop) return;

  const chips = Array.from(document.querySelectorAll(".skill-chip"));
  let movedCount = 0;

  chips.forEach((chip) => {
    let dragging = false;
    let startX = 0;
    let startY = 0;
    let baseX = 0;
    let baseY = 0;

    chip.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      dragging = true;
      chip.setPointerCapture(e.pointerId);
      chip.classList.add("is-dragging");
      startX = e.clientX;
      startY = e.clientY;
      baseX = Number(chip.dataset.dx || 0);
      baseY = Number(chip.dataset.dy || 0);
    });

    chip.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = baseX + (e.clientX - startX);
      const dy = baseY + (e.clientY - startY);
      chip.dataset.dx = String(dx);
      chip.dataset.dy = String(dy);
      chip.style.transform = `translate3d(${dx}px, ${dy}px, 0) rotate(${Math.max(-8, Math.min(8, dx * 0.04))}deg)`;
    });

    const release = () => {
      if (!dragging) return;
      dragging = false;
      chip.classList.remove("is-dragging");
      const moved = Math.abs(Number(chip.dataset.dx || 0)) > 4 || Math.abs(Number(chip.dataset.dy || 0)) > 4;
      if (moved && resetBtn) {
        movedCount++;
        resetBtn.hidden = false;
      }
    };

    chip.addEventListener("pointerup", release);
    chip.addEventListener("pointercancel", release);
  });

  if (resetBtn) {
    resetBtn.addEventListener("click", () => {
      playClick();
      chips.forEach((chip) => {
        chip.dataset.dx = "0";
        chip.dataset.dy = "0";
        chip.style.transition = "transform 0.5s cubic-bezier(0.16, 1, 0.3, 1)";
        chip.style.transform = "";
        setTimeout(() => {
          chip.style.transition = "";
        }, 520);
      });
      movedCount = 0;
      resetBtn.hidden = true;
    });
  }
}
