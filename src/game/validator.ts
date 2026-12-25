import { CUBE_GRAVITY, CUBE_JUMP_VEL } from './constants';
import type { LevelData, ValidationIssue } from './types';

/**
 * Validates that a level is physically reachable / 100% possible under the locked physics.
 * Used in the Level Editor ("Vérifier") and for sanity checks on official movements.
 */
export function validateLevel(level: LevelData): ValidationIssue[] {
  const issues: ValidationIssue[] = [];
  const sorted = [...level.objects].sort((a, b) => a.x - b.x);
  const airTime = (2 * CUBE_JUMP_VEL) / CUBE_GRAVITY; // ~0.533s
  const maxFlatJump = level.speed * airTime; // tiles clearable on flat ground
  const maxSingleStep = (CUBE_JUMP_VEL * CUBE_JUMP_VEL) / (2 * CUBE_GRAVITY); // ~2.13 tiles

  // Group spikes sitting directly on the ground by adjacency
  let mode: 'cube' | 'ship' | 'wave' = 'cube';
  let spikeRunStart: number | null = null;
  let spikeRunEnd: number | null = null;
  let spikeRunCount = 0;

  const flushSpikeRun = () => {
    if (spikeRunStart === null || spikeRunEnd === null) return;
    const span = spikeRunEnd - spikeRunStart + 1;
    // Check if a jump pad or orb precedes the run
    const hasAssist = sorted.some(
      (o) =>
        (o.type === 'pad_yellow' ||
          o.type === 'orb_yellow' ||
          o.type === 'orb_blue' ||
          o.type === 'orb_pink' ||
          o.type === 'dash_orb') &&
        o.x >= spikeRunStart! - 2.6 &&
        o.x <= spikeRunEnd! + 0.5
    );
    if (!hasAssist && span > maxFlatJump - 0.55) {
      issues.push({
        id: `spike-run-${spikeRunStart}`,
        severity: 'error',
        x: spikeRunStart,
        y: 1,
        message: `Série de ${spikeRunCount} pics trop large (${span.toFixed(1)} cases, max ~${(maxFlatJump - 0.6).toFixed(1)}) sans pad ni orbe.`,
      });
    }
    spikeRunStart = null;
    spikeRunEnd = null;
    spikeRunCount = 0;
  };

  for (const obj of sorted) {
    if (obj.type === 'portal_cube') {
      flushSpikeRun();
      mode = 'cube';
    } else if (obj.type === 'portal_ship') {
      flushSpikeRun();
      mode = 'ship';
    } else if (obj.type === 'portal_wave') {
      flushSpikeRun();
      mode = 'wave';
    }

    if (obj.x < 3 && (obj.type === 'spike' || obj.type === 'saw' || obj.type === 'block')) {
      issues.push({
        id: `spawn-${obj.id}`,
        severity: 'warning',
        x: obj.x,
        y: obj.y,
        objectId: obj.id,
        message: 'Obstacle très proche du départ : laisse au moins 4 cases de dégagement.',
      });
    }

    if (mode === 'cube' && obj.type === 'spike' && obj.y <= 0.1) {
      if (spikeRunEnd !== null && obj.x - spikeRunEnd <= 1.15) {
        spikeRunEnd = obj.x;
        spikeRunCount++;
      } else {
        flushSpikeRun();
        spikeRunStart = obj.x;
        spikeRunEnd = obj.x;
        spikeRunCount = 1;
      }
    }

    // Check unreachable floating solids in cube mode without step or pad
    if (mode === 'cube' && (obj.type === 'block' || obj.type === 'glow_platform') && obj.y > maxSingleStep + 0.5) {
      const hasStep = sorted.some(
        (p) =>
          p.id !== obj.id &&
          p.x < obj.x &&
          p.x >= obj.x - maxFlatJump - 1.5 &&
          (p.type === 'pad_yellow' ||
            p.type === 'orb_yellow' ||
            p.type === 'orb_blue' ||
            p.type === 'orb_pink' ||
            ((p.type === 'block' || p.type === 'moving_block' || p.type === 'glow_platform' || p.type === 'half_block' || p.type === 'crumble_block') &&
              obj.y - p.y <= maxSingleStep + 0.6))
      );
      if (!hasStep && obj.y < 8) {
        issues.push({
          id: `high-plat-${obj.id}`,
          severity: 'warning',
          x: obj.x,
          y: obj.y,
          objectId: obj.id,
          message: 'Plateforme haute : vérifie qu’elle a une marche ou un orbe avant pour l’atteindre.',
        });
      }
    }

    // Check pianist note projectile sitting right on top of a spike
    if (obj.type === 'pianist_note') {
      const conflict = sorted.find(
        (o) =>
          (o.type === 'spike' || o.type === 'saw') &&
          Math.abs(o.x - obj.x) < 1.2 &&
          Math.abs(o.y - (obj.value ?? obj.y)) < 1.2
      );
      if (conflict) {
        issues.push({
          id: `note-conflict-${obj.id}`,
          severity: 'warning',
          x: obj.x,
          y: obj.value ?? obj.y,
          objectId: obj.id,
          message: 'Une note projectile du pianiste chevauche un pic au même endroit.',
        });
      }
    }
  }
  flushSpikeRun();

  // Check overlapping lethal objects blocking full ship/wave corridor
  const ceiling = level.ceiling ?? 11;
  if (sorted.some((o) => o.type === 'portal_ship' || o.type === 'portal_wave')) {
    const hazards = sorted.filter((o) => o.type === 'block' || o.type === 'saw' || o.type === 'lantern_mace');
    for (let x = 0; x < level.length; x += 4) {
      const slice = hazards.filter((h) => h.x >= x && h.x < x + 1.5);
      if (slice.length >= 6) {
        let covered = 0;
        for (let y = 0; y < ceiling; y++) {
          if (slice.some((h) => Math.abs(h.y - y) < 0.9)) covered++;
        }
        if (covered >= ceiling - 1) {
          issues.push({
            id: `wall-${x}`,
            severity: 'error',
            x,
            y: ceiling / 2,
            message: 'Couloir vertical presque entièrement bloqué — laisse au moins 3 cases de passage.',
          });
        }
      }
    }
  }

  return issues;
}
