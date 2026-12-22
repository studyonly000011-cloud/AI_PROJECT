/* ==========================================================================
   HERO3D.JS — Interactive Three.js hero scene
   Features:
   - Floating neon island (desk, laptop w/ canvas screen, glowing lamp, trees, neon rings)
   - 30-50 glossy floating shapes (rounded crosses, rings, capsules, cubes)
   - Custom springy physics: center attraction, cursor repulsion, soft collisions
   - Drag to rotate with inertia & ease-back; click (no drag) to switch palette
   - Mouse parallax, touch pan-y safety, scroll wheel never zooms
   - Pauses when off-screen or tab hidden; pixelRatio capped at 1.5
   - Easter egg explode() method triggered by typing "uday"
   ========================================================================== */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const PALETTES = [
  {
    id: "violet",
    name: "Violet",
    primary: 0xc657ff,
    second: 0x41fff4,
    accent: 0xe3ff61,
    foliage: 0x3b1f63,
    rock: 0x190f2b,
    rim: 0xc657ff,
  },
  {
    id: "cyan",
    name: "Cyan",
    primary: 0x41fff4,
    second: 0x6c8cff,
    accent: 0xe3ff61,
    foliage: 0x143e52,
    rock: 0x0e1828,
    rim: 0x41fff4,
  },
  {
    id: "lime",
    name: "Lime",
    primary: 0xc4ff4d,
    second: 0x41fff4,
    accent: 0xe3ff61,
    foliage: 0x263f22,
    rock: 0x131b14,
    rim: 0xc4ff4d,
  },
  {
    id: "blue",
    name: "Blue",
    primary: 0x5e9bff,
    second: 0xc657ff,
    accent: 0x41fff4,
    foliage: 0x1a2e5c,
    rock: 0x0e1326,
    rim: 0x5e9bff,
  },
];

