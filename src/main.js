import "./styles.css";
import { KJ_LOGO_POINTS } from "./kjLogoPoints.js";

/* ==========================================================================
   Motor de secuencia controlada por scroll (Scroll-Driven Image / Canvas Sequence)
   Soporta dos modos:
   1. "procedural": 180 frames 3D en Canvas (fMRI -> Tensores -> GPU -> Impacto)
   2. "images":     Secuencia de imágenes exportadas (ej. frames/frame_0001.webp)
      Para usar tu propia secuencia de video convertida a frames con ffmpeg:
      ffmpeg -i video.mp4 -vf fps=30 frames/frame_%04d.webp
      y cambia mode a "images" aquí abajo.
   ========================================================================== */
const SEQUENCE_CONFIG = {
  mode: "procedural", // "procedural" | "images"
  totalFrames: 180,
  imagePattern: (index) => `frames/frame_${String(index).padStart(4, "0")}.webp`
};

const PROJECTS = {
  fmri: {
    title: "Reconstrucción de Escenas y Rostros desde fMRI con IA Generativa",
    meta: "Investigación e IA Generativa, 2026",
    description:
      "Sistema de aprendizaje profundo en dos etapas diseñado para decodificar señales de resonancia magnética funcional (fMRI) y reconstruir estímulos visuales complejos.",
    challenge:
      "Procesar tensores latentes de alta dimensionalidad con alto nivel de ruido biológico y alinear las representaciones cerebrales con el espacio latente de modelos de difusión en PyTorch.",
    outcome:
      "Pipeline modular en Python con evaluación automatizada de métricas de similitud semántica y estructural, logrando reconstrucciones coherentes de escenas y rostros.",
    tags: ["Python", "PyTorch", "Modelos de Difusión", "Tensores latentes", "fMRI"]
  },
  "cloud-ai": {
    title: "Orquestación y Despliegue de Pipelines de IA en la Nube",
    meta: "Cloud & MLOps, 2026",
    description:
      "Arquitectura de despliegue para modelos generativos de difusión sobre contenedores Docker y GPU Serverless (RunPod CUDA) integrados con APIs backend.",
    challenge:
      "Reducir los tiempos de arranque en frío y el costo de GPU ociosa manteniendo respuestas rápidas para inferencia pesada bajo demanda.",
    outcome:
      "Endpoints backend con consumo asíncrono de tareas, contenedores optimizados y escalado automático que minimizan la latencia y el costo por inferencia.",
    tags: ["Docker", "RunPod Serverless", "CUDA", "FastAPI", "Node.js", "REST APIs"]
  },
  solutio: {
    title: "Automatización Documental y Gestión en la Nube — Solutio S.A.S",
    meta: "Experiencia Profesional, Mayo – Junio 2026",
    description:
      "Modernización operativa en un bufete legal mediante scripts de generación documental, normalización de datos históricos, indexación en la nube y copias de seguridad híbridas.",
    challenge:
      "El procesamiento manual de tutelas y contratos tomaba 45 minutos por expediente, existían duplicidades en la base de datos de clientes y la recuperación de archivos era lenta.",
    outcome:
      "Reducción del tiempo de procesamiento de 45 a 3 minutos por documento (93% de ahorro operativo), base de datos normalizada con integridad referencial y búsquedas instantáneas en la nube.",
    tags: ["Python", "SQL", "Automatización", "Indexación Cloud", "Seguridad Operativa"]
  }
};

// ==========================================================================
// 1. Scroll-Driven Canvas Sequence Engine
// ==========================================================================
const runway = document.getElementById("secuencia");
const canvas = document.getElementById("sequence-canvas");
const ctx = canvas ? canvas.getContext("2d") : null;
const hudProgressFill = document.getElementById("hud-progress-fill");
const beats = Array.from(document.querySelectorAll(".beat"));

const PARTICLE_COUNT = KJ_LOGO_POINTS.length;
const particles = [];

