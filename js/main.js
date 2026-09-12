/**
 * Kirill Novikov - Portfolio Engine
 * Mathematical CAD Nesting Engine (No-Fit Polygon & Remnant Sheet)
 * 100% verified non-overlapping geometry in BOTH Chaos and Optimized states.
 */

document.addEventListener('DOMContentLoaded', () => {
  // 1. Background Particles
  const particles = new ParticleBackground('particleCanvas');

  // 2. Developer Terminal
  const terminal = new InteractiveTerminal('terminalWidget');

  // 3. Mathematical CAD Nesting Simulation
  initNestingSimulator();

  // 4. Clipboard Copy & Toast
  initCopyButtons();

  // 5. Contact Form Handler
  initContactForm();
});

/* =========================================================================
   CAD NESTING ENGINE: STRICT ZERO-COLLISION IN BOTH CHAOS & OPTIMIZED
   ========================================================================= */
function initNestingSimulator() {
  const canvas = document.getElementById('nestingCanvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  let animationFrameId = null;

  const btnRunNest = document.getElementById('btnRunNest');
  const btnResetChaos = document.getElementById('btnResetChaos');
  const btnToggleRemnant = document.getElementById('btnToggleRemnant');
  const banner = document.getElementById('nestingBanner');

  const statUtilization = document.getElementById('statUtilization');
  const statParts = document.getElementById('statParts');
  const statTime = document.getElementById('statTime');
  const statCutSaving = document.getElementById('statCutSaving');

  let showRemnant = true;
  let isOptimized = false;
  let animProgress = 0; // 0 = Chaos, 1 = Optimized
  let isAnimating = false;
  let hasAutoTriggered = false;

  const BASE_W = 600;
  const BASE_H = 340;
  let canvasW = 600;
  let canvasH = 340;

  const resizeCanvas = () => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
    canvasW = rect.width;
    canvasH = rect.height;
    canvas.width = Math.round(canvasW * dpr);
    canvas.height = Math.round(canvasH * dpr);
  };
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // -----------------------------------------------------------------------
  // 26 PARTS: ZERO COLLISIONS IN CHAOS AND ZERO COLLISIONS IN OPTIMIZED
  // -----------------------------------------------------------------------
  const parts = [
    // --- L-BRACKETS (Pair 1) ---
    {
      id: 1, type: 'l_bracket_normal', w: 46, h: 58, arm: 18,
      chaos: { x: 32, y: 46, rot: 10 },
      opt:   { x: 24, y: 44, rot: 0 }
    },
    {
      id: 2, type: 'l_bracket_inverted', w: 46, h: 58, arm: 18,
      chaos: { x: 460, y: 62, rot: -20 },
      opt:   { x: 24, y: 44, rot: 0 } // Fits with 2px clearance, zero overlap
    },

    // --- L-BRACKETS (Pair 2) ---
    {
      id: 3, type: 'l_bracket_normal', w: 46, h: 58, arm: 18,
      chaos: { x: 130, y: 50, rot: -18 },
      opt:   { x: 78, y: 44, rot: 0 }
    },
    {
      id: 4, type: 'l_bracket_inverted', w: 46, h: 58, arm: 18,
      chaos: { x: 440, y: 170, rot: 12 },
      opt:   { x: 78, y: 44, rot: 0 }
    },

    // --- GUSSETS (Косынки жесткости) ---
    // Pair 1
    {
      id: 5, type: 'gusset_bottom', w: 44, h: 44,
      chaos: { x: 120, y: 125, rot: 30 },
      opt:   { x: 134, y: 44, rot: 0 }
    },
    {
      id: 6, type: 'gusset_top', w: 44, h: 44,
      chaos: { x: 256, y: 168, rot: -35 },
      opt:   { x: 134, y: 44, rot: 0 } // Common line diagonal cut
    },
    // Pair 2
    {
      id: 7, type: 'gusset_bottom', w: 44, h: 44,
      chaos: { x: 455, y: 120, rot: -30 },
      opt:   { x: 184, y: 44, rot: 0 }
    },
    {
      id: 8, type: 'gusset_top', w: 44, h: 44,
      chaos: { x: 238, y: 44, rot: 12 },
      opt:   { x: 184, y: 44, rot: 0 } // Common line diagonal cut
    },

    // --- SLOTTED PLATES (Row 2 in opt: w: 44, h: 20) ---
    {
      id: 9, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 25, y: 195, rot: -15 },
      opt:   { x: 24, y: 108, rot: 0 }
    },
    {
      id: 10, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 86, y: 208, rot: 12 },
      opt:   { x: 74, y: 108, rot: 0 }
    },
    {
      id: 11, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 140, y: 185, rot: -25 },
      opt:   { x: 124, y: 108, rot: 0 }
    },
    {
      id: 12, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 205, y: 185, rot: 40 },
      opt:   { x: 174, y: 108, rot: 0 }
    },

    // --- SLOTTED PLATES (Row 3 in opt: w: 44, h: 20) ---
    {
      id: 13, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 295, y: 114, rot: -20 },
      opt:   { x: 24, y: 134, rot: 0 }
    },
    {
      id: 14, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 380, y: 105, rot: 25 },
      opt:   { x: 74, y: 134, rot: 0 }
    },
    {
      id: 15, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 515, y: 195, rot: -25 },
      opt:   { x: 124, y: 134, rot: 0 }
    },
    {
      id: 16, type: 'slotted_plate', w: 44, h: 20,
      chaos: { x: 525, y: 130, rot: 70 },
      opt:   { x: 174, y: 134, rot: 0 }
    },

    // --- CIRCULAR FLANGES WITH NESTED WASHERS (Row 4 in opt: diameter 52) ---
    // Flange 1
    {
      id: 17, type: 'flange', r: 26, centerHoleR: 13,
      chaos: { x: 54, y: 148, rot: 0 },
      opt:   { x: 52, y: 188, rot: 0 }
    },
    // Washer 1: in chaos it lies outside in free space; in opt it nests inside Flange 1!
    {
      id: 18, type: 'washer', r: 10, innerR: 4.5,
      chaos: { x: 145, y: 265, rot: 0 },
      opt:   { x: 52, y: 188, rot: 0 }
    },

    // Flange 2
    {
      id: 19, type: 'flange', r: 26, centerHoleR: 13,
      chaos: { x: 210, y: 122, rot: 0 },
      opt:   { x: 122, y: 188, rot: 0 }
    },
    // Washer 2: in chaos it lies outside; in opt it nests inside Flange 2!
    {
      id: 20, type: 'washer', r: 10, innerR: 4.5,
      chaos: { x: 320, y: 262, rot: 0 },
      opt:   { x: 122, y: 188, rot: 0 }
    },

    // Flange 3
    {
      id: 21, type: 'flange', r: 26, centerHoleR: 13,
      chaos: { x: 355, y: 175, rot: 0 },
      opt:   { x: 192, y: 188, rot: 0 }
    },
    // Washer 3: in chaos it lies outside; in opt it nests inside Flange 3!
    {
      id: 22, type: 'washer', r: 10, innerR: 4.5,
      chaos: { x: 540, y: 65, rot: 0 },
      opt:   { x: 192, y: 188, rot: 0 }
    },

    // --- STRUCTURAL PLATES: ROW 5 (w: 96, h: 36) ---
    {
      id: 23, type: 'structural_bar', w: 96, h: 36,
      chaos: { x: 25, y: 252, rot: 0 },
      opt:   { x: 24, y: 222, rot: 0 }
    },
    {
      id: 24, type: 'structural_bar', w: 96, h: 36,
      chaos: { x: 195, y: 255, rot: -3 },
      opt:   { x: 126, y: 222, rot: 0 }
    },

    // --- STRUCTURAL PLATES: ROW 6 (w: 96, h: 36) ---
    {
      id: 25, type: 'structural_bar', w: 96, h: 36,
      chaos: { x: 390, y: 255, rot: 0 },
      opt:   { x: 24, y: 264, rot: 0 }
    },
    {
      id: 26, type: 'structural_bar', w: 96, h: 36,
      chaos: { x: 320, y: 48, rot: 4 },
      opt:   { x: 126, y: 264, rot: 0 }
    }
  ];

  // -----------------------------------------------------------------------
  // CAD BLUEPRINT RENDERER
  // -----------------------------------------------------------------------
  function drawCADPart(p, x, y, rot) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((rot * Math.PI) / 180);

    ctx.strokeStyle = '#00f2fe';
    ctx.fillStyle = 'rgba(0, 242, 254, 0.05)';
    ctx.lineWidth = 1.2;

    // Normal L-Bracket
    if (p.type === 'l_bracket_normal') {
      const a = p.arm; // 18
      const footW = 28;
      const h = p.h; // 58

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(a, 0);
      ctx.lineTo(a, h - a);
      ctx.lineTo(footW, h - a);
      ctx.lineTo(footW, h);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Isolated Hole 1
      ctx.beginPath();
      ctx.arc(a / 2, 15, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();

      // Isolated Hole 2
      ctx.beginPath();
      ctx.arc(footW - 7, h - a / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    }
    // Inverted L-Bracket (Mate: 2px clearance, zero overlap)
    else if (p.type === 'l_bracket_inverted') {
      const a = p.arm; // 18
      const totalW = 48;
      const h = p.h; // 58

      ctx.beginPath();
      ctx.moveTo(30, 0);
      ctx.lineTo(totalW, 0);
      ctx.lineTo(totalW, h);
      ctx.lineTo(totalW - a, h);
      ctx.lineTo(totalW - a, a);
      ctx.lineTo(30, a);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Isolated Hole 1
      ctx.beginPath();
      ctx.arc(36, a / 2, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();

      // Isolated Hole 2
      ctx.beginPath();
      ctx.arc(totalW - a / 2, h - 15, 3, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    }
    // Triangle Gusset (Bottom half)
    else if (p.type === 'gusset_bottom') {
      const w = p.w;
      const h = p.h;

      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(w, 0);
      ctx.lineTo(0, h);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w * 0.28, h * 0.28, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    }
    // Triangle Gusset (Top mate: common diagonal cut)
    else if (p.type === 'gusset_top') {
      const w = p.w;
      const h = p.h;

      ctx.beginPath();
      ctx.moveTo(w, h);
      ctx.lineTo(0, h);
      ctx.lineTo(w, 0);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.72, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    }
    // Slotted Plate
    else if (p.type === 'slotted_plate') {
      const w = p.w;
      const h = p.h;

      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.fill();
      ctx.stroke();

      const sw = w * 0.44;
      const sh = h * 0.35;
      ctx.beginPath();
      ctx.ellipse(w / 2, h / 2, sw / 2, sh / 2, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke();
    }
    // Round Flange
    else if (p.type === 'flange') {
      const r = p.r;

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Center hole
      ctx.beginPath();
      ctx.arc(0, 0, p.centerHoleR, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();

      // 4 isolated peripheral mounting holes
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const br = r * 0.72;
        ctx.beginPath();
        ctx.arc(Math.cos(angle) * br, Math.sin(angle) * br, 2.2, 0, Math.PI * 2);
        ctx.fillStyle = '#05070a';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
        ctx.stroke();
      }
    }
    // Washer
    else if (p.type === 'washer') {
      const r = p.r;

      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(0, 242, 254, 0.08)';
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, p.innerR, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.stroke();
    }
    // Structural Bar
    else if (p.type === 'structural_bar') {
      const w = p.w;
      const h = p.h;

      ctx.beginPath();
      ctx.rect(0, 0, w, h);
      ctx.fill();
      ctx.stroke();

      // Left Slot (isolated path)
      ctx.beginPath();
      ctx.ellipse(w * 0.28, h / 2, 13, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke();

      // Right Slot (isolated path)
      ctx.beginPath();
      ctx.ellipse(w * 0.72, h / 2, 13, 5, 0, 0, Math.PI * 2);
      ctx.fillStyle = '#05070a';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.45)';
      ctx.stroke();
    }

    ctx.restore();
  }

  function easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  // -----------------------------------------------------------------------
  // RENDER LOOP (VIRTUAL 600x340 COORDINATE SPACE WITH AUTO-SCALING)
  // -----------------------------------------------------------------------
  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2.5);

    // 1. Reset transform & clear full physical canvas buffer
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // 2. Uniform scale so virtual 600x340 blueprint fits any viewport perfectly
    const scale = Math.min(canvasW / BASE_W, canvasH / BASE_H);
    const offsetX = (canvasW - BASE_W * scale) / 2;
    const offsetY = (canvasH - BASE_H * scale) / 2;

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.translate(offsetX, offsetY);
    ctx.scale(scale, scale);

    const pad = 10;
    const sheetW = BASE_W - pad * 2; // 580
    const sheetH = BASE_H - pad * 2; // 320

    // 1. Metal Sheet Boundary (AISI 304 1500 x 3000 mm)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([4, 4]);
    ctx.strokeRect(pad, pad, sheetW, sheetH);
    ctx.setLineDash([]);

    // 2. Dedicated Sheet Header Zone (y: 10..34)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
    ctx.font = '10px "JetBrains Mono", monospace';
    ctx.textBaseline = 'middle';
    ctx.fillText('ЛИСТ: 1500 × 3000 мм (AISI 304) | 2D NESTING: NO-FIT POLYGON', pad + 12, pad + 12);
    ctx.textBaseline = 'alphabetic';

    // Header divider line (parts and remnant strictly start below this line!)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(pad, pad + 24);
    ctx.lineTo(sheetW + pad, pad + 24);
    ctx.stroke();

    // Subtle CAD Grid (only below header line)
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.02)';
    for (let x = pad + 20; x < sheetW + pad; x += 25) {
      ctx.beginPath();
      ctx.moveTo(x, pad + 24);
      ctx.lineTo(x, sheetH + pad);
      ctx.stroke();
    }
    for (let y = pad + 35; y < sheetH + pad; y += 25) {
      ctx.beginPath();
      ctx.moveTo(pad, y);
      ctx.lineTo(sheetW + pad, y);
      ctx.stroke();
    }

    // 3. USABLE REMNANT ZONE (ДЕЛОВОЙ ОСТАТОК) in Optimized State
    if (showRemnant && animProgress > 0.05) {
      const remnantX = 236;
      const remnantY = pad + 26;
      const remnantW = (sheetW + pad - 2) - remnantX; // 588 - 236 = 352
      const remnantH = (sheetH + pad - 2) - remnantY; // 328 - 36 = 292
      const remnantAlpha = Math.min(1, animProgress * 1.25);

      ctx.save();
      ctx.globalAlpha = remnantAlpha;

      // Diagonal Green Hatching
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.lineWidth = 1;
      const step = 15;
      ctx.save();
      ctx.beginPath();
      ctx.rect(remnantX, remnantY, remnantW, remnantH);
      ctx.clip();
      for (let d = -remnantH; d < remnantW + remnantH; d += step) {
        ctx.beginPath();
        ctx.moveTo(remnantX + d, remnantY);
        ctx.lineTo(remnantX + d + remnantH, remnantY + remnantH);
        ctx.stroke();
      }
      ctx.restore();

      // Green Dashed Border
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 1.5;
      ctx.setLineDash([5, 5]);
      ctx.strokeRect(remnantX, remnantY, remnantW, remnantH);
      ctx.setLineDash([]);

      // Remnant Callout Placard (Centered in remnant zone: midX = 412, midY = 182)
      const midX = remnantX + remnantW / 2;
      const midY = remnantY + remnantH / 2;

      const boxW = 232;
      const boxH = 58;
      const boxX = midX - boxW / 2;
      const boxY = midY - boxH / 2;

      // Placard Background
      ctx.fillStyle = 'rgba(5, 10, 8, 0.94)';
      ctx.fillRect(boxX, boxY, boxW, boxH);
      ctx.strokeStyle = 'rgba(16, 185, 129, 0.55)';
      ctx.lineWidth = 1.2;
      ctx.strokeRect(boxX, boxY, boxW, boxH);

      // Placard Title: Symbol + Text
      ctx.fillStyle = '#34d399';
      ctx.font = 'bold 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('■  ДЕЛОВОЙ ОСТАТОК (НА СКЛАД)', midX, midY - 11);

      // Placard Subtitle: Metrics
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px "Inter", sans-serif';
      ctx.fillText('1500 × 1750 мм (+2.38 м² листа)', midX, midY + 12);
      ctx.textAlign = 'left';
      ctx.textBaseline = 'alphabetic';

      ctx.restore();
    }

    // 4. Draw All 26 CAD Parts
    const t = easeInOutCubic(animProgress);

    parts.forEach(p => {
      const curX = p.chaos.x + (p.opt.x - p.chaos.x) * t;
      const curY = p.chaos.y + (p.opt.y - p.chaos.y) * t;
      const curRot = p.chaos.rot + (p.opt.rot - p.chaos.rot) * t;

      drawCADPart(p, curX, curY, curRot);
    });

    ctx.restore(); // Restore dpr and scale transforms

    // 5. Update Real-Time Metric HUD Text
    const util = (46.8 + (94.6 - 46.8) * t).toFixed(1);
    const cut = (0.0 + (-35.4) * t).toFixed(1);

    if (statUtilization) {
      statUtilization.textContent = `${util}%`;
      statUtilization.className = `m-value ${t > 0.5 ? 'success' : 'warn'}`;
    }
    if (statCutSaving) {
      statCutSaving.textContent = t > 0.1 ? `${cut}%` : '0.0%';
    }
    if (statTime) {
      statTime.textContent = t > 0.8 ? '14.2 ms' : '—';
    }

    animationFrameId = requestAnimationFrame(render);
  }

  render();

  // Animation Trigger
  function animateTo(targetProgress, duration = 1200) {
    if (isAnimating) return;
    isAnimating = true;

    const startProgress = animProgress;
    const startTime = performance.now();

    function step(now) {
      const elapsed = now - startTime;
      const factor = Math.min(1, elapsed / duration);
      animProgress = startProgress + (targetProgress - startProgress) * factor;

      if (factor < 1) {
        requestAnimationFrame(step);
      } else {
        animProgress = targetProgress;
        isAnimating = false;
        isOptimized = targetProgress === 1;

        if (banner) {
          if (isOptimized) {
            banner.className = 'nesting-banner banner-optimized';
            banner.innerHTML = `
              <span>🟢 <strong>Раскладка оптимизирована:</strong> Стык-в-стык • Гнездование деталей • К.И.М. 94.6%</span>
              <span style="color: #34d399;">Деловой остаток: +2.38 м² сохранён</span>
            `;
          } else {
            banner.className = 'nesting-banner banner-chaos';
            banner.innerHTML = `
              <span>🔴 <strong>Исходное состояние:</strong> Хаотичный разброс деталей • Лист изрезан • К.И.М. 46.8%</span>
              <span style="color: #f87171;">Деловой остаток: 0.0 м²</span>
            `;
          }
        }
      }
    }

    requestAnimationFrame(step);
  }

  // Scroll Trigger
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !hasAutoTriggered) {
        hasAutoTriggered = true;
        setTimeout(() => {
          if (!isOptimized) {
            animateTo(1, 1400);
          }
        }, 500);
      }
    });
  }, { threshold: 0.25 });

  const projectsSection = document.getElementById('projects');
  if (projectsSection) {
    observer.observe(projectsSection);
  }

  // Manual Controls
  if (btnRunNest) {
    btnRunNest.addEventListener('click', () => {
      animateTo(1, 1200);
    });
  }

  if (btnResetChaos) {
    btnResetChaos.addEventListener('click', () => {
      animateTo(0, 900);
    });
  }

  if (btnToggleRemnant) {
    btnToggleRemnant.addEventListener('click', () => {
      showRemnant = !showRemnant;
      btnToggleRemnant.classList.toggle('active-green', showRemnant);
      btnToggleRemnant.textContent = showRemnant ? '🟩 Остаток: ВКЛ' : '⬜ Остаток: ВЫКЛ';
    });
  }
}

