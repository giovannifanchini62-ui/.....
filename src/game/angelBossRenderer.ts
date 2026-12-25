import type { DodgeDirection } from './types';

export type AngelRealm = 'normal' | 'inverted' | 'universe';

export interface AngelRenderState {
  x: number;
  y: number;
  time: number;
  realm: AngelRealm;
  attackPulse: number;
  hurtTimer: number;
  defeated: boolean;
  defeatProgress: number;
  scale?: number;
  promptDir?: DodgeDirection | null;
}

export interface AngelAttackRenderState {
  playerX: number;
  playerY: number;
  angelX: number;
  angelY: number;
  direction: DodgeDirection;
  progress: number; // 0 -> 1 (1 = impact!)
  realm: AngelRealm;
  time: number;
  scale: number;
}

function getRealmPalette(realm: AngelRealm) {
  if (realm === 'inverted') {
    return {
      core: '#fff0f3',
      primary: '#ff2b5c',
      secondary: '#ff96ad',
      dark: '#1c0208',
      halo: '#ff4f7a',
      glow: 'rgba(255, 43, 92, 0.45)',
      accent: '#ffd86b',
      wingTip: '#ffe4ec',
      wingBase: '#5e041a',
    };
  }
  if (realm === 'universe') {
    return {
      core: '#ffffff',
      primary: '#d96bff',
      secondary: '#62f5ff',
      dark: '#09021c',
      halo: '#ffe478',
      glow: 'rgba(217, 107, 255, 0.48)',
      accent: '#ffe478',
      wingTip: '#fff8cc',
      wingBase: '#3c0b7a',
    };
  }
  return {
    core: '#ffffff',
    primary: '#7ce8ff',
    secondary: '#ffe680',
    dark: '#06142e',
    halo: '#fff0a8',
    glow: 'rgba(124, 232, 255, 0.42)',
    accent: '#ffd84a',
    wingTip: '#f4fdff',
    wingBase: '#0b4482',
  };
}

function drawSeraphWingPair(
  ctx: CanvasRenderingContext2D,
  time: number,
  angleOffset: number,
  lenMult: number,
  yOff: number,
  flapSpeed: number,
  pal: ReturnType<typeof getRealmPalette>,
  featherCount: number,
) {
  for (const side of [-1, 1] as const) {
    const flap = Math.sin(time * flapSpeed + yOff * 0.04) * 0.16;
    ctx.save();
    ctx.scale(side, 1);
    ctx.translate(18, yOff);
    ctx.rotate(angleOffset + flap);

    for (let i = 0; i < featherCount; i++) {
      const t = i / Math.max(1, featherCount - 1);
      const a = -0.58 + t * 1.1;
      const len = (76 + Math.sin((1 - t * 0.7) * Math.PI * 0.6) * 62) * lenMult;
      const w = (10 + (1 - t) * 4.5) * lenMult;

      ctx.save();
      ctx.translate(8 + (1 - t) * 18, t * 8);
      ctx.rotate(a + Math.sin(time * flapSpeed - i * 0.35) * 0.05);

      const fg = ctx.createLinearGradient(0, 0, len, 0);
      fg.addColorStop(0, pal.wingBase);
      fg.addColorStop(0.32, pal.primary);
      fg.addColorStop(0.75, pal.secondary);
      fg.addColorStop(1, pal.wingTip);
      ctx.fillStyle = fg;

      ctx.beginPath();
      ctx.moveTo(0, -w * 0.4);
      ctx.quadraticCurveTo(len * 0.55, -w * 1.05, len, -1);
      ctx.quadraticCurveTo(len * 0.75, w * 0.78, 0, w * 0.52);
      ctx.closePath();
      ctx.fill();

      // Radiant central feather vein
      ctx.strokeStyle = 'rgba(255,255,255,0.82)';
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(4, 0);
      ctx.lineTo(len * 0.92, -0.5);
      ctx.stroke();

      ctx.restore();
    }

    // Wing bone arch trimmed in luminous gold/prism
    ctx.beginPath();
    ctx.moveTo(-4, 0);
    ctx.quadraticCurveTo(32 * lenMult, -32 * lenMult, 72 * lenMult, -22 * lenMult);
    ctx.strokeStyle = pal.halo;
    ctx.lineWidth = 2.6;
    ctx.stroke();

    ctx.restore();
  }
}

