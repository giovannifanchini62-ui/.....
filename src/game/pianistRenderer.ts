import type { BiomePalette } from './constants';
import type { SceneArtId } from './types';
import cobaltSceneUrl from '../assets/images/maestro_cobalt_scene_1797937518082.jpg';
import goldSceneUrl from '../assets/images/maestro_gold_scene_1797937518489.jpg';
import crimsonSceneUrl from '../assets/images/maestro_crimson_scene_1797937516500.jpg';

export interface PianistVisualState {
  intensity: number; // 0..1 musical intensity
  beatPulse: number; // 0..1 transient spike on bass/accents
  attackCharge: number; // 0..1 glow when preparing/launching slam or note
  bossRage?: number; // 0..1 extra rage intensity during boss duel
  handLPos: number; // 0..1 left-half keyboard position
  handRPos: number; // 0..1 right-half keyboard position
  handLHit: number; // 0..1 strike energy
  handRHit: number; // 0..1 strike energy
  activeKeys: Map<number, number>;
  leftHandX: number;
  leftHandY: number;
  rightHandX: number;
  rightHandY: number;
  handEmitterX: number;
  handEmitterY: number;
  lidEmitterX: number;
  lidEmitterY: number;
  /** Screen position the pianist locks his eyes onto. */
  playerScreenX?: number;
  playerScreenY?: number;
  /** 0 = lit cathedral, 1 = complete lights-off blackout (only glowing eyes remain inside the head!). */
  blackoutAlpha?: number;
}

export function getSceneArtUrl(sceneArt: SceneArtId): string {
  switch (sceneArt) {
    case 'gold':
      return goldSceneUrl;
    case 'crimson':
      return crimsonSceneUrl;
    case 'cobalt':
    default:
      return cobaltSceneUrl;
  }
}

