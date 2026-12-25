import React, { useEffect, useRef, useState } from 'react';
import type { PlayerSkin } from '../game/types';

interface PortalIntro3DProps {
  skin: PlayerSkin;
  levelTitle: string;
  levelNumber?: string;
  composer: string;
  bpm?: number;
  difficulty?: string;
  accentColor: string;
  biomeTop?: string;
  biomeBottom?: string;
  sceneArtUrl?: string;
  titleTop?: string;
  titleMain?: string;
  onStartMusic?: () => void;
  onComplete: () => void;
}

const INTRO_DURATION = 6.8;
const MUSIC_CUE_SEC = 0.35;

function clamp01(v: number): number {
  return Math.max(0, Math.min(1, v));
}

function smooth(t: number): number {
  const c = clamp01(t);
  return c * c * (3 - 2 * c);
}

function easeOutCubic(t: number): number {
  const c = clamp01(t);
  return 1 - Math.pow(1 - c, 3);
}

function easeInOutQuart(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 8 * c * c * c * c : 1 - Math.pow(-2 * c + 2, 4) / 2;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return [r, g, b];
  }
  const n = parseInt(clean.slice(0, 6), 16);
  if (Number.isNaN(n)) return [255, 208, 74];
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

function rgba(rgb: [number, number, number], alpha: number): string {
  return `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, ${Math.max(0, Math.min(1, alpha))})`;
}