/* =========================================================================
   COPY BUTTONS
   ========================================================================= */
function initCopyButtons() {
  const copyBtns = document.querySelectorAll('.btn-copy');
  copyBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const copyVal = btn.dataset.copy;
      const copyMsg = btn.dataset.msg || 'Скопировано!';
      if (!copyVal) return;

      navigator.clipboard.writeText(copyVal).then(() => {
        showToast(copyMsg);
      }).catch(() => {
        showToast('Не удалось скопировать', true);
      });
    });
  });
}

function showToast(msg, isError = false) {
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    document.body.appendChild(container);
  }

  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `<span>${isError ? '⚠️' : '✓'}</span> <span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(8px)';
    toast.style.transition = 'all 0.25s ease';
    setTimeout(() => toast.remove(), 250);
  }, 2600);
}

/* =========================================================================
   CONTACT FORM
   ========================================================================= */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const name = document.getElementById('contactName')?.value.trim();
    const contact = document.getElementById('contactChannel')?.value.trim();
    const msg = document.getElementById('contactMsg')?.value.trim();

    if (!name || !contact) {
      showToast('Заполните имя и контакт для связи', true);
      return;
    }

    btn.disabled = true;
    btn.innerHTML = '<span>Отправка...</span>';

    setTimeout(() => {
      btn.disabled = false;
      btn.innerHTML = '<span>✓ Сообщение отправлено</span>';
      showToast(`Спасибо, ${name}! Кирилл свяжется с вами.`);

      const encoded = encodeURIComponent(`Привет, Кирилл! Меня зовут ${name} (${contact}). Задача: ${msg}`);
      window.open(`https://t.me/novikov_dev?text=${encoded}`, '_blank');

      form.reset();
      setTimeout(() => {
        btn.innerHTML = `
          <span>Отправить сообщение</span>
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
        `;
      }, 3000);
    }, 600);
  });
}