function mulberry32(seed) {
  return function () {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const rand = mulberry32(202604);

for (let i = 0; i < PARTICLE_COUNT; i++) {
  const [lx, ly, lr, lg, lb] = KJ_LOGO_POINTS[i];

  // Forma 0 (Inicio): Logo KJ exacto con profundidad sutil y sus colores originales
  const p0 = {
    x: lx * 0.96,
    y: ly * 0.96,
    z: (rand() - 0.5) * 0.08
  };

  // Forma 1: Cubo de tensores latentes (grid 3D)
  const gx = (i % 10) - 4.5;
  const gy = (Math.floor(i / 10) % 9) - 4;
  const gz = (Math.floor(i / 90) % 9) - 4;
  const p1 = { x: gx * 0.24, y: gy * 0.24, z: gz * 0.24 };

  // Forma 2: Capas de nodos GPU Serverless
  const layer = (i % 3) - 1;
  const angle = (Math.floor(i / 3) / (PARTICLE_COUNT / 3)) * Math.PI * 2;
  const ringR = 0.42 + ((i * 17) % 12) * 0.082;
  const p2 = {
    x: Math.cos(angle) * ringR,
    y: layer * 0.54,
    z: Math.sin(angle) * ringR
  };

  // Forma 3: Anillo de precisión / núcleo de impacto
  const theta = (i / PARTICLE_COUNT) * Math.PI * 2;
  const tubeR = i % 4 === 0 ? 1.12 : 0.72;
  const p3 = {
    x: Math.cos(theta) * tubeR,
    y: Math.sin(theta * 3) * 0.16,
    z: Math.sin(theta) * tubeR
  };

  // Vector de explosión radial + vórtice 3D para un desarme espectacular del logo KJ
  const distFromCenter = Math.hypot(lx, ly) || 0.05;
  const dirX = lx / distFromCenter;
  const dirY = ly / distFromCenter;
  const burstForce = 0.65 + rand() * 1.45;
  const swirlSign = i % 2 === 0 ? 1 : -1;
  const burst = {
    vx: dirX * burstForce + (rand() - 0.5) * 0.55,
    vy: dirY * burstForce + (rand() - 0.5) * 0.55,
    vz: (rand() - 0.35) * 2.2,
    swirl: swirlSign * (0.9 + rand() * 1.8),
    delay: (1 - Math.min(1, distFromCenter)) * 0.11 // Los bordes se desprenden primero
  };

  // Realce sutil para que el rojo metálico y el gunmetal brillen nítidos sobre fondo oscuro
  const boost = lr > lg + 20 ? 1.18 : 1.24;
  particles.push({
    p0,
    p1,
    p2,
    p3,
    burst,
    r: Math.min(255, Math.round(lr * boost)),
    g: Math.min(255, Math.round(lg * boost)),
    b: Math.min(255, Math.round(lb * boost)),
    size: 1.9 + rand() * 1.15,
    hueShift: rand()
  });
}

const loadedImages = [];
if (SEQUENCE_CONFIG.mode === "images") {
  for (let i = 1; i <= SEQUENCE_CONFIG.totalFrames; i++) {
    const img = new Image();
    img.src = SEQUENCE_CONFIG.imagePattern(i);
    loadedImages.push(img);
  }
}

let viewportWidth = 0;
let viewportHeight = 0;

function resizeCanvas() {
  if (!canvas || !ctx) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  viewportWidth = canvas.clientWidth;
  viewportHeight = canvas.clientHeight;
  canvas.width = Math.round(viewportWidth * dpr);
  canvas.height = Math.round(viewportHeight * dpr);
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function drawProceduralFrame(progress) {
  if (!ctx) return;
  const w = viewportWidth;
  const h = viewportHeight;

  ctx.clearRect(0, 0, w, h);

  const centerX = w > 900 ? w * 0.69 : w * 0.5;
  const centerY = h * 0.49;
  const glowRadius = Math.min(w, h) * 0.54;

  const t1 = smoothstep(0.08, 0.42, progress);
  const t2 = smoothstep(0.48, 0.72, progress);
  const t3 = smoothstep(0.76, 0.96, progress);

  // Onda de choque de desarme (pico dramático entre 6% y 34% del scroll)
  const burstPhase = smoothstep(0.03, 0.36, progress);
  const globalBurst = Math.sin(burstPhase * Math.PI);

  // Halo ambiental rubí carmesí que se intensifica durante el desarme
  const grad = ctx.createRadialGradient(centerX, centerY, 8, centerX, centerY, glowRadius * (1 + globalBurst * 0.25));
  const glowR = Math.round(lerp(225, 190, t2));
  const glowG = Math.round(lerp(22, 32, t2));
  const glowB = Math.round(lerp(56, 72, t2));
  const glowIntensity = 0.24 + globalBurst * 0.22;
  grad.addColorStop(0, `rgba(${glowR}, ${glowG}, ${glowB}, ${glowIntensity.toFixed(3)})`);
  grad.addColorStop(0.5, `rgba(${glowR}, ${glowG}, ${glowB}, ${(glowIntensity * 0.32).toFixed(3)})`);
  grad.addColorStop(1, "rgba(8, 9, 13, 0)");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  const scale = Math.min(w, h) * (w > 900 ? 0.30 : 0.24);

  // Anillo de onda expansiva rubí justo al fracturarse el logo KJ
  if (globalBurst > 0.04) {
    ctx.save();
    const ringRadius = scale * (0.35 + burstPhase * 1.55);
    ctx.strokeStyle = `rgba(255, 77, 109, ${(globalBurst * 0.42).toFixed(3)})`;
    ctx.lineWidth = 1.5 + globalBurst * 1.6;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = `rgba(220, 20, 60, ${(globalBurst * 0.22).toFixed(3)})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(centerX, centerY, ringRadius * 0.72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Rotación 3D que acelera al desarmarse y se estabiliza en las siguientes estructuras
  const rotY = t1 * (progress * Math.PI * 2.4) + globalBurst * 0.65;
  const rotX = t1 * (0.28 + Math.sin(progress * Math.PI * 2) * 0.22) + globalBurst * 0.18;
  const cosY = Math.cos(rotY);
  const sinY = Math.sin(rotY);
  const cosX = Math.cos(rotX);
  const sinX = Math.sin(rotX);

  // Anillos orbitales en rubí/gunmetal al entrar a las fases de arquitectura
  if (t1 > 0.15) {
    ctx.save();
    ctx.strokeStyle = `rgba(255, 77, 109, ${(0.14 * t1).toFixed(3)})`;
    ctx.lineWidth = 1;
    for (let r = 1; r <= 3; r++) {
      ctx.beginPath();
      ctx.ellipse(
        centerX,
        centerY,
        scale * (0.65 + r * 0.24),
        scale * (0.28 + r * 0.12),
        progress * 0.8 + r * 0.3,
        0,
        Math.PI * 2
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  const projected = new Array(PARTICLE_COUNT);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const pt = particles[i];

    // Desarme escalonado: los bordes exteriores del logo KJ se desprenden primero
    const localT1 = smoothstep(0.05 + pt.burst.delay, 0.36 + pt.burst.delay, progress);
    const localBurst = Math.sin(localT1 * Math.PI);

    let x = lerp(pt.p0.x, pt.p1.x, localT1);
    let y = lerp(pt.p0.y, pt.p1.y, localT1);
    let z = lerp(pt.p0.z, pt.p1.z, localT1);

    // Impulso explosivo radial + giro de vórtice 3D durante la ruptura
    if (localBurst > 0.001) {
      const swirlAngle = localBurst * pt.burst.swirl;
      const cs = Math.cos(swirlAngle);
      const sn = Math.sin(swirlAngle);
      const bx = pt.burst.vx * localBurst * 1.15;
      const by = pt.burst.vy * localBurst * 1.15;
      const rx = bx * cs - by * sn;
      const ry = bx * sn + by * cs;
      x += rx;
      y += ry;
      z += pt.burst.vz * localBurst;
    }

    x = lerp(x, pt.p2.x, t2);
    y = lerp(y, pt.p2.y, t2);
    z = lerp(z, pt.p2.z, t2);

    x = lerp(x, pt.p3.x, t3);
    y = lerp(y, pt.p3.y, t3);
    z = lerp(z, pt.p3.z, t3);

    const x1 = x * cosY - z * sinY;
    const z1 = x * sinY + z * cosY;
    const y2 = y * cosX - z1 * sinX;
    const z2 = y * sinX + z1 * cosX;

    const perspective = 3.2 / Math.max(0.75, 3.2 - z2);
    const sx = centerX + x1 * scale * perspective;
    const sy = centerY + y2 * scale * perspective;

    // Estela de velocidad durante el desarme explosivo
    const trailLen = localBurst * 26 * perspective;
    const vxDir = sx - centerX;
    const vyDir = sy - centerY;
    const vNorm = Math.hypot(vxDir, vyDir) || 1;

    projected[i] = {
      sx,
      sy,
      tx: sx - (vxDir / vNorm) * trailLen,
      ty: sy - (vyDir / vNorm) * trailLen,
      burst: localBurst,
      depth: z2,
      alpha: lerp(0.96, Math.max(0.24, Math.min(1, (z2 + 1.4) / 2.4)), localT1),
      size: (lerp(pt.size * 1.1, pt.size * 0.88, localT1) + localBurst * 0.9) * perspective,
      r: pt.r,
      g: pt.g,
      b: pt.b,
      hueShift: pt.hueShift
    };
  }

  // Conexiones cercanas (efecto circuito al inicio y malla rubí/plata después)
  ctx.lineWidth = t1 < 0.3 ? 0.7 : 0.65;
  const step = t1 < 0.3 ? 3 : 4;
  const maxDistSq = t1 < 0.3 ? 280 : 1900;
  for (let i = 0; i < PARTICLE_COUNT; i += step) {
    const a = projected[i];
    for (let j = i + 1; j < Math.min(i + 12, PARTICLE_COUNT); j++) {
      const b = projected[j];
      const dx = a.sx - b.sx;
      const dy = a.sy - b.sy;
      const distSq = dx * dx + dy * dy;
      if (distSq < maxDistSq) {
        const lineAlpha = (1 - distSq / maxDistSq) * (t1 < 0.3 ? 0.38 : 0.2) * a.alpha;
        if (t1 < 0.35) {
          ctx.strokeStyle = `rgba(${a.r}, ${a.g}, ${a.b}, ${lineAlpha.toFixed(3)})`;
        } else if (t3 > 0.5) {
          ctx.strokeStyle = `rgba(255, 77, 109, ${lineAlpha.toFixed(3)})`;
        } else {
          ctx.strokeStyle = `rgba(225, 29, 72, ${lineAlpha.toFixed(3)})`;
        }
        ctx.beginPath();
        ctx.moveTo(a.sx, a.sy);
        ctx.lineTo(b.sx, b.sy);
        ctx.stroke();
      }
    }
  }

  // Dibujar estelas y partículas ordenadas por profundidad
  projected.sort((a, b) => a.depth - b.depth);
  for (let i = 0; i < PARTICLE_COUNT; i++) {
    const p = projected[i];

    // Paleta armónica rubí + plata gunmetal en las etapas siguientes
    let targetR = p.hueShift > 0.35 ? 244 : 203;
    let targetG = p.hueShift > 0.35 ? 63 : 213;
    let targetB = p.hueShift > 0.35 ? 94 : 225;
    if (t3 > 0.55 && p.hueShift > 0.72) {
      targetR = 74;
      targetG = 222;
      targetB = 128;
    }

    // Destello incandescente en el pico de la explosión
    const spark = p.burst * 0.45;
    const r = Math.min(255, Math.round(lerp(p.r, targetR, t1) + spark * 90));
    const g = Math.min(255, Math.round(lerp(p.g, targetG, t1) + spark * 60));
    const b = Math.min(255, Math.round(lerp(p.b, targetB, t1) + spark * 70));

    if (p.burst > 0.14) {
      ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${(p.burst * 0.55).toFixed(3)})`;
      ctx.lineWidth = Math.max(0.8, p.size * 0.6);
      ctx.beginPath();
      ctx.moveTo(p.tx, p.ty);
      ctx.lineTo(p.sx, p.sy);
      ctx.stroke();
    }

    ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${p.alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(p.sx, p.sy, p.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawImageFrame(progress) {
  if (!ctx || loadedImages.length === 0) return;
  const idx = Math.min(
    loadedImages.length - 1,
    Math.max(0, Math.floor(progress * (loadedImages.length - 1)))
  );
  const img = loadedImages[idx];
  if (!img || !img.complete || img.naturalWidth === 0) return;

  const w = viewportWidth;
  const h = viewportHeight;
  const scale = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const dw = img.naturalWidth * scale;
  const dh = img.naturalHeight * scale;
  ctx.clearRect(0, 0, w, h);
  ctx.drawImage(img, (w - dw) / 2, (h - dh) / 2, dw, dh);
}

let targetProgress = 0;
let currentProgress = 0;

function computeScrollProgress() {
  if (!runway) return 0;
  const rect = runway.getBoundingClientRect();
  const scrollable = runway.offsetHeight - window.innerHeight;
  if (scrollable <= 0) return 0;
  return Math.max(0, Math.min(1, -rect.top / scrollable));
}

function updateNarrativeUI(progress) {
  const beatIndex = Math.min(3, Math.floor(progress * 4));

  if (hudProgressFill) {
    hudProgressFill.style.width = `${(progress * 100).toFixed(1)}%`;
  }

  beats.forEach((beat, idx) => {
    beat.classList.toggle("is-active", idx === beatIndex);
  });
}

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function tick() {
  targetProgress = computeScrollProgress();
  if (prefersReducedMotion) {
    currentProgress = targetProgress;
  } else {
    currentProgress += (targetProgress - currentProgress) * 0.14;
  }

  if (SEQUENCE_CONFIG.mode === "images") {
    drawImageFrame(currentProgress);
  } else {
    drawProceduralFrame(currentProgress);
  }

  updateNarrativeUI(currentProgress);
  requestAnimationFrame(tick);
}

if (canvas && ctx) {
  resizeCanvas();
  window.addEventListener("resize", resizeCanvas);
  requestAnimationFrame(tick);
}

// ==========================================================================
// 2. Modal de proyectos
// ==========================================================================
const modal = document.getElementById("project-modal");
const modalMeta = document.getElementById("modal-meta");
const modalTitle = document.getElementById("modal-title");
const modalDesc = document.getElementById("modal-desc");
const modalChallenge = document.getElementById("modal-challenge");
const modalOutcome = document.getElementById("modal-outcome");
const modalTags = document.getElementById("modal-tags");
const modalClose = document.getElementById("modal-close");

let lastFocusedElement = null;

function openModal(projectId) {
  const project = PROJECTS[projectId];
  if (!project) return;

  lastFocusedElement = document.activeElement;
  modalMeta.textContent = project.meta;
  modalTitle.textContent = project.title;
  modalDesc.textContent = project.description;
  modalChallenge.textContent = project.challenge;
  modalOutcome.textContent = project.outcome;
  modalTags.innerHTML = project.tags.map((tag) => `<li>${tag}</li>`).join("");

  modal.hidden = false;
  document.body.style.overflow = "hidden";
  modalClose.focus();
}

function closeModal() {
  modal.hidden = true;
  document.body.style.overflow = "";
  if (lastFocusedElement) {
    lastFocusedElement.focus();
  }
}

document.querySelectorAll("[data-open-project]").forEach((el) => {
  el.addEventListener("click", (event) => {
    const projectId = el.dataset.openProject;
    if (projectId) {
      event.stopPropagation();
      openModal(projectId);
    }
  });
});

modalClose.addEventListener("click", closeModal);
modal.addEventListener("click", (event) => {
  if (event.target === modal) closeModal();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !modal.hidden) closeModal();
});

// ==========================================================================
// 3. Copiar correo y menú móvil
// ==========================================================================
const copyBtn = document.getElementById("copy-email-btn");
if (copyBtn) {
  copyBtn.addEventListener("click", async () => {
    const email = copyBtn.dataset.email;
    try {
      await navigator.clipboard.writeText(email);
      copyBtn.textContent = "Correo copiado";
      setTimeout(() => {
        copyBtn.textContent = "Copiar correo";
      }, 2200);
    } catch {
      copyBtn.textContent = email;
    }
  });
}

const menuToggle = document.getElementById("menu-toggle");
const siteNav = document.getElementById("site-nav");

if (menuToggle && siteNav) {
  menuToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      menuToggle.setAttribute("aria-expanded", "false");
    });
  });
}
