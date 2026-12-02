/* Drawing routines adapted from the supplied biorefinery canvas study. */
export function createIntroRenderer(canvas) {
  const W = 1280, H = 720;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  // Offscreen cached textures for maximum 60fps performance
  let paperTextureCanvas = null;
  let topoMapCacheCanvas = null;

  // Precomputed deterministic stardust particles for Scene 4
  const stardustParticles = Array.from({ length: 145 }, (_, i) => {
    const seed1 = Math.sin(i * 12.9898) * 43758.5453;
    const seed2 = Math.sin(i * 78.233) * 43758.5453;
    const r1 = seed1 - Math.floor(seed1);
    const r2 = seed2 - Math.floor(seed2);
    return {
      x: r1 * W,
      y: r2 * H,
      radius: 0.9 + (i % 5) * 0.65,
      speedY: 14 + (i % 7) * 5,
      driftX: Math.sin(i) * 12,
      phase: i * 0.7,
      bokeh: i % 9 === 0
    };
  });

  // =========================================================================
  // MATH & EASING UTILITIES
  // =========================================================================
  const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (edge0, edge1, x) => {
    const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOutCubic = (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);

  // =========================================================================
  // PROCEDURAL OFFSCREEN TEXTURE GENERATORS
  // =========================================================================

  /**
   * Generates high-craft warm fibrous parchment paper texture (#f2e6cf / #e5d2b0)
   * with subtle grain speckles and organic paper fibers.
   */
  function buildPaperTexture() {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const pctx = c.getContext('2d');

    // Base warm radial parchment gradient
    const grad = pctx.createRadialGradient(W * 0.48, H * 0.45, 80, W * 0.5, H * 0.5, W * 0.75);
    grad.addColorStop(0, '#f5ebd6');
    grad.addColorStop(0.55, '#ebd9b9');
    grad.addColorStop(1, '#dcc49b');
    pctx.fillStyle = grad;
    pctx.fillRect(0, 0, W, H);

    // Subtle pixel grain noise
    const imgData = pctx.getImageData(0, 0, W, H);
    const data = imgData.data;
    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < data.length; i += 4) {
      const grain = (rand() - 0.5) * 16;
      data[i] = clamp(data[i] + grain, 0, 255);
      data[i + 1] = clamp(data[i + 1] + grain * 0.95, 0, 255);
      data[i + 2] = clamp(data[i + 2] + grain * 0.85, 0, 255);
    }
    pctx.putImageData(imgData, 0, 0);

    // Delicate organic cotton/rag paper fibers
    pctx.lineWidth = 0.6;
    for (let i = 0; i < 650; i++) {
      const fx = rand() * W;
      const fy = rand() * H;
      const angle = rand() * Math.PI * 2;
      const len = 4 + rand() * 14;
      pctx.strokeStyle = rand() > 0.5
        ? 'rgba(135, 102, 65, 0.08)'
        : 'rgba(255, 250, 240, 0.16)';
      pctx.beginPath();
      pctx.moveTo(fx, fy);
      pctx.quadraticCurveTo(
        fx + Math.cos(angle + 0.4) * len * 0.5,
        fy + Math.sin(angle + 0.4) * len * 0.5,
        fx + Math.cos(angle) * len,
        fy + Math.sin(angle) * len
      );
      pctx.stroke();
    }

    return c;
  }

  /**
   * Renders soft diagonal window-frame shadows across the drafting table
   */
  function drawDraftingWindowShadows(ctx, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    // Top-left warm sunlit beam
    const sunGrad = ctx.createLinearGradient(0, 0, W * 0.85, H * 0.85);
    sunGrad.addColorStop(0, 'rgba(255, 249, 232, 0.32)');
    sunGrad.addColorStop(0.5, 'rgba(255, 244, 214, 0.06)');
    sunGrad.addColorStop(1, 'rgba(92, 62, 30, 0.18)');
    ctx.fillStyle = sunGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft diagonal window mullion shadow bars
    ctx.save();
    ctx.filter = 'blur(18px)';
    ctx.fillStyle = 'rgba(78, 53, 28, 0.11)';
    ctx.beginPath();
    ctx.moveTo(-100, 120);
    ctx.lineTo(420, -60);
    ctx.lineTo(490, -60);
    ctx.lineTo(-100, 195);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(740, H + 40);
    ctx.lineTo(W + 60, 390);
    ctx.lineTo(W + 60, 485);
    ctx.lineTo(845, H + 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // SCENE 1 (0.0s - 2.3s): POLICY DIAGRAM, LEGISLATIVE STAMP & COLORED PENCIL
  // =========================================================================

  /**
   * Draws a single hand-illustrated sugarcane stalk in sepia ink
   */
  function drawSugarcanePlant(ctx, baseX, baseY, scale) {
    ctx.save();
    ctx.translate(baseX, baseY);
    ctx.scale(scale, scale);
    ctx.strokeStyle = '#4a3b2c';
    ctx.fillStyle = '#4a3b2c';

    // 3 Segmented stalks
    const stalks = [
      { x: -8, lean: -14, h: 115 },
      { x: 0, lean: 4, h: 130 },
      { x: 9, lean: 18, h: 105 }
    ];

    stalks.forEach((s) => {
      ctx.lineWidth = 2.1;
      ctx.beginPath();
      ctx.moveTo(s.x, 0);
      ctx.quadraticCurveTo(s.x + s.lean * 0.4, -s.h * 0.5, s.x + s.lean, -s.h);
      ctx.stroke();

      // Nodes & drooping ribbon leaves
      for (let i = 1; i <= 4; i++) {
        const frac = i / 5;
        const nx = s.x + s.lean * frac;
        const ny = -s.h * frac;

        // Node ring
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.moveTo(nx - 2.5, ny);
        ctx.lineTo(nx + 2.5, ny);
        ctx.stroke();

        // Leaf blade
        const dir = i % 2 === 0 ? 1 : -1;
        ctx.lineWidth = 1.15;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.quadraticCurveTo(
          nx + dir * 28,
          ny - 18,
          nx + dir * 48,
          ny + 12
        );
        ctx.stroke();
      }
    });

    ctx.restore();
  }

  /**
   * Renders the full Scene 1 sepia drafting board illustration
   */
  function drawScene1PolicyDiagram(ctx, t, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    // Slight perspective tilt matching the camera angle in Frame 00:00
    ctx.translate(W * 0.5, H * 0.5);
    ctx.rotate(-0.025);
    ctx.translate(-W * 0.5, -H * 0.5);

    const ink = '#4a3b2c';
    const faintInk = 'rgba(74, 59, 44, 0.45)';
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // ---------------------------------------------------------------------
    // 1. LEFT: Detailed Regional / District Map Outline (Telangana-inspired)
    // ---------------------------------------------------------------------
    ctx.save();
    ctx.translate(155, 75);
    ctx.scale(1.12, 1.08);

    // Outer regional border polygon with organic river-valley indentations
    const outerPoly = [
      [115, 10], [155, 22], [182, 55], [220, 68], [262, 108],
      [302, 132], [322, 175], [295, 215], [312, 255], [278, 295],
      [242, 315], [225, 355], [178, 372], [142, 358], [105, 378],
      [62, 362], [35, 330], [52, 290], [22, 255], [34, 210],
      [14, 175], [42, 138], [32, 95], [68, 65], [82, 28]
    ];

    ctx.lineWidth = 2.0;
    ctx.beginPath();
    outerPoly.forEach(([px, py], idx) => {
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.closePath();
    ctx.fillStyle = 'rgba(195, 172, 134, 0.22)';
    ctx.fill();
    ctx.stroke();

    // Internal district subdivision boundaries (Voronoi-like hand-drawn network)
    const internalLines = [
      [[115, 10], [125, 78], [182, 55]],
      [[68, 65], [125, 78], [135, 135], [42, 138]],
      [[135, 135], [202, 120], [220, 68]],
      [[202, 120], [255, 165], [302, 132]],
      [[34, 210], [105, 195], [135, 135]],
      [[105, 195], [175, 188], [202, 120]],
      [[175, 188], [235, 218], [255, 165]],
      [[235, 218], [295, 215]],
      [[52, 290], [118, 268], [105, 195]],
      [[118, 268], [185, 258], [175, 188]],
      [[185, 258], [242, 315]],
      [[185, 258], [235, 218]],
      [[118, 268], [142, 358]],
      [[62, 362], [105, 312], [118, 268]],
      [[162, 198], [182, 198], [185, 215], [160, 214]] // Capital core
    ];

    ctx.lineWidth = 1.05;
    ctx.strokeStyle = 'rgba(74, 59, 44, 0.72)';
    internalLines.forEach((chain) => {
      ctx.beginPath();
      chain.forEach(([x, y], i) => {
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.stroke();
    });

    // Subtle cross-hatching in selected agricultural districts
    ctx.strokeStyle = 'rgba(74, 59, 44, 0.25)';
    ctx.lineWidth = 0.8;
    for (let h = 0; h < 9; h++) {
      ctx.beginPath();
      ctx.moveTo(145 + h * 7, 135);
      ctx.lineTo(132 + h * 7, 182);
      ctx.stroke();
    }
    ctx.restore();

    // ---------------------------------------------------------------------
    // 2. TOP-CENTER: Circular Red Ink "LEGISLATIVE APPROVAL" Stamp
    // ---------------------------------------------------------------------
    ctx.save();
    ctx.translate(548, 132);
    ctx.rotate(-0.14);
    const stampRed = 'rgba(184, 54, 42, 0.76)';
    ctx.strokeStyle = stampRed;
    ctx.fillStyle = stampRed;

    // Double concentric stamped rings
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();

    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.arc(0, 0, 49, 0, Math.PI * 2);
    ctx.stroke();

    // Center banner bars & bold stamped text
    ctx.beginPath();
    ctx.moveTo(-47, -11);
    ctx.lineTo(47, -11);
    ctx.moveTo(-47, 11);
    ctx.lineTo(47, 11);
    ctx.stroke();

    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('LEGISLATIVE', 0, -24);
    ctx.font = '800 11.5px Inter, sans-serif';
    ctx.fillText('APPROVAL', 0, 0.5);
    ctx.font = '700 10.5px Inter, sans-serif';
    ctx.fillText('GRANTED', 0, 24);
    ctx.restore();

    // ---------------------------------------------------------------------
    // 3. RIGHT UPPER: "Strategic Policy Framework" Pie & Callouts
    // ---------------------------------------------------------------------
    ctx.save();
    ctx.translate(680, 95);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;

    ctx.font = 'italic 600 17px Georgia, serif';
    ctx.textAlign = 'left';
    ctx.fillText('Strategic Policy Framework', 0, 0);

    // Left mini pie chart
    const p1x = 95, p1y = 66, p1r = 34;
    ctx.lineWidth = 1.3;
    ctx.beginPath();
    ctx.arc(p1x, p1y, p1r, 0, Math.PI * 2);
    ctx.stroke();

    // Pie wedges with hatching
    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.arc(p1x, p1y, p1r, -0.4, 1.35);
    ctx.closePath();
    ctx.fillStyle = 'rgba(74, 59, 44, 0.28)';
    ctx.fill();
    ctx.stroke();

    ctx.beginPath();
    ctx.moveTo(p1x, p1y);
    ctx.arc(p1x, p1y, p1r, 1.35, 3.3);
    ctx.closePath();
    ctx.fillStyle = 'rgba(184, 92, 34, 0.25)';
    ctx.fill();
    ctx.stroke();

    // Handwritten annotations
    ctx.font = '11px Georgia, serif';
    ctx.fillStyle = ink;
    ctx.fillText('Feedstock', 12, 42);
    ctx.fillText('Allocation', 10, 55);
    ctx.fillText('Bio-Ethanol', 8, 92);
    ctx.fillText('Mandate 20%', 8, 105);

    // Right mini pie chart
    const p2x = 290, p2y = 68, p2r = 30;
    ctx.beginPath();
    ctx.arc(p2x, p2y, p2r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(p2x, p2y);
    ctx.arc(p2x, p2y, p2r, -1.1, 0.9);
    ctx.closePath();
    ctx.fillStyle = 'rgba(74, 59, 44, 0.35)';
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.fillText('Agri-Subsidy', 330, 44);
    ctx.fillText('Carbon Credit', 330, 82);
    ctx.fillText('Incentives', 330, 95);

    // Leader lines
    ctx.strokeStyle = faintInk;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(64, 48); ctx.lineTo(82, 54);
    ctx.moveTo(68, 95); ctx.lineTo(82, 84);
    ctx.moveTo(315, 52); ctx.lineTo(327, 44);
    ctx.moveTo(316, 78); ctx.lineTo(327, 84);
    ctx.stroke();
    ctx.restore();

    // ---------------------------------------------------------------------
    // 4. RIGHT MIDDLE: Bar Chart + Sugarcane + "Regional Impact Assessment"
    // ---------------------------------------------------------------------
    ctx.save();
    ctx.translate(665, 252);
    ctx.fillStyle = ink;
    ctx.strokeStyle = ink;

    ctx.font = 'italic 600 15px Georgia, serif';
    ctx.fillText('Strategic Yield & Output', 0, 0);

    // Sugarcane botanical illustration next to bar graph
    drawSugarcanePlant(ctx, -26, 118, 0.95);

    // Bar graph axes
    const gx = 10, gy = 98, gw = 165, gh = 72;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(gx, gy - gh);
    ctx.lineTo(gx, gy);
    ctx.lineTo(gx + gw, gy);
    ctx.stroke();

    // Dashed grid lines
    ctx.setLineDash([3, 3]);
    ctx.lineWidth = 0.7;
    ctx.strokeStyle = faintInk;
    for (let r = 1; r <= 3; r++) {
      const ly = gy - (gh / 3) * r;
      ctx.beginPath();
      ctx.moveTo(gx, ly);
      ctx.lineTo(gx + gw, ly);
      ctx.stroke();
    }
    ctx.setLineDash([]);

    // 8 Ascending bars with hatched/shaded fills
    const barHeights = [22, 30, 27, 42, 48, 56, 63, 70];
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    barHeights.forEach((bh, idx) => {
      const bx = gx + 10 + idx * 19;
      const bw = 12;
      ctx.fillStyle = idx >= 5 ? 'rgba(195, 88, 25, 0.35)' : 'rgba(74, 59, 44, 0.24)';
      ctx.fillRect(bx, gy - bh, bw, bh);
      ctx.strokeRect(bx, gy - bh, bw, bh);
    });

    // Regional Impact Assessment Pie on far right
    ctx.fillStyle = ink;
    ctx.font = 'italic 600 15px Georgia, serif';
    ctx.fillText('Regional Impact Assessment', 205, 0);

    const rpx = 310, rpy = 62, rpr = 34;
    const angles = [0, 1.3, 2.5, 4.1, Math.PI * 2];
    const fills = [
      'rgba(74, 59, 44, 0.35)',
      'rgba(195, 88, 25, 0.3)',
      'rgba(74, 59, 44, 0.14)',
      'rgba(130, 100, 65, 0.25)'
    ];
    for (let s = 0; s < 4; s++) {
      ctx.beginPath();
      ctx.moveTo(rpx, rpy);
      ctx.arc(rpx, rpy, rpr, angles[s], angles[s + 1]);
      ctx.closePath();
      ctx.fillStyle = fills[s];
      ctx.fill();
      ctx.stroke();
    }
    ctx.font = '10.5px Georgia, serif';
    ctx.fillStyle = ink;
    ctx.fillText('Rural Jobs', 210, 42);
    ctx.fillText('CO2 Offset', 208, 86);
    ctx.fillText('Grid Power', 354, 48);
    ctx.fillText('Soil Health', 352, 82);
    ctx.restore();

    // ---------------------------------------------------------------------
    // 5. RIGHT LOWER: Feedstock -> Erlenmeyer Flasks -> Biofuel Droplet
    // ---------------------------------------------------------------------
    ctx.save();
    ctx.translate(645, 405);
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;

    // Chopped sugarcane billets stack
    ctx.lineWidth = 1.2;
    for (let b = 0; b < 9; b++) {
      const bx = (b % 3) * 26 + (b > 5 ? 8 : 0);
      const by = 42 - Math.floor(b / 3) * 9;
      ctx.save();
      ctx.translate(bx, by);
      ctx.rotate(-0.18 + (b % 2) * 0.12);
      ctx.fillStyle = '#e7d5b3';
      ctx.fillRect(0, 0, 34, 7);
      ctx.strokeRect(0, 0, 34, 7);
      ctx.restore();
    }

    // Arrow 1
    drawFlowArrow(ctx, 112, 34, 148, 34);

    // Erlenmeyer Flask 1 (Fermentation)
    drawErlenmeyerFlask(ctx, 185, 52, 0.45);

    // Arrow 2
    drawFlowArrow(ctx, 224, 34, 260, 34);

    // Erlenmeyer Flask 2 (Distillation)
    drawErlenmeyerFlask(ctx, 297, 52, 0.72);

    // Arrow 3
    drawFlowArrow(ctx, 336, 34, 372, 34);

    // Pure Bio-Fuel Droplet
    ctx.save();
    ctx.translate(405, 34);
    ctx.beginPath();
    ctx.moveTo(0, -22);
    ctx.bezierCurveTo(16, -2, 18, 16, 0, 22);
    ctx.bezierCurveTo(-18, 16, -16, -2, 0, -22);
    ctx.fillStyle = 'rgba(215, 110, 28, 0.35)';
    ctx.fill();
    ctx.lineWidth = 1.6;
    ctx.stroke();

    // Inner specular highlight inside droplet
    ctx.beginPath();
    ctx.arc(-4, 6, 4, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(255, 250, 235, 0.65)';
    ctx.fill();
    ctx.restore();

    ctx.restore();
    ctx.restore();
  }

  function drawFlowArrow(ctx, x1, y1, x2, y2) {
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.lineTo(x2 - 6, y2 - 4);
    ctx.moveTo(x2, y2);
    ctx.lineTo(x2 - 6, y2 + 4);
    ctx.stroke();
  }

  function drawErlenmeyerFlask(ctx, cx, bottomY, fillLevel) {
    ctx.save();
    ctx.translate(cx, bottomY);
    ctx.lineWidth = 1.5;

    // Liquid fill
    const h = 52;
    const neckW = 7;
    const baseW = 24;
    const liqH = h * 0.68 * fillLevel;
    const topLiqW = lerp(baseW, neckW, liqH / (h * 0.68));

    ctx.beginPath();
    ctx.moveTo(-baseW, 0);
    ctx.lineTo(baseW, 0);
    ctx.lineTo(topLiqW, -liqH);
    ctx.lineTo(-topLiqW, -liqH);
    ctx.closePath();
    ctx.fillStyle = 'rgba(200, 90, 23, 0.28)';
    ctx.fill();

    // Glass flask silhouette
    ctx.beginPath();
    ctx.moveTo(-neckW, -h);
    ctx.lineTo(neckW, -h);
    ctx.lineTo(neckW, -h * 0.68);
    ctx.lineTo(baseW, 0);
    ctx.lineTo(-baseW, 0);
    ctx.lineTo(-neckW, -h * 0.68);
    ctx.closePath();
    ctx.stroke();

    // Rim lip
    ctx.beginPath();
    ctx.moveTo(-neckW - 2, -h);
    ctx.lineTo(neckW + 2, -h);
    ctx.stroke();
    ctx.restore();
  }

  /**
   * Renders the burnt-orange baseline, realistic wooden colored pencil drawing it
   * (0.0s -> 1.5s), and the golden energy spark racing along the line (1.45s -> 2.4s).
   */
  function drawOrangeBaselinePencilAndSpark(ctx, t, baseOpacity) {
    if (baseOpacity <= 0.01) return;

    // Line endpoints in Scene 1 vs flattened architectural ground line in Scene 2
    const morphToFlat = smoothstep(2.0, 2.7, t);
    const surveyEdge = smoothstep(4.35, 5.3, t);
    const startX = lerp(lerp(95, 110, morphToFlat), 358, surveyEdge);
    const startY = lerp(lerp(552, 575, morphToFlat), 274, surveyEdge);
    const endX = lerp(lerp(1145, 1170, morphToFlat), 968, surveyEdge);
    const endY = lerp(lerp(526, 575, morphToFlat), 238, surveyEdge);

    // Pencil draws from 0.0s to 1.52s
    const drawProgress = clamp(t / 1.52, 0, 1);
    const curEndX = lerp(startX, endX, drawProgress);
    const curEndY = lerp(startY, endY, drawProgress);

    ctx.save();
    ctx.globalAlpha = baseOpacity;

    // 1. Textured Wax Colored Pencil Stroke (Burnt Orange / Copper #c85a17)
    ctx.lineCap = 'round';
    // Soft wax under-stroke
    ctx.strokeStyle = 'rgba(200, 90, 23, 0.35)';
    ctx.lineWidth = 7.5;
    ctx.beginPath();
    ctx.moveTo(startX, startY);
    ctx.lineTo(curEndX, curEndY);
    ctx.stroke();

    // Crisp core wax stroke with subtle organic tooth
    ctx.strokeStyle = '#c85a17';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    const steps = 60;
    for (let i = 0; i <= steps; i++) {
      const f = (i / steps) * drawProgress;
      const px = lerp(startX, endX, f);
      const py = lerp(startY, endY, f) + Math.sin(i * 1.9) * 0.55;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    // 2. Realistic Angled Colored Pencil (visible while drawing + exiting right until 1.85s)
    if (t < 1.85) {
      const exitOffset = t > 1.52 ? ((t - 1.52) / 0.33) * 260 : 0;
      const tipX = curEndX + exitOffset;
      const tipY = curEndY - exitOffset * 0.18 + Math.sin(t * 48) * (t <= 1.52 ? 0.8 : 0);

      ctx.save();
      ctx.translate(tipX, tipY);
      // Pencil angled up-right like a right-handed artist's hand
      ctx.rotate(-0.52);

      // Cast shadow on paper
      ctx.save();
      ctx.translate(10, 22);
      ctx.rotate(0.08);
      ctx.fillStyle = 'rgba(65, 42, 20, 0.22)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(68, -11);
      ctx.lineTo(360, -11);
      ctx.lineTo(360, 11);
      ctx.lineTo(68, 11);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Sharpened cedar wood cone
      const woodGrad = ctx.createLinearGradient(0, -13, 0, 13);
      woodGrad.addColorStop(0, '#e3be8f');
      woodGrad.addColorStop(0.5, '#cfa06b');
      woodGrad.addColorStop(1, '#9c6e3e');
      ctx.fillStyle = woodGrad;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(66, -12.5);
      ctx.lineTo(66, 12.5);
      ctx.closePath();
      ctx.fill();

      // Burnt-orange pigment tip
      ctx.fillStyle = '#b84710';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(20, -3.8);
      ctx.lineTo(18, 0);
      ctx.lineTo(20, 3.8);
      ctx.closePath();
      ctx.fill();

      // Hexagonal painted barrel (3 facets for 3D cylindrical realism)
      const barrelLen = 340;
      // Top facet
      ctx.fillStyle = '#c45222';
      ctx.fillRect(66, -12.5, barrelLen, 8.3);
      // Middle lit facet
      ctx.fillStyle = '#a83d14';
      ctx.fillRect(66, -4.2, barrelLen, 8.4);
      // Bottom shadow facet
      ctx.fillStyle = '#7c290b';
      ctx.fillRect(66, 4.2, barrelLen, 8.3);

      // Subtle wood-to-paint scalloped collar line
      ctx.strokeStyle = '#632008';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(66, -12.5);
      ctx.lineTo(66, 12.5);
      ctx.stroke();

      ctx.restore();
    }

    // 3. Bright Golden Energy Spark traveling left-to-right (1.45s -> 2.45s)
    if (t >= 1.42 && t <= 2.55) {
      const sparkProg = clamp((t - 1.42) / 0.92, 0, 1);
      const easedSpark = easeInOutCubic(sparkProg);
      const sx = lerp(startX, endX, easedSpark);
      const sy = lerp(startY, endY, easedSpark);

      ctx.save();
      ctx.globalCompositeOperation = 'lighter';

      // Luminous trailing energy ribbon
      const tailFrac = Math.max(0, easedSpark - 0.35);
      const tx = lerp(startX, endX, tailFrac);
      const ty = lerp(startY, endY, tailFrac);

      const trailGrad = ctx.createLinearGradient(tx, ty, sx, sy);
      trailGrad.addColorStop(0, 'rgba(245, 166, 35, 0)');
      trailGrad.addColorStop(0.6, 'rgba(255, 185, 50, 0.55)');
      trailGrad.addColorStop(1, 'rgba(255, 248, 210, 0.95)');

      ctx.strokeStyle = trailGrad;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(sx, sy);
      ctx.stroke();

      // Radial flare burst at spark head
      const fadeOut = 1 - smoothstep(0.82, 1.0, sparkProg);
      const glow = ctx.createRadialGradient(sx, sy, 1, sx, sy, 48 * fadeOut + 4);
      glow.addColorStop(0, `rgba(255, 255, 240, ${0.95 * fadeOut})`);
      glow.addColorStop(0.25, `rgba(255, 200, 75, ${0.75 * fadeOut})`);
      glow.addColorStop(0.65, `rgba(235, 120, 20, ${0.25 * fadeOut})`);
      glow.addColorStop(1, 'rgba(235, 120, 20, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(sx, sy, 52, 0, Math.PI * 2);
      ctx.fill();

      // Horizontal anamorphic lens streak
      ctx.strokeStyle = `rgba(255, 240, 190, ${0.8 * fadeOut})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 65, sy);
      ctx.lineTo(sx + 65, sy);
      ctx.stroke();

      ctx.restore();
    }

    ctx.restore();
  }

  // =========================================================================
  // SCENE 2 (2.3s - 5.0s): INDUSTRIAL BIOREFINERY ARCHITECTURAL ELEVATION
  // =========================================================================

  function drawScene2BiorefineryBlueprint(ctx, t, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    const baseY = 575;
    const ink = '#423325';
    const lightInk = 'rgba(66, 51, 37, 0.55)';
    ctx.strokeStyle = ink;
    ctx.fillStyle = ink;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // ---------------------------------------------------------------------
    // 1. Compass Construction Arcs & Architectural Dimension Lines
    // ---------------------------------------------------------------------
    ctx.save();
    ctx.strokeStyle = 'rgba(85, 65, 44, 0.42)';
    ctx.lineWidth = 1.0;
    ctx.setLineDash([7, 5]);

    // Large compass construction arc sweeping over tanks toward distillation tower
    ctx.beginPath();
    ctx.arc(540, baseY, 370, Math.PI * 1.03, Math.PI * 1.63);
    ctx.stroke();

    // Secondary inner arc
    ctx.beginPath();
    ctx.arc(790, baseY, 220, Math.PI * 1.05, Math.PI * 1.5);
    ctx.stroke();

    // Vertical axis & tower projection lines
    ctx.beginPath();
    ctx.moveTo(815, 110);
    ctx.lineTo(815, 625);
    ctx.moveTo(875, 110);
    ctx.lineTo(875, 625);
    ctx.moveTo(155, 310);
    ctx.lineTo(155, 625);
    ctx.moveTo(1145, 420);
    ctx.lineTo(1145, 625);
    ctx.stroke();

    // Horizontal upper datum lines
    ctx.beginPath();
    ctx.moveTo(760, 145);
    ctx.lineTo(945, 145);
    ctx.moveTo(125, 342);
    ctx.lineTo(620, 342);
    ctx.stroke();
    ctx.setLineDash([]);

    // Bottom architectural dimension line with cross-ticks
    const dimY = 605;
    ctx.strokeStyle = 'rgba(66, 51, 37, 0.65)';
    ctx.beginPath();
    ctx.moveTo(130, dimY);
    ctx.lineTo(1160, dimY);
    ctx.stroke();

    const tickXs = [155, 290, 425, 560, 675, 795, 875, 995, 1145];
    tickXs.forEach((tx) => {
      ctx.beginPath();
      ctx.moveTo(tx, dimY - 6);
      ctx.lineTo(tx, dimY + 6);
      // 45-degree architectural slash tick
      ctx.moveTo(tx - 4, dimY + 4);
      ctx.lineTo(tx + 4, dimY - 4);
      ctx.stroke();
    });
    ctx.restore();

    // ---------------------------------------------------------------------
    // 2. THREE LARGE CYLINDRICAL STORAGE TANKS (Left)
    // ---------------------------------------------------------------------
    const tankCenters = [222, 357, 492];
    const tankW = 122;
    const tankH = 198;
    const tankTopY = baseY - tankH;

    tankCenters.forEach((cx, idx) => {
      const left = cx - tankW / 2;
      const right = cx + tankW / 2;

      // Cylindrical shading gradient (light from top-left)
      const cylGrad = ctx.createLinearGradient(left, 0, right, 0);
      cylGrad.addColorStop(0, 'rgba(248, 238, 218, 0.72)');
      cylGrad.addColorStop(0.28, 'rgba(235, 220, 192, 0.45)');
      cylGrad.addColorStop(0.72, 'rgba(165, 142, 110, 0.35)');
      cylGrad.addColorStop(1, 'rgba(110, 90, 68, 0.52)');

      // Conical/Domed Tank Roof
      ctx.beginPath();
      ctx.moveTo(left - 2, tankTopY);
      ctx.quadraticCurveTo(cx, tankTopY - 34, right + 2, tankTopY);
      ctx.closePath();
      ctx.fillStyle = cylGrad;
      ctx.fill();
      ctx.lineWidth = 1.8;
      ctx.stroke();

      // Roof radial seam lines
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = lightInk;
      ctx.beginPath();
      ctx.moveTo(cx, tankTopY - 17);
      ctx.lineTo(cx - 28, tankTopY);
      ctx.moveTo(cx, tankTopY - 17);
      ctx.lineTo(cx + 28, tankTopY);
      ctx.stroke();

      // Main Tank Body
      ctx.fillStyle = cylGrad;
      ctx.fillRect(left, tankTopY, tankW, tankH);
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.9;
      ctx.strokeRect(left, tankTopY, tankW, tankH);

      // Horizontal welded steel ring courses
      ctx.lineWidth = 0.85;
      ctx.strokeStyle = lightInk;
      for (let r = 1; r <= 5; r++) {
        const ry = tankTopY + (tankH / 6) * r;
        ctx.beginPath();
        ctx.moveTo(left, ry);
        ctx.lineTo(right, ry);
        ctx.stroke();
      }

      // Vertical shadow hatching along right cylinder edge
      ctx.strokeStyle = 'rgba(66, 51, 37, 0.28)';
      ctx.lineWidth = 0.75;
      for (let hy = tankTopY + 6; hy < baseY - 4; hy += 5) {
        ctx.beginPath();
        ctx.moveTo(right - 16, hy);
        ctx.lineTo(right - 2, hy);
        ctx.stroke();
      }

      // Top safety handrail
      ctx.strokeStyle = ink;
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(left + 12, tankTopY - 6);
      ctx.lineTo(left + 12, tankTopY - 15);
      ctx.lineTo(right - 12, tankTopY - 15);
      ctx.lineTo(right - 12, tankTopY - 6);
      ctx.stroke();

      // Vertical caged access ladder on left side of Tank 1 & Tank 2
      if (idx < 2) {
        const lx = left + 10;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(lx, tankTopY - 12);
        ctx.lineTo(lx, baseY);
        ctx.moveTo(lx + 7, tankTopY - 12);
        ctx.lineTo(lx + 7, baseY);
        ctx.stroke();
        for (let rung = tankTopY - 6; rung < baseY; rung += 8) {
          ctx.beginPath();
          ctx.moveTo(lx, rung);
          ctx.lineTo(lx + 7, rung);
          ctx.stroke();
        }
      }
    });

    // ---------------------------------------------------------------------
    // 3. OVERHEAD INTERCONNECTING PROCESS PIPING & BUFFER VESSELS
    // ---------------------------------------------------------------------
    ctx.strokeStyle = ink;
    ctx.lineWidth = 2.2;
    // Elevated pipe rack connecting the 3 storage tanks to the distillation tower
    drawDoublePipe(ctx, [
      [222, 355],
      [222, 326],
      [660, 326],
      [660, 385],
      [795, 385]
    ], 5);

    drawDoublePipe(ctx, [
      [357, 355],
      [357, 338],
      [625, 338],
      [625, 455],
      [795, 455]
    ], 4);

    // Mid-ground buffer tank & heat exchanger pumps between Tank 3 and Tower
    ctx.fillStyle = 'rgba(218, 200, 168, 0.65)';
    ctx.lineWidth = 1.6;
    // Cylindrical buffer vessel
    ctx.fillRect(585, 502, 54, 73);
    ctx.strokeRect(585, 502, 54, 73);
    ctx.beginPath();
    ctx.arc(612, 502, 27, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Pump house / process skid
    ctx.fillRect(665, 488, 92, 87);
    ctx.strokeRect(665, 488, 92, 87);
    // Louvered industrial vents
    ctx.lineWidth = 0.9;
    for (let v = 502; v < 560; v += 8) {
      ctx.beginPath();
      ctx.moveTo(678, v);
      ctx.lineTo(742, v);
      ctx.stroke();
    }

    // ---------------------------------------------------------------------
    // 4. TALL DISTILLATION / FRACTIONATION COLUMN TOWER + SCAFFOLDING
    // ---------------------------------------------------------------------
    const colX = 812;
    const colW = 54;
    const colTopY = 148;
    const colH = baseY - colTopY;

    // Cylindrical column shading
    const colGrad = ctx.createLinearGradient(colX, 0, colX + colW, 0);
    colGrad.addColorStop(0, 'rgba(248, 238, 218, 0.78)');
    colGrad.addColorStop(0.35, 'rgba(228, 212, 182, 0.5)');
    colGrad.addColorStop(1, 'rgba(120, 98, 72, 0.58)');

    // Hemispherical top dome & vent stack
    ctx.fillStyle = colGrad;
    ctx.lineWidth = 1.9;
    ctx.beginPath();
    ctx.arc(colX + colW / 2, colTopY, colW / 2, Math.PI, 0);
    ctx.fill();
    ctx.stroke();

    // Top lightning rod / vent pipe
    ctx.beginPath();
    ctx.moveTo(colX + colW / 2, colTopY - colW / 2);
    ctx.lineTo(colX + colW / 2, colTopY - 52);
    ctx.stroke();

    // Main distillation tower body
    ctx.fillRect(colX, colTopY, colW, colH);
    ctx.strokeRect(colX, colTopY, colW, colH);

    // Fractionation tray flanges & horizontal bands
    for (let ty = colTopY + 28; ty < baseY; ty += 34) {
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(colX - 3, ty);
      ctx.lineTo(colX + colW + 3, ty);
      ctx.stroke();
    }

    // Structural Steel Scaffolding & Service Platforms (Left & Right of Tower)
    ctx.strokeStyle = ink;
    ctx.lineWidth = 1.1;
    // Left steel lattice tower
    const scafL = colX - 38;
    ctx.strokeRect(scafL, 225, 38, baseY - 225);
    for (let sy = 225; sy < baseY - 25; sy += 35) {
      // Cross bracing X
      ctx.beginPath();
      ctx.moveTo(scafL, sy);
      ctx.lineTo(colX, sy + 35);
      ctx.moveTo(colX, sy);
      ctx.lineTo(scafL, sy + 35);
      ctx.stroke();
    }

    // Cantilevered maintenance catwalk platforms with handrails
    const platformYs = [205, 275, 345, 415, 485];
    platformYs.forEach((py) => {
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(colX - 44, py);
      ctx.lineTo(colX + colW + 28, py);
      ctx.stroke();

      // Guardrail
      ctx.lineWidth = 0.9;
      ctx.strokeRect(colX - 44, py - 12, colW + 72, 12);
    });

    // Vapor overhead condenser pipe curving down from tower crown
    drawDoublePipe(ctx, [
      [colX + colW, 165],
      [colX + colW + 24, 165],
      [colX + colW + 24, 495],
      [945, 495]
    ], 4.5);

    // ---------------------------------------------------------------------
    // 5. COVERED LOADING BAY & DISPATCH CANOPY (Far Right)
    // ---------------------------------------------------------------------
    const bayX = 945;
    const bayW = 200;
    const bayTopY = 442;

    // Sloped corrugated steel canopy roof
    ctx.fillStyle = 'rgba(210, 190, 156, 0.75)';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(bayX - 10, bayTopY);
    ctx.lineTo(bayX + bayW + 12, bayTopY + 14);
    ctx.lineTo(bayX + bayW + 12, bayTopY + 23);
    ctx.lineTo(bayX - 10, bayTopY + 10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Steel support columns & roof truss
    const cols = [bayX + 8, bayX + 72, bayX + 136, bayX + 194];
    cols.forEach((px, i) => {
      const topAtX = bayTopY + 10 + (i / 3) * 12;
      ctx.lineWidth = 2.0;
      ctx.beginPath();
      ctx.moveTo(px, topAtX);
      ctx.lineTo(px, baseY);
      ctx.stroke();
    });

    // Diagonal truss web under roof
    ctx.lineWidth = 1.0;
    for (let tx = bayX + 8; tx < bayX + 185; tx += 22) {
      ctx.beginPath();
      ctx.moveTo(tx, bayTopY + 12);
      ctx.lineTo(tx + 11, bayTopY + 26);
      ctx.lineTo(tx + 22, bayTopY + 14);
      ctx.stroke();
    }

    // Loading gantry pipes & tanker metering station inside bay
    ctx.fillStyle = 'rgba(185, 165, 132, 0.55)';
    ctx.fillRect(bayX + 24, 520, 48, 55);
    ctx.strokeRect(bayX + 24, 520, 48, 55);

    ctx.restore();
  }

  function drawDoublePipe(ctx, pts, thickness) {
    ctx.save();
    ctx.lineWidth = thickness;
    ctx.strokeStyle = '#423325';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();

    ctx.lineWidth = thickness - 2.2;
    ctx.strokeStyle = '#efe2c8';
    ctx.beginPath();
    pts.forEach(([x, y], i) => (i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y)));
    ctx.stroke();
    ctx.restore();
  }

  // =========================================================================
  // SCENE 3 (5.0s - 6.8s): TOPOGRAPHIC SURVEY MAP & STAKED PARCEL
  // =========================================================================

  /**
   * Pre-renders the intricate hand-drawn topographic survey map (contour lines,
   * winding river with hatched banks, wooded tree clusters, survey crosshairs).
   */
  function buildTopoMapCache() {
    const c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const tctx = c.getContext('2d');

    // Draw warm parchment base
    tctx.drawImage(paperTextureCanvas, 0, 0);

    // Subtle topographic tint
    const tint = tctx.createRadialGradient(W * 0.5, H * 0.5, 100, W * 0.5, H * 0.5, W * 0.75);
    tint.addColorStop(0, 'rgba(242, 228, 198, 0.15)');
    tint.addColorStop(1, 'rgba(155, 128, 86, 0.28)');
    tctx.fillStyle = tint;
    tctx.fillRect(0, 0, W, H);

    // 1. Concentric Topographic Elevation Contour Lines
    tctx.strokeStyle = 'rgba(92, 74, 50, 0.34)';
    tctx.lineWidth = 1.05;
    for (let ring = 0; ring < 14; ring++) {
      tctx.beginPath();
      for (let x = -40; x <= W + 40; x += 24) {
        const wave =
          Math.sin(x * 0.0055 + ring * 0.45) * 42 +
          Math.cos(x * 0.012 - ring * 0.3) * 18;
        const y = -60 + ring * 62 + wave;
        if (x === -40) tctx.moveTo(x, y);
        else tctx.lineTo(x, y);
      }
      tctx.stroke();
    }

    // 2. Winding River across Top-Right & Upper-Left
    tctx.save();
    tctx.lineCap = 'round';
    // River outer bank shadow
    tctx.strokeStyle = 'rgba(72, 62, 48, 0.55)';
    tctx.lineWidth = 38;
    drawRiverPath(tctx);
    tctx.stroke();

    // River water body (muted slate-sage-parchment)
    tctx.strokeStyle = '#c5c2ae';
    tctx.lineWidth = 32;
    drawRiverPath(tctx);
    tctx.stroke();

    // Flow stream center lines
    tctx.strokeStyle = 'rgba(78, 72, 58, 0.42)';
    tctx.lineWidth = 1.1;
    tctx.setLineDash([28, 16, 10, 16]);
    drawRiverPath(tctx);
    tctx.stroke();
    tctx.setLineDash([]);
    tctx.restore();

    // 3. Hand-drawn Riparian Forest & Tree Canopy Clusters
    const treeClusters = [
      [110, 58], [142, 64], [176, 52], [210, 74], [248, 62],
      [495, 45], [525, 68], [558, 92], [585, 118], [612, 138],
      [648, 125], [685, 112], [722, 104], [760, 116], [798, 128],
      [1045, 310], [1078, 335], [1110, 368], [1062, 385], [1095, 418],
      [1135, 445], [1032, 458], [1068, 495], [1112, 525], [1025, 545],
      [985, 585], [1042, 610], [1090, 645], [1155, 625],
      [185, 635], [225, 655], [268, 642], [148, 668]
    ];

    treeClusters.forEach(([tx, ty], i) => {
      const r = 13 + (i % 4) * 3.5;
      // Tree ground shadow
      tctx.fillStyle = 'rgba(65, 52, 34, 0.24)';
      tctx.beginPath();
      tctx.arc(tx + 4, ty + 5, r, 0, Math.PI * 2);
      tctx.fill();

      // Olive-sepia foliage canopy
      tctx.fillStyle = i % 2 === 0 ? '#9e976c' : '#8a845b';
      tctx.strokeStyle = '#4a3d2b';
      tctx.lineWidth = 1.15;
      tctx.beginPath();
      for (let a = 0; a < Math.PI * 2; a += 0.5) {
        const lobe = r + Math.sin(a * 5 + i) * 2.5;
        const px = tx + Math.cos(a) * lobe;
        const py = ty + Math.sin(a) * lobe;
        if (a === 0) tctx.moveTo(px, py);
        else tctx.lineTo(px, py);
      }
      tctx.closePath();
      tctx.fill();
      tctx.stroke();
    });

    // 4. Cartographic Survey Reticle Crosshairs
    const reticles = [
      [285, 195],
      [1015, 210],
      [215, 535]
    ];
    reticles.forEach(([rx, ry]) => {
      tctx.strokeStyle = 'rgba(62, 48, 32, 0.72)';
      tctx.lineWidth = 1.2;
      tctx.beginPath();
      tctx.arc(rx, ry, 24, 0, Math.PI * 2);
      tctx.moveTo(rx - 34, ry);
      tctx.lineTo(rx + 34, ry);
      tctx.moveTo(rx, ry - 34);
      tctx.lineTo(rx, ry + 34);
      tctx.stroke();
    });

    return c;
  }

  function drawRiverPath(ctx) {
    ctx.beginPath();
    ctx.moveTo(85, -20);
    ctx.bezierCurveTo(140, 65, 290, 95, 420, 45);
    ctx.bezierCurveTo(540, 0, 615, 145, 760, 125);
    ctx.bezierCurveTo(910, 105, 995, 18, 1145, 75);
    ctx.bezierCurveTo(1220, 105, 1260, 175, 1310, 210);
  }

  /**
   * Renders Scene 3: Topographic map + Trapezoidal cultivated crop parcel
   * staked by 4 golden spherical boundary pins & glowing survey lines.
   */
  function drawScene3SurveyParcel(ctx, t, alpha) {
    if (alpha <= 0.01) return;
    ctx.save();
    ctx.globalAlpha = alpha;

    // Subtle camera zoom/settle into the isometric survey map
    const zoom = lerp(1.04, 1.0, smoothstep(5.0, 6.2, t));
    ctx.translate(W * 0.5, H * 0.5);
    ctx.scale(zoom, zoom);
    ctx.translate(-W * 0.5, -H * 0.5);

    // Draw cached topographic map
    ctx.drawImage(topoMapCacheCanvas, 0, 0);

    // Trapezoidal Parcel Corner Coordinates (isometric perspective)
    const pTL = { x: 358, y: 274 };
    const pTR = { x: 968, y: 238 };
    const pBR = { x: 912, y: 528 };
    const pBL = { x: 318, y: 536 };

    // 1. Cultivated Crop Rows inside the Trapezoidal Parcel
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(pTL.x, pTL.y);
    ctx.lineTo(pTR.x, pTR.y);
    ctx.lineTo(pBR.x, pBR.y);
    ctx.lineTo(pBL.x, pBL.y);
    ctx.closePath();

    // Warm fertile topsoil tint
    ctx.fillStyle = 'rgba(182, 168, 112, 0.34)';
    ctx.fill();
    ctx.clip();

    // Parallel perspective crop furrows
    const numRows = 38;
    for (let r = 0; r <= numRows; r++) {
      const f = r / numRows;
      const topX = lerp(pTL.x, pTR.x, f);
      const topY = lerp(pTL.y, pTR.y, f);
      const botX = lerp(pBL.x, pBR.x, f);
      const botY = lerp(pBL.y, pBR.y, f);

      ctx.strokeStyle = r % 2 === 0
        ? 'rgba(98, 108, 62, 0.58)'
        : 'rgba(138, 128, 78, 0.38)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([8, 4, 14, 3]);
      ctx.beginPath();
      ctx.moveTo(topX, topY);
      ctx.lineTo(botX, botY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 2. Glowing Orange-Gold Survey Boundary Lines
    const glowPulse = 0.75 + Math.sin(t * 7) * 0.25;
    ctx.save();
    // Trace the parcel, then hold the closed outline before the hero takes over.
    const perimeter = [pTL, pTR, pBR, pBL, pTL].reduce((sum, point, index, points) =>
      index ? sum + Math.hypot(point.x - points[index - 1].x, point.y - points[index - 1].y) : 0, 0);
    ctx.setLineDash([perimeter, perimeter]);
    ctx.lineDashOffset = perimeter * (1 - smoothstep(5, 6.25, t));
    // Outer luminous aura
    ctx.strokeStyle = `rgba(245, 166, 35, ${0.45 * glowPulse})`;
    ctx.lineWidth = 11;
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(pTL.x, pTL.y);
    ctx.lineTo(pTR.x, pTR.y);
    ctx.lineTo(pBR.x, pBR.y);
    ctx.lineTo(pBL.x, pBL.y);
    ctx.closePath();
    ctx.stroke();

    // Crisp core golden-orange survey wire
    ctx.strokeStyle = '#f59e0b';
    ctx.lineWidth = 3.2;
    ctx.stroke();

    // Bright white-gold inner filament
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // 3. Four 3D Golden Spherical Boundary Survey Pins
    const pins = [pTL, pTR, pBR, pBL];
    pins.forEach((pin) => {
      drawGoldenSurveyPin(ctx, pin.x, pin.y);
    });

    ctx.restore();
  }

  function drawGoldenSurveyPin(ctx, x, y) {
    ctx.save();
    // Ground contact shadow
    ctx.fillStyle = 'rgba(45, 30, 12, 0.38)';
    ctx.beginPath();
    ctx.ellipse(x + 8, y + 6, 12, 6, 0.2, 0, Math.PI * 2);
    ctx.fill();

    // Vertical metallic pin stem
    ctx.strokeStyle = '#78480e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x, y - 22);
    ctx.stroke();

    // 3D Glossy Gold Sphere Head
    const headY = y - 24;
    const r = 11.5;
    const sphereGrad = ctx.createRadialGradient(x - 4, headY - 4, 1.5, x, headY, r);
    sphereGrad.addColorStop(0, '#fffbeb');
    sphereGrad.addColorStop(0.28, '#fcd34d');
    sphereGrad.addColorStop(0.72, '#d97706');
    sphereGrad.addColorStop(1, '#78350f');

    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(x, headY, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // =========================================================================
  // SCENE 4 (6.8s - 10.0s): COSMIC AMBER SPACE, STARDUST & GLASS SPHERE
  // =========================================================================

  function drawScene4AmberSphereFinale(ctx, t, alpha) {
    if (alpha <= 0.01) return;
    const localT = clamp(t - 6.8, 0, 3.2);
    const riseProgress = easeOutCubic(clamp(localT / 1.35, 0, 1));

    ctx.save();
    ctx.globalAlpha = alpha;

    // 1. Warm Deep Amber / Bronze Atmospheric Space Background (#4a2508 -> #8c4814)
    const bgGrad = ctx.createRadialGradient(
      W * 0.5,
      H * 0.44,
      40,
      W * 0.5,
      H * 0.5,
      W * 0.78
    );
    bgGrad.addColorStop(0, '#a35618');
    bgGrad.addColorStop(0.45, '#783b0e');
    bgGrad.addColorStop(0.85, '#4d2407');
    bgGrad.addColorStop(1, '#361703');
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    // Soft volumetric golden nebula clouds
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const neb1 = ctx.createRadialGradient(W * 0.25, H * 0.35, 10, W * 0.25, H * 0.35, 360);
    neb1.addColorStop(0, 'rgba(245, 166, 35, 0.22)');
    neb1.addColorStop(1, 'rgba(245, 166, 35, 0)');
    ctx.fillStyle = neb1;
    ctx.fillRect(0, 0, W, H);

    const neb2 = ctx.createRadialGradient(W * 0.78, H * 0.62, 10, W * 0.78, H * 0.62, 380);
    neb2.addColorStop(0, 'rgba(255, 190, 75, 0.18)');
    neb2.addColorStop(1, 'rgba(255, 190, 75, 0)');
    ctx.fillStyle = neb2;
    ctx.fillRect(0, 0, W, H);
    ctx.restore();

    // Warm reflective ground plane horizon in lower third
    const floorGrad = ctx.createLinearGradient(0, H * 0.66, 0, H);
    floorGrad.addColorStop(0, 'rgba(92, 45, 10, 0)');
    floorGrad.addColorStop(0.35, 'rgba(130, 66, 18, 0.45)');
    floorGrad.addColorStop(1, 'rgba(65, 29, 5, 0.85)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, H * 0.66, W, H * 0.34);

    // Subtle ghostly remnant of the staked parcel dissolving onto the floor (6.8s - 7.7s)
    const parcelFade = 1 - smoothstep(6.8, 7.75, t);
    if (parcelFade > 0.01) {
      ctx.save();
      ctx.globalAlpha = parcelFade * 0.55;
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(358, 430);
      ctx.lineTo(968, 410);
      ctx.lineTo(912, 575);
      ctx.lineTo(318, 580);
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
    }

    // 2. Drifting Golden Stardust & Bokeh Particles
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    stardustParticles.forEach((p) => {
      const py = ((p.y - localT * p.speedY) % H + H) % H;
      const px = p.x + Math.sin(localT * 1.4 + p.phase) * p.driftX;
      const twinkle = 0.45 + 0.55 * Math.sin(localT * 3.5 + p.phase * 2);

      if (p.bokeh) {
        const br = p.radius * 4.5;
        const bGrad = ctx.createRadialGradient(px, py, 0, px, py, br);
        bGrad.addColorStop(0, `rgba(255, 232, 165, ${0.35 * twinkle})`);
        bGrad.addColorStop(0.6, `rgba(245, 166, 35, ${0.14 * twinkle})`);
        bGrad.addColorStop(1, 'rgba(245, 166, 35, 0)');
        ctx.fillStyle = bGrad;
        ctx.beginPath();
        ctx.arc(px, py, br, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.fillStyle = `rgba(255, 238, 185, ${0.85 * twinkle})`;
        ctx.beginPath();
        ctx.arc(px, py, p.radius, 0, Math.PI * 2);
        ctx.fill();
      }
    });
    ctx.restore();

    // Sphere Center Position (rises gently and hovers)
    const cx = W * 0.5;
    const floatBob = Math.sin(localT * 2.4) * 7;
    const cy = lerp(H * 0.56, H * 0.45, riseProgress) + floatBob;
    const sphereR = lerp(88, 118, riseProgress);

    // 3. Soft Cast Shadow & Golden Caustic Pool on the Floor Below
    const shadowY = H * 0.84;
    const shadowScale = lerp(1.15, 0.88, riseProgress) - floatBob * 0.004;
    const shGrad = ctx.createRadialGradient(cx, shadowY, 10, cx, shadowY, 210 * shadowScale);
    shGrad.addColorStop(0, 'rgba(28, 11, 2, 0.72)');
    shGrad.addColorStop(0.45, 'rgba(42, 18, 4, 0.35)');
    shGrad.addColorStop(1, 'rgba(42, 18, 4, 0)');
    ctx.fillStyle = shGrad;
    ctx.beginPath();
    ctx.ellipse(cx, shadowY, 210 * shadowScale, 36 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();

    // Focused refracted golden caustic glow inside the shadow
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const caustGrad = ctx.createRadialGradient(cx - 18, shadowY, 2, cx - 18, shadowY, 85);
    caustGrad.addColorStop(0, 'rgba(255, 195, 75, 0.32)');
    caustGrad.addColorStop(1, 'rgba(255, 195, 75, 0)');
    ctx.fillStyle = caustGrad;
    ctx.beginPath();
    ctx.ellipse(cx - 18, shadowY, 85, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. Tilted Orbital Golden Ring — BACK ARC (behind the glass sphere)
    const ringRx = lerp(230, 325, riseProgress);
    const ringRy = lerp(64, 88, riseProgress);
    const ringTilt = 0.28 + Math.sin(localT * 0.9) * 0.03;

    drawOrbitalRingArc(ctx, cx, cy, ringRx, ringRy, ringTilt, Math.PI, Math.PI * 2, localT);

    // 5. Glossy Translucent Amber Glass Sphere with Internal Caustic Ribbons
    drawAmberGlassSphere(ctx, cx, cy, sphereR, localT);

    // 6. Tilted Orbital Golden Ring — FRONT ARC (sweeping in front of the sphere)
    drawOrbitalRingArc(ctx, cx, cy, ringRx, ringRy, ringTilt, 0, Math.PI, localT);

    ctx.restore();
  }

  /**
   * Draws half of the tilted 3D luminous golden orbital ring (back or front pass)
   */
  function drawOrbitalRingArc(ctx, cx, cy, rx, ry, tilt, startAngle, endAngle, localT) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(tilt);
    ctx.globalCompositeOperation = 'lighter';

    // Outer soft golden halo
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.34)';
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
    ctx.stroke();

    // Mid amber ring
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
    ctx.lineWidth = 5.5;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
    ctx.stroke();

    // Crisp incandescent white-gold core
    ctx.strokeStyle = 'rgba(255, 251, 225, 0.95)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(0, 0, rx, ry, 0, startAngle, endAngle);
    ctx.stroke();

    // Traveling orbital light pulse along the ring
    const pulseAngle = (localT * 2.1) % (Math.PI * 2);
    if (pulseAngle >= startAngle && pulseAngle <= endAngle) {
      const px = Math.cos(pulseAngle) * rx;
      const py = Math.sin(pulseAngle) * ry;
      const pGlow = ctx.createRadialGradient(px, py, 1, px, py, 26);
      pGlow.addColorStop(0, 'rgba(255, 255, 240, 0.95)');
      pGlow.addColorStop(0.4, 'rgba(251, 191, 36, 0.5)');
      pGlow.addColorStop(1, 'rgba(251, 191, 36, 0)');
      ctx.fillStyle = pGlow;
      ctx.beginPath();
      ctx.arc(px, py, 26, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  }

  /**
   * Renders the central translucent amber glass sphere with multi-layered
   * internal swirling golden light filaments, fresnel rim glow, and specular reflection.
   */
  function drawAmberGlassSphere(ctx, cx, cy, r, localT) {
    ctx.save();

    // Outer atmospheric aura around the sphere
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const aura = ctx.createRadialGradient(cx, cy, r * 0.7, cx, cy, r * 1.65);
    aura.addColorStop(0, 'rgba(245, 158, 11, 0.35)');
    aura.addColorStop(0.5, 'rgba(217, 119, 6, 0.14)');
    aura.addColorStop(1, 'rgba(217, 119, 6, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy, r * 1.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Base translucent amber glass volume
    const bodyGrad = ctx.createRadialGradient(
      cx - r * 0.32,
      cy - r * 0.34,
      r * 0.08,
      cx,
      cy,
      r
    );
    bodyGrad.addColorStop(0, 'rgba(255, 224, 145, 0.82)');
    bodyGrad.addColorStop(0.32, 'rgba(217, 122, 24, 0.68)');
    bodyGrad.addColorStop(0.76, 'rgba(130, 58, 10, 0.82)');
    bodyGrad.addColorStop(1, 'rgba(72, 28, 4, 0.94)');

    ctx.fillStyle = bodyGrad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Clip interior to render swirling caustic golden light ribbons
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, r * 0.97, 0, Math.PI * 2);
    ctx.clip();

    ctx.globalCompositeOperation = 'lighter';

    // Internal swirling caustic ribbon 1
    for (let ribbon = 0; ribbon < 3; ribbon++) {
      const phase = localT * (1.25 + ribbon * 0.35) + ribbon * 2.1;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ribbon * 0.95 + Math.sin(localT * 0.7) * 0.25);

      const ribGrad = ctx.createLinearGradient(-r, -r * 0.5, r, r * 0.6);
      ribGrad.addColorStop(0, 'rgba(255, 190, 60, 0.05)');
      ribGrad.addColorStop(0.5, 'rgba(255, 235, 165, 0.62)');
      ribGrad.addColorStop(1, 'rgba(245, 140, 20, 0.05)');

      ctx.strokeStyle = ribGrad;
      ctx.lineWidth = 18 - ribbon * 3;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-r * 0.85, Math.sin(phase) * r * 0.35);
      ctx.bezierCurveTo(
        -r * 0.25,
        -r * 0.65 * Math.cos(phase),
        r * 0.35,
        r * 0.72 * Math.sin(phase),
        r * 0.85,
        -Math.cos(phase) * r * 0.25
      );
      ctx.stroke();

      // Bright filament core inside the caustic ribbon
      ctx.strokeStyle = 'rgba(255, 250, 225, 0.55)';
      ctx.lineWidth = 3.5;
      ctx.stroke();
      ctx.restore();
    }

    // Subsurface lower-right internal refraction bounce
    const bounceGrad = ctx.createRadialGradient(
      cx + r * 0.35,
      cy + r * 0.42,
      4,
      cx + r * 0.35,
      cy + r * 0.42,
      r * 0.65
    );
    bounceGrad.addColorStop(0, 'rgba(255, 210, 105, 0.55)');
    bounceGrad.addColorStop(1, 'rgba(255, 160, 35, 0)');
    ctx.fillStyle = bounceGrad;
    ctx.beginPath();
    ctx.arc(cx + r * 0.35, cy + r * 0.42, r * 0.65, 0, Math.PI * 2);
    ctx.fill();

    // Crisp glossy window specular highlight on upper-left glass surface
    ctx.save();
    ctx.translate(cx - r * 0.38, cy - r * 0.38);
    ctx.rotate(-0.68);
    const specGrad = ctx.createRadialGradient(0, 0, 1, 0, 0, r * 0.34);
    specGrad.addColorStop(0, 'rgba(255, 255, 250, 0.92)');
    specGrad.addColorStop(0.55, 'rgba(255, 245, 215, 0.38)');
    specGrad.addColorStop(1, 'rgba(255, 245, 215, 0)');
    ctx.fillStyle = specGrad;
    ctx.beginPath();
    ctx.ellipse(0, 0, r * 0.34, r * 0.16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.restore(); // End sphere interior clip

    // Fresnel golden rim highlight around sphere perimeter
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    ctx.strokeStyle = 'rgba(255, 215, 120, 0.52)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r - 1, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    ctx.restore();
  }

  // =========================================================================
  // MASTER COMPOSITOR: RENDERS ANY TIMESTAMP t IN [0.0, 10.0]
  // =========================================================================

  function renderFrame(t) {
    if (ctx.reset) ctx.reset();
    else canvas.width = W;
    // Every frame is a pure function of scroll time, including reverse scrubs.
    const blueprint = smoothstep(1.65, 2.85, t);
    const survey = smoothstep(4.35, 5.45, t);
    ctx.drawImage(paperTextureCanvas, 0, 0);
    drawDraftingWindowShadows(ctx, 1 - blueprint * 0.15);
    drawScene1PolicyDiagram(ctx, t, 1 - blueprint);

    // Let the elevation develop upwards from the pencil's foundation line.
    if (blueprint > 0 && survey < 1) {
      const revealHeight = H * blueprint;
      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 600 - revealHeight, W, revealHeight + 120);
      ctx.clip();
      ctx.globalAlpha = smoothstep(0, 0.18, blueprint) * (1 - survey);
      ctx.drawImage(plantDrawing, 0, 0);
      ctx.restore();
    }

    drawScene3SurveyParcel(ctx, t, survey);
    // Carry the same copper stroke into the first surveyed edge.
    drawOrangeBaselinePencilAndSpark(ctx, t, 1 - smoothstep(5.15, 5.65, t));

    // Subtle cinematic vignette across all scenes
    const vig = ctx.createRadialGradient(W * 0.5, H * 0.5, W * 0.36, W * 0.5, H * 0.5, W * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(20, 10, 2, 0.24)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, W, H);
  }

  paperTextureCanvas = buildPaperTexture();
  topoMapCacheCanvas = buildTopoMapCache();
  const plantDrawing = document.createElement("canvas");
  plantDrawing.width = W;
  plantDrawing.height = H;
  drawScene2BiorefineryBlueprint(plantDrawing.getContext("2d"), 0, 1);
  return renderFrame;
}