// Draws a crisp fake code editor texture for the laptop screen (no external images)
function createLaptopScreenTexture(primaryHex = "#C657FF", secondHex = "#41FFF4") {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 160;
  const ctx = canvas.getContext("2d");

  ctx.fillStyle = "#0b0718";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Top bar dots
  ctx.fillStyle = "#ff5f7e";
  ctx.beginPath(); ctx.arc(16, 14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e3ff61";
  ctx.beginPath(); ctx.arc(30, 14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = secondHex;
  ctx.beginPath(); ctx.arc(44, 14, 4, 0, Math.PI * 2); ctx.fill();

  // Subtle glowing code bars
  const lines = [
    { x: 18, y: 38, w: 96, c: primaryHex },
    { x: 32, y: 54, w: 145, c: secondHex },
    { x: 32, y: 70, w: 120, c: "#f6f6f6" },
    { x: 46, y: 86, w: 162, c: "#e3ff61" },
    { x: 32, y: 102, w: 88, c: primaryHex },
    { x: 18, y: 118, w: 68, c: secondHex },
    { x: 18, y: 134, w: 134, c: "rgba(246,246,246,0.5)" },
  ];

  lines.forEach((line) => {
    ctx.fillStyle = line.c;
    ctx.beginPath();
    if (ctx.roundRect) {
      ctx.roundRect(line.x, line.y, line.w, 8, 4);
    } else {
      ctx.rect(line.x, line.y, line.w, 8);
    }
    ctx.fill();
  });

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Soft radial glow sprite texture (lightweight glow without heavy bloom pass)
function createGlowTexture() {
  const size = 256;
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
  grad.addColorStop(0.28, "rgba(255, 255, 255, 0.35)");
  grad.addColorStop(0.65, "rgba(255, 255, 255, 0.08)");
  grad.addColorStop(1, "rgba(255, 255, 255, 0)");

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
}

// Helper to build a rounded cross out of two rounded bars
function buildRoundedCross(material, geoBar) {
  const group = new THREE.Group();
  const barA = new THREE.Mesh(geoBar, material);
  const barB = new THREE.Mesh(geoBar, material);
  barB.rotation.z = Math.PI / 2;
  group.add(barA, barB);
  return group;
}

export function initHero3D({ onPaletteChange, onExplode } = {}) {
  const heroSection = document.getElementById("hero");
  const canvas = document.getElementById("hero-canvas");
  const fallbackBg = document.querySelector(".hero-fallback-bg");

  if (!heroSection || !canvas) {
    return null;
  }

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let isMobile = window.innerWidth < 768;
  let paletteIndex = 0;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    console.warn("WebGL unavailable — keeping CSS fallback background.", err);
    return null;
  }

  // Handle context loss gracefully
  canvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    if (fallbackBg) fallbackBg.style.opacity = "1";
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
  renderer.setSize(heroSection.clientWidth, heroSection.clientHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;

  const scene = new THREE.Scene();

  // Environment reflections via RoomEnvironment so pieces look genuinely glossy
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(
    42,
    heroSection.clientWidth / Math.max(heroSection.clientHeight, 1),
    0.1,
    100
  );
  camera.position.set(0, 1.15, isMobile ? 11.4 : 9.4);

  // Subtle ambient + directional + neon rim lights
  const ambientLight = new THREE.AmbientLight(0xd9ccff, 0.55);
  scene.add(ambientLight);

  const keyLight = new THREE.DirectionalLight(0xffffff, 1.45);
  keyLight.position.set(5, 8, 6);
  scene.add(keyLight);

  const primaryLight = new THREE.PointLight(PALETTES[0].primary, 18, 22, 1.6);
  primaryLight.position.set(-4.5, 3.2, 4.5);
  scene.add(primaryLight);

  const secondLight = new THREE.PointLight(PALETTES[0].second, 15, 22, 1.6);
  secondLight.position.set(5.5, -1.2, 3.5);
  scene.add(secondLight);

  // Root group rotated by drag + mouse parallax
  const sceneRoot = new THREE.Group();
  scene.add(sceneRoot);

  // Shift island right on desktop so left hero heading stays crisp & readable
  const updateSceneOffset = () => {
    isMobile = window.innerWidth < 768;
    if (isMobile) {
      sceneRoot.position.set(0, -0.35, -0.6);
      sceneRoot.scale.setScalar(0.78);
      camera.position.z = 11.2;
    } else if (window.innerWidth < 1100) {
      sceneRoot.position.set(1.05, 0.0, 0);
      sceneRoot.scale.setScalar(0.88);
      camera.position.z = 9.8;
    } else {
      sceneRoot.position.set(1.9, 0.0, 0);
      sceneRoot.scale.setScalar(1);
      camera.position.z = 9.1;
    }
  };
  updateSceneOffset();

  // ---------- Shared Materials ----------
  const glowTex = createGlowTexture();

  const matPrimary = new THREE.MeshPhysicalMaterial({
    color: PALETTES[0].primary,
    roughness: 0.16,
    metalness: 0.25,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    emissive: PALETTES[0].primary,
    emissiveIntensity: 0.18,
  });

  const matSecond = new THREE.MeshPhysicalMaterial({
    color: PALETTES[0].second,
    roughness: 0.14,
    metalness: 0.28,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    emissive: PALETTES[0].second,
    emissiveIntensity: 0.2,
  });

  const matObsidian = new THREE.MeshPhysicalMaterial({
    color: 0x100c19,
    roughness: 0.12,
    metalness: 0.65,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
  });

  const matWhite = new THREE.MeshPhysicalMaterial({
    color: 0xf4f2f8,
    roughness: 0.22,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
  });

  const matNeonPrimary = new THREE.MeshStandardMaterial({
    color: PALETTES[0].primary,
    emissive: PALETTES[0].primary,
    emissiveIntensity: 2.2,
    roughness: 0.2,
    metalness: 0.1,
  });

  const matNeonSecond = new THREE.MeshStandardMaterial({
    color: PALETTES[0].second,
    emissive: PALETTES[0].second,
    emissiveIntensity: 2.0,
    roughness: 0.2,
    metalness: 0.1,
  });

  const matRock = new THREE.MeshStandardMaterial({
    color: PALETTES[0].rock,
    roughness: 0.78,
    metalness: 0.15,
    flatShading: true,
  });

  const matDeck = new THREE.MeshStandardMaterial({
    color: 0x201536,
    roughness: 0.55,
    metalness: 0.2,
    flatShading: true,
  });

  const matFoliage = new THREE.MeshStandardMaterial({
    color: PALETTES[0].foliage,
    roughness: 0.65,
    metalness: 0.12,
    flatShading: true,
  });

  const matTrunk = new THREE.MeshStandardMaterial({
    color: 0x2c1e38,
    roughness: 0.88,
    flatShading: true,
  });

  const matWood = new THREE.MeshStandardMaterial({
    color: 0x231736,
    roughness: 0.45,
    metalness: 0.3,
  });

  // Soft background aura sprite behind island
  const haloSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: PALETTES[0].primary,
      transparent: true,
      opacity: 0.42,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  haloSprite.scale.set(9.5, 9.5, 1);
  haloSprite.position.set(0, 0.2, -2.5);
  sceneRoot.add(haloSprite);

  // ---------- B) FLOATING NEON ISLAND ----------
  const islandGroup = new THREE.Group();
  sceneRoot.add(islandGroup);

  // Faceted rocky underside
  const rockGeo = new THREE.CylinderGeometry(2.05, 0.42, 1.35, 9);
  const rockMesh = new THREE.Mesh(rockGeo, matRock);
  rockMesh.position.y = -0.82;
  rockMesh.rotation.y = 0.25;
  islandGroup.add(rockMesh);

  // Lower floating crystal tip
  const rockTip = new THREE.Mesh(new THREE.ConeGeometry(0.65, 0.9, 6), matRock);
  rockTip.rotation.x = Math.PI;
  rockTip.position.set(0.05, -1.72, -0.04);
  islandGroup.add(rockTip);

  // Small orbiting mini-rocks beneath the island
  const miniRocks = [];
  for (let i = 0; i < 4; i++) {
    const mr = new THREE.Mesh(
      new THREE.DodecahedronGeometry(0.14 + (i % 2) * 0.06, 0),
      i % 2 === 0 ? matRock : matPrimary
    );
    const angle = (i / 4) * Math.PI * 2 + 0.4;
    mr.position.set(Math.cos(angle) * 1.45, -1.35 - (i % 2) * 0.35, Math.sin(angle) * 1.25);
    islandGroup.add(mr);
    miniRocks.push({ mesh: mr, baseY: mr.position.y, phase: i * 1.7 });
  }

  // Flat deck disc on top
  const deckGeo = new THREE.CylinderGeometry(2.12, 2.02, 0.26, 12);
  const deckMesh = new THREE.Mesh(deckGeo, matDeck);
  deckMesh.position.y = -0.05;
  islandGroup.add(deckMesh);

  // Neon trim rim around island edge
  const deckTrim = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.045, 14, 64), matNeonPrimary);
  deckTrim.rotation.x = Math.PI / 2;
  deckTrim.position.y = 0.07;
  islandGroup.add(deckTrim);

  // Outer rotating neon rings around the base
  const outerRingA = new THREE.Mesh(new THREE.TorusGeometry(2.58, 0.035, 14, 80), matNeonSecond);
  outerRingA.rotation.x = Math.PI / 2 + 0.12;
  outerRingA.position.y = -0.15;
  islandGroup.add(outerRingA);

  const outerRingB = new THREE.Mesh(new THREE.TorusGeometry(2.9, 0.022, 12, 80), matNeonPrimary);
  outerRingB.rotation.x = Math.PI / 2 - 0.22;
  outerRingB.rotation.y = 0.3;
  outerRingB.position.y = -0.22;
  islandGroup.add(outerRingB);

  // Desk assembly
  const deskGroup = new THREE.Group();
  deskGroup.position.set(-0.08, 0.08, -0.08);
  islandGroup.add(deskGroup);

  const tableTop = new THREE.Mesh(new RoundedBoxGeometry(1.75, 0.1, 0.92, 3, 0.03), matWood);
  tableTop.position.y = 0.68;
  deskGroup.add(tableTop);

  // Glowing strip on back edge of desk
  const deskStrip = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.028, 0.028), matNeonSecond);
  deskStrip.position.set(0, 0.72, -0.45);
  deskGroup.add(deskStrip);

  // 4 Desk legs
  const legGeo = new THREE.CylinderGeometry(0.035, 0.028, 0.68, 8);
  const legOffsets = [
    [-0.74, 0.34, -0.34],
    [0.74, 0.34, -0.34],
    [-0.74, 0.34, 0.34],
    [0.74, 0.34, 0.34],
  ];
  legOffsets.forEach(([x, y, z]) => {
    const leg = new THREE.Mesh(legGeo, matObsidian);
    leg.position.set(x, y, z);
    deskGroup.add(leg);
  });

  // Laptop
  const laptopGroup = new THREE.Group();
  laptopGroup.position.set(-0.08, 0.74, 0.04);
  laptopGroup.rotation.y = 0.14;
  deskGroup.add(laptopGroup);

  const laptopBase = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.04, 0.52, 2, 0.015), matWhite);
  laptopGroup.add(laptopBase);

  const laptopLid = new THREE.Mesh(new RoundedBoxGeometry(0.76, 0.48, 0.03, 2, 0.015), matObsidian);
  laptopLid.position.set(0, 0.23, -0.26);
  laptopLid.rotation.x = -0.22;
  laptopGroup.add(laptopLid);

  let screenTexture = createLaptopScreenTexture("#C657FF", "#41FFF4");
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTexture });
  const screenPlane = new THREE.Mesh(new THREE.PlaneGeometry(0.68, 0.41), screenMat);
  screenPlane.position.set(0, 0, 0.018);
  laptopLid.add(screenPlane);

  // Glowing desk lamp
  const lampGroup = new THREE.Group();
  lampGroup.position.set(0.62, 0.73, -0.14);
  lampGroup.rotation.y = -0.45;
  deskGroup.add(lampGroup);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.16, 0.045, 16), matObsidian);
  lampGroup.add(lampBase);

  const lampStem1 = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.44, 8), matWhite);
  lampStem1.position.set(0, 0.22, -0.05);
  lampStem1.rotation.x = -0.28;
  lampGroup.add(lampStem1);

  const lampStem2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), matWhite);
  lampStem2.position.set(0, 0.47, 0.02);
  lampStem2.rotation.x = 0.85;
  lampGroup.add(lampStem2);

  const lampShade = new THREE.Mesh(new THREE.ConeGeometry(0.13, 0.18, 16, 1, false), matPrimary);
  lampShade.position.set(0, 0.54, 0.18);
  lampShade.rotation.x = 0.45;
  lampGroup.add(lampShade);

  const lampBulbMat = new THREE.MeshBasicMaterial({ color: PALETTES[0].accent });
  const lampBulb = new THREE.Mesh(new THREE.SphereGeometry(0.055, 12, 12), lampBulbMat);
  lampBulb.position.set(0, 0.48, 0.2);
  lampGroup.add(lampBulb);

  const lampGlow = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: glowTex,
      color: PALETTES[0].accent,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
  );
  lampGlow.scale.set(0.95, 0.95, 1);
  lampGlow.position.copy(lampBulb.position);
  lampGroup.add(lampGlow);

  const lampLight = new THREE.PointLight(PALETTES[0].accent, 3.2, 3.6);
  lampLight.position.set(0, 0.42, 0.24);
  lampGroup.add(lampLight);

  // Tiny coffee mug on left of desk
  const mug = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.058, 0.12, 12), matNeonSecond);
  mug.position.set(-0.62, 0.79, 0.16);
  deskGroup.add(mug);

  // Low-poly trees around the desk
  function createTree(x, z, scale = 1) {
    const tree = new THREE.Group();
    tree.position.set(x, 0.08, z);
    tree.scale.setScalar(scale);

    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.085, 0.42, 7), matTrunk);
    trunk.position.y = 0.21;
    tree.add(trunk);

    const cone1 = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.52, 7), matFoliage);
    cone1.position.y = 0.56;
    tree.add(cone1);

    const cone2 = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.44, 7), matFoliage);
    cone2.position.y = 0.84;
    tree.add(cone2);

    const tip = new THREE.Mesh(new THREE.OctahedronGeometry(0.06, 0), matNeonPrimary);
    tip.position.y = 1.1;
    tree.add(tip);

    islandGroup.add(tree);
  }

  createTree(-1.35, -0.78, 1.08);
  createTree(-1.42, 0.45, 0.76);
  createTree(1.28, -0.85, 0.94);
  createTree(1.42, 0.52, 0.68);

  // ---------- A) FLOATING GLOSSY SHAPES WITH PHYSICS ----------
  const shapeCount = isMobile ? 18 : 42;
  const shapesGroup = new THREE.Group();
  sceneRoot.add(shapesGroup);

  const geoCapsule = new THREE.CapsuleGeometry(0.14, 0.26, 6, 12);
  const geoRing = new THREE.TorusGeometry(0.22, 0.075, 12, 24);
  const geoCube = new RoundedBoxGeometry(0.32, 0.32, 0.32, 3, 0.07);
  const geoCrossBar = new RoundedBoxGeometry(0.46, 0.14, 0.14, 3, 0.045);

  const shapeMaterials = [matPrimary, matObsidian, matWhite, matSecond];
  const bodies = [];

  for (let i = 0; i < shapeCount; i++) {
    const mat = shapeMaterials[i % shapeMaterials.length];
    const kind = i % 4;
    let mesh;
    let radius = 0.28;

    if (kind === 0) {
      mesh = buildRoundedCross(mat, geoCrossBar);
      radius = 0.3;
    } else if (kind === 1) {
      mesh = new THREE.Mesh(geoRing, mat);
      radius = 0.29;
    } else if (kind === 2) {
      mesh = new THREE.Mesh(geoCapsule, mat);
      radius = 0.26;
    } else {
      mesh = new THREE.Mesh(geoCube, mat);
      radius = 0.27;
    }

    // Spread pieces in a balanced spherical shell around the floating island
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    const dist = 2.65 + Math.random() * (isMobile ? 1.7 : 2.35);

    const home = new THREE.Vector3(
      Math.sin(phi) * Math.cos(theta) * dist * 1.15,
      Math.cos(phi) * dist * 0.72 + 0.15,
      Math.sin(phi) * Math.sin(theta) * dist * 0.85
    );

    mesh.position.copy(home);
    mesh.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
    const s = 0.72 + Math.random() * 0.56;
    mesh.scale.setScalar(s);
    shapesGroup.add(mesh);

    bodies.push({
      mesh,
      home,
      pos: mesh.position,
      vel: new THREE.Vector3(),
      rotSpeed: new THREE.Vector3(
        (Math.random() - 0.5) * 0.012,
        (Math.random() - 0.5) * 0.012,
        (Math.random() - 0.5) * 0.01
      ),
      radius: radius * s,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // ---------- Palette Switcher ----------
  function applyPalette(idx) {
    paletteIndex = (idx + PALETTES.length) % PALETTES.length;
    const p = PALETTES[paletteIndex];

    document.documentElement.setAttribute("data-palette", p.id);

    matPrimary.color.setHex(p.primary);
    matPrimary.emissive.setHex(p.primary);
    matSecond.color.setHex(p.second);
    matSecond.emissive.setHex(p.second);

    matNeonPrimary.color.setHex(p.primary);
    matNeonPrimary.emissive.setHex(p.primary);
    matNeonSecond.color.setHex(p.second);
    matNeonSecond.emissive.setHex(p.second);

    matFoliage.color.setHex(p.foliage);
    matRock.color.setHex(p.rock);

    primaryLight.color.setHex(p.primary);
    secondLight.color.setHex(p.second);
    haloSprite.material.color.setHex(p.rim);
    lampBulbMat.color.setHex(p.accent);
    lampGlow.material.color.setHex(p.accent);
    lampLight.color.setHex(p.accent);

    // Refresh laptop screen texture to match active neon palette
    const newTex = createLaptopScreenTexture(
      `#${p.primary.toString(16).padStart(6, "0")}`,
      `#${p.second.toString(16).padStart(6, "0")}`
    );
    screenMat.map = newTex;
    screenMat.needsUpdate = true;
    screenTexture.dispose();
    screenTexture = newTex;

    if (typeof onPaletteChange === "function") {
      onPaletteChange(p);
    }
  }

  // ---------- Easter Egg: Explode & Regroup ----------
  let explodeFlash = 0;
  function explode() {
    explodeFlash = 1;
    bodies.forEach((b) => {
      const dir = b.pos.clone().normalize();
      if (dir.lengthSq() < 0.01) dir.set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
      const power = 0.24 + Math.random() * 0.22;
      b.vel.addScaledVector(dir, power);
      b.rotSpeed.multiplyScalar(4.2);
    });
    if (typeof onExplode === "function") {
      onExplode();
    }
  }

  // ---------- Interaction State (Orbit drag, Parallax, Click) ----------
  let targetRotY = 0;
  let targetRotX = 0;
  let currentRotY = 0;
  let currentRotX = 0;
  let velRotY = 0;
  let velRotX = 0;

  let parallaxX = 0;
  let parallaxY = 0;

  let isDragging = false;
  let pointerDown = false;
  let startX = 0;
  let startY = 0;
  let lastX = 0;
  let lastY = 0;
  let movedDist = 0;
  let touchDecided = null; // "rotate" | "scroll" | null

  // 3D pointer coordinate for cursor repulsion physics
  const raycaster = new THREE.Raycaster();
  const pointerNDC = new THREE.Vector2(10, 10);
  const pointerPlane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const pointerWorld = new THREE.Vector3(100, 100, 100);
  const localPointer = new THREE.Vector3(100, 100, 100);
  let pointerActive = false;

  const isInteractiveTarget = (el) => {
    if (!el) return false;
    return Boolean(el.closest("a, button, input, textarea, label"));
  };

  heroSection.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    if (isInteractiveTarget(e.target)) return;

    pointerDown = true;
    isDragging = false;
    touchDecided = e.pointerType === "touch" ? null : "rotate";
    startX = e.clientX;
    startY = e.clientY;
    lastX = e.clientX;
    lastY = e.clientY;
    movedDist = 0;
  });

  window.addEventListener("pointermove", (e) => {
    const rect = heroSection.getBoundingClientRect();
    if (rect.bottom > 0 && rect.top < window.innerHeight) {
      pointerNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      pointerActive = true;
      parallaxX = pointerNDC.x * 0.22;
      parallaxY = pointerNDC.y * 0.14;
    }

    if (!pointerDown) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    const totalDx = Math.abs(e.clientX - startX);
    const totalDy = Math.abs(e.clientY - startY);
    movedDist = Math.hypot(totalDx, totalDy);

    // On touch screens, let vertical swipe scroll the page naturally
    if (e.pointerType === "touch" && touchDecided === null && movedDist > 6) {
      touchDecided = totalDx > totalDy ? "rotate" : "scroll";
    }

    if (touchDecided === "rotate" && movedDist > 3) {
      isDragging = true;
      velRotY = dx * 0.008;
      velRotX = dy * 0.0055;
      targetRotY += velRotY;
      targetRotX = THREE.MathUtils.clamp(targetRotX + velRotX, -0.58, 0.58);
    }

    lastX = e.clientX;
    lastY = e.clientY;
  }, { passive: true });

  const endPointer = (e) => {
    if (!pointerDown) return;
    const wasClick = movedDist < 6 && !isInteractiveTarget(e.target);
    pointerDown = false;
    isDragging = false;
    touchDecided = null;

    if (wasClick) {
      applyPalette(paletteIndex + 1);
    }
  };

  window.addEventListener("pointerup", endPointer);
  window.addEventListener("pointercancel", endPointer);
  heroSection.addEventListener("pointerleave", () => {
    pointerActive = false;
    parallaxX = 0;
    parallaxY = 0;
  });

  // Resize handler
  const onResize = () => {
    const w = heroSection.clientWidth;
    const h = Math.max(heroSection.clientHeight, 1);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    updateSceneOffset();
  };
  window.addEventListener("resize", onResize);

  // ---------- Performance Pause Controls ----------
  let heroVisible = true;
  let tabVisible = !document.hidden;
  let rafId = null;

  const observer = new IntersectionObserver(
    (entries) => {
      heroVisible = entries[0]?.isIntersecting ?? true;
      if (heroVisible && tabVisible && !rafId) startLoop();
    },
    { threshold: 0.02 }
  );
  observer.observe(heroSection);

  document.addEventListener("visibilitychange", () => {
    tabVisible = !document.hidden;
    if (heroVisible && tabVisible && !rafId) startLoop();
  });

  // ---------- Animation Loop ----------
  const clock = new THREE.Clock();
  const tempDelta = new THREE.Vector3();
  const tempPush = new THREE.Vector3();

  function renderFrame() {
    rafId = null;
    if (!heroVisible || !tabVisible) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    const t = clock.elapsedTime;

    // Ease scene rotation back gently when released
    if (!isDragging) {
      velRotY *= 0.92;
      velRotX *= 0.92;
      targetRotY += velRotY;
      targetRotX += velRotX;

      targetRotY = THREE.MathUtils.lerp(targetRotY, 0, 0.025);
      targetRotX = THREE.MathUtils.lerp(targetRotX, 0, 0.025);
    }

    currentRotY = THREE.MathUtils.lerp(currentRotY, targetRotY + parallaxX, 0.08);
    currentRotX = THREE.MathUtils.lerp(currentRotX, targetRotX - parallaxY * 0.65, 0.08);

    sceneRoot.rotation.y = currentRotY;
    sceneRoot.rotation.x = currentRotX;

    // Gentle island hover & ring rotation
    islandGroup.position.y = prefersReducedMotion ? 0 : Math.sin(t * 1.15) * 0.14;
    outerRingA.rotation.z = prefersReducedMotion ? 0 : t * 0.32;
    outerRingB.rotation.z = prefersReducedMotion ? 0 : -t * 0.24;

    if (explodeFlash > 0.005) {
      explodeFlash *= 0.92;
      matNeonPrimary.emissiveIntensity = 2.2 + explodeFlash * 3.5;
      matNeonSecond.emissiveIntensity = 2.0 + explodeFlash * 3.0;
    } else {
      matNeonPrimary.emissiveIntensity = 2.1 + Math.sin(t * 2) * 0.28;
      matNeonSecond.emissiveIntensity = 1.9 + Math.cos(t * 1.7) * 0.25;
    }

    miniRocks.forEach((mr) => {
      mr.mesh.position.y = mr.baseY + Math.sin(t * 1.5 + mr.phase) * 0.08;
      mr.mesh.rotation.y += dt * 0.4;
    });

    // Update 3D pointer location in sceneRoot local space
    if (pointerActive && !prefersReducedMotion) {
      raycaster.setFromCamera(pointerNDC, camera);
      raycaster.ray.intersectPlane(pointerPlane, pointerWorld);
      localPointer.copy(pointerWorld);
      sceneRoot.worldToLocal(localPointer);
    }

    // Physics step for floating glossy shapes
    if (!prefersReducedMotion) {
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];

        // Spring pull gently back toward home position (+ subtle bobbing)
        const targetX = b.home.x + Math.sin(t * 0.65 + b.phase) * 0.18;
        const targetY = b.home.y + Math.cos(t * 0.8 + b.phase) * 0.22;
        const targetZ = b.home.z + Math.sin(t * 0.5 + b.phase * 1.3) * 0.16;

        b.vel.x += (targetX - b.pos.x) * 0.0045;
        b.vel.y += (targetY - b.pos.y) * 0.0045;
        b.vel.z += (targetZ - b.pos.z) * 0.0045;

        // Cursor repulsion
        if (pointerActive) {
          tempDelta.subVectors(b.pos, localPointer);
          const dist = tempDelta.length();
          const repelRadius = 2.15;
          if (dist < repelRadius && dist > 0.001) {
            const force = ((repelRadius - dist) / repelRadius) * 0.032;
            tempDelta.divideScalar(dist);
            b.vel.addScaledVector(tempDelta, force);
          }
        }

        // Keep shapes gracefully outside the floating island center
        const islandDist = b.pos.length();
        const islandClear = 2.15 + b.radius;
        if (islandDist < islandClear && islandDist > 0.001) {
          tempPush.copy(b.pos).divideScalar(islandDist);
          b.vel.addScaledVector(tempPush, (islandClear - islandDist) * 0.02);
        }

        // Damping & integration
        b.vel.multiplyScalar(0.92);
        b.pos.add(b.vel);

        // Soft rotation (calms down after explode)
        b.mesh.rotation.x += b.rotSpeed.x;
        b.mesh.rotation.y += b.rotSpeed.y;
        b.mesh.rotation.z += b.rotSpeed.z;
        b.rotSpeed.multiplyScalar(0.996);
        if (b.rotSpeed.lengthSq() < 0.00004) {
          b.rotSpeed.multiplyScalar(1.02);
        }
      }

      // Soft sphere-to-sphere collisions between pieces
      for (let i = 0; i < bodies.length; i++) {
        for (let j = i + 1; j < bodies.length; j++) {
          const a = bodies[i];
          const b = bodies[j];
          tempDelta.subVectors(b.pos, a.pos);
          const minDist = a.radius + b.radius + 0.08;
          const distSq = tempDelta.lengthSq();
          if (distSq < minDist * minDist && distSq > 0.00001) {
            const dist = Math.sqrt(distSq);
            const overlap = (minDist - dist) * 0.5;
            tempDelta.divideScalar(dist);
            a.pos.addScaledVector(tempDelta, -overlap * 0.45);
            b.pos.addScaledVector(tempDelta, overlap * 0.45);
            a.vel.addScaledVector(tempDelta, -0.006);
            b.vel.addScaledVector(tempDelta, 0.006);
          }
        }
      }
    }

    renderer.render(scene, camera);

    if (!prefersReducedMotion && heroVisible && tabVisible) {
      rafId = requestAnimationFrame(renderFrame);
    }
  }

  function startLoop() {
    if (rafId) return;
    rafId = requestAnimationFrame(renderFrame);
  }

  // Render initial frame immediately (and keep animating unless reduced motion)
  renderFrame();
  if (!prefersReducedMotion) startLoop();

  return {
    explode,
    switchPalette: () => applyPalette(paletteIndex + 1),
    getPalette: () => PALETTES[paletteIndex],
  };
}