/** Crisp horizontal anamorphic lens flare streak synced to musical beat hits. */
function drawAnamorphicFlare(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  width: number,
  rgb: [number, number, number],
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';

  const h = Math.max(2, width * 0.008);
  const g = ctx.createLinearGradient(cx - width * 0.5, cy, cx + width * 0.5, cy);
  g.addColorStop(0, rgba(rgb, 0));
  g.addColorStop(0.32, rgba(rgb, alpha * 0.25));
  g.addColorStop(0.48, rgba([255, 252, 240], alpha * 0.85));
  g.addColorStop(0.5, `rgba(255,255,255,${alpha})`);
  g.addColorStop(0.52, rgba([255, 252, 240], alpha * 0.85));
  g.addColorStop(0.68, rgba(rgb, alpha * 0.25));
  g.addColorStop(1, rgba(rgb, 0));
  ctx.fillStyle = g;
  ctx.fillRect(cx - width * 0.5, cy - h * 0.5, width, h);

  const halo = ctx.createRadialGradient(cx, cy, 1, cx, cy, width * 0.14);
  halo.addColorStop(0, `rgba(255,255,255,${alpha * 0.72})`);
  halo.addColorStop(0.35, rgba(rgb, alpha * 0.36));
  halo.addColorStop(1, rgba(rgb, 0));
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, width * 0.14, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

/** Realistic volumetric light beams coming from upper cathedral stained glass. */
function drawVolumetricBeams(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  rgb: [number, number, number],
  beatPulse: number,
  intensity: number
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const beamCount = 5;
  for (let i = 0; i < beamCount; i++) {
    const base = (i + 0.5) / beamCount;
    const bx = w * (base + Math.sin(elapsed * 0.28 + i * 1.4) * 0.03);
    const spreadTop = w * 0.04;
    const spreadBot = w * (0.14 + beatPulse * 0.03);
    const slant = (base - 0.5) * w * 0.28;
    const a = (0.08 + beatPulse * 0.09) * intensity * (i === 2 ? 1.45 : 0.9);
    const grad = ctx.createLinearGradient(bx, 0, bx + slant, h * 0.92);
    grad.addColorStop(0, rgba([255, 250, 236], a * 1.4));
    grad.addColorStop(0.42, rgba(rgb, a));
    grad.addColorStop(1, rgba(rgb, 0));
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(bx - spreadTop, 0);
    ctx.lineTo(bx + spreadTop, 0);
    ctx.lineTo(bx + slant + spreadBot, h * 0.96);
    ctx.lineTo(bx + slant - spreadBot, h * 0.96);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

/** Perspective photorealistic grand piano keybed lit by real-time BPM strikes. */
function drawRealisticKeybed(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  bpm: number,
  rgb: [number, number, number],
  beatPulse: number,
  alpha: number,
  tilt = -0.1
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(w * 0.5, h * 0.72);
  ctx.rotate(tilt);

  const kwTotal = w * 1.15;
  const keyCount = 30;
  const kw = kwTotal / keyCount;
  const startX = -kwTotal * 0.5;
  const keyTop = -h * 0.11;
  const keyH = h * 0.24;
  const beats = (elapsed * bpm) / 60;
  const leadIdx = Math.floor(beats * 2) % keyCount;

  // Polished ebony fallboard behind keys
  const boardGrad = ctx.createLinearGradient(0, keyTop - 44, 0, keyTop);
  boardGrad.addColorStop(0, 'rgba(6,4,10,0.92)');
  boardGrad.addColorStop(0.8, 'rgba(20,16,28,0.95)');
  boardGrad.addColorStop(1, rgba(rgb, 0.55));
  ctx.fillStyle = boardGrad;
  ctx.fillRect(startX - 20, keyTop - 44, kwTotal + 40, 44);

  // Subtle metallic gold pinstripe along fallboard
  ctx.fillStyle = rgba([255, 226, 130], 0.75);
  ctx.fillRect(startX - 20, keyTop - 3, kwTotal + 40, 2);

  // White ivory keys with vertical bevel + active beat illumination
  for (let i = 0; i < keyCount; i++) {
    const dist = Math.abs(i - leadIdx);
    const active = Math.max(0, 1 - dist / 2.2) * (0.45 + beatPulse * 0.55);
    const dip = active * 10;
    const x = startX + i * kw;

    const wg = ctx.createLinearGradient(x, keyTop + dip, x, keyTop + keyH);
    if (active > 0.2) {
      wg.addColorStop(0, rgba(rgb, 0.92));
      wg.addColorStop(0.35, '#fffdf5');
      wg.addColorStop(1, '#dfd6c2');
    } else {
      wg.addColorStop(0, '#cfc8bb');
      wg.addColorStop(0.18, '#f6f2ea');
      wg.addColorStop(0.86, '#e2dac9');
      wg.addColorStop(1, '#8c8170');
    }
    ctx.fillStyle = wg;
    ctx.fillRect(x + 1, keyTop + dip, kw - 2, keyH - dip * 0.45);

    if (active > 0.25) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const glow = ctx.createRadialGradient(x + kw * 0.5, keyTop + 14, 2, x + kw * 0.5, keyTop + 14, kw * 2.1);
      glow.addColorStop(0, rgba([255, 255, 255], active * 0.75));
      glow.addColorStop(0.5, rgba(rgb, active * 0.45));
      glow.addColorStop(1, rgba(rgb, 0));
      ctx.fillStyle = glow;
      ctx.fillRect(x - kw * 2, keyTop - kw * 2, kw * 5, kw * 5);
      ctx.restore();
    }
  }

  // Glossy obsidian black keys with sharp specular top bevel
  for (let i = 0; i < keyCount - 1; i++) {
    const mod = i % 7;
    if (mod === 2 || mod === 6) continue;
    const x = startX + (i + 0.66) * kw;
    const bw = kw * 0.62;
    const bh = keyH * 0.6;
    const bg = ctx.createLinearGradient(x, keyTop, x + bw, keyTop + bh);
    bg.addColorStop(0, '#2a2633');
    bg.addColorStop(0.45, '#0b090f');
    bg.addColorStop(1, '#040306');
    ctx.fillStyle = bg;
    ctx.fillRect(x, keyTop, bw, bh);
    ctx.fillStyle = 'rgba(255,255,255,0.22)';
    ctx.fillRect(x + 2, keyTop + 2, bw - 4, 4);
  }

  ctx.restore();
}

/** Graceful flowing luminous musical staff ribbons synced to BPM. */
function drawLuminousStaves(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  bpm: number,
  rgb: [number, number, number],
  beatPulse: number,
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  const freq = Math.max(1.2, bpm / 60);
  const spread = Math.max(6, h * 0.012);

  for (let r = 0; r < 2; r++) {
    const yBase = r === 0 ? h * 0.34 : h * 0.66;
    const dir = r === 0 ? 1 : -1;
    for (let l = -2; l <= 2; l++) {
      ctx.strokeStyle = rgba(l === 0 ? [255, 248, 224] : rgb, alpha * (l === 0 ? 0.55 + beatPulse * 0.25 : 0.26));
      ctx.lineWidth = Math.max(1, h * (l === 0 ? 0.0022 : 0.0014));
      ctx.beginPath();
      for (let x = -20; x <= w + 20; x += 28) {
        const u = x / w;
        const wave = Math.sin(u * 4.5 + elapsed * freq * 0.85 * dir + r * 2.1) * h * 0.045;
        const yy = yBase + wave + l * spread;
        if (x === -20) ctx.moveTo(x, yy);
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Draw subtle glowing beat-reactive harmonic dust particles. */
function drawDustMotes(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  elapsed: number,
  rgb: [number, number, number],
  beatPulse: number,
  dust: { x: number; y: number; r: number; speed: number; phase: number; drift: number }[]
): void {
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  for (const m of dust) {
    const my = ((m.y - elapsed * m.speed * (1 + beatPulse * 0.6)) % 1 + 1) % 1;
    const mx = m.x + Math.sin(elapsed * 0.8 + m.phase) * m.drift;
    const twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(elapsed * 3.1 + m.phase));
    const rr = m.r * (1 + beatPulse * 0.45);
    const col = m.phase % 2 > 1 ? rgb : ([255, 240, 195] as [number, number, number]);
    ctx.fillStyle = rgba(col, twinkle * (0.35 + beatPulse * 0.45));
    ctx.beginPath();
    ctx.arc(mx * w, my * h, rr, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Expanding harmonic shockwave ring triggered on major beats. */
function drawBeatRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  rgb: [number, number, number],
  alpha: number
): void {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalCompositeOperation = 'screen';
  ctx.strokeStyle = rgba(rgb, alpha * 0.72);
  ctx.lineWidth = Math.max(1.5, 6 * alpha);
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = `rgba(255,255,255,${alpha * 0.4})`;
  ctx.lineWidth = Math.max(1, 2.2 * alpha);
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.86, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

export const PortalIntro3D: React.FC<PortalIntro3DProps> = ({
  skin,
  levelTitle,
  levelNumber,
  composer,
  bpm = 138,
  difficulty,
  accentColor,
  biomeTop = '#070412',
  biomeBottom = '#1b0d38',
  sceneArtUrl,
  onStartMusic,
  onComplete,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const doneRef = useRef(false);
  const musicStartedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const onStartMusicRef = useRef(onStartMusic);
  onCompleteRef.current = onComplete;
  onStartMusicRef.current = onStartMusic;

  const [actIndex, setActIndex] = useState(0);

  useEffect(() => {
    const finish = () => {
      if (doneRef.current) return;
      doneRef.current = true;
      onCompleteRef.current();
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Space' || e.code === 'Enter' || e.code === 'Escape') {
        e.preventDefault();
        finish();
      }
    };
    window.addEventListener('keydown', onKey);

    const canvas = canvasRef.current;
    if (!canvas) {
      finish();
      return () => window.removeEventListener('keydown', onKey);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      finish();
      return () => window.removeEventListener('keydown', onKey);
    }

    // Load actual painted cathedral artwork for realistic background depth
    let artImg: HTMLImageElement | null = null;
    let artLoaded = false;
    if (sceneArtUrl) {
      const img = new Image();
      img.onload = () => {
        artLoaded = true;
      };
      img.src = sceneArtUrl;
      artImg = img;
    }

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
      const cw = window.innerWidth;
      const ch = window.innerHeight;
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const accentRgb = hexToRgb(accentColor || '#ffd84a');
    const skinRgb = hexToRgb(skin.primary || '#ffd84a');
    const dust = Array.from({ length: 82 }, (_, i) => ({
      x: ((i * 67 + 13) % 100) / 100,
      y: ((i * 43 + 7) % 100) / 100,
      r: 0.9 + ((i * 19) % 10) * 0.25,
      speed: 0.018 + ((i * 17) % 10) * 0.005,
      phase: i * 0.93,
      drift: 0.012 + ((i * 11) % 7) * 0.003,
    }));

    const startMs = performance.now();
    let rafId = 0;

    const renderFrame = (nowMs: number) => {
      const elapsed = (nowMs - startMs) / 1000;
      if (elapsed >= INTRO_DURATION) {
        finish();
        return;
      }

      if (elapsed >= MUSIC_CUE_SEC && !musicStartedRef.current) {
        musicStartedRef.current = true;
        onStartMusicRef.current?.();
      }

      const nextAct = elapsed < 1.8 ? 0 : elapsed < 3.4 ? 1 : elapsed < 4.9 ? 2 : 3;
      setActIndex((prev) => (prev === nextAct ? prev : nextAct));

      const w = window.innerWidth;
      const h = window.innerHeight;
      const minDim = Math.min(w, h);

      // Exact BPM-locked musical pulse!
      const beatFrac = ((elapsed * bpm) / 60) % 1;
      const beatPulse = Math.exp(-beatFrac * 4.8);
      const barFrac = ((elapsed * bpm) / 240) % 1;
      const barPulse = Math.exp(-barFrac * 3.4);

      // Base atmospheric gradient matching the exact level biome
      const bg = ctx.createLinearGradient(0, 0, 0, h);
      bg.addColorStop(0, biomeTop);
      bg.addColorStop(0.58, biomeBottom);
      bg.addColorStop(1, '#040208');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // ----- Painted Cathedral Plate with Smooth Parallax Camera Motion -----
      const drawArtLayer = (zoom: number, panX: number, panY: number, tilt: number, alpha: number) => {
        if (!artLoaded || !artImg || alpha <= 0.01) return;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(w * 0.5 + panX, h * 0.5 + panY);
        ctx.rotate(tilt);
        const imgAspect = artImg.width / Math.max(1, artImg.height);
        const viewAspect = w / Math.max(1, h);
        let dw = w * zoom;
        let dh = h * zoom;
        if (imgAspect > viewAspect) {
          dw = dh * imgAspect;
        } else {
          dh = dw / imgAspect;
        }
        ctx.drawImage(artImg, -dw * 0.5, -dh * 0.5, dw, dh);
        ctx.restore();
      };

      // Smooth act-specific cinematic camera choreography
      if (elapsed < 1.8) {
        // ACT 1: Dramatic opening reveal — slow dolly push through stained-glass haze
        const u = elapsed / 1.8;
        const zoom = lerp(1.06, 1.18, easeInOutQuart(u)) + beatPulse * 0.015;
        drawArtLayer(zoom, lerp(-18, 12, u), lerp(14, -8, u), lerp(-0.015, 0.005, u), 0.72 + u * 0.14);
        drawVolumetricBeams(ctx, w, h, elapsed, accentRgb, beatPulse, 0.9);
        drawLuminousStaves(ctx, w, h, elapsed, bpm, accentRgb, beatPulse, 0.25 + u * 0.25);
        drawAnamorphicFlare(ctx, w * 0.5, h * 0.36, w * 0.9, accentRgb, 0.28 + beatPulse * 0.35);
      } else if (elapsed < 3.4) {
        // ACT 2: Harmonic Ignition — sweeping camera tilt & expanding beat shockwave rings
        const u = (elapsed - 1.8) / 1.6;
        const zoom = lerp(1.22, 1.12, easeOutCubic(u)) + beatPulse * 0.025;
        drawArtLayer(zoom, lerp(28, -16, u), lerp(-10, 6, u), lerp(0.022, -0.01, u), 0.85);
        drawVolumetricBeams(ctx, w, h, elapsed, accentRgb, beatPulse, 1.15);
        drawLuminousStaves(ctx, w, h, elapsed, bpm, accentRgb, beatPulse, 0.55);
        drawBeatRing(ctx, w * 0.5, h * 0.48, (0.1 + barFrac * 0.85) * minDim * 0.72, accentRgb, barPulse * 0.65);
        drawAnamorphicFlare(ctx, w * 0.5, h * 0.48, w * 1.1, accentRgb, 0.42 + beatPulse * 0.42);
      } else if (elapsed < 4.9) {
        // ACT 3: Virtuoso Macro Close-Up — Dutch-angle piano keys lighting up ON THE BEAT!
        const u = (elapsed - 3.4) / 1.5;
        const zoom = lerp(1.32, 1.18, u) + beatPulse * 0.02;
        drawArtLayer(zoom, lerp(-24, 18, u), -h * 0.08, lerp(-0.04, 0.02, u), 0.48);
        drawVolumetricBeams(ctx, w, h, elapsed, accentRgb, beatPulse, 1.0);
        drawLuminousStaves(ctx, w, h, elapsed, bpm, accentRgb, beatPulse, 0.7);
        drawRealisticKeybed(ctx, w, h, elapsed, bpm, accentRgb, beatPulse, smooth(u / 0.25) * 0.96, lerp(-0.11, -0.03, u));
        drawAnamorphicFlare(ctx, w * 0.5, h * 0.63, w * 1.2, skinRgb, 0.3 + beatPulse * 0.45);
      } else {
        // ACT 4: Monumental Symmetrical Title Reveal & Warp Dive straight into gameplay!
        const u = (elapsed - 4.9) / (INTRO_DURATION - 4.9);
        const exitZoom = u > 0.76 ? smooth((u - 0.76) / 0.24) : 0;
        const zoom = lerp(1.16, 1.06, easeOutCubic(Math.min(1, u / 0.55))) + exitZoom * 0.55;

        drawArtLayer(zoom, 0, lerp(-10, 0, u), 0, (0.76 + beatPulse * 0.08) * (1 - exitZoom * 0.5));
        drawVolumetricBeams(ctx, w, h, elapsed, accentRgb, beatPulse, 1.2);
        drawLuminousStaves(ctx, w, h, elapsed, bpm, accentRgb, beatPulse, 0.5 * (1 - exitZoom));
        drawBeatRing(ctx, w * 0.5, h * 0.49, (0.14 + beatFrac * 0.5) * minDim * 0.78, accentRgb, beatPulse * 0.45 * (1 - exitZoom));

        // Subtle dark readability scrim behind hero title typography
        const scrim = ctx.createRadialGradient(w * 0.5, h * 0.5, minDim * 0.05, w * 0.5, h * 0.5, minDim * 0.68);
        scrim.addColorStop(0, 'rgba(6,3,14,0.62)');
        scrim.addColorStop(1, 'rgba(6,3,14,0.12)');
        ctx.fillStyle = scrim;
        ctx.fillRect(0, 0, w, h);

        // Hero Title Lockup tailored to THIS exact level
        const titleAlpha = smooth(Math.min(1, u / 0.3)) * (1 - exitZoom * 0.85);
        if (titleAlpha > 0.02) {
          ctx.save();
          ctx.globalAlpha = titleAlpha;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';

          const kickScale = 1 + beatPulse * 0.022;
          ctx.translate(w * 0.5, h * 0.49);
          ctx.scale(kickScale, kickScale);

          const meta = [
            levelNumber ? `Mouvement ${levelNumber}` : null,
            composer,
            `${bpm} BPM`,
            difficulty || null,
          ]
            .filter(Boolean)
            .join('  ·  ')
            .toUpperCase();

          ctx.font = `700 ${Math.max(11, Math.min(16, minDim * 0.022))}px "Chakra Petch", sans-serif`;
          ctx.fillStyle = rgba(accentRgb, 0.96);
          ctx.shadowColor = 'rgba(0,0,0,0.95)';
          ctx.shadowBlur = 12;
          ctx.fillText(meta, 0, -Math.min(68, minDim * 0.11));

          const titleSize = Math.max(28, Math.min(72, minDim * 0.095));
          ctx.font = `700 ${titleSize}px "Bungee", "Fraunces", serif`;
          const tg = ctx.createLinearGradient(0, -titleSize * 0.6, 0, titleSize * 0.6);
          tg.addColorStop(0, '#ffffff');
          tg.addColorStop(0.55, '#fff5d8');
          tg.addColorStop(1, rgba(accentRgb, 1));
          ctx.fillStyle = tg;
          ctx.strokeStyle = 'rgba(5, 2, 12, 0.92)';
          ctx.lineWidth = Math.max(3.5, titleSize * 0.085);
          ctx.strokeText(levelTitle, 0, 0);
          ctx.fillText(levelTitle, 0, 0);

          // Ornamental horizontal hairline rule below title
          const ruleW = Math.min(w * 0.36, 300) * easeOutCubic(Math.min(1, u / 0.4));
          const rg = ctx.createLinearGradient(-ruleW, 0, ruleW, 0);
          rg.addColorStop(0, rgba(accentRgb, 0));
          rg.addColorStop(0.5, rgba(accentRgb, 0.95));
          rg.addColorStop(1, rgba(accentRgb, 0));
          ctx.fillStyle = rg;
          ctx.fillRect(-ruleW, titleSize * 0.72, ruleW * 2, 2.5);

          ctx.restore();
        }

        drawAnamorphicFlare(ctx, w * 0.5, h * 0.49, w * 1.15, accentRgb, (0.25 + beatPulse * 0.45) * (1 - exitZoom * 0.5));

        // Explosive white-gold warp flash seamlessly into gameplay!
        if (exitZoom > 0) {
          ctx.fillStyle = `rgba(255, 248, 228, ${exitZoom * 0.88})`;
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Floating beat-synced harmonic dust particles across all 4 acts
      drawDustMotes(ctx, w, h, elapsed, accentRgb, beatPulse, dust);

      // Deep cinematic edge vignette
      const vig = ctx.createRadialGradient(w * 0.5, h * 0.5, minDim * 0.22, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(3,1,10,0.78)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, w, h);

      // Brief beat-synced flash on scene transitions (cuts)
      for (const cut of [1.8, 3.4, 4.9]) {
        const d = Math.abs(elapsed - cut);
        if (d < 0.14) {
          ctx.fillStyle = rgba([255, 248, 232], (1 - d / 0.14) * 0.36);
          ctx.fillRect(0, 0, w, h);
        }
      }

      // Anamorphic cinema widescreen letterbox bars (smoothly animate open at end)
      const barOpen = elapsed > INTRO_DURATION - 0.55 ? smooth((elapsed - (INTRO_DURATION - 0.55)) / 0.55) : 0;
      const barH = Math.round(h * 0.085 * (1 - barOpen));
      if (barH > 0) {
        ctx.fillStyle = '#030206';
        ctx.fillRect(0, 0, w, barH);
        ctx.fillRect(0, h - barH, w, barH);
        ctx.fillStyle = rgba(accentRgb, 0.32);
        ctx.fillRect(0, barH - 1, w, 1);
        ctx.fillRect(0, h - barH, w, 1);
      }

      // Soft opening fade-in from black
      if (elapsed < 0.42) {
        ctx.fillStyle = `rgba(0, 0, 0, ${1 - elapsed / 0.42})`;
        ctx.fillRect(0, 0, w, h);
      }

      rafId = requestAnimationFrame(renderFrame);
    };

    rafId = requestAnimationFrame(renderFrame);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('keydown', onKey);
    };
  }, [accentColor, biomeBottom, biomeTop, bpm, composer, difficulty, levelNumber, levelTitle, sceneArtUrl, skin.primary]);

  const handleSkip = () => {
    if (doneRef.current) return;
    doneRef.current = true;
    onCompleteRef.current();
  };

  return (
    <div
      onClick={handleSkip}
      className="fixed inset-0 z-40 bg-black overflow-hidden cursor-pointer select-none"
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Subtle cinema bar metadata + skip action */}
      <div className="safe-pad fixed inset-x-0 bottom-2.5 sm:bottom-4 px-5 flex items-center justify-between gap-3 pointer-events-none">
        <div className="min-w-0">
          <div className="text-[10px] sm:text-xs font-gd-sub font-bold uppercase tracking-[0.22em] text-amber-200/85 truncate">
            {composer} · {bpm} BPM
          </div>
          <div className="font-gd-sub font-bold text-xs sm:text-sm text-white/95 truncate">
            {levelTitle}
            {actIndex === 2 ? ' · Prélude' : actIndex === 3 ? ' · Action' : ''}
          </div>
        </div>
        <div className="px-3.5 py-1.5 rounded-full bg-black/60 border border-white/25 text-[10px] sm:text-xs font-semibold text-white/90 uppercase tracking-wider shrink-0">
          Toucher pour passer
        </div>
      </div>
    </div>
  );
};
