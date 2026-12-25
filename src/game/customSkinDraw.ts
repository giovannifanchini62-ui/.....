import type { PlayerSkin, SkinShape } from './types';

const customImageCache = new Map<string, HTMLImageElement>();

function getLoadedImage(url: string): HTMLImageElement | null {
  if (!url) return null;
  let img = customImageCache.get(url);
  if (!img) {
    img = new Image();
    img.src = url;
    customImageCache.set(url, img);
  }
  return img.complete && img.naturalWidth > 0 ? img : null;
}

export function traceSkinShape(
  ctx: CanvasRenderingContext2D,
  half: number,
  r: number,
  shape: SkinShape = 'rounded'
): void {
  ctx.beginPath();
  if (shape === 'sharp') {
    ctx.rect(-half, -half, half * 2, half * 2);
  } else if (shape === 'chamfer') {
    const c = Math.max(3, half * 0.28);
    ctx.moveTo(-half + c, -half);
    ctx.lineTo(half - c, -half);
    ctx.lineTo(half, -half + c);
    ctx.lineTo(half, half - c);
    ctx.lineTo(half - c, half);
    ctx.lineTo(-half + c, half);
    ctx.lineTo(-half, half - c);
    ctx.lineTo(-half, -half + c);
    ctx.closePath();
  } else if (shape === 'octagon') {
    const c = half * 0.42;
    ctx.moveTo(-half + c, -half);
    ctx.lineTo(half - c, -half);
    ctx.lineTo(half, -half + c);
    ctx.lineTo(half, half - c);
    ctx.lineTo(half - c, half);
    ctx.lineTo(-half + c, half);
    ctx.lineTo(-half, half - c);
    ctx.lineTo(-half, -half + c);
    ctx.closePath();
  } else {
    ctx.roundRect(-half, -half, half * 2, half * 2, r);
  }
}

