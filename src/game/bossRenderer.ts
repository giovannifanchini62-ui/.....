export interface BossRenderState {
  x: number;
  y: number;
  time: number;
  vulnerable: boolean;
  invulnTimer: number;
  hurtTimer: number;
  hits: number;
  maxHits: number;
  lookAngle: number;
  attackPulse: number;
  defeated: boolean;
  defeatProgress: number;
  scale?: number;
}

export interface BossShockwaveState {
  x: number;
  y: number;
  radius: number;
  time: number;
  direction: number;
  alpha?: number;
}

function drawGoldenWingSide(
  ctx: CanvasRenderingContext2D,
  side: -1 | 1,
  time: number,
  flapSpeed: number,
  enraged: number,
  vulnerable: boolean,
) {
  const flap = Math.sin(time * flapSpeed) * (vulnerable ? 0.16 : 0.28) + (vulnerable ? -0.18 : 0.08);
  const spread = 1 + enraged * 0.12 + (vulnerable ? 0.08 : 0);

  ctx.save();
  ctx.scale(side * spread, 1);
  ctx.translate(16, -8);
  ctx.rotate(flap - 0.14);

  // Soft radiant bloom behind wing
  const bloom = ctx.createRadialGradient(62, -16, 6, 66, -12, 108);
  bloom.addColorStop(0, vulnerable ? 'rgba(255, 240, 150, 0.42)' : 'rgba(251, 191, 36, 0.26)');
  bloom.addColorStop(0.5, 'rgba(245, 158, 11, 0.10)');
  bloom.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = bloom;
  ctx.beginPath();
  ctx.arc(64, -14, 108, 0, Math.PI * 2);
  ctx.fill();

  // Secondary lower feathers (deep burnished gold)
  const lowerFeathers = 6;
  for (let i = 0; i < lowerFeathers; i++) {
    const t = i / (lowerFeathers - 1);
    const angle = 0.22 + t * 0.92;
    const len = 56 + (1 - t) * 44 + Math.sin(time * flapSpeed - i * 0.45) * 4;
    ctx.save();
    ctx.translate(12 + (1 - t) * 26, 6 + t * 6);
    ctx.rotate(angle);
    const g = ctx.createLinearGradient(0, 0, len, 0);
    g.addColorStop(0, '#78350f');
    g.addColorStop(0.35, '#d97706');
    g.addColorStop(0.8, '#fbbf24');
    g.addColorStop(1, '#fef3c7');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, -5);
    ctx.quadraticCurveTo(len * 0.58, -11, len, 0);
    ctx.quadraticCurveTo(len * 0.52, 11, 0, 6);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Primary sweeping golden plumes
  const primaryFeathers = 7;
  for (let i = 0; i < primaryFeathers; i++) {
    const t = i / (primaryFeathers - 1);
    const baseAngle = -0.78 + t * 1.18;
    const wave = Math.sin(time * flapSpeed - i * 0.35) * 0.055;
    const len = 72 + Math.sin((1 - t * 0.72) * Math.PI * 0.65) * 58;
    const width = 9.5 + (1 - t) * 4.5;

    ctx.save();
    ctx.translate(10 + (1 - t) * 20, -10 + t * 12);
    ctx.rotate(baseAngle + wave);

    const fg = ctx.createLinearGradient(0, 0, len, 0);
    fg.addColorStop(0, '#92400e');
    fg.addColorStop(0.28, '#f59e0b');
    fg.addColorStop(0.68, '#fde047');
    fg.addColorStop(1, '#ffffff');
    ctx.fillStyle = fg;

    ctx.beginPath();
    ctx.moveTo(0, -width * 0.45);
    ctx.quadraticCurveTo(len * 0.52, -width * 1.05, len, -1);
    ctx.quadraticCurveTo(len * 0.78, width * 0.72, 0, width * 0.55);
    ctx.closePath();
    ctx.fill();

    // Specular feather rachis (central golden shaft)
    ctx.strokeStyle = 'rgba(255, 251, 235, 0.85)';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.quadraticCurveTo(len * 0.5, -1.5, len * 0.94, -0.5);
    ctx.stroke();

    // Dark obsidian tip notch on inner edge for dramatic silhouette contrast
    ctx.strokeStyle = 'rgba(120, 53, 15, 0.42)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(len * 0.18, width * 0.28);
    ctx.quadraticCurveTo(len * 0.58, width * 0.58, len * 0.92, 0);
    ctx.stroke();

    ctx.restore();
  }

  // Wing leading arm (obsidian core lined in liquid gold)
  ctx.beginPath();
  ctx.moveTo(-4, -2);
  ctx.quadraticCurveTo(30, -34, 72, -30);
  ctx.quadraticCurveTo(50, -18, 22, -4);
  ctx.closePath();
  const armGrad = ctx.createLinearGradient(0, -34, 72, -4);
  armGrad.addColorStop(0, '#0b0812');
  armGrad.addColorStop(0.55, '#1e1626');
  armGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = armGrad;
  ctx.fill();
  ctx.strokeStyle = '#fde047';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Golden shimmer sparks floating off wing edge
  for (let s = 0; s < 5; s++) {
    const p = (time * 0.9 + s * 0.21 + (side === 1 ? 0.13 : 0)) % 1;
    const sx = 46 + s * 14 + Math.sin(time * 3 + s * 2.1) * 7;
    const sy = -34 + s * 11 + p * 30;
    const alpha = Math.sin(p * Math.PI) * (vulnerable ? 0.95 : 0.7);
    const r = (1.6 + (s % 2) * 1.1) * (1 - p * 0.35);
    ctx.fillStyle = `rgba(255, 245, 190, ${alpha.toFixed(3)})`;
    ctx.beginPath();
    ctx.arc(sx, sy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}

export function drawDemonBoss(ctx: CanvasRenderingContext2D, state: BossRenderState) {
  const {
    x,
    y,
    time,
    vulnerable,
    invulnTimer,
    hurtTimer,
    hits,
    maxHits,
    lookAngle,
    attackPulse,
    defeated,
    defeatProgress,
    scale = 1,
  } = state;

  const enraged = Math.min(1, hits / Math.max(1, maxHits));
  const flapSpeed = vulnerable ? 10.5 : 6.2 + enraged * 2.8;
  const hover = Math.sin(time * 3.6) * 4;
  const recoil = hurtTimer > 0 ? Math.sin(hurtTimer * 40) * 6 * hurtTimer : 0;
  const flash = invulnTimer > 0 && Math.floor(time * 22) % 2 === 0;

  ctx.save();
  ctx.translate(x + recoil, y + hover);
  if (defeated) {
    const ds = Math.max(0.01, 1 - defeatProgress * 0.85);
    ctx.scale(scale * ds, scale * ds);
    ctx.globalAlpha = Math.max(0, 1 - defeatProgress);
  } else {
    ctx.scale(scale, scale);
    if (flash) ctx.globalAlpha = 0.7;
  }

  // Radiant golden celestial-demonic corona behind the wings
  const auraRadius = (vulnerable ? 128 : 106) + enraged * 18 + attackPulse * 24 + Math.sin(time * 6) * 6;
  const aura = ctx.createRadialGradient(0, -10, 14, 0, -10, auraRadius);
  aura.addColorStop(0, vulnerable ? 'rgba(254, 240, 138, 0.52)' : 'rgba(251, 191, 36, 0.34)');
  aura.addColorStop(0.45, attackPulse > 0.2 ? 'rgba(239, 68, 68, 0.24)' : 'rgba(217, 119, 6, 0.14)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, -10, auraRadius, 0, Math.PI * 2);
  ctx.fill();

  // Rotating golden sun-sigil rays behind the demon
  ctx.save();
  ctx.translate(0, -12);
  ctx.rotate(time * (0.4 + enraged * 0.35));
  const rayCount = 12;
  for (let i = 0; i < rayCount; i++) {
    const a = (i / rayCount) * Math.PI * 2;
    const len = (i % 2 === 0 ? 74 : 52) + Math.sin(time * 5 + i) * 6 + attackPulse * 14;
    ctx.save();
    ctx.rotate(a);
    const rg = ctx.createLinearGradient(18, 0, len, 0);
    rg.addColorStop(0, 'rgba(254, 240, 138, 0.32)');
    rg.addColorStop(1, 'rgba(254, 240, 138, 0)');
    ctx.fillStyle = rg;
    ctx.beginPath();
    ctx.moveTo(18, -3.5);
    ctx.lineTo(len, 0);
    ctx.lineTo(18, 3.5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Radiant golden wings (behind body)
  drawGoldenWingSide(ctx, -1, time, flapSpeed, enraged, vulnerable);
  drawGoldenWingSide(ctx, 1, time, flapSpeed, enraged, vulnerable);

  // Tattered flowing obsidian cloak (lower cape)
  ctx.save();
  const sway1 = Math.sin(time * 4.2) * 8;
  const sway2 = Math.cos(time * 3.7) * 9;
  const cloakGrad = ctx.createLinearGradient(0, -28, 0, 62);
  cloakGrad.addColorStop(0, '#07050c');
  cloakGrad.addColorStop(0.55, '#110b1c');
  cloakGrad.addColorStop(1, '#1e1129');
  ctx.fillStyle = cloakGrad;
  ctx.beginPath();
  ctx.moveTo(-24, -18);
  ctx.quadraticCurveTo(-36, 18, -32 + sway1, 56);
  ctx.lineTo(-16 + sway2 * 0.5, 44);
  ctx.lineTo(-4 + sway1 * 0.4, 62);
  ctx.lineTo(9 - sway2 * 0.4, 46);
  ctx.lineTo(24 + sway2 * 0.6, 58);
  ctx.quadraticCurveTo(36, 18, 24, -18);
  ctx.closePath();
  ctx.fill();

  // Crisp gold trim along outer cloak hem
  ctx.strokeStyle = vulnerable ? '#fef08a' : 'rgba(251, 191, 36, 0.72)';
  ctx.lineWidth = 2.1;
  ctx.beginPath();
  ctx.moveTo(-24, -16);
  ctx.quadraticCurveTo(-35, 18, -31 + sway1, 55);
  ctx.moveTo(24, -16);
  ctx.quadraticCurveTo(35, 18, 23 + sway2 * 0.6, 57);
  ctx.stroke();

  // Inner chest gold sigil diamond
  ctx.fillStyle = '#09060e';
  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(14, 6);
  ctx.lineTo(0, 26);
  ctx.lineTo(-14, 6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = attackPulse > 0.25 ? '#f87171' : '#f59e0b';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.fillStyle = attackPulse > 0.25 ? '#ef4444' : '#fde047';
  ctx.shadowColor = attackPulse > 0.25 ? '#ef4444' : '#fbbf24';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(0, 6, 4.4 + attackPulse * 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.restore();

  // Ornate obsidian pauldrons edged in bright gold
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    ctx.fillStyle = '#0d0914';
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(10, -22);
    ctx.quadraticCurveTo(32, -26, 36, -6);
    ctx.quadraticCurveTo(22, -4, 12, -10);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  // Curved gilded demon horns emerging subtly from the hood
  for (const side of [-1, 1] as const) {
    ctx.save();
    ctx.scale(side, 1);
    const hg = ctx.createLinearGradient(12, -30, 32, -58);
    hg.addColorStop(0, '#140f1c');
    hg.addColorStop(0.55, '#b45309');
    hg.addColorStop(1, '#fef08a');
    ctx.fillStyle = hg;
    ctx.beginPath();
    ctx.moveTo(12, -34);
    ctx.quadraticCurveTo(28, -42, 31, -60);
    ctx.quadraticCurveTo(21, -48, 17, -38);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // Floating corrupted golden halo tilted above the hood
  ctx.save();
  ctx.translate(0, -56 + Math.sin(time * 5.2) * 2.2);
  ctx.strokeStyle = vulnerable ? '#fffbeb' : '#fde047';
  ctx.lineWidth = 3.2;
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.ellipse(0, 0, 26, 7.5, Math.sin(time * 2) * 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.lineWidth = 1.2;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
  ctx.beginPath();
  ctx.ellipse(0, -0.5, 22, 5.5, Math.sin(time * 2) * 0.08, 0, Math.PI * 2);
  ctx.stroke();
  ctx.shadowBlur = 0;
  ctx.restore();

  // Deep pointed black demon hood
  const hoodGrad = ctx.createLinearGradient(-24, -52, 24, -6);
  hoodGrad.addColorStop(0, '#09060f');
  hoodGrad.addColorStop(0.5, '#181124');
  hoodGrad.addColorStop(1, '#06040a');
  ctx.fillStyle = hoodGrad;
  ctx.beginPath();
  ctx.moveTo(0, -54);
  ctx.quadraticCurveTo(26, -42, 25, -14);
  ctx.quadraticCurveTo(0, -6, -25, -14);
  ctx.quadraticCurveTo(-26, -42, 0, -54);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = vulnerable ? '#fef08a' : '#f59e0b';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Abyssal shadow inside the hood cavity
  ctx.fillStyle = '#030206';
  ctx.beginPath();
  ctx.ellipse(0, -24, 15.5, 16.5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Tracking piercing golden/crimson eyes inside the shadow
  const eyeOffX = Math.cos(lookAngle) * 3.5;
  const eyeOffY = Math.sin(lookAngle) * 2.2;
  const eyeColor = attackPulse > 0.25 ? '#ff5f6d' : '#fef08a';
  const eyeGlow = attackPulse > 0.25 ? '#ef4444' : '#f59e0b';
  ctx.save();
  ctx.translate(eyeOffX, -25 + eyeOffY);
  ctx.shadowColor = eyeGlow;
  ctx.shadowBlur = 14;
  ctx.fillStyle = eyeColor;
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.moveTo(side * 3.2, 0.4);
    ctx.quadraticCurveTo(side * 7.8, -4.6, side * 12.2, -1.2);
    ctx.quadraticCurveTo(side * 7.8, 3.0, side * 3.2, 0.4);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ffffff';
  for (const side of [-1, 1] as const) {
    ctx.beginPath();
    ctx.arc(side * 7.6, -0.8, 1.45, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;
  ctx.restore();

  // Glowing target crown / stomp prompt above head when vulnerable
  if (vulnerable && !defeated) {
    const bounce = Math.sin(time * 12) * 5;
    ctx.save();
    ctx.translate(0, -78 + bounce);
    ctx.shadowColor = '#fde047';
    ctx.shadowBlur = 18;

    // Bright ring hovering above hood
    ctx.strokeStyle = 'rgba(254, 240, 138, 0.92)';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 20, 28 + Math.sin(time * 14) * 3, 7, 0, 0, Math.PI * 2);
    ctx.stroke();

    // Downward golden chevron arrow
    ctx.fillStyle = '#fde047';
    ctx.strokeStyle = '#78350f';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-12, -8);
    ctx.lineTo(12, -8);
    ctx.lineTo(12, -1);
    ctx.lineTo(0, 11);
    ctx.lineTo(-12, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.shadowBlur = 0;
    ctx.font = '800 11px "Space Grotesk", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#fffbeb';
    ctx.fillText('SAUTE !', 0, -14);
    ctx.restore();
  }

  // Radiant golden shatter burst when defeated
  if (defeated) {
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2 + defeatProgress * 1.4;
      const d = defeatProgress * 135;
      const alpha = Math.max(0, 1 - defeatProgress);
      ctx.fillStyle = i % 2 === 0 ? `rgba(254, 240, 138, ${alpha})` : `rgba(245, 158, 11, ${alpha})`;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * d, Math.sin(a) * d - 10, 6 * (1 - defeatProgress * 0.5), 0, Math.PI * 2);
      ctx.fill();
    }
  }

  ctx.restore();
}

export function drawBossShockwave(ctx: CanvasRenderingContext2D, wave: BossShockwaveState) {
  const { x, y, radius, time, direction, alpha = 1 } = wave;
  const h = radius * 2.15;
  const w = radius * 1.15;

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(direction >= 0 ? 1 : -1, 1);
  ctx.globalAlpha = alpha;

  // Ground glow pool
  const pool = ctx.createRadialGradient(0, 0, 4, 0, 0, radius * 1.8);
  pool.addColorStop(0, 'rgba(254, 226, 120, 0.55)');
  pool.addColorStop(0.5, 'rgba(239, 68, 68, 0.28)');
  pool.addColorStop(1, 'rgba(239, 68, 68, 0)');
  ctx.fillStyle = pool;
  ctx.beginPath();
  ctx.ellipse(0, 0, radius * 1.8, radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  // Sharp golden-crimson crescent wave blade
  const cg = ctx.createLinearGradient(-w, -h, w, 0);
  cg.addColorStop(0, '#fef08a');
  cg.addColorStop(0.45, '#f59e0b');
  cg.addColorStop(1, '#ef4444');
  ctx.fillStyle = cg;
  ctx.shadowColor = '#f59e0b';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(w * 0.72, 2);
  ctx.quadraticCurveTo(w * 0.9, -h * 0.55, 0, -h);
  ctx.quadraticCurveTo(w * 0.16, -h * 0.45, -w * 0.42, 2);
  ctx.closePath();
  ctx.fill();

  // White hot inner edge
  ctx.strokeStyle = '#fffbeb';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(w * 0.58, 0);
  ctx.quadraticCurveTo(w * 0.72, -h * 0.52, 0, -h * 0.94);
  ctx.stroke();
  ctx.shadowBlur = 0;

  // Sparks trailing behind the wave
  for (let i = 0; i < 4; i++) {
    const p = (time * 3.5 + i * 0.27) % 1;
    const sx = -w * 0.4 - p * 26;
    const sy = -6 - (i * h * 0.22) - Math.sin(time * 9 + i) * 4;
    ctx.fillStyle = `rgba(254, 240, 138, ${(1 - p) * 0.85})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 2.2 * (1 - p * 0.4), 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore();
}