export function drawMenuBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrollX: number,
  timeSec: number,
  beatPulse: number
): void {
  const menuPalette: BiomePalette = {
    id: 'cobalt',
    label: 'Menu',
    sceneArt: 'cobalt',
    tintHex: '#6d2eff',
    tintAlpha: 0.28,
    skyTop: '#060314',
    skyMid: '#180a3e',
    skyBottom: '#311473',
    fog: 'rgba(138, 76, 255, 0.30)',
    farHill: '#0e0628',
    midHill: '#1d0d4d',
    nearHill: '#09031c',
    groundTop: '#f6c84c',
    groundBody: '#070316',
    groundAccent: '#7f38ff',
    blockFill: '#0b0524',
    blockEdge: '#d6a4ff',
    rayColor: 'rgba(148, 118, 255, 0.26)',
    particleColor: '#ffd96e',
    pianistAura: 'rgba(155, 78, 255, 0.44)',
    pianistRim: '#ffd470',
    spotlight: 'rgba(165, 110, 255, 0.30)',
  };

  drawAtmosphericBackdrop(ctx, w, h, scrollX, timeSec, menuPalette, beatPulse);

  const demoState: PianistVisualState = {
    intensity: 0.44 + Math.sin(timeSec * 0.45) * 0.16,
    beatPulse,
    attackCharge: 0,
    bossRage: 0,
    handLPos: 0.3 + Math.sin(timeSec * 1.4) * 0.12,
    handRPos: 0.7 + Math.cos(timeSec * 1.75) * 0.12,
    handLHit: Math.max(0, Math.sin(timeSec * 4.2)) * 0.62,
    handRHit: Math.max(0, Math.cos(timeSec * 4.9)) * 0.62,
    activeKeys: new Map(),
    leftHandX: 0,
    leftHandY: 0,
    rightHandX: 0,
    rightHandY: 0,
    handEmitterX: 0,
    handEmitterY: 0,
    lidEmitterX: 0,
    lidEmitterY: 0,
    playerScreenX: w * 0.18,
    playerScreenY: h * 0.72,
    blackoutAlpha: 0,
  };

  drawPianistBoss(ctx, w, h, timeSec, menuPalette, demoState);

  // Subtle warm candlelight glow on the right edge matching the gothic candelabra atmosphere
  const candleGlow = ctx.createRadialGradient(w * 0.9, h * 0.46, 8, w * 0.9, h * 0.46, Math.max(w, h) * 0.32);
  candleGlow.addColorStop(0, 'rgba(255, 200, 88, 0.24)');
  candleGlow.addColorStop(0.45, 'rgba(255, 148, 42, 0.08)');
  candleGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = candleGlow;
  ctx.fillRect(0, 0, w, h);

  // Subtle golden cube aura on the left edge balancing the composition
  const leftGlow = ctx.createRadialGradient(w * 0.14, h * 0.56, 8, w * 0.14, h * 0.56, Math.max(w, h) * 0.28);
  leftGlow.addColorStop(0, 'rgba(255, 208, 72, 0.20)');
  leftGlow.addColorStop(0.5, 'rgba(138, 72, 255, 0.12)');
  leftGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = leftGlow;
  ctx.fillRect(0, 0, w, h);

  const vig = ctx.createRadialGradient(w * 0.5, h * 0.44, Math.min(w, h) * 0.18, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
  vig.addColorStop(0, 'rgba(18, 6, 48, 0.12)');
  vig.addColorStop(0.62, 'rgba(10, 4, 30, 0.50)');
  vig.addColorStop(1, 'rgba(4, 2, 14, 0.90)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, w, h);

  const groundY = h * 0.89;
  const gg = ctx.createLinearGradient(0, groundY, 0, h);
  gg.addColorStop(0, 'rgba(22, 8, 56, 0.90)');
  gg.addColorStop(1, 'rgba(5, 2, 16, 0.98)');
  ctx.fillStyle = gg;
  ctx.fillRect(0, groundY, w, h - groundY);

  const gCell = 54;
  const gOff = ((scrollX * 0.75) % gCell + gCell) % gCell;
  ctx.strokeStyle = 'rgba(185, 118, 255, 0.22)';
  ctx.lineWidth = 1.4;
  for (let x = -gOff; x < w + gCell; x += gCell) {
    ctx.strokeRect(x, groundY + 4, gCell, gCell);
  }
  ctx.fillStyle = 'rgba(255, 206, 86, 0.28)';
  ctx.fillRect(0, groundY - 6, w, 12);
  ctx.fillStyle = '#ffe388';
  ctx.fillRect(0, groundY - 2, w, 3);
}

/**
 * Illustrated Gothic Concert Hall backdrop — rich volumetric depth, jewel-toned
 * stained-glass rose window, twin flickering candelabras, ribbed arches, reflective
 * marble stage, luminous staves, bokeh dust, and beat-reactive horizon equalizer.
 */
export function drawAtmosphericBackdrop(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  scrollX: number,
  timeSec: number,
  palette: BiomePalette,
  beatPulse: number
): void {
  // 1. Rich multi-stop cathedral atmosphere gradient
  const sky = ctx.createLinearGradient(0, 0, 0, h);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(0.42, palette.skyMid);
  sky.addColorStop(0.82, palette.skyBottom);
  sky.addColorStop(1, '#04020c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h);

  // 2. Massive illuminated stained-glass rose window centered behind the pianist
  const roseX = w * 0.52;
  const roseY = h * 0.29;
  const roseR = Math.min(w, h) * (0.31 + beatPulse * 0.022);
  ctx.save();
  // Outer backlight bloom
  const halo = ctx.createRadialGradient(roseX, roseY, roseR * 0.08, roseX, roseY, roseR * 2.1);
  halo.addColorStop(0, `${palette.blockEdge}88`);
  halo.addColorStop(0.32, `${palette.tintHex}44`);
  halo.addColorStop(0.68, `${palette.groundAccent}1a`);
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(roseX, roseY, roseR * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // Jewel-toned glass fill disc
  const glassGrad = ctx.createRadialGradient(roseX, roseY, roseR * 0.05, roseX, roseY, roseR);
  glassGrad.addColorStop(0, 'rgba(255, 252, 240, 0.30)');
  glassGrad.addColorStop(0.38, `${palette.blockEdge}38`);
  glassGrad.addColorStop(0.75, `${palette.tintHex}28`);
  glassGrad.addColorStop(1, 'rgba(6, 4, 18, 0.72)');
  ctx.fillStyle = glassGrad;
  ctx.beginPath();
  ctx.arc(roseX, roseY, roseR, 0, Math.PI * 2);
  ctx.fill();

  // Ornate gothic stone tracery
  ctx.translate(roseX, roseY);
  ctx.strokeStyle = palette.blockEdge;
  ctx.globalAlpha = 0.28 + beatPulse * 0.24;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.arc(0, 0, roseR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, roseR * 0.78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, roseR * 0.42, 0, Math.PI * 2);
  ctx.stroke();

  ctx.rotate(timeSec * 0.035);
  const petals = 16;
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2;
    const c = Math.cos(a);
    const s = Math.sin(a);
    ctx.beginPath();
    ctx.moveTo(c * roseR * 0.16, s * roseR * 0.16);
    ctx.lineTo(c * roseR, s * roseR);
    ctx.stroke();

    // Trefoil arch circle at outer ring
    ctx.fillStyle = i % 2 === 0 ? `${palette.blockEdge}28` : `${palette.pianistRim}1f`;
    ctx.beginPath();
    ctx.arc(c * roseR * 0.89, s * roseR * 0.89, roseR * 0.075, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  // 3. Layered parallax cathedral nave arches & fluted marble pillars
  const drawArchLayer = (speedFactor: number, span: number, alpha: number, pillarW: number, rimAlpha: number) => {
    ctx.save();
    const off = ((scrollX * speedFactor) % span + span) % span;
    for (let x = -off - span; x < w + span; x += span) {
      // Fluted dark column
      const cg = ctx.createLinearGradient(x, 0, x + pillarW, 0);
      cg.addColorStop(0, '#04030c');
      cg.addColorStop(0.32, palette.farHill);
      cg.addColorStop(0.85, '#070514');
      cg.addColorStop(1, '#020208');
      ctx.globalAlpha = alpha;
      ctx.fillStyle = cg;
      ctx.fillRect(x, 0, pillarW, h);

      // Vertical rim edge highlight
      ctx.strokeStyle = palette.blockEdge;
      ctx.globalAlpha = rimAlpha + beatPulse * 0.09;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(x + pillarW, 0);
      ctx.lineTo(x + pillarW, h * 0.84);
      ctx.stroke();

      // Ribbed pointed gothic vault arch
      ctx.beginPath();
      ctx.moveTo(x + pillarW, h * 0.38);
      ctx.quadraticCurveTo(x + span * 0.5, -h * 0.04, x + span, h * 0.38);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x + pillarW, h * 0.44);
      ctx.quadraticCurveTo(x + span * 0.5, h * 0.06, x + span, h * 0.44);
      ctx.stroke();
    }
    ctx.restore();
  };

  drawArchLayer(0.05, Math.max(220, w / 4.2), 0.55, 24, 0.14);
  drawArchLayer(0.11, Math.max(330, w / 2.6), 0.38, 34, 0.2);

  // 4. Dramatic volumetric diagonal god-rays synced to music
  drawGodRays(ctx, w, h, timeSec, palette.rayColor, Math.max(beatPulse, 0.32), 5);

  // 5. Twin flanking gilded gothic candelabras with warm flickering glow
  const candlePositions = [w * 0.14, w * 0.88];
  candlePositions.forEach((cx, sideIdx) => {
    const cy = h * 0.62;
    const ch = Math.min(200, h * 0.32);
    ctx.save();
    ctx.globalAlpha = 0.55;
    // Tall slender brass stand
    ctx.fillStyle = '#191124';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 2.5, cy);
    ctx.lineTo(cx + 2.5, cy);
    ctx.lineTo(cx + 1.5, cy - ch);
    ctx.lineTo(cx - 1.5, cy - ch);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // 3 candle arms
    [-22, 0, 22].forEach((ox, idx) => {
      const topY = cy - ch + (idx === 1 ? -14 : 4);
      if (ox !== 0) {
        ctx.beginPath();
        ctx.moveTo(cx, cy - ch + 22);
        ctx.quadraticCurveTo(cx + ox * 0.6, cy - ch + 26, cx + ox, topY + 12);
        ctx.stroke();
      }
      // Ivory wax taper
      ctx.fillStyle = '#fef3c7';
      ctx.fillRect(cx + ox - 3, topY - 4, 6, 18);
      // Warm glowing candle halo
      const flick = Math.sin(timeSec * 13 + idx * 2.1 + sideIdx * 4) * 2.4;
      const fg = ctx.createRadialGradient(cx + ox, topY - 10, 1, cx + ox, topY - 10, 32 + beatPulse * 12);
      fg.addColorStop(0, 'rgba(255, 250, 205, 0.95)');
      fg.addColorStop(0.28, 'rgba(251, 191, 36, 0.42)');
      fg.addColorStop(1, 'rgba(245, 158, 11, 0)');
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.arc(cx + ox, topY - 10, 32 + beatPulse * 12, 0, Math.PI * 2);
      ctx.fill();

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = '#fffbeb';
      ctx.beginPath();
      ctx.ellipse(cx + ox + flick * 0.35, topY - 10, 3.2, 6.8 + flick * 0.25, 0, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  });

  // 6. Sweeping luminous 5-line musical stave across upper hall
  ctx.save();
  ctx.globalAlpha = 0.24 + beatPulse * 0.22;
  for (let s = 0; s < 5; s++) {
    const sy = h * 0.14 + s * 10;
    ctx.strokeStyle = s === 2 ? palette.blockEdge : palette.pianistRim;
    ctx.lineWidth = s === 2 ? 2.0 : 1.0;
    ctx.beginPath();
    ctx.moveTo(0, sy + 20);
    ctx.bezierCurveTo(
      w * 0.32,
      sy - 26 + Math.sin(timeSec * 1.1 + s * 0.18) * 6,
      w * 0.68,
      sy + 24 + Math.cos(timeSec * 0.95 + s * 0.18) * 6,
      w,
      sy - 12
    );
    ctx.stroke();
  }
  ctx.restore();

  // 7. Floating bokeh dust motes & illuminated musical glyphs
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < 22; i++) {
    const mx = (((i * 157 + Math.sin(timeSec * 0.4 + i) * 40 - scrollX * (0.05 + (i % 3) * 0.035)) % w) + w) % w;
    const my = (((i * 97 - timeSec * (11 + (i % 4) * 5)) % h) + h) % h;
    const mr = 1.8 + (i % 3) * 2.2 + beatPulse * 1.5;
    const mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr * 2.5);
    mg.addColorStop(0, i % 2 === 0 ? 'rgba(255,255,255,0.68)' : `${palette.blockEdge}aa`);
    mg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = mg;
    ctx.beginPath();
    ctx.arc(mx, my, mr * 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  ctx.save();
  const glyphs = ['♪', '♫', '♩', '♬'];
  for (let i = 0; i < 10; i++) {
    const nx = (((i * 213 - scrollX * 0.12) % (w + 120)) + (w + 120)) % (w + 120) - 60;
    const ny = ((h * 0.8 - ((timeSec * (20 + (i % 4) * 6) + i * 83) % (h * 0.72))) + h) % (h * 0.82);
    const sway = Math.sin(timeSec * 1.45 + i * 1.7) * 12;
    ctx.font = `700 ${18 + (i % 3) * 10}px serif`;
    ctx.fillStyle = i % 3 === 0 ? '#ffffff' : palette.blockEdge;
    ctx.globalAlpha = 0.22 + (0.5 + 0.5 * Math.sin(timeSec * 2.1 + i)) * 0.22 + beatPulse * 0.12;
    ctx.fillText(glyphs[i % glyphs.length], nx + sway, ny);
  }
  ctx.restore();

  // 8. Smooth horizon equalizer reflection bars
  const eqCount = 36;
  const eqW = w / eqCount;
  const eqBase = h * 0.83;
  ctx.save();
  for (let i = 0; i < eqCount; i++) {
    const centerBias = 1 - Math.abs((i + 0.5) / eqCount - 0.5) * 1.3;
    const amp = 0.35 + 0.65 * Math.abs(Math.sin(timeSec * (4.1 + (i % 3) * 0.8) + i * 0.68));
    const bh = (8 + amp * 42 * Math.max(0.28, centerBias)) * (0.4 + beatPulse * 1.15);
    const barX = i * eqW + 2;
    const barW = Math.max(3, eqW - 4);
    const bg = ctx.createLinearGradient(0, eqBase - bh, 0, eqBase);
    bg.addColorStop(0, i % 4 === 0 ? '#ffffffaa' : `${palette.blockEdge}77`);
    bg.addColorStop(0.55, `${palette.groundTop}28`);
    bg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = bg;
    ctx.fillRect(barX, eqBase - bh, barW, bh);
  }
  ctx.restore();
}

/**
 * PRO Cathedral Crystal-Piano Maestro (inspired by the user's reference video):
 * - White & gold royal-tailored coat with diagonal black shoulder straps, golden epaulettes,
 *   sash belt & dark gloves seated behind a glowing transparent crystal grand piano with ornate scrollwork.
 * - Monitor-cube head framed in luminous trim, flanked by sharp dark-aura triangular ears,
 *   crowned by a floating jagged golden crown ringed inside a tilted shimmering halo.
 * - Dynamic screen face (cyan/biome-tinted friendly smirk -> fierce crimson slanted eyes during rage/blackout)
 *   tracking the player smoothly, locked inside a single local transform (zero detached features).
 */
export function drawPianistBoss(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  palette: BiomePalette,
  state: PianistVisualState
): void {
  const bossRage = state.bossRage ?? 0;
  const blackout = Math.max(0, Math.min(1, state.blackoutAlpha ?? 0));
  const intensity = Math.max(0, Math.min(1, state.intensity));
  const beat = state.beatPulse;
  const charge = state.attackCharge;

  const rageMode = bossRage > 0.28 || charge > 0.35 || blackout > 0.32;
  const crystal = rageMode ? '#ff335c' : palette.blockEdge;
  const crystalDeep = rageMode ? '#7f1d1d' : palette.tintHex;
  const crystalBright = rageMode ? '#ffd1dc' : '#fff7d6';
  const rim = rageMode ? '#ff7b9c' : palette.pianistRim;
  const trimGold = rageMode ? '#ff9d5c' : palette.blockEdge;
  const faceGlow = rageMode ? '#ff3b5c' : '#5ce8ff';

  const scaleBase = Math.min(w / 960, h / 600);
  const headZoom = 1 + charge * 0.20 + bossRage * 0.13 + blackout * 0.18 + beat * 0.045;
  const charScale = Math.max(0.62, Math.min(1.42, scaleBase * 1.02 * headZoom));

  const centerX = w * 0.54;
  const baseY = h * (0.77 + (headZoom - 1) * 0.07);
  const torsoSway = Math.sin(timeSec * 1.55) * (4 + intensity * 9) + (state.handRPos - state.handLPos - 0.3) * 10;
  const bodyBob = Math.abs(Math.sin(timeSec * 3.1)) * (2.2 + intensity * 4.5) + beat * 5;

  // Perspective crystal grand piano keyboard dimensions
  const kbW = Math.min(w * 0.72, 650 * Math.max(0.68, Math.min(1.26, scaleBase)));
  const kbH = Math.max(36, 52 * Math.max(0.7, Math.min(1.2, scaleBase)));
  const kbLeft = centerX - kbW * 0.5;
  const kbTop = baseY - kbH * 0.38;

  const lRatio = Math.max(0.08, Math.min(0.46, state.handLPos));
  const rRatio = Math.max(0.54, Math.min(0.92, state.handRPos));
  const handLX = kbLeft + lRatio * kbW;
  const handLY = kbTop + kbH * 0.32 - state.handLHit * 11;
  const handRX = kbLeft + rRatio * kbW;
  const handRY = kbTop + kbH * 0.32 - state.handRHit * 13;

  state.leftHandX = handLX;
  state.leftHandY = handLY;
  state.rightHandX = handRX;
  state.rightHandY = handRY;
  state.handEmitterX = handRX;
  state.handEmitterY = handRY;
  state.lidEmitterX = centerX + kbW * 0.35;
  state.lidEmitterY = kbTop - kbH * 2.55;

  // Volumetric aura behind the crystal piano & maestro
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const auraR = Math.max(w, h) * (0.31 + intensity * 0.1 + charge * 0.12 + bossRage * 0.12);
  const ag = ctx.createRadialGradient(centerX + kbW * 0.08, baseY - 120 * charScale, 12, centerX + kbW * 0.08, baseY - 120 * charScale, auraR);
  ag.addColorStop(0, rageMode ? `rgba(255, 51, 92, ${0.42 + beat * 0.2})` : `${crystal}5c`);
  ag.addColorStop(0.44, `${crystalDeep}33`);
  ag.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = ag;
  ctx.fillRect(0, 0, w, h);
  ctx.restore();

  // Subtle cathedral marble floor reflection under piano
  ctx.save();
  ctx.globalAlpha = Math.max(0.08, (0.28 + beat * 0.12) * (1 - blackout * 0.78));
  const refGrad = ctx.createLinearGradient(0, kbTop + kbH, 0, Math.min(h, kbTop + kbH + 140));
  refGrad.addColorStop(0, `${crystal}66`);
  refGrad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = refGrad;
  ctx.fillRect(kbLeft - 24, kbTop + kbH + 8, kbW + 48, 120);
  ctx.restore();

  // Lights-off blackout curtain (drawn BEFORE glowing crystal outline & screen face!)
  if (blackout > 0.02) {
    ctx.save();
    ctx.fillStyle = `rgba(3, 1, 10, ${blackout * 0.90})`;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }

  // ===== 1. TRANSPARENT CRYSTAL GRAND PIANO (wireframe glass wing lid, scrollwork, prop stick & rack) =====
  ctx.save();
  ctx.globalAlpha = Math.max(0.28, 1 - blackout * 0.62);

  // Outer crystal bloom behind lid
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = crystal;
  ctx.lineWidth = 10 + beat * 6;
  ctx.globalAlpha = (0.24 + beat * 0.18) * (1 - blackout * 0.5);
  ctx.beginPath();
  ctx.moveTo(kbLeft - kbW * 0.04, kbTop + 2);
  ctx.lineTo(kbLeft + kbW * 0.06, kbTop - kbH * 2.55);
  ctx.bezierCurveTo(
    kbLeft + kbW * 0.34,
    kbTop - kbH * 3.65,
    kbLeft + kbW * 0.76,
    kbTop - kbH * 3.1,
    kbLeft + kbW * 1.04,
    kbTop - kbH * 1.72
  );
  ctx.lineTo(kbLeft + kbW * 1.04, kbTop + 2);
  ctx.closePath();
  ctx.stroke();
  ctx.restore();

  // Translucent glass wing lid body
  const lidGrad = ctx.createLinearGradient(kbLeft, kbTop - kbH * 3.6, kbLeft + kbW, kbTop);
  lidGrad.addColorStop(0, `${crystal}38`);
  lidGrad.addColorStop(0.35, `${crystalDeep}18`);
  lidGrad.addColorStop(0.68, `${crystal}2c`);
  lidGrad.addColorStop(1, `${crystalDeep}14`);
  ctx.fillStyle = lidGrad;
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(kbLeft - kbW * 0.04, kbTop + 2);
  ctx.lineTo(kbLeft + kbW * 0.06, kbTop - kbH * 2.55);
  ctx.bezierCurveTo(
    kbLeft + kbW * 0.34,
    kbTop - kbH * 3.65,
    kbLeft + kbW * 0.76,
    kbTop - kbH * 3.1,
    kbLeft + kbW * 1.04,
    kbTop - kbH * 1.72
  );
  ctx.lineTo(kbLeft + kbW * 1.04, kbTop + 2);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner glass rim bevel & shimmering crystal strings/ribs visible inside the transparent lid!
  ctx.save();
  ctx.clip();
  ctx.strokeStyle = `${crystal}66`;
  ctx.lineWidth = 1.4;
  for (let s = 0; s < 14; s++) {
    const sx = kbLeft + kbW * (0.14 + s * 0.062);
    ctx.beginPath();
    ctx.moveTo(sx, kbTop - 4);
    ctx.lineTo(sx + kbW * 0.07, kbTop - kbH * 2.85);
    ctx.stroke();
  }
  // Ornate crystal diagonal sheen
  ctx.fillStyle = 'rgba(255,255,255,0.12)';
  ctx.beginPath();
  ctx.moveTo(kbLeft + kbW * 0.18, kbTop - kbH * 3.7);
  ctx.lineTo(kbLeft + kbW * 0.38, kbTop - kbH * 3.7);
  ctx.lineTo(kbLeft + kbW * 0.12, kbTop);
  ctx.lineTo(kbLeft - kbW * 0.06, kbTop);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Crystal filigree scrollwork flourish on the front cheek of the piano
  ctx.save();
  ctx.strokeStyle = crystalBright;
  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 1.5;
  const scX = kbLeft + kbW * 0.84;
  const scY = kbTop - kbH * 0.55;
  ctx.beginPath();
  ctx.arc(scX, scY, 12, Math.PI * 0.15, Math.PI * 1.65);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(scX + 12, scY - 12, 8, Math.PI * 0.7, Math.PI * 2.2);
  ctx.stroke();
  ctx.restore();

  // Luminous crystal prop stick holding lid open
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 3.0;
  ctx.beginPath();
  ctx.moveTo(kbLeft + kbW * 0.88, kbTop);
  ctx.lineTo(kbLeft + kbW * 0.76, kbTop - kbH * 2.48);
  ctx.stroke();

  // Transparent crystal legs hinting beneath the keyboard
  ctx.strokeStyle = `${crystal}88`;
  ctx.lineWidth = 2.0;
  [0.08, 0.22, 0.82, 0.94].forEach((rx) => {
    const lx = kbLeft + kbW * rx;
    ctx.beginPath();
    ctx.moveTo(lx - 7, kbTop + kbH + 10);
    ctx.lineTo(lx - 4, kbTop + kbH + 74);
    ctx.lineTo(lx + 4, kbTop + kbH + 74);
    ctx.lineTo(lx + 7, kbTop + kbH + 10);
    ctx.stroke();
  });

  // Translucent crystal music stand with subtle luminous glow
  const msX = centerX + kbW * 0.16;
  const msY = kbTop - kbH * 0.72;
  ctx.save();
  ctx.translate(msX, msY);
  ctx.rotate(-0.06);
  ctx.fillStyle = `${crystal}22`;
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.moveTo(-46, 0);
  ctx.lineTo(-42, -46);
  ctx.quadraticCurveTo(0, -56, 42, -46);
  ctx.lineTo(46, 0);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = `${crystal}70`;
  ctx.lineWidth = 1.0;
  for (let row = 0; row < 4; row++) {
    ctx.beginPath();
    ctx.moveTo(-32, -34 + row * 8);
    ctx.lineTo(32, -34 + row * 8);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // ===== 2. CROWNED MONITOR-HEAD MAESTRO (white & gold royal coat, diagonal black straps, floating crown & halo) =====
  ctx.save();
  ctx.translate(centerX - kbW * 0.10 + torsoSway * 0.36, kbTop - 4 * charScale + bodyBob * 0.55);
  ctx.scale(charScale, charScale);

  const charOpacity = Math.max(0.36, 1 - blackout * 0.52);

  // Dark tufted piano bench silhouette hint behind lower back
  ctx.save();
  ctx.globalAlpha = charOpacity * 0.9;
  ctx.fillStyle = '#0d0914';
  ctx.strokeStyle = `${trimGold}66`;
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.roundRect(-64, -10, 128, 22, 6);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Tailored ivory-white royal concert coat torso with gold piping & black cross straps
  ctx.save();
  ctx.globalAlpha = charOpacity;
  const coatWave = Math.sin(timeSec * 2.2) * 5 + intensity * 7;

  // Flowing white coat tails flaring smoothly left/right
  const tailGrad = ctx.createLinearGradient(0, -145, 0, 12);
  tailGrad.addColorStop(0, '#f8f9ff');
  tailGrad.addColorStop(0.58, '#dde1ee');
  tailGrad.addColorStop(1, '#9ea5bc');
  ctx.fillStyle = tailGrad;
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-64, 6);
  ctx.bezierCurveTo(-84 - coatWave * 0.6, -24, -68, -94, -56, -124);
  ctx.quadraticCurveTo(0, -148, 56, -124);
  ctx.bezierCurveTo(68, -94, 84 + coatWave * 0.6, -24, 64, 6);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner dark shadow panel between coat tails
  ctx.fillStyle = '#12101d';
  ctx.beginPath();
  ctx.moveTo(-22, 6);
  ctx.lineTo(-10, -48);
  ctx.lineTo(10, -48);
  ctx.lineTo(22, 6);
  ctx.closePath();
  ctx.fill();

  // Signature royal diagonal black shoulder harness straps (forming crisp V!)
  ctx.fillStyle = '#100f1c';
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 1.6;
  [-1, 1].forEach((side) => {
    ctx.beginPath();
    ctx.moveTo(side * 42, -126);
    ctx.lineTo(side * 24, -132);
    ctx.lineTo(side * 2, -52);
    ctx.lineTo(side * 16, -46);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Ornate golden shoulder epaulettes
    ctx.fillStyle = crystal;
    ctx.beginPath();
    ctx.ellipse(side * 54, -120, 18, 7.5, side * 0.28, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#100f1c';
  });

  // Tailored waist sash belt with gold trim
  ctx.fillStyle = '#131120';
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-52, -56, 104, 15, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = trimGold;
  ctx.fillRect(-10, -56, 20, 15);

  // High white-and-gold collar neck wrap
  ctx.fillStyle = '#e7eaf5';
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 2.0;
  ctx.beginPath();
  ctx.roundRect(-22, -150, 44, 24, 5);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // ===== MONITOR-CUBE HEAD, SHARP TRIANGULAR EARS, FLOATING CROWN, TILTED HALO & SCREEN FACE =====
  const headTilt = Math.sin(timeSec * 1.45) * (0.045 + intensity * 0.04) + (rRatio - 0.7) * 0.14 - 0.06;
  const headX = torsoSway * 0.18;
  const headY = -196 - beat * 4.2;

  const headScreenX = centerX - kbW * 0.10 + torsoSway * 0.36 + headX * charScale;
  const headScreenY = kbTop - 4 * charScale + bodyBob * 0.55 + headY * charScale;
  const targetX = state.playerScreenX ?? w * 0.22;
  const targetY = state.playerScreenY ?? h * 0.72;
  const dx = targetX - headScreenX;
  const dy = targetY - headScreenY;
  const dLen = Math.max(1, Math.hypot(dx, dy));
  const gazeX = (dx / dLen) * 5.2;
  const gazeY = (dy / dLen) * 3.0;

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headTilt);

  // Sharp dark triangular cyber-ears with glowing inner crystal aura
  [-1, 1].forEach((side) => {
    ctx.save();
    ctx.fillStyle = '#0f101d';
    ctx.strokeStyle = rim;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(side * 38, -20);
    ctx.lineTo(side * 66, -54);
    ctx.lineTo(side * 46, 12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing inner ear energy facet
    const earGrad = ctx.createLinearGradient(side * 42, -8, side * 62, -48);
    earGrad.addColorStop(0, rageMode ? '#ff2d63' : '#0ea5e9');
    earGrad.addColorStop(1, crystalBright);
    ctx.fillStyle = earGrad;
    ctx.globalAlpha = 0.7 + beat * 0.3;
    ctx.beginPath();
    ctx.moveTo(side * 42, -16);
    ctx.lineTo(side * 58, -42);
    ctx.lineTo(side * 46, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  });

  // Back side thickness of the monitor cube (subtle 3D bevel)
  ctx.fillStyle = '#181420';
  ctx.strokeStyle = trimGold;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(-48, -44, 96, 86, 10);
  ctx.fill();
  ctx.stroke();

  // Golden/crystal front bezel frame of monitor head
  const bezelGrad = ctx.createLinearGradient(-46, -42, 46, 42);
  bezelGrad.addColorStop(0, crystalBright);
  bezelGrad.addColorStop(0.5, crystal);
  bezelGrad.addColorStop(1, crystalDeep);
  ctx.fillStyle = '#0a0912';
  ctx.strokeStyle = bezelGrad;
  ctx.lineWidth = 5.0;
  ctx.beginPath();
  ctx.roundRect(-44, -40, 88, 78, 8);
  ctx.fill();
  ctx.stroke();

  // Glossy dark OLED screen inset
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-37, -33, 74, 64, 5);
  ctx.clip();
  ctx.fillStyle = rageMode ? '#14040a' : '#040914';
  ctx.fillRect(-37, -33, 74, 64);

  // Subtle horizontal scanlines across screen face
  ctx.fillStyle = 'rgba(255,255,255,0.03)';
  for (let sy = -32; sy < 32; sy += 4) {
    ctx.fillRect(-37, sy, 74, 1.5);
  }

  // Expressive glowing LED face (friendly cyan smirk -> fierce crimson slanted eyes in rage/blackout!)
  const blinkCycle = timeSec % 4.8;
  const isBlinking = bossRage < 0.25 && blackout < 0.4 && blinkCycle > 4.62 && blinkCycle < 4.76;
  const eyeScaleY = isBlinking ? 0.14 : 1;

  ctx.save();
  ctx.translate(gazeX, gazeY);
  ctx.shadowColor = faceGlow;
  ctx.shadowBlur = 14 + beat * 12 + blackout * 12;
  ctx.fillStyle = faceGlow;
  ctx.strokeStyle = faceGlow;

  if (rageMode) {
    // Fierce glowing angled eyes
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.moveTo(side * 6, -4);
      ctx.lineTo(side * 25, -16);
      ctx.lineTo(side * 23, 2);
      ctx.lineTo(side * 9, 5);
      ctx.closePath();
      ctx.fill();
    });
    // Wide maniacal grin
    ctx.lineWidth = 3.8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-20, 12);
    ctx.quadraticCurveTo(0, 29, 20, 10);
    ctx.stroke();
  } else {
    // Iconic smiling crystal maestro screen face from the video!
    [-1, 1].forEach((side) => {
      ctx.beginPath();
      ctx.ellipse(side * 15, -7, 7.2, Math.max(1.2, 8.8 * eyeScaleY), side * -0.18, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0f7ff';
      ctx.beginPath();
      ctx.arc(side * 15 - 1.8, -9.5, 2.4 * eyeScaleY, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = faceGlow;
    });
    ctx.lineWidth = 3.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-13, 12);
    ctx.quadraticCurveTo(0, 24, 13, 11);
    ctx.stroke();
  }
  ctx.restore();

  // Glass reflection glint across corner of monitor screen
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.moveTo(-37, -33);
  ctx.lineTo(-4, -33);
  ctx.lineTo(-37, 6);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Floating radiant golden/crystal jagged crown hovering above head
  const crownHover = Math.sin(timeSec * 3.0) * 3.5 - beat * 4;
  ctx.save();
  ctx.translate(0, -56 + crownHover);

  // Tilted luminous halo ring orbiting around the crown
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.rotate(-0.18 + Math.sin(timeSec * 1.1) * 0.04);
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 2.8 + beat * 1.6;
  ctx.shadowColor = crystal;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.ellipse(0, 6, 74, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.globalAlpha = 0.42;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.ellipse(0, 6, 82, 22, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Crown silhouette with translucent glowing crystal facets
  ctx.fillStyle = `${crystal}55`;
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 2.6;
  ctx.lineJoin = 'round';
  ctx.shadowColor = crystal;
  ctx.shadowBlur = 12 + beat * 8;
  ctx.beginPath();
  ctx.moveTo(-24, 14);
  ctx.lineTo(-28, -14);
  ctx.lineTo(-12, 0);
  ctx.lineTo(0, -24);
  ctx.lineTo(12, 0);
  ctx.lineTo(28, -14);
  ctx.lineTo(24, 14);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  ctx.restore(); // End head transform
  ctx.restore(); // End maestro body transform

  // ===== 3. LIVE INTERACTIVE CRYSTAL GRAND PIANO KEYBOARD =====
  ctx.save();
  ctx.fillStyle = `${crystalDeep}28`;
  ctx.strokeStyle = crystalBright;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.roundRect(kbLeft - 12, kbTop - 10, kbW + 24, kbH + 26, 7);
  ctx.fill();
  ctx.stroke();

  const whiteCount = 24;
  const wkW = kbW / whiteCount;
  const nowMs = performance.now();
  const activeKeyList: number[] = [];
  for (const [midi, exp] of state.activeKeys.entries()) {
    if (exp >= nowMs) activeKeyList.push(midi);
  }

  for (let i = 0; i < whiteCount; i++) {
    const keyRatio = (i + 0.5) / whiteCount;
    const nearL = Math.abs(keyRatio - lRatio) < 0.048 && state.handLHit > 0.14;
    const nearR = Math.abs(keyRatio - rRatio) < 0.048 && state.handRHit > 0.14;
    const midiHit = activeKeyList.some((m) => (m % whiteCount) === i);
    const pressed = nearL || nearR || midiHit;
    const kx = kbLeft + i * wkW;
    const drop = pressed ? 4.5 : 0;

    const kg = ctx.createLinearGradient(0, kbTop + drop, 0, kbTop + kbH);
    if (pressed) {
      kg.addColorStop(0, '#ffffff');
      kg.addColorStop(0.45, crystal);
      kg.addColorStop(1, palette.groundAccent);
    } else {
      kg.addColorStop(0, 'rgba(255,255,255,0.88)');
      kg.addColorStop(0.85, `${crystalBright}dd`);
      kg.addColorStop(1, `${crystal}70`);
    }
    ctx.fillStyle = kg;
    ctx.fillRect(kx + 0.8, kbTop + drop, wkW - 1.6, kbH - drop * 0.35);

    if (pressed) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.fillStyle = '#ffffff';
      ctx.globalAlpha = 0.78;
      ctx.fillRect(kx + 1.4, kbTop + drop, wkW - 2.8, 13);
      ctx.restore();
    }
  }

  const pattern = [1, 1, 0, 1, 1, 1, 0];
  for (let i = 0; i < whiteCount - 1; i++) {
    if (pattern[i % 7] === 1) {
      const bx = kbLeft + (i + 0.72) * wkW;
      const bw = wkW * 0.56;
      const near = (Math.abs((i + 1) / whiteCount - lRatio) < 0.036 && state.handLHit > 0.25) ||
        (Math.abs((i + 1) / whiteCount - rRatio) < 0.036 && state.handRHit > 0.25);
      const drop = near ? 3 : 0;
      ctx.fillStyle = near ? rim : '#0d0914';
      ctx.fillRect(bx, kbTop + drop, bw, kbH * 0.58);
      ctx.fillStyle = 'rgba(255,255,255,0.22)';
      ctx.fillRect(bx + 1.5, kbTop + drop + 1.5, bw - 3, 4.5);
    }
  }

  ctx.fillStyle = crystalBright;
  ctx.fillRect(kbLeft - 2, kbTop + kbH + 4, kbW + 4, 2.5);
  ctx.restore();

  // ===== 4. WHITE-COAT SLEEVES, GOLD CUFFS & DARK GLOVED HANDS ON CRYSTAL KEYS =====
  const shLX = centerX - kbW * 0.10 + torsoSway * 0.36 - 50 * charScale;
  const shLY = kbTop - 110 * charScale + bodyBob * 0.55;
  const shRX = centerX - kbW * 0.10 + torsoSway * 0.36 + 50 * charScale;
  const shRY = kbTop - 110 * charScale + bodyBob * 0.55;

  const drawArmAndHand = (sx: number, sy: number, hx: number, hy: number, hit: number, side: -1 | 1) => {
    const elbowX = (sx + hx) * 0.5 + side * (22 * charScale);
    const elbowY = Math.max(sy, hy) - 18 * charScale;

    ctx.save();
    // Tailored ivory-white coat sleeve
    ctx.strokeStyle = '#eceff8';
    ctx.lineWidth = Math.max(12, 18 * charScale);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.quadraticCurveTo(elbowX, elbowY, hx, hy - 6);
    ctx.stroke();

    // Glowing gold/crystal sleeve rim line
    ctx.strokeStyle = crystal;
    ctx.lineWidth = 2.0;
    ctx.globalAlpha = 0.72 + hit * 0.28;
    ctx.stroke();

    // Black & gold royal cuff band
    ctx.fillStyle = '#11101d';
    ctx.strokeStyle = crystalBright;
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(hx, hy - 6, 9 * charScale, 5.5 * charScale, side * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sleek dark gloved hand striking crystal keys
    ctx.fillStyle = '#0e0c18';
    ctx.strokeStyle = crystalBright;
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.ellipse(hx, hy, 10.5 * charScale, 6 * charScale, side * 0.12, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 2.3 * charScale;
    ctx.strokeStyle = '#1f1c2e';
    [-7, -2.5, 2.5, 7].forEach((fx) => {
      ctx.beginPath();
      ctx.moveTo(hx + fx * 0.7 * charScale, hy + 1);
      ctx.lineTo(hx + fx * charScale, hy + 8.5 * charScale + hit * 3);
      ctx.stroke();
    });

    // Radiant crystal key strike burst
    const power = Math.max(hit, charge * 0.85, beat * 0.45, bossRage * 0.55);
    if (power > 0.12) {
      ctx.globalCompositeOperation = 'screen';
      const r = 20 + power * 46;
      const hg = ctx.createRadialGradient(hx, hy, 2, hx, hy, r);
      hg.addColorStop(0, '#ffffff');
      hg.addColorStop(0.32, crystal);
      hg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.globalAlpha = 0.48 + power * 0.44;
      ctx.fillStyle = hg;
      ctx.beginPath();
      ctx.arc(hx, hy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  drawArmAndHand(shLX, shLY, handLX, handLY, state.handLHit, -1);
  drawArmAndHand(shRX, shRY, handRX, handRY, state.handRHit, 1);

  if (bossRage > 0.08) {
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    const pulse = 0.5 + 0.5 * Math.sin(timeSec * 10);
    const agR = Math.max(w, h) * (0.38 + pulse * 0.06);
    const rag = ctx.createRadialGradient(centerX, kbTop - 60, 20, centerX, kbTop - 60, agR);
    rag.addColorStop(0, `rgba(255, 51, 92, ${bossRage * 0.3})`);
    rag.addColorStop(0.55, `${crystal}24`);
    rag.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rag;
    ctx.fillRect(0, 0, w, h);
    ctx.restore();
  }
}

function drawGodRays(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  timeSec: number,
  rayColor: string,
  beatPulse: number,
  count: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (let i = 0; i < count; i++) {
    const base = w * ((i + 0.5) / count) + Math.sin(timeSec * 0.28 + i * 1.45) * 32;
    const beamW = 78 + (i % 2) * 46 + beatPulse * 34;
    const rg = ctx.createLinearGradient(base, 0, base - 190, h * 0.94);
    const alpha = 0.09 + beatPulse * 0.09;
    rg.addColorStop(0, rayColor.replace(/[\d.]+\)$/, `${alpha})`));
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(base - beamW * 0.35, 0);
    ctx.lineTo(base + beamW * 0.65, 0);
    ctx.lineTo(base + beamW * 0.6 - 210, h);
    ctx.lineTo(base - beamW * 0.6 - 210, h);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawMaestroGrabOverlay(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  progress: number,
  playerX: number,
  playerY: number,
  originX: number,
  originY: number,
  accentColor: string,
  timeSec: number
): void {
  if (progress <= 0 || progress >= 1) return;

  let handX: number;
  let handY: number;
  let handScale: number;
  let gripClosed = 0;

  if (progress < 0.34) {
    const t = progress / 0.34;
    const e = 1 - Math.pow(1 - t, 3);
    handX = originX + (playerX - originX) * e;
    handY = originY + (playerY - originY) * e;
    handScale = 0.55 + e * 0.72;
    gripClosed = e * 0.55;
  } else if (progress < 0.68) {
    const t = (progress - 0.34) / 0.34;
    const sway = Math.sin(t * Math.PI * 2) * 32;
    handX = playerX + (w * 0.5 - playerX) * t * 0.8 + sway;
    handY = playerY + (h * 0.44 - playerY) * Math.sin(t * Math.PI);
    handScale = 1.27 + Math.sin(t * Math.PI) * 0.35;
    gripClosed = 1.0;

    ctx.save();
    ctx.globalAlpha = Math.sin(t * Math.PI) * 0.78;
    const vx = ctx.createRadialGradient(w * 0.5, h * 0.5, 24, w * 0.5, h * 0.5, Math.max(w, h) * 0.75);
    vx.addColorStop(0, 'rgba(0,0,0,0)');
    vx.addColorStop(0.55, 'rgba(26, 4, 42, 0.75)');
    vx.addColorStop(1, 'rgba(4, 1, 10, 0.96)');
    ctx.fillStyle = vx;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.8;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + timeSec * 7.5;
      const r0 = 70 + ((timeSec * 380 + i * 40) % 160);
      const r1 = r0 + 180;
      ctx.beginPath();
      ctx.moveTo(w * 0.5 + Math.cos(a) * r0, h * 0.5 + Math.sin(a) * r0);
      ctx.lineTo(w * 0.5 + Math.cos(a) * r1, h * 0.5 + Math.sin(a) * r1);
      ctx.stroke();
    }
    ctx.restore();
  } else {
    const t = (progress - 0.68) / 0.32;
    const e = t * t;
    handX = w * 0.42 - e * w * 0.45;
    handY = h * 0.48 + e * 60;
    handScale = 1.32 - e * 0.6;
    gripClosed = Math.max(0, 1 - t * 2.2);
  }

  ctx.save();
  const armGrad = ctx.createLinearGradient(originX, originY, handX, handY);
  armGrad.addColorStop(0, 'rgba(8, 2, 18, 0.15)');
  armGrad.addColorStop(0.55, 'rgba(14, 4, 28, 0.88)');
  armGrad.addColorStop(1, 'rgba(26, 6, 44, 0.96)');
  ctx.strokeStyle = armGrad;
  ctx.lineWidth = 54 * handScale;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.quadraticCurveTo((originX + handX) * 0.5, originY - 50, handX, handY);
  ctx.stroke();

  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 3.2;
  ctx.globalAlpha = 0.72;
  ctx.beginPath();
  ctx.moveTo(originX, originY);
  ctx.quadraticCurveTo((originX + handX) * 0.5, originY - 50, handX, handY);
  ctx.stroke();

  ctx.translate(handX, handY);
  ctx.scale(handScale, handScale);
  ctx.globalAlpha = 0.96;

  const pg = ctx.createRadialGradient(0, 0, 6, 0, 0, 64);
  pg.addColorStop(0, '#ffffff');
  pg.addColorStop(0.32, accentColor);
  pg.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalCompositeOperation = 'screen';
  ctx.fillStyle = pg;
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.fill();

  ctx.globalCompositeOperation = 'source-over';
  ctx.fillStyle = '#0e041a';
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.roundRect(-24, -18, 48, 38, 12);
  ctx.fill();
  ctx.stroke();

  const fingerAngles = [-0.92, -0.45, -0.05, 0.35, 0.78];
  fingerAngles.forEach((baseA, idx) => {
    const curl = gripClosed * (idx === 0 ? 0.55 : 0.72);
    const len = idx === 0 ? 28 : idx === 2 ? 44 : 38;
    const fx1 = Math.sin(baseA) * 20;
    const fy1 = -16;
    const tipX = fx1 + Math.sin(baseA * (1 - curl * 0.8)) * len;
    const tipY = fy1 - Math.cos(baseA * (1 - curl)) * len * (1 - gripClosed * 0.45);
    ctx.strokeStyle = '#120521';
    ctx.lineWidth = 9.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.quadraticCurveTo((fx1 + tipX) * 0.5, fy1 - len * 0.45, tipX, tipY);
    ctx.stroke();

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(fx1, fy1);
    ctx.quadraticCurveTo((fx1 + tipX) * 0.5, fy1 - len * 0.45, tipX, tipY);
    ctx.stroke();
  });
  ctx.restore();
}
