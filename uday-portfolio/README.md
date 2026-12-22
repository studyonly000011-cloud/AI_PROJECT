# Uday's Portfolio

Interactive personal portfolio website for **Uday Thakur**, built with plain **HTML, CSS, and vanilla JavaScript (ES Modules)** — no React, no build step, and no `npm install`.

## Folder Structure

```text
uday-portfolio/
  index.html
  css/
    base.css         (colours, fonts, reset, film grain)
    layout.css       (navbar, hero, sections, footer)
    components.css   (loader, cursor, buttons, cards, covers, FAQ, toast)
    responsive.css   (tablet & mobile styles)
  js/
    config.js        (ALL text, links, skills, projects, and FAQ in one place)
    main.js          (starts everything + "uday" easter egg)
    hero3d.js        (Three.js floating neon island & glossy shapes)
    cursor.js        (custom cursor + magnetic buttons)
    animations.js    (loader, Lenis, GSAP ScrollTrigger, marquee, timeline)
    ui.js            (renders sections from config.js + interactive widgets)
    sound.js         (Web Audio API hover/click sounds, OFF by default)
  assets/
    favicon.svg
    resume.pdf       (add your own PDF file here)
  README.md
```

## How to Run Locally

Because this site uses JavaScript **ES modules**, double-clicking `index.html` will **not** load the scripts properly due to browser CORS rules.

Run it with **VS Code Live Server**:
1. Open the `uday-portfolio` folder in VS Code.
2. Install the **Live Server** extension by Ritwick Dey (if you don't have it).
3. Right-click `index.html` → click **"Open with Live Server"**.

## How to Edit Your Content

Open **`js/config.js`** — every piece of text, link, skill, project, concept card, timeline item, and FAQ answer lives there.

- **Add a live project link:** Find the project in `SITE_CONFIG.projects.items` and paste your URL inside `live: "https://..."`. The **Live** button appears automatically when `live` is not empty.
- **Add your resume:** Put your PDF file inside `assets/` and name it **`resume.pdf`**.

## Easter Egg

Try typing **`uday`** anywhere on the page (outside the contact form inputs).