export function drawCustomSkinPattern(
  ctx: CanvasRenderingContext2D,
  skin: PlayerSkin,
  size: number
): void {
  const design = skin.design;
  if (!design) return;
  const half = size / 2;
  const u = size / 40;
  const patCol = design.patternColor ?? skin.secondary;

  // Optional custom image texture (drawn clipped to the body shape)
  if (design.imageUrl) {
    const img = getLoadedImage(design.imageUrl);
    if (img) {
      ctx.save();
      traceSkinShape(ctx, half, Math.max(2, size * 0.09), design.shape);
      ctx.clip();
      ctx.drawImage(img, -half, -half, size, size);
      ctx.restore();
    }
  }

  const pattern = design.pattern;
  if (!pattern || pattern === 'none') return;

  ctx.save();
  traceSkinShape(ctx, half, Math.max(2, size * 0.09), design.shape);
  ctx.clip();
  ctx.fillStyle = patCol;
  ctx.strokeStyle = patCol;

  switch (pattern) {
    case 'gradient': {
      const g = ctx.createLinearGradient(-half, -half, half, half);
      g.addColorStop(0, patCol);
      g.addColorStop(0.5, 'rgba(255,255,255,0.12)');
      g.addColorStop(1, 'rgba(0,0,0,0.45)');
      ctx.globalAlpha = 0.55;
      ctx.fillStyle = g;
      ctx.fillRect(-half, -half, size, size);
      break;
    }
    case 'stripes': {
      ctx.globalAlpha = 0.34;
      for (let x = -half; x < half; x += 8 * u) {
        ctx.fillRect(x, -half, 3.6 * u, size);
      }
      break;
    }
    case 'diagonal': {
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 4.2 * u;
      for (let d = -size; d < size * 1.4; d += 10 * u) {
        ctx.beginPath();
        ctx.moveTo(d - half, -half);
        ctx.lineTo(d - half + size, half);
        ctx.stroke();
      }
      break;
    }
    case 'grid': {
      ctx.globalAlpha = 0.32;
      ctx.lineWidth = 1.4 * u;
      for (let i = -12; i <= 12; i += 8) {
        ctx.beginPath();
        ctx.moveTo(i * u, -half);
        ctx.lineTo(i * u, half);
        ctx.moveTo(-half, i * u);
        ctx.lineTo(half, i * u);
        ctx.stroke();
      }
      break;
    }
    case 'checker': {
      ctx.globalAlpha = 0.28;
      const cell = 8 * u;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 6; c++) {
          if ((r + c) % 2 === 0) {
            ctx.fillRect(-half + c * cell, -half + r * cell, cell, cell);
          }
        }
      }
      break;
    }
    case 'diamond': {
      ctx.globalAlpha = 0.36;
      ctx.lineWidth = 2 * u;
      ctx.beginPath();
      ctx.moveTo(0, -16 * u);
      ctx.lineTo(16 * u, 0);
      ctx.lineTo(0, 16 * u);
      ctx.lineTo(-16 * u, 0);
      ctx.closePath();
      ctx.stroke();
      ctx.globalAlpha = 0.16;
      ctx.fill();
      break;
    }
    case 'dots': {
      ctx.globalAlpha = 0.38;
      for (let y = -14; y <= 14; y += 9) {
        for (let x = -14; x <= 14; x += 9) {
          ctx.beginPath();
          ctx.arc(x * u, y * u, 2.2 * u, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      break;
    }
    case 'cracks': {
      ctx.globalAlpha = 0.72;
      ctx.lineWidth = 1.9 * u;
      ctx.beginPath();
      ctx.moveTo(-18 * u, -14 * u);
      ctx.lineTo(-10 * u, -9 * u);
      ctx.lineTo(-13 * u, -2 * u);
      ctx.moveTo(18 * u, -16 * u);
      ctx.lineTo(11 * u, -8 * u);
      ctx.lineTo(14 * u, 1 * u);
      ctx.moveTo(-16 * u, 16 * u);
      ctx.lineTo(-9 * u, 10 * u);
      ctx.moveTo(16 * u, 15 * u);
      ctx.lineTo(9 * u, 9 * u);
      ctx.stroke();
      break;
    }
    case 'circuit': {
      ctx.globalAlpha = 0.55;
      ctx.lineWidth = 1.6 * u;
      ctx.beginPath();
      ctx.moveTo(-half, -10 * u);
      ctx.lineTo(-10 * u, -10 * u);
      ctx.lineTo(-6 * u, -14 * u);
      ctx.moveTo(half, -8 * u);
      ctx.lineTo(10 * u, -8 * u);
      ctx.lineTo(7 * u, -13 * u);
      ctx.moveTo(-half, 11 * u);
      ctx.lineTo(-8 * u, 11 * u);
      ctx.lineTo(-4 * u, 15 * u);
      ctx.moveTo(half, 12 * u);
      ctx.lineTo(9 * u, 12 * u);
      ctx.stroke();
      [[-10, -10], [10, -8], [-8, 11], [9, 12]].forEach(([x, y]) => {
        ctx.beginPath();
        ctx.arc(x * u, y * u, 1.8 * u, 0, Math.PI * 2);
        ctx.fill();
      });
      break;
    }
    case 'pixel': {
      ctx.globalAlpha = 0.32;
      const coords = [
        [-18, -18], [-12, -18], [12, -18], [6, -12],
        [-18, 12], [-12, 12], [12, 12], [6, 12],
      ];
      for (const [px, py] of coords) {
        ctx.fillRect(px * u, py * u, 5.5 * u, 5.5 * u);
      }
      break;
    }
    case 'ring': {
      ctx.globalAlpha = 0.35;
      ctx.lineWidth = 3 * u;
      ctx.beginPath();
      ctx.arc(0, 0, 14.5 * u, 0, Math.PI * 2);
      ctx.stroke();
      break;
    }
  }
  ctx.restore();
}

export function drawCustomSkinFace(
  ctx: CanvasRenderingContext2D,
  skin: PlayerSkin,
  size: number
): boolean {
  const design = skin.design;
  if (!design) return false;
  const hasCustomFace =
    (design.eyeStyle && design.eyeStyle !== 'default') ||
    (design.mouthStyle && design.mouthStyle !== 'default') ||
    (design.accessory && design.accessory !== 'none');

  if (!hasCustomFace) return false;

  const u = size / 40;
  const eyeColor = skin.eyeColor ?? skin.secondary;
  const mouthColor = design.mouthColor ?? skin.secondary;
  const accColor = design.accessoryColor ?? '#ffd84a';
  const outline = skin.outlineColor ?? '#090b0e';
  const ow = (design.outlineWidth ?? 1) * 1.7 * u;

  // --- EYES ---
  const eyeStyle = design.eyeStyle ?? 'round';
  ctx.save();
  ctx.fillStyle = eyeColor;
  ctx.strokeStyle = outline;
  ctx.lineWidth = ow;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (eyeStyle) {
    case 'angry':
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 13.5 * u, -10 * u);
        ctx.lineTo(dir * 2.8 * u, -4 * u);
        ctx.lineTo(dir * 11 * u, -0.4 * u);
        ctx.closePath();
        ctx.fill();
        if (ow > 0.2) ctx.stroke();
      });
      break;
    case 'round':
      [-8.2, 8.2].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -5 * u, 5.4 * u, 0, Math.PI * 2);
        ctx.fill();
        if (ow > 0.2) ctx.stroke();
        ctx.fillStyle = outline;
        ctx.beginPath();
        ctx.arc((cx + 0.6) * u, -4.6 * u, 2.2 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = eyeColor;
      });
      break;
    case 'visor':
      ctx.fillStyle = '#090b16';
      ctx.beginPath();
      ctx.roundRect(-15 * u, -9.5 * u, 30 * u, 9.5 * u, 3.2 * u);
      ctx.fill();
      if (ow > 0.2) ctx.stroke();
      ctx.fillStyle = eyeColor;
      ctx.fillRect(-11.5 * u, -6.5 * u, 23 * u, 3.8 * u);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-9 * u, -6 * u, 7.5 * u, 1.5 * u);
      break;
    case 'cyclops':
      ctx.beginPath();
      ctx.arc(0, -5 * u, 7.8 * u, 0, Math.PI * 2);
      ctx.fill();
      if (ow > 0.2) ctx.stroke();
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.arc(0, -5 * u, 3.4 * u, 0, Math.PI * 2);
      ctx.fill();
      break;
    case 'diamond':
      [-8.5, 8.5].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo(cx * u, -10.5 * u);
        ctx.lineTo((cx + 5) * u, -4.8 * u);
        ctx.lineTo(cx * u, 1 * u);
        ctx.lineTo((cx - 5) * u, -4.8 * u);
        ctx.closePath();
        ctx.fill();
        if (ow > 0.2) ctx.stroke();
      });
      break;
    case 'happy':
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = Math.max(2, 2.8 * u);
      [-8.2, 8.2].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -2.2 * u, 4.6 * u, Math.PI * 1.12, Math.PI * 1.88);
        ctx.stroke();
      });
      break;
    case 'x':
      ctx.strokeStyle = eyeColor;
      ctx.lineWidth = Math.max(2, 2.8 * u);
      [-8.2, 8.2].forEach((cx) => {
        ctx.beginPath();
        ctx.moveTo((cx - 4) * u, -9 * u);
        ctx.lineTo((cx + 4) * u, -1 * u);
        ctx.moveTo((cx + 4) * u, -9 * u);
        ctx.lineTo((cx - 4) * u, -1 * u);
        ctx.stroke();
      });
      break;
    case 'slit':
      [-8.5, 8.5].forEach((cx) => {
        ctx.beginPath();
        ctx.roundRect((cx - 5.5) * u, -7.2 * u, 11 * u, 4.4 * u, 2 * u);
        ctx.fill();
        if (ow > 0.2) ctx.stroke();
        ctx.fillStyle = outline;
        ctx.fillRect((cx - 0.9) * u, -7 * u, 1.8 * u, 4 * u);
        ctx.fillStyle = eyeColor;
      });
      break;
    case 'pixel':
      ctx.fillRect(-12 * u, -9.5 * u, 8.5 * u, 8 * u);
      ctx.fillRect(3.5 * u, -9.5 * u, 8.5 * u, 8 * u);
      if (ow > 0.2) {
        ctx.strokeRect(-12 * u, -9.5 * u, 8.5 * u, 8 * u);
        ctx.strokeRect(3.5 * u, -9.5 * u, 8.5 * u, 8 * u);
      }
      break;
    case 'hollow':
      ctx.fillStyle = outline;
      [-8.2, 8.2].forEach((cx) => {
        ctx.beginPath();
        ctx.arc(cx * u, -5 * u, 5.4 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = eyeColor;
        ctx.beginPath();
        ctx.arc(cx * u, -5 * u, 2.2 * u, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = outline;
      });
      break;
    case 'stars':
      [-8.5, 8.5].forEach((cx) => {
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const a = -Math.PI / 2 + (i * Math.PI) / 5;
          const rad = (i % 2 === 0 ? 6 : 2.6) * u;
          const px = cx * u + Math.cos(a) * rad;
          const py = -5 * u + Math.sin(a) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
        if (ow > 0.2) ctx.stroke();
      });
      break;
    case 'none':
    case 'default':
      break;
  }
  ctx.restore();

  // --- MOUTH ---
  const mouthStyle = design.mouthStyle ?? 'smile';
  ctx.save();
  ctx.fillStyle = mouthColor;
  ctx.strokeStyle = mouthColor;
  ctx.lineWidth = Math.max(1.8, 2.4 * u);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  switch (mouthStyle) {
    case 'smile':
      ctx.beginPath();
      ctx.arc(0, 5.2 * u, 8.5 * u, Math.PI * 0.14, Math.PI * 0.86);
      ctx.stroke();
      break;
    case 'grin':
      ctx.beginPath();
      ctx.moveTo(-13 * u, 4 * u);
      ctx.quadraticCurveTo(0, 17 * u, 13 * u, 4 * u);
      ctx.quadraticCurveTo(0, 9.5 * u, -13 * u, 4 * u);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = outline;
      ctx.lineWidth = ow;
      if (ow > 0.2) ctx.stroke();
      break;
    case 'fangs':
      ctx.fillStyle = outline;
      ctx.beginPath();
      ctx.roundRect(-13 * u, 4.5 * u, 26 * u, 10 * u, 3 * u);
      ctx.fill();
      ctx.fillStyle = mouthColor;
      [-9, -3, 3, 9].forEach((fx) => {
        ctx.beginPath();
        ctx.moveTo((fx - 2.4) * u, 4.8 * u);
        ctx.lineTo((fx + 2.4) * u, 4.8 * u);
        ctx.lineTo(fx * u, 11.2 * u);
        ctx.closePath();
        ctx.fill();
      });
      break;
    case 'zigzag':
      ctx.beginPath();
      ctx.moveTo(-13 * u, 7.5 * u);
      ctx.lineTo(-8.5 * u, 12 * u);
      ctx.lineTo(-4 * u, 7 * u);
      ctx.lineTo(0, 12.2 * u);
      ctx.lineTo(4 * u, 7 * u);
      ctx.lineTo(8.5 * u, 12 * u);
      ctx.lineTo(13 * u, 7.5 * u);
      ctx.stroke();
      break;
    case 'smirk':
      ctx.beginPath();
      ctx.moveTo(-10 * u, 9.5 * u);
      ctx.quadraticCurveTo(2 * u, 12.5 * u, 11 * u, 5.5 * u);
      ctx.stroke();
      break;
    case 'equalizer':
      [-10, -5, 0, 5, 10].forEach((bx, idx) => {
        const bh = (idx === 2 ? 8.5 : idx % 2 === 1 ? 6 : 3.6) * u;
        ctx.fillRect((bx - 1.6) * u, 9.5 * u - bh / 2, 3.2 * u, bh);
      });
      break;
    case 'line':
      ctx.beginPath();
      ctx.moveTo(-11 * u, 8.8 * u);
      ctx.lineTo(11 * u, 8.8 * u);
      ctx.stroke();
      break;
    case 'o':
      ctx.beginPath();
      ctx.ellipse(0, 8.8 * u, 5.2 * u, 4.2 * u, 0, 0, Math.PI * 2);
      ctx.fillStyle = outline;
      ctx.fill();
      ctx.strokeStyle = mouthColor;
      ctx.stroke();
      break;
    case 'pixel':
      ctx.fillRect(-12 * u, 6 * u, 24 * u, 5.6 * u);
      ctx.strokeStyle = outline;
      ctx.lineWidth = ow;
      if (ow > 0.2) ctx.strokeRect(-12 * u, 6 * u, 24 * u, 5.6 * u);
      break;
    case 'none':
    case 'default':
      break;
  }
  ctx.restore();

  // --- INSIDE-FACE ACCESSORIES (headband, shades, gem) ---
  const acc = design.accessory;
  if (acc === 'headband' || acc === 'shades' || acc === 'gem') {
    const half = size / 2;
    ctx.save();
    ctx.fillStyle = accColor;
    ctx.strokeStyle = outline;
    ctx.lineWidth = Math.max(1.2, ow * 0.9);
    if (acc === 'headband') {
      ctx.fillRect(-half + 1.5, -13.5 * u, size - 3, 4.5 * u);
      ctx.strokeRect(-half + 1.5, -13.5 * u, size - 3, 4.5 * u);
    } else if (acc === 'shades') {
      ctx.fillStyle = '#090b10';
      ctx.beginPath();
      ctx.roundRect(-15 * u, -9.5 * u, 13 * u, 8 * u, 2 * u);
      ctx.roundRect(2 * u, -9.5 * u, 13 * u, 8 * u, 2 * u);
      ctx.fill();
      ctx.strokeStyle = accColor;
      ctx.stroke();
      ctx.fillStyle = accColor;
      ctx.fillRect(-2 * u, -6.5 * u, 4 * u, 2.2 * u);
    } else if (acc === 'gem') {
      ctx.beginPath();
      ctx.moveTo(0, -17 * u);
      ctx.lineTo(4.2 * u, -12.5 * u);
      ctx.lineTo(0, -8 * u);
      ctx.lineTo(-4.2 * u, -12.5 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();
  }

  return true;
}

/**
 * Draws outer-frame accessories (crown, horns, halo, ears, spikes, wings, bolts, tophat)
 * around the player in Cube/Ship/Wave mode.
 */
export function drawCustomSkinOuterAccessory(
  ctx: CanvasRenderingContext2D,
  skin: PlayerSkin,
  size: number,
  timeSec: number
): void {
  const acc = skin.design?.accessory;
  if (!acc || acc === 'none' || acc === 'headband' || acc === 'shades' || acc === 'gem') return;
  const half = size / 2;
  const u = size / 40;
  const col = skin.design?.accessoryColor ?? '#ffd84a';
  const outline = skin.outlineColor ?? '#090b0e';

  ctx.save();
  ctx.fillStyle = col;
  ctx.strokeStyle = outline;
  ctx.lineWidth = Math.max(1.4, 1.8 * u);
  ctx.lineJoin = 'round';

  switch (acc) {
    case 'crown':
      ctx.beginPath();
      ctx.moveTo(-12 * u, -half + 1 * u);
      ctx.lineTo(-14 * u, -half - 10 * u);
      ctx.lineTo(-6 * u, -half - 4 * u);
      ctx.lineTo(0, -half - 13 * u);
      ctx.lineTo(6 * u, -half - 4 * u);
      ctx.lineTo(14 * u, -half - 10 * u);
      ctx.lineTo(12 * u, -half + 1 * u);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      break;
    case 'horns':
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 9 * u, -half + 1 * u);
        ctx.quadraticCurveTo(dir * 19 * u, -half - 5 * u, dir * 16 * u, -half - 14 * u);
        ctx.quadraticCurveTo(dir * 11 * u, -half - 6 * u, dir * 4 * u, -half + 1 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      break;
    case 'halo':
      ctx.strokeStyle = col;
      ctx.lineWidth = Math.max(2.2, 3 * u);
      ctx.beginPath();
      ctx.ellipse(0, -half - 8 * u + Math.sin(timeSec * 4) * 1.5, 14 * u, 4.2 * u, 0, 0, Math.PI * 2);
      ctx.stroke();
      break;
    case 'ears':
      [-1, 1].forEach((dir) => {
        ctx.beginPath();
        ctx.moveTo(dir * 17 * u, -half + 2 * u);
        ctx.lineTo(dir * 14 * u, -half - 12 * u);
        ctx.lineTo(dir * 5 * u, -half + 2 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
      break;
    case 'spikes':
      for (let i = -2; i <= 2; i++) {
        const cx = i * 7 * u;
        ctx.beginPath();
        ctx.moveTo(cx - 3.5 * u, -half + 1 * u);
        ctx.lineTo(cx, -half - (i === 0 ? 11 : 7.5) * u);
        ctx.lineTo(cx + 3.5 * u, -half + 1 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      break;
    case 'wings': {
      const flap = Math.sin(timeSec * 8) * 0.14;
      [-1, 1].forEach((dir) => {
        ctx.save();
        ctx.scale(dir, 1);
        ctx.rotate(flap);
        ctx.beginPath();
        ctx.moveTo(half - 2 * u, -4 * u);
        ctx.lineTo(half + 16 * u, -16 * u);
        ctx.lineTo(half + 13 * u, -4 * u);
        ctx.lineTo(half + 17 * u, 2 * u);
        ctx.lineTo(half - 1 * u, 8 * u);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      });
      break;
    }
    case 'bolts':
      [-1, 1].forEach((dir) => {
        ctx.fillRect(dir > 0 ? half - 1 * u : -half - 5 * u, -4 * u, 6 * u, 8 * u);
        ctx.strokeRect(dir > 0 ? half - 1 * u : -half - 5 * u, -4 * u, 6 * u, 8 * u);
      });
      break;
    case 'tophat':
      ctx.fillRect(-16 * u, -half - 2 * u, 32 * u, 4 * u);
      ctx.strokeRect(-16 * u, -half - 2 * u, 32 * u, 4 * u);
      ctx.fillRect(-10 * u, -half - 17 * u, 20 * u, 16 * u);
      ctx.strokeRect(-10 * u, -half - 17 * u, 20 * u, 16 * u);
      break;
  }

  ctx.restore();
}