export function drawSupremeAngelBoss(ctx: CanvasRenderingContext2D, state: AngelRenderState): void {
  const {
    x,
    y,
    time,
    realm,
    attackPulse,
    hurtTimer,
    defeated,
    defeatProgress,
    scale = 1,
  } = state;

  const pal = getRealmPalette(realm);
  const hover = Math.sin(time * 2.8) * 9;
  const shake = hurtTimer > 0 ? Math.sin(hurtTimer * 52) * 8 * hurtTimer : 0;

  ctx.save();
  ctx.translate(x + shake, y + hover);
  if (defeated) {
    const s = Math.max(0.02, 1 - defeatProgress * 0.7);
    ctx.scale(scale * s, scale * s);
    ctx.globalAlpha = Math.max(0, 1 - defeatProgress);
  } else {
    ctx.scale(scale, scale);
  }

  // Huge celestial corona aura
  const auraR = 175 + attackPulse * 38 + Math.sin(time * 5) * 10;
  const aura = ctx.createRadialGradient(0, -10, 14, 0, -10, auraR);
  aura.addColorStop(0, realm === 'universe' ? 'rgba(255, 245, 200, 0.6)' : pal.glow);
  aura.addColorStop(0.45, pal.glow);
  aura.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, auraR, 0, Math.PI * 2);
  ctx.fill();

  // Outer rotating sacred geometry mandalas (Seraphic Wheels!)
  ctx.save();
  ctx.translate(0, -12);
  ctx.rotate(time * (realm === 'universe' ? 1.15 : 0.45));
  ctx.strokeStyle = pal.halo;
  ctx.lineWidth = 2.4;
  ctx.globalAlpha = 0.78;
  ctx.beginPath();
  ctx.arc(0, 0, 96 + attackPulse * 14, 0, Math.PI * 2);
  ctx.stroke();

  // Inscribed star polygon
  const starPts = realm === 'universe' ? 8 : 6;
  ctx.beginPath();
  for (let i = 0; i <= starPts; i++) {
    const a = (i / starPts) * Math.PI * 2;
    const rad = i % 2 === 0 ? 94 + attackPulse * 12 : 58;
    const px = Math.cos(a) * rad;
    const py = Math.sin(a) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = pal.secondary;
  ctx.lineWidth = 1.6;
  ctx.stroke();

  // Counter-rotating rune ring with glowing orbs
  ctx.rotate(-time * 1.4);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ox = Math.cos(a) * 116;
    const oy = Math.sin(a) * 116;
    ctx.fillStyle = i % 2 === 0 ? pal.halo : pal.primary;
    ctx.beginPath();
    ctx.arc(ox, oy, 4.8 + attackPulse * 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // 6 SERAPHIC WINGS (Upper giant pair, Mid sweeping pair, Lower sharp pair!)
  drawSeraphWingPair(ctx, time, -0.44, 1.08, -28, 4.6 + attackPulse * 4, pal, 7);
  drawSeraphWingPair(ctx, time + 0.8, 0.08, 0.94, -4, 5.2 + attackPulse * 4, pal, 6);
  drawSeraphWingPair(ctx, time + 1.7, 0.62, 0.72, 18, 6.0 + attackPulse * 4, pal, 5);

  // Flowing astral robe
  const sway = Math.sin(time * 3.8) * 10;
  const robeGrad = ctx.createLinearGradient(0, -40, 0, 76);
  robeGrad.addColorStop(0, pal.core);
  robeGrad.addColorStop(0.45, pal.secondary);
  robeGrad.addColorStop(1, pal.wingBase);
  ctx.fillStyle = robeGrad;
  ctx.beginPath();
  ctx.moveTo(-22, -26);
  ctx.quadraticCurveTo(-34, 24, -26 + sway, 78);
  ctx.lineTo(-8, 62);
  ctx.lineTo(0, 86 + Math.sin(time * 4) * 5);
  ctx.lineTo(10, 62);
  ctx.lineTo(28 + sway * 0.7, 78);
  ctx.quadraticCurveTo(34, 24, 22, -26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = pal.halo;
  ctx.lineWidth = 2;
  ctx.stroke();

  // Radiant armor chestplate + sacred diamond core
  ctx.fillStyle = pal.dark;
  ctx.beginPath();
  ctx.moveTo(0, -28);
  ctx.lineTo(18, 2);
  ctx.lineTo(0, 32);
  ctx.lineTo(-18, 2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = pal.halo;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  ctx.fillStyle = attackPulse > 0.25 ? '#ffffff' : pal.accent;
  ctx.beginPath();
  ctx.arc(0, 2, 7.2 + attackPulse * 4.5, 0, Math.PI * 2);
  ctx.fill();

  // Twin floating celestial lances flanking the Angel
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.translate(side * (66 + Math.sin(time * 3.4) * 6), -6 + Math.cos(time * 4.2 + side) * 8);
    ctx.rotate(side * (-0.28 - attackPulse * 0.25));
    ctx.fillStyle = pal.core;
    ctx.beginPath();
    ctx.moveTo(0, -42);
    ctx.lineTo(6, -12);
    ctx.lineTo(2, 34);
    ctx.lineTo(-2, 34);
    ctx.lineTo(-6, -12);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = pal.accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.restore();
  }

  // Seraphic veiled helm & radiant crown
  const headGrad = ctx.createRadialGradient(0, -48, 4, 0, -44, 26);
  headGrad.addColorStop(0, pal.core);
  headGrad.addColorStop(0.7, pal.primary);
  headGrad.addColorStop(1, pal.dark);
  ctx.fillStyle = headGrad;
  ctx.beginPath();
  ctx.arc(0, -44, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = pal.halo;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Piercing divine eyes (horizontal luminous slits)
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(side * 4, -44);
    ctx.lineTo(side * 14, -47 - attackPulse * 2);
    ctx.lineTo(side * 12, -41);
    ctx.closePath();
    ctx.fill();
  }

  // Triple tilted glowing crown halo above head
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.translate(0, -76 - i * 8 + Math.sin(time * 4 + i) * 3);
    ctx.strokeStyle = i === 0 ? pal.halo : pal.secondary;
    ctx.lineWidth = i === 0 ? 3.5 : 2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 32 + i * 10, 8 + i * 2, Math.sin(time * 2 + i) * 0.14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // Crown spikes
  ctx.fillStyle = pal.halo;
  ctx.beginPath();
  ctx.moveTo(-18, -58);
  ctx.lineTo(-14, -84);
  ctx.lineTo(-6, -64);
  ctx.lineTo(0, -96 - attackPulse * 10);
  ctx.lineTo(6, -64);
  ctx.lineTo(14, -84);
  ctx.lineTo(18, -58);
  ctx.closePath();
  ctx.fill();

  // Defeat supernova burst
  if (defeated) {
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * Math.PI * 2 + defeatProgress * 1.6;
      const d = defeatProgress * 220;
      const alpha = Math.max(0, 1 - defeatProgress);
      ctx.fillStyle = i % 2 === 0 ? `rgba(255,245,190,${alpha})` : `rgba(124,232,255,${alpha})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d - 12, 9 * (1 - defeatProgress * 0.45), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawAngelAttackVisual(
  ctx: CanvasRenderingContext2D,
  attack: AngelAttackRenderState,
): void {
  const { playerX, playerY, direction, progress, realm, time, scale } = attack;
  const pal = getRealmPalette(realm);
  const clamped = Math.max(0, Math.min(1, progress));

  // Direction vectors for where the massive attack strikes from
  const dist = (1 - clamped) * 320 * scale + 26 * scale;
  let dx = 0;
  let dy = 0;
  let rot = 0;
  if (direction === 'up') {
    dy = -dist;
    rot = Math.PI / 2;
  } else if (direction === 'down') {
    dy = dist;
    rot = -Math.PI / 2;
  } else if (direction === 'left') {
    dx = -dist;
    rot = 0;
  } else {
    dx = dist;
    rot = Math.PI;
  }

  const sx = playerX + dx;
  const sy = playerY + dy;

  ctx.save();

  // 1. Shrinking rhythmic telegraph ring around the stationary player
  const ringR = Math.max(22 * scale, (1 - clamped) * 145 * scale + 24 * scale);
  ctx.strokeStyle = clamped > 0.72 ? '#ffffff' : pal.halo;
  ctx.lineWidth = (2.5 + clamped * 4) * scale;
  ctx.globalAlpha = 0.3 + clamped * 0.65;
  ctx.beginPath();
  ctx.arc(playerX, playerY, ringR, 0, Math.PI * 2);
  ctx.stroke();

  // 2. Massive laser telegraph rail from attack origin to player
  ctx.strokeStyle = pal.primary;
  ctx.lineWidth = (18 + Math.sin(time * 28) * 5) * scale;
  ctx.globalAlpha = 0.24 + clamped * 0.32;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(playerX, playerY);
  ctx.stroke();

  // 3. Blazing Seraphic Lance / Cross Beam racing inward
  ctx.translate(sx, sy);
  ctx.rotate(rot);
  ctx.globalAlpha = 0.98;
  const lanceW = (84 + clamped * 44) * scale;
  const lanceH = (26 + clamped * 12) * scale;

  const lg = ctx.createLinearGradient(-lanceW * 0.5, 0, lanceW * 0.6, 0);
  lg.addColorStop(0, 'rgba(255,255,255,0)');
  lg.addColorStop(0.35, pal.primary);
  lg.addColorStop(0.8, pal.halo);
  lg.addColorStop(1, '#ffffff');
  ctx.fillStyle = lg;
  ctx.beginPath();
  ctx.moveTo(lanceW * 0.62, 0);
  ctx.lineTo(-lanceW * 0.12, -lanceH * 0.7);
  ctx.lineTo(-lanceW * 0.65, -lanceH * 0.22);
  ctx.lineTo(-lanceW * 0.45, 0);
  ctx.lineTo(-lanceW * 0.65, lanceH * 0.22);
  ctx.lineTo(-lanceW * 0.12, lanceH * 0.7);
  ctx.closePath();
  ctx.fill();

  // White hot core blade
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(lanceW * 0.65, 0);
  ctx.lineTo(0, -lanceH * 0.22);
  ctx.lineTo(-lanceW * 0.35, 0);
  ctx.lineTo(0, lanceH * 0.22);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
}

export function drawWinterWindVFX(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  time: number,
  intensity: number,
  realm: AngelRealm,
  beatPulse: number,
): void {
  ctx.save();

  // 1. Diagonal hyper-speed blizzard / cosmic storm streaks
  const streakCount = realm === 'universe' ? 38 : 34;
  ctx.lineCap = 'round';
  for (let i = 0; i < streakCount; i++) {
    const seed = i * 19.37;
    const speed = 1.4 + (i % 5) * 0.38 + intensity * 1.1;
    const px = (((seed * 73.1 - time * speed * w * 0.78) % (w + 260)) + (w + 260)) % (w + 260) - 130;
    const py = (((seed * 41.7 + time * speed * h * 0.28) % (h + 180)) + (h + 180)) % (h + 180) - 90;
    const len = 34 + (i % 4) * 26 + intensity * 42;

    if (realm === 'universe') {
      ctx.strokeStyle = i % 3 === 0 ? '#ffe478' : i % 2 === 0 ? '#d96bff' : '#70f5ff';
    } else if (realm === 'inverted') {
      ctx.strokeStyle = i % 2 === 0 ? '#ff3366' : '#ffe0eb';
    } else {
      ctx.strokeStyle = i % 3 === 0 ? '#ffffff' : '#9eefff';
    }
    ctx.globalAlpha = 0.22 + (i % 3) * 0.1 + intensity * 0.18;
    ctx.lineWidth = i % 4 === 0 ? 2.4 : 1.3;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + len, py - len * 0.34);
    ctx.stroke();
  }

  // 2. Manga radial impact speedlines pulsing on loud chords / drops
  if (beatPulse > 0.25 || intensity > 0.72) {
    const strength = Math.min(1, beatPulse * 0.9 + Math.max(0, intensity - 0.65) * 1.4);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const maxR = Math.hypot(cx, cy) * 1.05;
    ctx.strokeStyle =
      realm === 'inverted' ? '#ff4f7a' : realm === 'universe' ? '#ffe478' : '#d8f8ff';
    ctx.globalAlpha = strength * 0.24;
    ctx.lineWidth = 1.6;
    const lines = 26;
    for (let i = 0; i < lines; i++) {
      const a = (i / lines) * Math.PI * 2 + Math.floor(time * 18) * 0.11;
      const inner = maxR * (0.64 + (i % 3) * 0.08);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * inner, cy + Math.sin(a) * inner);
      ctx.lineTo(cx + Math.cos(a) * maxR, cy + Math.sin(a) * maxR);
      ctx.stroke();
    }
  }

  // 3. Swirling cosmic diamond rings in the "Autre Univers" realm
  if (realm === 'universe') {
    ctx.translate(w * 0.5, h * 0.48);
    ctx.rotate(time * 0.22);
    ctx.strokeStyle = 'rgba(255, 232, 138, 0.18)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(w, h) * 0.46, 0, Math.PI * 2);
    ctx.stroke();
    ctx.rotate(-time * 0.44);
    ctx.strokeStyle = 'rgba(217, 107, 255, 0.2)';
    ctx.strokeRect(-Math.min(w, h) * 0.32, -Math.min(w, h) * 0.32, Math.min(w, h) * 0.64, Math.min(w, h) * 0.64);
  }

  ctx.restore();
}
