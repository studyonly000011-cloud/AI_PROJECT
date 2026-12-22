/* ==========================================================================
   CONFIG.JS — Single place for ALL your text, links, and project data.
   Edit this file to update your portfolio without touching HTML or other JS.
   ========================================================================== */

export const SITE_CONFIG = {
  // Basic identity & SEO
  meta: {
    siteTitle: "Uday's Portfolio",
    description:
      "Front-end web developer from Ghaziabad, Delhi NCR, India. Building responsive, interactive websites with HTML, CSS, JavaScript, GSAP, and Three.js.",
    brandText: "UDAY",
    footerNote: "Designed & coded from scratch with HTML, CSS, JavaScript, GSAP & Three.js.",
  },

  // Personal info (no street or home address)
  profile: {
    name: "Uday Thakur",
    role: "Front-End Web Developer",
    location: "Ghaziabad, Delhi NCR, India",
    email: "udayjayas800@gmail.com",
    phone: "+91 82878 66403",
    phoneHref: "tel:+918287866403",
    github: "https://github.com/studyonly000011-cloud",
    linkedin: "https://www.linkedin.com/in/uday-thakur-b69b7937b",
    resumeUrl: "assets/resume.pdf",
    languages: "Hindi, English (Intermediate)",
  },

  // Navigation links (used by header & full-screen menu)
  nav: [
    { label: "About", href: "#about", index: "01" },
    { label: "Skills", href: "#skills", index: "02" },
    { label: "Work", href: "#work", index: "03" },
    { label: "Lab", href: "#lab", index: "04" },
    { label: "Journey", href: "#journey", index: "05" },
    { label: "FAQ", href: "#faq", index: "06" },
    { label: "Contact", href: "#contact", index: "07" },
  ],

  // Hero section
  hero: {
    badge: "Open to internships and freelance front-end work",
    smallLabel: "Hey, I'm Uday Thakur",
    headingLines: ["I build websites", "that move."],
    subline:
      "Front-end developer from Delhi NCR, turning curiosity into interfaces you want to play with.",
    primaryCta: { label: "See my work", href: "#work", icon: "ph-arrow-down-right" },
    secondaryCta: { label: "Let's talk", href: "#contact", icon: "ph-chat-circle-dots" },
    hint: "Drag to rotate / Click to change colour",
  },

  // Infinite scrolling marquee items
  marquee: [
    "Front-End Developer",
    "Interactive UI",
    "Three.js Experiments",
    "GSAP Motion",
    "Clean Code",
    "Responsive Design",
    "Ghaziabad, Delhi NCR",
    "Built with Curiosity",
  ],

  // (01) About section
  about: {
    label: "(01) About",
    heading: "Curiosity, code & small details that feel alive.",
    paragraphs: [
      "I'm Uday, a BCA student who would rather build than just read about building.",
      "I fell for the web the day I saw how far a browser can go: 3D worlds, liquid motion, cursors that feel alive. Now I'm learning to make that happen, one project at a time.",
      "I care about clean layouts, smooth interaction and small details that make people stay. Next stop: backend, databases and full end-to-end products.",
    ],
    facts: [
      { icon: "ph-map-pin", label: "Based in", value: "Ghaziabad, Delhi NCR, India" },
      { icon: "ph-graduation-cap", label: "Currently", value: "BCA 4th Semester (IGNOU)" },
      { icon: "ph-translate", label: "Languages", value: "Hindi, English (Intermediate)" },
      { icon: "ph-sparkle", label: "Focus", value: "Interactive Front-End Web" },
    ],
  },

  // (02) Skills — 4 groups, NO percentage bars
  skills: {
    label: "(02) Skills",
    heading: "What I build, study & explore.",
    note: "Drag any chip on desktop to play around.",
    groups: [
      {
        title: "Core Front-End",
        icon: "ph-code",
        accent: "primary",
        items: [
          { name: "HTML5", icon: "ph-file-html" },
          { name: "CSS3", icon: "ph-file-css" },
          { name: "JavaScript", icon: "ph-file-js" },
          { name: "Responsive Design", icon: "ph-devices" },
          { name: "Git", icon: "ph-git-branch" },
          { name: "UI/UX Basics", icon: "ph-layout" },
        ],
      },
      {
        title: "Studying",
        icon: "ph-books",
        accent: "second",
        items: [
          { name: "C", icon: "ph-terminal" },
          { name: "C++", icon: "ph-brackets-curly" },
          { name: "Java", icon: "ph-coffee" },
          { name: "DBMS", icon: "ph-database" },
          { name: "Data Structures & Algorithms", icon: "ph-tree-structure" },
        ],
      },
      {
        title: "Exploring",
        icon: "ph-compass",
        accent: "pop",
        items: [
          { name: "React", icon: "ph-atom" },
          { name: "PHP", icon: "ph-brackets-angle" },
          { name: "WordPress", icon: "ph-globe" },
          { name: "Python", icon: "ph-terminal-window" },
        ],
      },
      {
        title: "Tools",
        icon: "ph-wrench",
        accent: "muted",
        items: [
          { name: "MS Word", icon: "ph-file-doc" },
          { name: "MS Excel", icon: "ph-table" },
          { name: "PowerPoint", icon: "ph-presentation" },
          { name: "Marg Software", icon: "ph-receipt" },
        ],
      },
    ],
  },

  // (03) Selected Work — Leave `live` as "" to hide the Live button
  projects: {
    label: "(03) Selected Work",
    heading: "Projects I've built.",
    subheading: "Hover a row for a live preview card, or open the code on GitHub.",
    items: [
      {
        id: "portfolio-ui-clone",
        index: "01",
        title: "Portfolio UI Clone",
        description: "Responsive portfolio interface with JavaScript animations.",
        stack: ["HTML", "CSS", "JS"],
        theme: "violet",
        pattern: "editorial",
        live: "", // Empty on purpose — Live button is hidden automatically
        code: "https://github.com/studyonly000011-cloud",
      },
      {
        id: "responsive-landing-page",
        index: "02",
        title: "Responsive Landing Page",
        description: "Multi-section page with scroll animation.",
        stack: ["HTML", "CSS", "JS"],
        theme: "cyan",
        pattern: "scroll",
        live: "",
        code: "https://github.com/studyonly000011-cloud",
      },
      {
        id: "interactive-todo-app",
        index: "03",
        title: "Interactive Todo App",
        description: "Tasks saved in local storage.",
        stack: ["JavaScript"],
        theme: "lime",
        pattern: "tasks",
        live: "",
        code: "https://github.com/studyonly000011-cloud",
      },
    ],
  },

  // (04) Concept Lab — Every item ALWAYS displays a visible "Concept" tag
  conceptLab: {
    label: "(04) Concept Lab",
    heading: "Future builds & experiments.",
    subheading:
      "These are design concepts I plan to build — not live client products yet. Click any card for status.",
    toastMessage: "Concept preview. Full build coming soon.",
    items: [
      {
        id: "orbit",
        index: "01",
        title: "Orbit",
        subtitle: "A solar system music player",
        tag: "Concept",
        coverType: "orbit",
        accent: "#C657FF",
      },
      {
        id: "neon-bazaar",
        index: "02",
        title: "Neon Bazaar",
        subtitle: "A futuristic shopping front",
        tag: "Concept",
        coverType: "bazaar",
        accent: "#41FFF4",
      },
      {
        id: "pulse",
        index: "03",
        title: "Pulse",
        subtitle: "A fitness dashboard",
        tag: "Concept",
        coverType: "pulse",
        accent: "#E3FF61",
      },
      {
        id: "skyline",
        index: "04",
        title: "Skyline",
        subtitle: "A 3D city weather app",
        tag: "Concept",
        coverType: "skyline",
        accent: "#41FFF4",
      },
      {
        id: "inkwell",
        index: "05",
        title: "Inkwell",
        subtitle: "A distraction-free writing space",
        tag: "Concept",
        coverType: "inkwell",
        accent: "#C657FF",
      },
      {
        id: "byte-quest",
        index: "06",
        title: "Byte Quest",
        subtitle: "A coding quiz game",
        tag: "Concept",
        coverType: "bytequest",
        accent: "#E3FF61",
      },
    ],
  },

  // (05) Services + Method
  services: {
    label: "(05) Services",
    heading: "How I can help.",
    items: [
      {
        index: "01",
        title: "Landing pages",
        description: "Clean, focused pages designed to present an idea clearly on desktop and mobile.",
        icon: "ph-browser",
      },
      {
        index: "02",
        title: "Portfolio websites",
        description: "Personal sites that highlight your work, skills, and links without unnecessary clutter.",
        icon: "ph-identification-card",
      },
      {
        index: "03",
        title: "Responsive fixes",
        description: "Fixing broken layouts, spacing, and mobile breakpoints so pages feel right on every screen.",
        icon: "ph-device-mobile",
      },
      {
        index: "04",
        title: "Simple animations and interactions",
        description: "Smooth scroll reveals, hover states, and thoughtful micro-interactions that stay lightweight.",
        icon: "ph-sparkle",
      },
    ],
  },

  method: {
    label: "How I work",
    steps: [
      {
        index: "01",
        title: "Listen",
        description: "Understand what the page needs to do and who will use it.",
        icon: "ph-ear",
      },
      {
        index: "02",
        title: "Sketch",
        description: "Plan the layout, section order, visual mood, and motion cues.",
        icon: "ph-pencil-ruler",
      },
      {
        index: "03",
        title: "Build",
        description: "Write clean, responsive HTML, CSS, and JavaScript with smooth interactions.",
        icon: "ph-code-block",
      },
      {
        index: "04",
        title: "Polish",
        description: "Test across screen sizes, refine timing, spacing, and accessibility.",
        icon: "ph-magic-wand",
      },
    ],
  },

  // (06) Experience + Journey
  experience: {
    label: "(06) Experience",
    heading: "Real-world work.",
    items: [
      {
        role: "Billing Executive",
        duration: "3 months",
        summary: "Worked on Marg billing software, handling day-to-day billing tasks with accuracy and speed.",
        icon: "ph-receipt",
      },
    ],
  },

  journey: {
    label: "Journey",
    heading: "Learning path so far.",
    items: [
      {
        period: "Completed",
        title: "Senior Secondary (12th), CBSE",
        detail: "Built the academic foundation before diving deeper into computer science.",
        icon: "ph-check-circle",
        status: "done",
      },
      {
        period: "2025 to 2028 · Pursuing",
        title: "BCA, IGNOU — 4th Semester",
        detail: "Strengthening core programming, DBMS, and software fundamentals.",
        icon: "ph-graduation-cap",
        status: "active",
      },
      {
        period: "2025 to 2028 · Pursuing",
        title: "MDCE (Master Diploma in Computer Engineering), IICS Delhi",
        detail: "Hands-on computer engineering training alongside my degree.",
        icon: "ph-cpu",
        status: "active",
      },
      {
        period: "4 Months · Ongoing",
        title: "Digital Marketing + AI Course",
        detail: "Exploring how modern web interfaces meet content, visibility, and AI workflows.",
        icon: "ph-trend-up",
        status: "active",
      },
      {
        period: "Up Next",
        title: "Backend, databases & end-to-end projects",
        detail: "Moving from interactive front-ends into complete full-stack web products.",
        icon: "ph-rocket-launch",
        status: "next",
      },
    ],
  },

  // (07) FAQ
  faq: {
    label: "(07) FAQ",
    heading: "Quick answers.",
    items: [
      {
        question: "Are you available?",
        answer: "Yes, for internships and small freelance front-end work.",
      },
      {
        question: "What do you build with?",
        answer: "HTML, CSS and JavaScript, plus GSAP and Three.js for motion and 3D.",
      },
      {
        question: "Are the Concept Lab items real products?",
        answer: "No, they are design ideas I plan to build.",
      },
    ],
  },

  // (08) Contact
  contact: {
    label: "(08) Contact",
    heading: "Let's build something.",
    subline:
      "Have an internship opportunity, a small front-end task, or just want to say hello? Reach out directly or send an email below.",
    formNote: "Submitting opens your email app with a pre-filled message — nothing is sent to a server.",
  },
};
