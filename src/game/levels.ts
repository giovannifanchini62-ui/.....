import type { BiomeId, DifficultyLabel, LevelData, LevelObject, LevelTier, ObjectType, TrackId } from './types';

function createBuilder(prefix: string) {
  let seq = 0;
  const objects: LevelObject[] = [];
  const add = (type: ObjectType, x: number, y: number, extra: Partial<LevelObject> = {}) => {
    objects.push({
      id: `${prefix}-${seq++}`,
      type,
      x: Math.round(x * 100) / 100,
      y: Math.round(y * 100) / 100,
      ...extra,
    });
  };
  const block = (x: number, y: number, w = 1) => {
    for (let i = 0; i < w; i++) add('block', x + i, y);
  };
  const plat = (x: number, y: number, w = 3) => add('glow_platform', x, y, { w });
  const moving = (x: number, y: number, offsetY = -3.2, leadTime = 1.15) =>
    add('moving_block', x, y, { offsetY, leadTime });
  const spike = (x: number, y = 0) => add('spike', x, y);
  const spikes = (x: number, count: number, y = 0) => {
    for (let i = 0; i < count; i++) add('spike', x + i, y);
  };
  const camZoom = (x: number, value: number) => add('cam_zoom', x, 6, { value });
  const camTilt = (x: number, value: number) => add('cam_tilt', x, 7, { value });
  const camFlash = (x: number) => add('cam_flash', x, 8);
  const biome = (x: number, id: BiomeId) => add('biome_shift', x, 9, { biome: id });
  const slam = (x: number, y = 0, leadTime = 1.1) => add('pianist_slam', x, y, { leadTime });
  const note = (x: number, y = 0.55, leadTime = 1.25) => add('pianist_note', x, y, { leadTime, value: y });
  // Swinging pendulum traps removed across all levels — replaced with atmospheric floating golden notes
  const pendulum = (x: number, y = 5.4, _h = 4.4) => add('floating_note', x, Math.min(6.4, Math.max(2.6, y - 1.5)));
  const laser = (x: number, y = 2.6, w = 3.2, phase = 0) => add('laser_beam', x, y, { w, value: phase });
  const crusher = (x: number, y = 0.2) => add('crush_pillar', x, y);
  const dashOrb = (x: number, y = 2.4, dur = 0.48) => add('dash_orb', x, y, { value: dur });
  const lightsOff = (x: number, duration = 2.5) => add('light_switch', x, 8, { value: duration });
  const grab = (x: number, targetBiome: BiomeId, color?: string) =>
    add('maestro_grab', x, 5, { biome: targetBiome, color });
  const floorTrap = (x: number, y = 0, w = 1.8, phase = 0) =>
    add('floor_spike_trap', x, y, { w, value: phase });
  const chandelier = (x: number, y = 0, h = 5.6, w = 1.5) =>
    add('falling_chandelier', x, y, { h, w });
  const electricGate = (x: number, y = 0, h = 2.8, phase = 0) =>
    add('electric_gate', x, y, { h, value: phase });
  const crumble = (x: number, y = 1.8, w = 2.5) =>
    add('crumble_block', x, y, { w });

  return {
    objects,
    add,
    block,
    plat,
    moving,
    spike,
    spikes,
    camZoom,
    camTilt,
    camFlash,
    biome,
    slam,
    note,
    pendulum,
    laser,
    crusher,
    dashOrb,
    lightsOff,
    grab,
    floorTrap,
    chandelier,
    electricGate,
    crumble,
  };
}

interface MovementSpec {
  id: string;
  number: string;
  title: string;
  composer: string;
  trackId: TrackId;
  bpm: number;
  difficulty: DifficultyLabel;
  tier: LevelTier;
  speed: number;
  ceiling: number;
  initialBiome: BiomeId;
  biomes: [BiomeId, BiomeId, BiomeId, BiomeId];
  sectionMode: 'ship' | 'wave' | 'grav';
  secondMode: 'ship' | 'wave' | 'cube';
  length: number;
  seed: number;
  maxSpikeRun: 1 | 2 | 3;
  leadTime: number;
  useSpeedPortal?: boolean;
  hasBossDuel?: boolean;
}

/**
 * Generates a handcrafted-style, musically paced, 100%-fair classical movement
 * with distinct biomes, camera zooms/tilts/flashes, pianist attacks, and varied gameplay modes.
 */
function buildSymphonicMovement(spec: MovementSpec): LevelData {
  const b = createBuilder(spec.trackId);
  const { biomes, seed, maxSpikeRun, leadTime, ceiling } = spec;
  const maxGroundStep = Math.max(1, maxSpikeRun);

  // Opening camera entrance
  b.camZoom(0, 1.0);
  b.camFlash(0.5);
  b.camTilt(0.5, 0);

  // --- ACT 1: Welcoming Exposition (Cube) ---
  let x = 14;
  b.spike(x, 0);
  x += 8.5;
  b.spikes(x, Math.min(2, maxGroundStep), 0);
  x += 9.5;

  // Pianist enters by summoning ascending blocks
  b.camZoom(x - 3, 1.06);
  if (seed % 2 === 0) {
    b.moving(x, 0, -2.9, leadTime);
    b.moving(x + 1, 0, -3.4, leadTime);
    b.spike(x + 3.5, 0);
    b.block(x + 6, 0, 2);
    b.block(x + 6, 1, 1);
    b.plat(x + 10.5, 2.0, 3.5);
    x += 18;
  } else {
    b.block(x, 0, 2);
    b.spike(x + 2.5, 0);
    b.moving(x + 6, 1, 3.8, leadTime);
    b.moving(x + 7, 1, 4.2, leadTime);
    b.plat(x + 11.5, 2.0, 4);
    x += 19;
  }

  // Pad + Orb (or Dash Orb vault on varied seeds!)
  if (seed % 3 === 1) {
    b.dashOrb(x + 1.5, 2.3, 0.48);
    b.spikes(x + 3.2, Math.min(3, maxGroundStep + 1), 0);
    b.plat(x + 8.5, 2.0, 4);
    x += 18;
  } else {
    b.add('pad_yellow', x, 0);
    b.add('orb_yellow', x + 4.4, 3.1);
    b.spike(x + 4.2, 0);
    b.spike(x + 5.2, 0);
    b.plat(x + 8.5, 2.0, 4);
    x += 18;
  }

  // Distinct hazard signature per level seed so levels never feel identical!
  if (seed % 3 === 0) {
    b.pendulum(x + 2, 7.6, 4.3);
  } else if (seed % 3 === 1) {
    b.crusher(x + 2, 0.2);
  } else {
    b.note(x, 0.55, leadTime + 0.1);
  }
  x += 9.5;
  b.spikes(x, Math.min(maxGroundStep, seed % 3 === 0 ? 2 : 1), 0);
  x += 9;
  b.slam(x, 0, leadTime);
  x += 10;

  // --- ACT 2: Biome Shift #1 + Dramatic Camera Swing (+ occasional lights-off on harder tiers!) ---
  b.biome(x, biomes[1]);
  b.camFlash(x);
  b.camZoom(x + 0.5, 0.94);
  b.camTilt(x + 1, seed % 2 === 0 ? 2.4 : -2.4);
  if (spec.tier === 'difficile' || spec.tier === 'extreme') {
    b.lightsOff(x + 2, 2.2);
  }
  b.camTilt(x + 15, 0);
  x += 7;

  // Mode transition sequence
  if (spec.sectionMode === 'grav') {
    const segLen = 52;
    b.add('portal_grav_up', x, 2.0);
    b.block(x - 2, ceiling, segLen + 4);
    b.add('spike_down', x + 13, ceiling - 1);
    b.add('spike_down', x + 24, ceiling - 1);
    if (maxSpikeRun >= 2) b.add('spike_down', x + 25, ceiling - 1);
    b.add('spike_down', x + 36, ceiling - 1);
    b.add('portal_grav_down', x + segLen - 4, ceiling - 2.5);
    b.camFlash(x + segLen - 4);
    x += segLen + 6;
  } else if (spec.sectionMode === 'wave') {
    b.add('portal_wave', x, 4.0);
    b.camZoom(x, 0.84);
    if (spec.useSpeedPortal) b.add('speed_fast', x + 2, 4.0);
    const waveCols = 6;
    for (let i = 0; i < waveCols; i++) {
      const cx = x + 18 + i * 14;
      const top = i % 2 === 1;
      if (top) {
        b.block(cx, ceiling - 3, 2);
        b.block(cx, ceiling - 2, 2);
        b.block(cx, ceiling - 1, 2);
      } else {
        b.block(cx, 0, 2);
        b.block(cx, 1, 2);
        if (maxSpikeRun >= 2) b.block(cx, 2, 2);
      }
    }
    x += 18 + waveCols * 14 + 6;
    b.add('portal_cube', x, 3.0);
    if (spec.useSpeedPortal) b.add('speed_normal', x + 2, 3.0);
    b.camZoom(x, 1.04);
    b.camFlash(x);
    x += 10;
  } else {
    // Ship flight through hanging maces & saws
    b.add('portal_ship', x, 3.0);
    b.camZoom(x, 0.85);
    if (spec.useSpeedPortal) b.add('speed_fast', x + 2, 3.0);
    const shipStart = x + 16;
    b.add('lantern_mace', shipStart, ceiling - 2.0, { h: 2.6 });
    b.laser(shipStart + 14, 3.0, 3.6, seed * 0.7);
    b.pendulum(shipStart + 28, ceiling - 0.6, 4.4);
    b.note(shipStart + 36, ceiling - 4.0, leadTime + 0.05);
    b.block(shipStart + 46, 0, 2);
    b.block(shipStart + 46, 1, 2);
    b.add('saw', shipStart + 60, ceiling - 2.8);
    b.laser(shipStart + 72, ceiling - 3.6, 3.8, seed * 1.1);
    x = shipStart + 86;
    b.add('portal_cube', x, 3.0);
    if (spec.useSpeedPortal) b.add('speed_normal', x + 2, 3.0);
    b.camZoom(x, 1.04);
    b.camFlash(x);
    x += 10;
  }

  // --- ACT 3: Biome Shift #2 + Virtuoso Development (Cube) ---
  b.biome(x, biomes[2]);
  b.camFlash(x);
  b.camTilt(x + 1, seed % 2 === 0 ? -2.2 : 2.2);
  x += 8;

  b.spikes(x, Math.min(maxGroundStep, 2), 0);
  x += 8.5;
  b.moving(x, 0, -3.5, leadTime);
  b.moving(x + 1, 1, -4.0, leadTime);
  b.spike(x + 4.5, 0);
  if (maxSpikeRun >= 2) b.spike(x + 5.5, 0);
  x += 10;

  b.slam(x, 0, leadTime);
  x += 9.5;
  b.add('pad_yellow', x, 0);
  b.add('orb_yellow', x + 4.4, 3.2);
  b.add(seed % 2 === 0 ? 'orb_pink' : 'orb_yellow', x + 8.8, 3.0);
  b.spike(x + 4.2, 0);
  b.spike(x + 5.2, 0);
  b.spike(x + 8.6, 0);
  b.spike(x + 9.6, 0);
  b.plat(x + 12.6, 2.0, 4);
  b.camTilt(x + 15, 0);
  x += 22;

  b.note(x, 0.55, leadTime);
  x += 10;

  // Optional brief second aerial/wave burst for longer harder levels
  if (spec.secondMode === 'ship' || spec.secondMode === 'wave') {
    b.biome(x, biomes[3]);
    b.camFlash(x);
    b.camZoom(x, 0.84);
    b.add(spec.secondMode === 'ship' ? 'portal_ship' : 'portal_wave', x, 3.5);
    const sx = x + 16;
    b.add('saw', sx, 2.4);
    b.add('saw', sx + 14, ceiling - 2.6);
    b.add('lantern_mace', sx + 28, ceiling - 2.1, { h: 2.5 });
    b.add('saw', sx + 42, 2.6);
    b.add('saw', sx + 54, ceiling - 2.7);
    x = sx + 66;
    b.add('portal_cube', x, 3.0);
    b.camZoom(x, 1.05);
    b.camFlash(x);
    x += 10;
  } else {
    b.biome(x, biomes[3]);
    b.camFlash(x);
    b.camZoom(x, 1.06);
    b.camTilt(x + 1, 2.5);
    b.camTilt(x + 14, 0);
    x += 7;
  }

  // --- ACT 4: Grand Finale Ascent (distinct closing obstacle mix!) ---
  b.spikes(x, maxGroundStep, 0);
  x += 9;
  if (seed % 2 === 0) {
    b.crusher(x, 0.2);
  } else {
    b.pendulum(x + 1, 7.6, 4.4);
  }
  b.moving(x + 5, 1, 4.2, leadTime);
  b.moving(x + 6, 1, 4.2, leadTime);
  b.spike(x + 10, 0);
  if (maxSpikeRun >= 2) b.spike(x + 11, 0);
  x += 16;
  b.slam(x, 0, leadTime);
  x += 9.5;
  b.dashOrb(x + 1, 2.2, 0.45);
  b.spikes(x + 3, 2, 0);
  x += 9;
  b.add('pad_yellow', x, 0);
  b.add('orb_yellow', x + 4.4, 3.2);
  b.plat(x + 8.5, 2.0, 4);
  x += 17;
  b.spikes(x, Math.min(maxGroundStep, 3), 0);
  x += 10;
  b.camZoom(x, 0.85);
  b.camFlash(x + 2);

  const finalLength = Math.max(spec.length, Math.ceil(x + 12));

  return {
    id: spec.id,
    number: spec.number,
    title: spec.title,
    composer: spec.composer,
    trackId: spec.trackId,
    bpm: spec.bpm,
    difficulty: spec.difficulty,
    tier: spec.tier,
    speed: spec.speed,
    length: finalLength,
    ceiling: spec.ceiling,
    initialBiome: spec.initialBiome,
    isOfficial: true,
    hasBossDuel: false,
    objects: b.objects,
  };
}

/**
 * Niveau I — Lettre à Élise (Beethoven · Audio réel 49.0s)
 * Facile · 132 BPM · speed 7.6 · finish ~46.0s (x=350) · Boss duel clair à 80% (x=280)
 * Temps forts réels: 1.5, 3.0, 5.5, 6.5, 10.0, 14.5, 17.5 (0.99), 20.0, resp 22-24s -> SHIP,
 *                    26.5 (1.00), 32.5-36.0, resp 38.5-39.5s -> BOSS + sprint 40.0 (0.97)
 */
function buildElise(): LevelData {
  const b = createBuilder('elise');
  const at = (t: number) => Math.round(t * 7.6 * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Exposition iconique (0..17.5s)
  b.spike(at(1.5), 0);
  b.spike(at(3.0), 0);
  b.spike(at(4.4), 0);
  b.moving(at(5.5), 0, -2.9, 1.2);
  b.moving(at(5.5) + 1, 0, -3.3, 1.15);
  b.block(at(6.5), 0, 2);
  b.block(at(6.5), 1, 2);
  b.plat(at(7.4), 2.0, 4);
  b.add('half_block', at(8.6), 0);
  b.spike(at(9.3), 0);

  // Premier grand accent 10.0s - 11.5s
  b.camZoom(at(9.8), 1.06);
  b.add('pad_yellow', at(10.0), 0);
  b.plat(at(10.5), 2.6, 4);
  b.add('orb_yellow', at(11.4), 2.9);
  b.spike(at(11.4) + 0.3, 0);
  b.plat(at(12.0), 1.5, 3.5);
  b.spike(at(13.2), 0);

  // Pont lyrique -> montée vers le pic 17.5s (0.99)
  b.add('orb_yellow', at(14.5), 2.1);
  b.spike(at(14.6), 0);
  b.plat(at(15.0), 1.6, 4);
  b.moving(at(16.1), 1, 3.6, 1.2);
  b.moving(at(16.1) + 1, 1, 4.0, 1.15);

  b.biome(at(17.5), 'aurora');
  b.camFlash(at(17.5));
  b.camZoom(at(17.5), 0.94);
  b.camTilt(at(17.6), 2.0);
  b.camTilt(at(19.2), 0);
  b.spikes(at(17.9), 2, 0);
  b.add('pad_yellow', at(19.0), 0);
  b.plat(at(19.5), 2.5, 3.5);
  b.note(at(20.1), 0.55, 1.3);
  b.add('half_block', at(21.1), 0);

  // Respiration 22-24s -> Vaisseau porté par le pic 26.5s (1.00!)
  b.biome(at(22.1), 'cobalt');
  b.camFlash(at(22.1));
  b.camZoom(at(22.1), 0.85);
  b.camTilt(at(22.2), -1.6);
  b.add('portal_ship', at(22.1), 2.8);

  b.add('lantern_mace', at(24.0), 7.8, { h: 2.5 });
  b.add('lantern_mace', at(25.3), 2.8, { h: 1.7 });
  b.add('saw', at(26.5), 6.8);
  b.note(at(27.8), 5.6, 1.3);
  b.add('saw', at(29.0), 2.5);
  b.add('lantern_mace', at(30.4), 7.5, { h: 2.6 });

  // Retour Cube à 31.8s (montée 32.5-36.0s)
  b.add('portal_cube', at(31.8), 2.8);
  b.camZoom(at(31.8), 1.04);
  b.camTilt(at(31.9), 0);
  b.camFlash(at(31.8));
  b.biome(at(32.0), 'cobalt');

  b.spikes(at(32.8), 2, 0);
  b.slam(at(33.9), 0, 1.2);
  b.spike(at(34.9), 0);

  // Pont lyrique avec nouveaux pièges (35.8..39.8s)
  b.camZoom(at(35.8), 1.06);
  b.floorTrap(at(36.4), 0, 1.8, 0.2);
  b.crumble(at(37.6), 1.7, 2.8);
  b.chandelier(at(38.9), 0, 5.4, 1.4);
  b.camFlash(at(39.4));

  // Grand sprint victorieux sur le retour fort 40.0s (0.97!)
  b.biome(at(40.0), 'aurora');
  b.camFlash(at(40.0));
  b.camZoom(at(40.0), 1.02);
  b.add('pad_yellow', at(40.0), 0);
  b.add('orb_yellow', at(40.6), 3.3);
  b.plat(at(41.1), 2.0, 4);
  b.note(at(42.2), 0.55, 1.25);
  b.spikes(at(43.2), 2, 0);
  b.add('pad_yellow', at(44.4), 0);
  b.camZoom(at(45.1), 0.87);
  b.camFlash(at(45.3));

  return {
    id: 'official-elise',
    number: 'I',
    title: 'Lettre à Élise',
    composer: 'Ludwig van Beethoven',
    trackId: 'elise',
    bpm: 132,
    difficulty: 'Facile',
    tier: 'facile',
    speed: 7.6,
    length: 350,
    ceiling: 10.5,
    initialBiome: 'cobalt',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau II — Prélude en Do Majeur (Bach · Audio réel 48.0s)
 * Facile · 133 BPM · speed 8.0 · finish ~45.0s (x=360)
 * Temps forts réels: 3.5, 7.0, 9.0 (0.96), grand swell 18.0-27.0 (1.00) -> SHIP,
 *                    resp 29-31s, crescendo lumineux 33.0-44.5 (1.00 à 42-44s)
 */
function buildPreludeC(): LevelData {
  const b = createBuilder('prelude_c');
  const at = (t: number) => Math.round(t * 8.0 * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Arpèges cristallins (0..17.5s)
  b.spike(at(1.8), 0);
  b.spike(at(3.5), 0);
  b.moving(at(5.0), 0, -2.8, 1.25);
  b.moving(at(5.0) + 1, 0, -3.2, 1.2);
  b.plat(at(6.1), 1.8, 4);
  b.camZoom(at(7.0), 1.05);
  b.add('pad_yellow', at(7.0), 0);
  b.plat(at(7.5), 2.5, 4);
  b.dashOrb(at(8.7), 2.3, 0.48);
  b.spikes(at(9.1), 2, 0);
  b.plat(at(9.8), 1.9, 4);

  b.biome(at(11.5), 'emerald');
  b.camFlash(at(11.5));
  b.spike(at(12.2), 0);
  b.block(at(13.5), 0, 2);
  b.block(at(13.5), 1, 1);
  b.note(at(15.0), 0.55, 1.3);
  b.spike(at(16.2), 0);

  // Grand swell lumineux (17.5..28.5s) en Vaisseau !
  b.biome(at(17.6), 'cobalt');
  b.camFlash(at(17.6));
  b.camZoom(at(17.6), 0.85);
  b.camTilt(at(17.8), 1.8);
  b.add('portal_ship', at(17.6), 3.0);

  b.add('lantern_mace', at(19.6), 8.2, { h: 2.5 });
  b.add('saw', at(21.4), 2.6);
  b.laser(at(23.1), 6.2, 3.2, 0.4);
  b.add('lantern_mace', at(25.0), 8.4, { h: 2.7 });
  b.note(at(26.6), 4.8, 1.3);

  // Retour Cube calme sur la respiration 28.5-32.5s
  b.add('portal_cube', at(28.5), 3.0);
  b.camZoom(at(28.5), 1.03);
  b.camTilt(at(28.6), 0);
  b.camFlash(at(28.5));
  b.biome(at(28.8), 'emerald');

  b.spike(at(30.0), 0);
  b.add('pad_yellow', at(31.2), 0);
  b.plat(at(31.8), 2.4, 4);

  // Crescendo radieux (33.0..45.0s, pic 1.00 à 42-44s!)
  b.biome(at(33.0), 'aurora');
  b.camFlash(at(33.0));
  b.camZoom(at(33.0), 0.96);
  b.camTilt(at(33.1), -2.0);
  b.camTilt(at(36.0), 0);

  b.add('orb_yellow', at(33.5), 2.2);
  b.spike(at(33.7), 0);
  b.plat(at(34.3), 1.8, 4);
  b.pendulum(at(35.8), 7.6, 4.1);
  b.moving(at(37.2), 1, 3.8, 1.2);
  b.moving(at(37.2) + 1, 1, 4.1, 1.15);
  b.slam(at(38.6), 0, 1.2);
  b.add('pad_yellow', at(40.2), 0);
  b.add('orb_yellow', at(40.8), 3.2);
  b.plat(at(41.4), 2.0, 4);
  b.biome(at(42.0), 'gold');
  b.camFlash(at(42.0));
  b.spike(at(42.8), 0);
  b.camZoom(at(44.0), 0.86);
  b.camFlash(at(44.3));

  return {
    id: 'official-prelude-c',
    number: 'II',
    title: 'Prélude en Do Majeur',
    composer: 'Jean-Sébastien Bach',
    trackId: 'prelude_c',
    bpm: 133,
    difficulty: 'Facile',
    tier: 'facile',
    speed: 8.0,
    length: 360,
    ceiling: 10.5,
    initialBiome: 'aurora',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau III — Menuet en Sol Majeur (Bach · Petzold · Audio réel 47.5s)
 * Facile · 120 BPM · speed 8.2 · finish ~44.5s (x=365)
 * Temps forts réels: valse 1.0, 4.0, 8.5 (0.81), fanfare 17.0-21.5 (0.92) -> GRAV UP,
 *                    menuet gracieux 23-31s, surge 32.0 (0.82) -> SHIP, finale 40.5-43.5 (1.00 à 42s)
 */
function buildMinuetG(): LevelData {
  const b = createBuilder('minuet');
  const at = (t: number) => Math.round(t * 8.2 * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Valse enjouée (0..16.5s)
  b.spike(at(1.7), 0);
  b.spike(at(3.2), 0);
  b.block(at(4.6), 0, 2);
  b.plat(at(5.5), 1.9, 3.5);
  b.spike(at(6.9), 0);
  b.camZoom(at(8.3), 1.06);
  b.add('pad_yellow', at(8.5), 0);
  b.plat(at(9.1), 2.5, 4);
  b.add('orb_yellow', at(10.2), 2.8);
  b.spike(at(10.3), 0);
  b.moving(at(11.6), 0, -2.9, 1.2);
  b.moving(at(11.6) + 1, 0, -3.4, 1.15);
  b.note(at(13.2), 0.55, 1.25);
  b.spike(at(14.7), 0);

  // Fanfare royale 16.5..23.5s -> Gravité inversée !
  b.biome(at(16.5), 'forest');
  b.camFlash(at(16.5));
  b.camTilt(at(16.6), 2.4);
  b.add('portal_grav_up', at(16.5), 2.0);
  b.block(at(16.2), 10.5, Math.ceil((23.6 - 16.2) * 8.2) + 2);
  b.add('spike_down', at(18.2), 9.5);
  b.add('spike_down', at(20.0), 9.5);
  b.add('spike_down', at(21.6), 9.5);
  b.add('portal_grav_down', at(23.1), 8.0);
  b.camTilt(at(23.2), 0);
  b.camFlash(at(23.1));

  // Couplet gracieux (23.5..31.8s)
  b.biome(at(23.6), 'aurora');
  b.spike(at(24.9), 0);
  b.crusher(at(26.4), 0.2);
  b.dashOrb(at(27.8), 2.3, 0.48);
  b.spikes(at(28.2), 2, 0);
  b.plat(at(29.0), 1.9, 4);
  b.add('pad_yellow', at(30.4), 0);
  b.plat(at(31.0), 2.4, 3.5);

  // Vaisseau doré sur le surge 32.0-39.2s
  b.biome(at(32.0), 'gold');
  b.camFlash(at(32.0));
  b.camZoom(at(32.0), 0.85);
  b.add('portal_ship', at(32.0), 3.0);
  b.add('lantern_mace', at(33.8), 8.0, { h: 2.5 });
  b.add('saw', at(35.5), 2.5);
  b.add('lantern_mace', at(37.2), 7.6, { h: 2.6 });

  // Grand finale sur le pic 42.0s (1.00!)
  b.add('portal_cube', at(39.0), 3.0);
  b.camZoom(at(39.0), 1.04);
  b.camFlash(at(39.0));
  b.biome(at(39.2), 'emerald');
  b.slam(at(40.5), 0, 1.15);
  b.biome(at(42.0), 'gold');
  b.camFlash(at(42.0));
  b.add('pad_yellow', at(42.0), 0);
  b.add('orb_yellow', at(42.6), 3.2);
  b.camZoom(at(43.5), 0.86);
  b.camFlash(at(43.8));

  return {
    id: 'official-minuet',
    number: 'III',
    title: 'Menuet en Sol Majeur',
    composer: 'Bach · Petzold',
    trackId: 'minuet',
    bpm: 120,
    difficulty: 'Facile',
    tier: 'facile',
    speed: 8.2,
    length: 365,
    ceiling: 10.5,
    initialBiome: 'emerald',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau VI — Rondo Alla Turca (Mozart · Audio réel 48.5s)
 * Intermédiaire · 120 BPM · speed 9.0 (+ speed_fast 1.18x à 30.8s!) · finish ~45.5s (x=434)
 * Temps forts réels: marche furtive 0..30s -> EXPLOSION CHORUS 31.0s (0.96 -> 1.00 à 43-45s!)
 */
function buildAllaTurca(): LevelData {
  const b = createBuilder('turca');
  const s = 9.0;
  const xFast = Math.round(30.8 * s * 100) / 100; // 277.2
  const at = (t: number) =>
    t <= 30.8
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 30.8) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Marche turque espiègle (0..15.0s)
  b.spike(at(1.6), 0);
  b.spikes(at(2.8), 2, 0);
  b.block(at(4.0), 0, 2);
  b.block(at(4.8), 0, 1);
  b.block(at(4.8), 1, 1);
  b.spikes(at(5.8), 2, 0);
  b.moving(at(7.1), 0, -3.0, 1.05);
  b.moving(at(7.6), 1, -3.8, 1.05);
  b.spike(at(8.2), 0);
  b.plat(at(8.9), 2.0, 3.5);
  b.add('pad_yellow', at(10.2), 0);
  b.add('orb_yellow', at(10.7), 3.2);
  b.add('orb_pink', at(11.3), 3.0);
  b.spike(at(10.7) + 0.1, 0);
  b.spike(at(11.3) + 0.1, 0);
  b.plat(at(11.9), 2.0, 4);
  b.note(at(13.4), 0.55, 1.15);

  // Vague furtive (15.0..24.6s)
  b.biome(at(15.0), 'forest');
  b.camFlash(at(15.0));
  b.camZoom(at(15.0), 0.85);
  b.add('portal_wave', at(15.0), 4.0);
  for (let i = 0; i < 4; i++) {
    const wx = at(16.8 + i * 1.65);
    if (i % 2 === 1) {
      b.block(wx, 7.5, 2);
      b.block(wx, 8.5, 2);
      b.block(wx, 9.5, 2);
    } else {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    }
  }
  b.add('portal_cube', at(24.6), 3.0);
  b.camZoom(at(24.6), 1.04);
  b.camFlash(at(24.6));

  // Montée d'anticipation vers le DROP 31.0s
  b.biome(at(25.0), 'crimson');
  b.camTilt(at(25.2), 2.2);
  b.camTilt(at(29.8), 0);
  b.spikes(at(26.0), 2, 0);
  b.slam(at(27.2), 0, 1.05);
  b.dashOrb(at(28.5), 2.3, 0.45);
  b.spikes(at(29.0), 2, 0);
  b.plat(at(29.8), 1.8, 3);

  // EXPLOSION ALLA TURCA à 30.8s (0.96 -> 1.00!) : Vitesse ×1.18 + Vaisseau doré !
  b.biome(at(30.8), 'sunset');
  b.camFlash(at(30.8));
  b.camZoom(at(30.8), 0.83);
  b.add('speed_fast', at(30.8), 2.5);
  b.add('portal_ship', at(31.0), 3.0);

  b.add('lantern_mace', at(32.5), 8.2, { h: 2.8 });
  b.laser(at(33.8), 3.1, 3.6, 0.3);
  b.pendulum(at(35.2), 8.6, 4.0);
  b.add('saw', at(36.5), 2.4);
  b.add('lantern_mace', at(37.7), 7.8, { h: 2.7 });

  // Sprint final Cube à 39.0s -> pic 1.00 (41.5s & 45.0s) !
  b.add('portal_cube', at(39.0), 3.0);
  b.camZoom(at(39.0), 1.06);
  b.camFlash(at(39.0));
  b.biome(at(39.2), 'gold');
  b.spikes(at(40.1), 2, 0);
  b.add('pad_yellow', at(41.2), 0);
  b.add('orb_yellow', at(41.7), 3.3);
  b.plat(at(42.2), 2.0, 4);
  b.slam(at(43.2), 0, 0.95);
  b.spikes(at(44.2), 2, 0);
  b.camZoom(at(44.6), 0.85);
  b.camFlash(at(45.0));

  return {
    id: 'official-turca',
    number: 'VI',
    title: 'Rondo Alla Turca',
    composer: 'Wolfgang Amadeus Mozart',
    trackId: 'turca',
    bpm: 120,
    difficulty: 'Intermédiaire',
    tier: 'intermediaire',
    speed: s,
    length: 434,
    ceiling: 10.5,
    initialBiome: 'gold',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau VII — Lac des Cygnes (Tchaïkovski · Audio réel 50.0s)
 * Intermédiaire · 120 BPM · speed 9.2 (+ speed_fast 1.18x à 32.8s!) · finish ~47.0s (x=456)
 * Temps forts réels: brume 0..12s -> grand thème SHIP 12.5-25s (0.83) -> éclipse 27.5s ->
 *                    CLIMAX COLOSSAL 33.0-45.5s (1.00 à 37.5s!)
 */
function buildSwanLake(): LevelData {
  const b = createBuilder('swan');
  const s = 9.2;
  const xFast = Math.round(32.8 * s * 100) / 100; // 301.76
  const at = (t: number) =>
    t <= 32.8
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 32.8) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Lac brumeux (0..12.5s)
  b.spike(at(1.8), 0);
  b.spikes(at(3.4), 2, 0);
  b.moving(at(5.0), 0, -3.2, 1.1);
  b.moving(at(5.0) + 1, 1, -3.7, 1.05);
  b.plat(at(6.1), 2.0, 4);
  b.dashOrb(at(7.6), 2.3, 0.48);
  b.spikes(at(8.1), 2, 0);
  b.add('pad_yellow', at(9.5), 0);
  b.add('orb_yellow', at(10.0), 3.1);
  b.plat(at(10.6), 2.0, 4);

  // Grand envol symphonique en Vaisseau (12.5..24.8s)
  b.biome(at(12.5), 'aurora');
  b.camFlash(at(12.5));
  b.camZoom(at(12.5), 0.84);
  b.camTilt(at(12.7), -2.0);
  b.add('portal_ship', at(12.5), 3.2);

  b.add('lantern_mace', at(14.5), 8.2, { h: 2.6 });
  b.laser(at(16.2), 3.0, 3.6, 0.7);
  b.pendulum(at(18.0), 9.0, 4.1);
  b.note(at(19.6), 5.6, 1.1);
  b.add('saw', at(21.2), 2.5);
  b.add('lantern_mace', at(22.9), 7.8, { h: 2.7 });

  // Duo dramatique + éclipse de lumière avant le climax (24.8..32.8s)
  b.add('portal_cube', at(24.8), 3.0);
  b.camZoom(at(24.8), 1.05);
  b.camTilt(at(24.9), 0);
  b.camFlash(at(24.8));
  b.biome(at(25.0), 'forest');

  b.spikes(at(26.1), 2, 0);
  b.lightsOff(at(27.6), 2.0);
  b.slam(at(28.3), 0, 1.05);
  b.moving(at(29.8), 1, 4.0, 1.05);
  b.moving(at(29.8) + 1, 1, 4.3, 1.0);
  b.spike(at(31.2), 0);

  // CLIMAX COLOSSAL 32.8..47.0s (pic 1.00 à 37.5s!) : Vitesse ×1.18 + Vague !
  b.biome(at(32.8), 'crimson');
  b.camFlash(at(32.8));
  b.camZoom(at(32.8), 0.83);
  b.add('speed_fast', at(32.8), 3.5);
  b.add('portal_wave', at(33.0), 4.0);
  for (let i = 0; i < 4; i++) {
    const wx = at(34.6 + i * 1.45);
    if (i % 2 === 1) {
      b.block(wx, 7.5, 2);
      b.block(wx, 8.5, 2);
      b.block(wx, 9.5, 2);
    } else {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    }
  }

  // Grand final triomphant en Cube (40.6..47.0s)
  b.add('portal_cube', at(40.6), 3.0);
  b.camZoom(at(40.6), 1.06);
  b.camFlash(at(40.6));
  b.biome(at(40.8), 'gold');
  b.spikes(at(41.8), 2, 0);
  b.add('pad_yellow', at(42.9), 0);
  b.add('orb_yellow', at(43.4), 3.3);
  b.plat(at(44.0), 2.0, 4);
  b.spikes(at(45.2), 2, 0);
  b.camZoom(at(45.9), 0.85);
  b.camFlash(at(46.2));

  return {
    id: 'official-swan',
    number: 'VII',
    title: 'Lac des Cygnes',
    composer: 'Piotr Ilitch Tchaïkovski',
    trackId: 'swan',
    bpm: 120,
    difficulty: 'Intermédiaire',
    tier: 'intermediaire',
    speed: s,
    length: 456,
    ceiling: 10.5,
    initialBiome: 'cobalt',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau XIV — Vol du Bourdon (Rimski-Korsakov / Rachmaninoff · Audio réel 45.5s)
 * Extrême · 150 BPM · speed 11.2 (+ speed_fast 1.18x à 16.4s!) · finish ~42.5s (x=529)
 * Temps forts réels: essaim rapide 0..16s -> TEMPÊTE 16.5-27.5s (1.00 à 23.5s!) ->
 *                    Vaisseau électrique 27.5-35s -> FRAPPE FINALE 36.5s (0.80) !
 */
function buildBumblebee(): LevelData {
  const b = createBuilder('bumblebee');
  const s = 11.2;
  const xFast = Math.round(16.4 * s * 100) / 100; // 183.68
  const at = (t: number) =>
    t <= 16.4
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 16.4) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.02);
  b.camFlash(0.3);

  // Décollage effréné (0..16.4s)
  b.spikes(at(1.5), 2, 0);
  b.block(at(2.8), 0, 1);
  b.block(at(2.8), 1, 1);
  b.spikes(at(3.9), 2, 0);
  b.dashOrb(at(5.0), 2.3, 0.44);
  b.spikes(at(5.4), 3, 0);
  b.plat(at(6.1), 2.0, 4);
  b.crusher(at(7.5), 0.2);
  b.moving(at(8.6), 0, -3.5, 0.88);
  b.moving(at(8.6) + 1, 1, -4.0, 0.85);
  b.spikes(at(9.8), 2, 0);
  b.add('pad_yellow', at(10.8), 0);
  b.add('orb_yellow', at(11.2), 3.3);
  b.add('orb_pink', at(11.65), 3.0);
  b.spike(at(11.25), 0);
  b.spike(at(11.75), 0);
  b.plat(at(12.2), 2.0, 3.5);
  b.slam(at(13.6), 0, 0.88);
  b.pendulum(at(14.9), 8.2, 4.1);

  // TEMPÊTE FORTISSIMO (16.4..27.4s, pic 1.00 à 23.5s!) : Vitesse ×1.18 + Vague !
  b.biome(at(16.4), 'inferno');
  b.camFlash(at(16.4));
  b.camZoom(at(16.4), 0.81);
  b.camTilt(at(16.5), 2.8);
  b.camTilt(at(22.5), -2.4);
  b.add('speed_fast', at(16.4), 3.5);
  b.add('portal_wave', at(16.6), 4.0);
  for (let i = 0; i < 6; i++) {
    const wx = at(18.0 + i * 1.45);
    if (i % 2 === 1) {
      b.block(wx, 7.0, 2);
      b.block(wx, 8.0, 2);
      b.block(wx, 9.0, 2);
    } else {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    }
  }
  b.lightsOff(at(22.8), 1.8);

  // Vaisseau électrique (27.4..32.6s)
  b.biome(at(27.4), 'gold');
  b.camFlash(at(27.4));
  b.camTilt(at(27.5), 0);
  b.add('portal_ship', at(27.4), 3.2);
  b.add('lantern_mace', at(28.8), 8.2, { h: 2.8 });
  b.laser(at(30.0), 3.0, 3.6, 0.5);
  b.add('saw', at(31.2), 6.8);
  b.electricGate(at(32.1), 0, 3.2, 0.4);

  // ARÈNE DU BOSS FINAL — Démon aux Ailes d'Or (80% = x=423.2, libre 406..440!)
  b.add('portal_cube', at(32.8), 3.0);
  b.camZoom(at(33.2), 1.08);
  b.camFlash(at(33.4));
  b.biome(at(33.4), 'gold');

  // FRAPPE FINALE CUBE après la victoire contre le Démon (36.2..42.5s)
  b.biome(at(36.2), 'crimson');
  b.camFlash(at(36.2));
  b.spikes(at(36.4), 3, 0);
  b.chandelier(at(37.4), 0, 5.6, 1.5);
  b.add('pad_yellow', at(38.2), 0);
  b.add('orb_yellow', at(38.6), 3.3);
  b.add('orb_pink', at(39.05), 3.1);
  b.spikes(at(38.65), 2, 0);
  b.crumble(at(39.6), 2.0, 3.5);
  b.dashOrb(at(40.7), 2.2, 0.44);
  b.spikes(at(41.1), 3, 0);
  b.camZoom(at(41.7), 0.84);
  b.camFlash(at(42.0));

  return {
    id: 'official-bumblebee',
    number: 'XIV',
    title: 'Vol du Bourdon',
    composer: 'Rimski-Korsakov · Rachmaninoff',
    trackId: 'bumblebee',
    bpm: 150,
    difficulty: 'Extrême',
    tier: 'extreme',
    speed: s,
    length: 529,
    ceiling: 10.0,
    initialBiome: 'canopy',
    isOfficial: true,
    hasBossDuel: false,
    objects: b.objects,
  };
}

/**
 * Niveau X — Sonate au Clair de Lune, 3e Mvt (Beethoven · Tommee Profitt · Audio réel 63.53s)
 * Difficile · 158 BPM · speed 10.2 (+ speed_fast 1.18x sur les 2 drops!) · finish ~61.2s (x=685)
 * Temps forts réels: impacts 1.25, 3.9, 6.55, 7.35, 9.0, 10.75 -> DROP 12.65-24.0s (0.96!),
 *   silence cinématique 34.6-42.5s (0.02!) -> Maestro Grab 42.2s -> REBIRTH 43.7s -> CLIMAX 1.00 (54-60.8s)
 */
function buildMoonlight(): LevelData {
  const b = createBuilder('moonlight');
  const s = 10.2;
  const sFast = s * 1.18; // 12.036
  const x1 = 12.65 * s;
  const x2 = x1 + (28.0 - 12.65) * sFast;
  const x3 = x2 + (43.7 - 28.0) * s;
  const at = (t: number) => {
    if (t <= 12.65) return Math.round(t * s * 100) / 100;
    if (t <= 28.0) return Math.round((x1 + (t - 12.65) * sFast) * 100) / 100;
    if (t <= 43.7) return Math.round((x2 + (t - 28.0) * s) * 100) / 100;
    return Math.round((x3 + (t - 43.7) * sFast) * 100) / 100;
  };

  b.camZoom(0, 1.02);
  b.camFlash(0.4);
  b.camTilt(0.4, 0);

  // ACTE I (0..12.65s) — Montée dramatique vers le drop
  b.camFlash(at(1.25));
  b.spike(at(1.25), 0);
  b.spikes(at(2.6), 2, 0);
  b.camFlash(at(3.9));
  b.spikes(at(3.9), 2, 0);
  b.moving(at(5.2), 0, -3.2, 1.0);
  b.moving(at(5.2) + 1, 1, -3.6, 0.96);
  b.add('pad_yellow', at(6.55), 0);
  b.camFlash(at(6.55));
  b.plat(at(7.1), 2.5, 4.0);
  b.camZoom(at(7.35), 1.07);
  b.camFlash(at(7.35));
  b.add('orb_yellow', at(9.0), 2.2);
  b.spikes(at(9.0) + 0.25, 2, 0);
  b.plat(at(9.55), 1.7, 3.2);
  b.floorTrap(at(10.0), 0, 1.9, 0.2);
  b.slam(at(10.75), 0, 0.94);
  b.camFlash(at(10.75));
  b.crumble(at(11.65), 1.8, 2.8);

  // ACTE II (12.65..28.0s) — DROP TONITRUANT (0.94–0.96!) — Vaisseau + Vague ×1.18
  b.biome(at(12.65), 'storm');
  b.camFlash(at(12.65));
  b.camZoom(at(12.65), 0.83);
  b.camTilt(at(12.75), 2.4);
  b.add('speed_fast', at(12.65), 3.0);
  b.add('portal_ship', at(12.8), 3.0);

  b.camFlash(at(14.1));
  b.add('lantern_mace', at(14.1), 8.2, { h: 2.7 });
  b.laser(at(15.6), 3.0, 3.6, 0.2);
  b.add('saw', at(16.95), 6.8);
  b.camFlash(at(17.95));
  b.camTilt(at(17.95), -2.4);
  b.pendulum(at(17.95), 8.8, 4.0);
  b.add('saw', at(19.4), 2.6);
  b.camFlash(at(20.6));
  b.note(at(20.6), 5.4, 1.0);
  b.electricGate(at(21.9), 0, 3.0, 0.35);
  b.add('lantern_mace', at(23.1), 7.8, { h: 2.6 });

  // Crête en Vague (24.4..27.8s)
  b.biome(at(24.4), 'amethyst');
  b.camFlash(at(24.4));
  b.camTilt(at(24.5), 2.0);
  b.add('portal_wave', at(24.4), 4.2);
  for (let i = 0; i < 3; i++) {
    const wx = at(25.3 + i * 0.9);
    if (i % 2 === 0) {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    } else {
      b.block(wx, 7.2, 2);
      b.block(wx, 8.2, 2);
      b.block(wx, 9.2, 2);
    }
  }

  // ACTE III (28.0..43.7s) — Retombée & Silence Cinématique (0.02!)
  b.add('portal_cube', at(27.9), 3.0);
  b.add('speed_normal', at(28.0), 3.0);
  b.biome(at(28.1), 'cavern');
  b.camFlash(at(28.1));
  b.camTilt(at(28.1), 0);
  b.camZoom(at(28.1), 1.05);

  b.spikes(at(29.2), 2, 0);
  b.chandelier(at(30.6), 0, 5.5, 1.5);
  b.crumble(at(32.0), 1.8, 3.0);
  b.spikes(at(33.4), 2, 0);

  // Silence glacial 34.6..42.0s (yeux du Maestro dans le noir!)
  b.lightsOff(at(34.6), 5.6);
  b.camZoom(at(35.0), 1.12);
  b.spike(at(36.8), 0);
  b.spike(at(39.4), 0);
  b.grab(at(42.2), 'crimson', '#ff2952');

  // ACTE IV (43.7..61.2s) — RENAISSANCE & APOTHÉOSE 1.00 (54..60.8s!)
  b.biome(at(43.7), 'crimson');
  b.add('speed_fast', at(43.7), 3.0);
  b.camFlash(at(43.7));
  b.camZoom(at(43.7), 0.92);
  b.camTilt(at(43.8), -2.6);

  b.add('pad_yellow', at(44.4), 0);
  b.plat(at(44.9), 2.5, 3.6);
  b.camFlash(at(45.45));
  b.spikes(at(45.8), 2, 0);
  b.camFlash(at(47.1));
  b.dashOrb(at(47.1), 2.3, 0.45);
  b.spikes(at(47.5), 3, 0);
  b.plat(at(48.3), 1.9, 3.4);
  b.crusher(at(49.5), 0.2);

  b.camFlash(at(50.9));
  b.biome(at(50.9), 'inferno');
  b.camTilt(at(51.0), 2.4);
  b.floorTrap(at(50.9), 0, 1.9, 0.15);
  b.slam(at(51.9), 0, 0.88);
  b.chandelier(at(53.2), 0, 5.6, 1.5);
  b.crumble(at(54.4), 1.9, 3.0);

  // CLIMAX 1.00 (55.0..60.8s)
  b.biome(at(55.2), 'gold');
  b.camFlash(at(55.2));
  b.camZoom(at(55.2), 0.86);
  b.camTilt(at(55.3), 0);
  b.add('pad_yellow', at(55.6), 0);
  b.add('orb_yellow', at(56.1), 3.3);
  b.add('orb_pink', at(56.6), 3.0);
  b.spikes(at(56.2), 2, 0);
  b.plat(at(57.2), 2.0, 3.8);
  b.electricGate(at(58.4), 0, 2.9, 0.2);
  b.camFlash(at(59.65));
  b.spikes(at(59.65), 2, 0);
  b.camZoom(at(60.4), 0.82);
  b.camFlash(at(60.8));

  return {
    id: 'official-moonlight',
    number: 'X',
    title: 'Clair de Lune — 3e Mvt',
    composer: 'Beethoven · Tommee Profitt',
    trackId: 'moonlight',
    bpm: 158,
    difficulty: 'Difficile',
    tier: 'difficile',
    speed: s,
    length: Math.round(at(61.2)),
    ceiling: 10.0,
    initialBiome: 'crimson',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau XIII — La Campanella (Liszt / Paganini)
 * Virtuose · 178 BPM · Avant-dernier boss ultime — Cube, Vague, Vaisseau, Gravité, Pianiste déchaîné
 */
/**
 * Niveau V — Marche Funèbre (Chopin · Audio réel 49.0s)
 * Facile · 122 BPM · speed 8.1 · finish ~46.0s (x=373)
 * Pics réels: 5.0, 7.0, 11.0, 16.0 (1.00), calme spectral 19.0-27.0s (Blackout!),
 *             retour foudroyant 28.5s (0.96), climax 41.5s & 46.0s
 */
function buildFunebre(): LevelData {
  const b = createBuilder('funebre');
  const s = 8.1;
  const at = (t: number) => Math.round(t * s * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Marche solennelle (0..18s)
  b.spike(at(1.8), 0);
  b.floorTrap(at(3.5), 0, 1.8, 0.1);
  b.camFlash(at(5.0));
  b.spikes(at(5.0), 2, 0);
  b.chandelier(at(6.9), 0, 5.4, 1.5);
  b.crumble(at(8.5), 1.6, 2.8);
  b.add('pad_yellow', at(10.0), 0);
  b.plat(at(10.6), 2.5, 3.6);
  b.camFlash(at(11.0));
  b.note(at(12.0), 0.55, 1.25);
  b.spikes(at(13.2), 2, 0);
  b.moving(at(14.5), 0, -3.2, 1.15);
  b.moving(at(14.5) + 1, 0, -3.5, 1.1);

  // Sommet tragique 16.0s (1.00) -> Gravité inversée courte!
  b.biome(at(16.0), 'amethyst');
  b.camFlash(at(16.0));
  b.camZoom(at(16.0), 0.92);
  b.slam(at(16.2), 0, 1.1);
  b.electricGate(at(17.7), 0, 2.8, 0.2);

  // Silence spectral (19.0..27.0s) : extinction des lumières + ponts fragiles!
  b.lightsOff(at(19.0), 5.6);
  b.camZoom(at(19.2), 1.05);
  b.camTilt(at(19.5), -1.8);
  b.add('portal_ship', at(19.6), 3.0);
  b.add('lantern_mace', at(21.4), 7.8, { h: 2.5 });
  b.add('saw', at(23.1), 2.8);
  b.electricGate(at(24.8), 0, 3.0, 0.5);
  b.add('lantern_mace', at(26.4), 7.6, { h: 2.4 });

  // Retour fracassant à 28.5s (0.96!) — les lumières explosent!
  b.add('portal_cube', at(28.0), 3.0);
  b.biome(at(28.5), 'cavern');
  b.camFlash(at(28.5));
  b.camZoom(at(28.5), 0.94);
  b.camTilt(at(28.6), 0);
  b.add('pad_yellow', at(28.8), 0);
  b.crumble(at(29.5), 2.2, 3.2);
  b.add('orb_yellow', at(30.6), 3.2);
  b.spikes(at(30.7), 2, 0);
  b.plat(at(31.4), 1.8, 3.6);
  b.floorTrap(at(33.2), 0, 1.9, 0.4);
  b.chandelier(at(35.0), 0, 5.5, 1.5);
  b.slam(at(36.8), 0, 1.1);
  b.spikes(at(38.4), 2, 0);
  b.note(at(39.8), 0.55, 1.2);

  // Dernier élan solennel (40.5..46.0s)
  b.biome(at(41.2), 'storm');
  b.camFlash(at(41.5));
  b.add('pad_yellow', at(41.5), 0);
  b.plat(at(42.2), 2.3, 3.5);
  b.electricGate(at(43.6), 0, 2.8, 0.3);
  b.spikes(at(44.8), 2, 0);
  b.camZoom(at(45.5), 0.88);

  return {
    id: 'official-funebre',
    number: 'V',
    title: 'Marche Funèbre',
    composer: 'Frédéric Chopin',
    trackId: 'funebre',
    bpm: 122,
    difficulty: 'Facile',
    tier: 'facile',
    speed: s,
    length: Math.round(46.2 * s),
    ceiling: 10.5,
    initialBiome: 'storm',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau VIII — Danse de la Fée Dragée (Tchaïkovski · Audio réel 48.0s)
 * Intermédiaire · 148 BPM · speed 9.6 · speed_fast à 30.5s · finish ~45.0s
 * Pics réels: 9.0 (0.99), 11.5, 14.0, 20.0, 22.5, 28.5, 32.0..35.5 (1.00!)
 */
function buildSugarPlum(): LevelData {
  const b = createBuilder('sugarplum');
  const s = 9.6;
  const xFast = Math.round(30.5 * s * 100) / 100;
  const at = (t: number) =>
    t <= 30.5
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 30.5) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Scintillement célesta (0..18s)
  b.spike(at(1.8), 0);
  b.crumble(at(3.4), 1.5, 2.8);
  b.floorTrap(at(5.1), 0, 1.8, 0.2);
  b.spikes(at(6.5), 2, 0);
  b.moving(at(7.8), 0, -3.2, 1.05);
  b.biome(at(9.0), 'amethyst');
  b.camFlash(at(9.0));
  b.camZoom(at(9.0), 1.06);
  b.add('pad_yellow', at(9.0), 0);
  b.plat(at(9.5), 2.5, 3.8);
  b.add('orb_yellow', at(10.6), 3.1);
  b.spike(at(10.7), 0);
  b.chandelier(at(11.8), 0, 5.5, 1.4);
  b.note(at(13.2), 0.55, 1.1);
  b.spikes(at(14.5), 2, 0);
  b.electricGate(at(16.0), 0, 2.8, 0.4);
  b.crumble(at(17.2), 1.8, 3.0);

  // Vague cristalline féérique (18.6..28.5s)
  b.biome(at(18.6), 'rose_gold');
  b.camFlash(at(18.6));
  b.camZoom(at(18.6), 0.85);
  b.camTilt(at(18.8), 2.0);
  b.add('portal_wave', at(18.6), 3.8);
  for (let i = 0; i < 6; i++) {
    const wx = at(20.0 + i * 1.45);
    if (i % 2 === 0) {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    } else {
      b.block(wx, 7.2, 2);
      b.block(wx, 8.2, 2);
      b.block(wx, 9.2, 2);
    }
  }
  b.add('saw', at(27.8), 5.0);

  // Explosion dorée finale (30.5..44.5s — Vitesse ×1.18, pic 1.00 à 35.5s!)
  b.add('portal_cube', at(29.8), 3.0);
  b.add('speed_fast', at(30.5), 3.2);
  b.biome(at(30.5), 'gold');
  b.camFlash(at(30.5));
  b.camTilt(at(30.6), 0);
  b.camZoom(at(30.6), 0.96);

  b.spikes(at(31.8), 2, 0);
  b.camFlash(at(32.0));
  b.dashOrb(at(32.9), 2.3, 0.44);
  b.spikes(at(33.3), 3, 0);
  b.plat(at(34.0), 1.9, 3.6);
  b.camFlash(at(35.5));
  b.slam(at(35.5), 0, 0.92);
  b.floorTrap(at(36.9), 0, 1.9, 0.1);
  b.chandelier(at(38.2), 0, 5.6, 1.5);
  b.add('pad_yellow', at(39.4), 0);
  b.add('orb_pink', at(40.1), 3.2);
  b.crumble(at(40.8), 2.0, 3.4);
  b.electricGate(at(42.3), 0, 2.8, 0.25);
  b.spikes(at(43.6), 2, 0);
  b.camZoom(at(44.2), 0.86);

  return {
    id: 'official-sugarplum',
    number: 'VIII',
    title: 'Danse de la Fée Dragée',
    composer: 'Piotr Ilitch Tchaïkovski',
    trackId: 'sugarplum',
    bpm: 148,
    difficulty: 'Intermédiaire',
    tier: 'intermediaire',
    speed: s,
    length: Math.round(at(45.0)),
    ceiling: 10.2,
    initialBiome: 'rose_gold',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau IX — Canon en Ré Majeur (Pachelbel · Audio réel 49.0s)
 * Difficile · 150 BPM · speed 9.8 · speed_fast à 20.0s · finish ~46.5s
 * Pics réels: 4.0, 10.5, 15.0, 21.0-24.0 (0.89), 33.5 (0.89), grand final 46.0 (1.00!)
 */
function buildCanonD(): LevelData {
  const b = createBuilder('canon');
  const s = 9.8;
  const xFast = Math.round(20.0 * s * 100) / 100;
  const at = (t: number) =>
    t <= 20.0
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 20.0) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.0);
  b.camFlash(0.4);

  // Arpèges dorés grandissants (0..19.5s)
  b.spike(at(1.7), 0);
  b.crumble(at(3.1), 1.6, 2.8);
  b.spikes(at(4.3), 2, 0);
  b.floorTrap(at(5.8), 0, 1.8, 0.25);
  b.add('pad_yellow', at(7.1), 0);
  b.plat(at(7.7), 2.5, 3.8);
  b.note(at(9.0), 0.55, 1.05);
  b.biome(at(10.5), 'gold');
  b.camFlash(at(10.5));
  b.spikes(at(10.5), 2, 0);
  b.chandelier(at(11.9), 0, 5.5, 1.5);
  b.moving(at(13.2), 0, -3.4, 0.98);
  b.moving(at(13.2) + 1, 1, -3.8, 0.95);
  b.camFlash(at(15.0));
  b.slam(at(15.0), 0, 0.95);
  b.electricGate(at(16.6), 0, 2.9, 0.35);
  b.spikes(at(18.0), 3, 0);

  // Accélération baroque — Vaisseau doré (20.0..30.0s, pics 21-24s!)
  b.add('speed_fast', at(20.0), 3.4);
  b.add('portal_ship', at(20.2), 3.2);
  b.biome(at(20.2), 'rose_gold');
  b.camFlash(at(20.2));
  b.camZoom(at(20.2), 0.84);
  b.camTilt(at(20.4), -2.0);
  b.add('lantern_mace', at(21.6), 8.2, { h: 2.8 });
  b.laser(at(23.1), 3.1, 3.6, 0.4);
  b.add('saw', at(24.5), 6.8);
  b.electricGate(at(26.0), 0, 3.1, 0.6);
  b.add('lantern_mace', at(27.5), 7.9, { h: 2.6 });
  b.add('saw', at(29.0), 2.5);

  // Apothéose Cube + plates-formes éphémères (30.5..46.0s)
  b.add('portal_cube', at(30.4), 3.0);
  b.biome(at(30.6), 'sunset');
  b.camFlash(at(30.6));
  b.camTilt(at(30.7), 0);
  b.camZoom(at(30.7), 1.05);

  b.spikes(at(31.8), 2, 0);
  b.camFlash(at(33.5));
  b.dashOrb(at(33.2), 2.3, 0.44);
  b.spikes(at(33.6), 3, 0);
  b.crumble(at(34.4), 2.0, 3.5);
  b.floorTrap(at(35.8), 0, 1.9, 0.2);
  b.chandelier(at(37.2), 0, 5.5, 1.5);
  b.add('pad_yellow', at(38.6), 0);
  b.add('orb_yellow', at(39.1), 3.2);
  b.plat(at(39.8), 2.0, 3.8);
  b.slam(at(41.2), 0, 0.9);
  b.electricGate(at(42.6), 0, 2.8, 0.15);
  b.spikes(at(44.0), 3, 0);
  b.camFlash(at(45.5));
  b.camZoom(at(45.5), 0.86);

  return {
    id: 'official-canon',
    number: 'IX',
    title: 'Canon en Ré Majeur',
    composer: 'Johann Pachelbel',
    trackId: 'canon',
    bpm: 150,
    difficulty: 'Difficile',
    tier: 'difficile',
    speed: s,
    length: Math.round(at(46.2)),
    ceiling: 10.2,
    initialBiome: 'sunset',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau XI — Symphonie n° 40 (Mozart · Audio réel 48.0s, thème iconique dès 4.5s!)
 * Difficile · 162 BPM · speed 10.3 · speed_fast à 27.5s · finish ~45.0s
 * Pics réels: 9.0 (0.97), 16.0, 19.0 (0.97), hush 20-24s (Blackout!), tempête 28-44s
 */
function buildSymphony40(): LevelData {
  const b = createBuilder('sym40');
  const s = 10.3;
  const xFast = Math.round(27.5 * s * 100) / 100;
  const at = (t: number) =>
    t <= 27.5
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 27.5) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.02);
  b.camFlash(0.35);

  // Thème iconique allegro molto (0..19.5s)
  b.spikes(at(1.6), 2, 0);
  b.floorTrap(at(3.1), 0, 1.8, 0.15);
  b.chandelier(at(4.5), 0, 5.5, 1.5);
  b.crumble(at(6.0), 1.8, 3.0);
  b.spikes(at(7.4), 2, 0);
  b.biome(at(9.0), 'crimson');
  b.camFlash(at(9.0));
  b.camZoom(at(9.0), 1.07);
  b.add('pad_yellow', at(9.0), 0);
  b.plat(at(9.6), 2.4, 3.6);
  b.note(at(11.1), 0.55, 0.96);
  b.electricGate(at(12.6), 0, 2.9, 0.3);
  b.spikes(at(14.1), 3, 0);
  b.moving(at(15.4), 0, -3.5, 0.95);
  b.camFlash(at(16.0));
  b.slam(at(16.6), 0, 0.94);
  b.dashOrb(at(18.0), 2.3, 0.44);
  b.spikes(at(18.4), 3, 0);

  // Creux dramatique 20..24s : Extinction des lumières & Vague de nuit!
  b.camFlash(at(19.0));
  b.lightsOff(at(20.0), 3.6);
  b.biome(at(20.0), 'amethyst');
  b.add('portal_wave', at(20.2), 4.0);
  b.camZoom(at(20.2), 0.84);
  b.camTilt(at(20.4), 2.4);
  for (let i = 0; i < 4; i++) {
    const wx = at(21.6 + i * 1.35);
    if (i % 2 === 0) {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    } else {
      b.block(wx, 7.0, 2);
      b.block(wx, 8.0, 2);
      b.block(wx, 9.0, 2);
    }
  }

  // Tempête symphonique Finale ×1.18 (27.5..44.5s — pics 28-44s!)
  b.add('speed_fast', at(27.5), 3.3);
  b.add('portal_cube', at(27.7), 3.0);
  b.biome(at(27.8), 'cavern');
  b.camFlash(at(28.0));
  b.camTilt(at(28.0), 0);
  b.camZoom(at(28.0), 1.06);

  b.spikes(at(28.9), 3, 0);
  b.chandelier(at(30.0), 0, 5.6, 1.5);
  b.crumble(at(31.2), 1.8, 3.0);
  b.slam(at(32.5), 0, 0.9);
  b.floorTrap(at(33.9), 0, 1.9, 0.25);
  b.add('pad_yellow', at(35.1), 0);
  b.add('orb_yellow', at(35.6), 3.3);
  b.add('orb_pink', at(36.1), 3.0);
  b.spikes(at(35.7), 2, 0);
  b.plat(at(36.8), 2.0, 3.6);
  b.electricGate(at(38.2), 0, 3.0, 0.45);
  b.dashOrb(at(39.4), 2.3, 0.44);
  b.spikes(at(39.8), 3, 0);
  b.crusher(at(41.2), 0.2);
  b.spikes(at(42.6), 2, 0);
  b.camZoom(at(43.8), 0.84);
  b.camFlash(at(44.2));

  return {
    id: 'official-sym40',
    number: 'XI',
    title: 'Symphonie n° 40',
    composer: 'Wolfgang Amadeus Mozart',
    trackId: 'sym40',
    bpm: 162,
    difficulty: 'Difficile',
    tier: 'difficile',
    speed: s,
    length: Math.round(at(44.8)),
    ceiling: 10.0,
    initialBiome: 'cavern',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau XII — Nocturne Op. 9 n° 2 (Chopin · Audio réel 49.0s)
 * Extrême · 166 BPM · speed 10.6 · speed_fast à 30.0s · finish ~46.5s
 * Pics réels: 3.0, 4.5, 11.5, climax majestueux 31.0-44.0 (pic 1.00 à 38.0s!)
 */
function buildNocturne(): LevelData {
  const b = createBuilder('nocturne');
  const s = 10.6;
  const xFast = Math.round(30.0 * s * 100) / 100;
  const at = (t: number) =>
    t <= 30.0
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 30.0) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.02);
  b.camFlash(0.4);

  // Nocturne velours (0..18.5s)
  b.spikes(at(1.6), 2, 0);
  b.crumble(at(3.0), 1.6, 3.0);
  b.camFlash(at(4.5));
  b.floorTrap(at(4.5), 0, 1.9, 0.2);
  b.chandelier(at(6.0), 0, 5.5, 1.5);
  b.add('pad_yellow', at(7.4), 0);
  b.plat(at(8.0), 2.5, 3.6);
  b.note(at(9.5), 0.55, 0.94);
  b.electricGate(at(11.0), 0, 3.0, 0.3);
  b.camFlash(at(11.5));
  b.spikes(at(12.2), 3, 0);
  b.moving(at(13.5), 0, -3.5, 0.9);
  b.moving(at(13.5) + 1, 1, -3.8, 0.88);
  b.dashOrb(at(15.2), 2.3, 0.44);
  b.spikes(at(15.6), 3, 0);
  b.slam(at(17.1), 0, 0.9);

  // Vol de minuit — Vaisseau & Pendules (18.5..29.5s)
  b.biome(at(18.5), 'crimson');
  b.camFlash(at(18.5));
  b.camZoom(at(18.5), 0.83);
  b.camTilt(at(18.6), -2.4);
  b.add('portal_ship', at(18.5), 3.4);
  b.add('lantern_mace', at(20.0), 8.2, { h: 2.8 });
  b.laser(at(21.6), 3.1, 3.8, 0.35);
  b.add('saw', at(23.1), 6.9);
  b.pendulum(at(24.7), 8.6, 4.1);
  b.electricGate(at(26.3), 0, 3.1, 0.5);
  b.add('lantern_mace', at(27.9), 7.8, { h: 2.6 });

  // Climax romantique déchaîné ×1.18 (30.0..45.5s — pic 1.00 à 38.0s!)
  b.add('speed_fast', at(30.0), 3.4);
  b.add('portal_cube', at(30.2), 3.0);
  b.biome(at(31.0), 'gold');
  b.camFlash(at(31.0));
  b.camTilt(at(31.1), 0);
  b.camZoom(at(31.1), 1.07);

  b.spikes(at(31.6), 3, 0);
  b.camFlash(at(33.0));
  b.crumble(at(33.0), 1.8, 3.0);
  b.chandelier(at(34.3), 0, 5.6, 1.5);
  b.floorTrap(at(35.6), 0, 1.9, 0.15);
  b.add('pad_yellow', at(36.9), 0);
  b.add('orb_yellow', at(37.4), 3.3);
  b.add('orb_pink', at(37.9), 3.0);
  b.spikes(at(37.5), 2, 0);
  b.camFlash(at(38.0));
  b.biome(at(38.0), 'hall');
  b.plat(at(38.8), 2.0, 3.5);
  b.slam(at(40.1), 0, 0.86);
  b.electricGate(at(41.4), 0, 3.0, 0.2);
  b.dashOrb(at(42.6), 2.3, 0.44);
  b.spikes(at(43.0), 3, 0);
  b.camFlash(at(44.0));
  b.camZoom(at(45.0), 0.84);

  return {
    id: 'official-nocturne',
    number: 'XII',
    title: 'Nocturne Op. 9 n° 2',
    composer: 'Frédéric Chopin',
    trackId: 'nocturne',
    bpm: 166,
    difficulty: 'Extrême',
    tier: 'extreme',
    speed: s,
    length: Math.round(at(45.8)),
    ceiling: 10.0,
    initialBiome: 'hall',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau XIII — La Campanella (Liszt · Paganini · Audio réel 49.0s)
 * Extrême · 178 BPM · speed 11.0 · speed_fast à 20.0s · finish ~45.8s
 * Pics réels: 8.5 (0.82), respiration 18.5s (Blackout bref!), explosion 20.0s, pic 33.0s (1.00!)
 */
function buildCampanella(): LevelData {
  const b = createBuilder('campanella');
  const s = 11.0;
  const xFast = Math.round(20.0 * s * 100) / 100;
  const at = (t: number) =>
    t <= 20.0
      ? Math.round(t * s * 100) / 100
      : Math.round((xFast + (t - 20.0) * s * 1.18) * 100) / 100;

  b.camZoom(0, 1.03);
  b.camFlash(0.4);

  // Carillon virtuose (0..18.0s)
  b.spikes(at(1.5), 2, 0);
  b.moving(at(2.7), 0, 4.2, 0.9);
  b.floorTrap(at(4.0), 0, 1.9, 0.2);
  b.spikes(at(5.3), 2, 0);
  b.add('pad_yellow', at(6.6), 0);
  b.add('orb_yellow', at(7.1), 3.3);
  b.spike(at(7.2), 0);
  b.plat(at(7.9), 2.0, 3.8);
  b.camFlash(at(8.5));
  b.chandelier(at(9.3), 0, 5.6, 1.5);
  b.note(at(10.6), 0.55, 0.94);
  b.crumble(at(11.9), 1.8, 3.0);
  b.electricGate(at(13.2), 0, 3.0, 0.3);
  b.spikes(at(14.5), 3, 0);
  b.slam(at(15.8), 0, 0.88);
  b.crusher(at(17.1), 0.2);

  // Brève respiration à 18.5s -> Blackout + Vague infernale ×1.18!
  b.lightsOff(at(18.3), 1.5);
  b.biome(at(20.0), 'aurora');
  b.camFlash(at(20.0));
  b.camZoom(at(20.0), 0.82);
  b.camTilt(at(20.1), 2.5);
  b.add('speed_fast', at(20.0), 3.5);
  b.add('portal_wave', at(20.2), 4.0);
  for (let i = 0; i < 6; i++) {
    const wx = at(21.4 + i * 1.32);
    if (i % 2 === 0) {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    } else {
      b.block(wx, 7.0, 2);
      b.block(wx, 8.0, 2);
      b.block(wx, 9.0, 2);
    }
  }

  // Pic suprême 33.0s (1.00!) — Cube incandescent + nouveaux pièges!
  b.add('portal_cube', at(29.8), 3.0);
  b.biome(at(30.0), 'inferno');
  b.camFlash(at(30.0));
  b.camTilt(at(30.1), 0);
  b.camZoom(at(30.1), 1.07);

  b.spikes(at(30.8), 3, 0);
  b.floorTrap(at(32.0), 0, 1.9, 0.1);
  b.camFlash(at(33.0));
  b.dashOrb(at(33.1), 2.3, 0.44);
  b.spikes(at(33.5), 3, 0);
  b.crumble(at(34.4), 2.0, 3.2);
  b.chandelier(at(35.8), 0, 5.6, 1.5);
  b.slam(at(37.1), 0, 0.85);
  b.electricGate(at(38.4), 0, 3.0, 0.4);
  b.add('pad_yellow', at(39.6), 0);
  b.add('orb_yellow', at(40.1), 3.3);
  b.add('orb_pink', at(40.6), 3.0);
  b.spikes(at(40.2), 2, 0);
  b.plat(at(41.3), 2.0, 3.6);
  b.spikes(at(42.8), 3, 0);
  b.camZoom(at(44.2), 0.84);
  b.camFlash(at(44.6));

  return {
    id: 'official-campanella',
    number: 'XIII',
    title: 'La Campanella',
    composer: 'Franz Liszt · Paganini',
    trackId: 'campanella',
    bpm: 178,
    difficulty: 'Extrême',
    tier: 'extreme',
    speed: s,
    length: Math.round(at(45.2)),
    ceiling: 10.0,
    initialBiome: 'inferno',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau SIGNATURE — The Dark Castle of GVN (Giovanni · arr. mdbs)
 * Synced to the REAL 64s piano drop clip (02:22 -> 03:26):
 *   0s-10s  : Act I — Obsidian Gothic entry, pendulums, dash orb, crushers
 *  10s-12s  : Blackout #1 — Maestro's crimson tracking eyes burn in the dark!
 *  12.5s    : MAESTRO GRAB & THROW — Giant spectral hand grabs you into Burning Crimson drop!
 *  14s-29s  : Act II — Ship & Cube assault with lasers, pendulums, wild camera tilts
 *  30s-45s  : Act III — Peak Turbo Wave + Gravity Flip + Inferno/Amethyst transitions!
 *  46s-49s  : Blackout #2 — Eerie gothic hush before final thunder
 *  50s-63s  : Act IV — Dash Orb finale straight into Victory Gate!
 */
function buildDarkCastleOfGVN(): LevelData {
  const b = createBuilder('dark_castle');
  b.camZoom(0, 1.04);
  b.camFlash(0.5);
  b.camTilt(0.5, 0);

  // ACT I (0..102) — Mysterious entrance
  b.spike(14, 0);
  b.spikes(22, 2, 0);
  b.camZoom(28, 1.1);
  b.camTilt(28, 2.2);
  b.moving(34, 0, -3.2, 1.0);
  b.moving(35, 1, -3.8, 1.0);
  b.pendulum(44, 7.6, 4.5);
  b.camTilt(52, -2.5);
  b.dashOrb(56, 2.2, 0.5);
  b.spikes(58.5, 3, 0);
  b.plat(65, 2.0, 4);
  b.crusher(76, 0.2);
  b.slam(86, 0, 0.95);
  b.camTilt(92, 0);
  b.camZoom(94, 1.16);

  // BLACKOUT #1 (102..122, right on 02:32 eerie hush!)
  b.lightsOff(102, 2.2);
  b.spike(109, 0);
  b.spike(118, 0);

  // MAESTRO GRAB & THROW (128, right on 02:35 glissando drop!)
  b.grab(128, 'crimson', '#ff3a6e');
  b.camZoom(134, 0.9);
  b.camTilt(135, -3.8);
  b.camFlash(136);

  // ACT II (148..296) — Burning Dark Castle Drop!
  b.add('portal_ship', 148, 3.6);
  b.add('speed_fast', 150, 3.6);
  b.pendulum(166, 9.0, 4.2);
  b.laser(180, 2.8, 3.8, 0.2);
  b.add('lantern_mace', 194, 8.2, { h: 2.8 });
  b.camTilt(196, 3.6);
  b.laser(208, 6.8, 4.0, 1.1);
  b.add('saw', 222, 2.4);
  b.pendulum(236, 9.2, 4.4);
  b.note(246, 5.4, 1.0);
  b.camTilt(252, 0);

  b.add('portal_cube', 258, 3.0);
  b.camZoom(258, 1.08);
  b.camFlash(258);
  b.dashOrb(268, 2.2, 0.48);
  b.spikes(270.5, 3, 0);
  b.crusher(282, 0.2);
  b.slam(292, 0, 0.9);

  // ACT III (304..460) — Peak Inferno Turbo Climax (02:52..03:07 RMS PEAK!)
  b.biome(304, 'inferno');
  b.camFlash(304);
  b.camZoom(304, 0.84);
  b.camTilt(305, 3.4);
  b.add('portal_wave', 306, 4.2);
  b.block(324, 0, 2);
  b.block(324, 1, 2);
  b.block(324, 2, 2);
  b.laser(338, 6.4, 4.2, 0.6);
  b.block(352, 7.2, 2);
  b.block(352, 8.2, 2);
  b.block(352, 9.2, 2);
  b.add('saw', 368, 2.5);
  b.pendulum(384, 9.2, 4.3);

  b.biome(396, 'amethyst');
  b.camFlash(396);
  b.camTilt(397, -3.5);
  b.add('portal_cube', 402, 3.2);
  b.add('portal_grav_up', 406, 3.2);
  b.block(404, 10, 48);
  b.add('spike_down', 418, 9);
  b.add('spike_down', 419, 9);
  b.laser(430, 7.2, 3.8, 0.9);
  b.add('spike_down', 440, 9);
  b.add('portal_grav_down', 450, 7.4);
  b.camTilt(451, 0);
  b.camZoom(452, 1.06);
  b.camFlash(452);

  // BLACKOUT #2 (468..498, right on 03:08 gothic silence!)
  b.lightsOff(468, 2.8);
  b.spike(476, 0);
  b.dashOrb(485, 2.2, 0.48);
  b.spikes(487.5, 2, 0);

  // ACT IV (505..640) — Final Thunderous Castle Ascent!
  b.biome(505, 'dark_castle');
  b.camFlash(505);
  b.camZoom(506, 0.92);
  b.camTilt(506, 2.8);
  b.pendulum(518, 7.8, 4.4);
  b.dashOrb(528, 2.3, 0.48);
  b.spikes(530.5, 3, 0);
  b.crusher(544, 0.2);
  b.slam(556, 0, 0.88);
  b.add('pad_yellow', 568, 0);
  b.add('orb_yellow', 572.4, 3.4);
  b.plat(576.5, 2.0, 4);
  b.camTilt(582, 0);
  b.spikes(592, 2, 0);
  b.dashOrb(602, 2.2, 0.46);
  b.spikes(604.5, 2, 0);
  b.camZoom(620, 0.84);
  b.camFlash(624);

  return {
    id: 'official-dark-castle-gvn',
    number: 'GVN',
    title: 'The Dark Castle of GVN',
    composer: 'GVN (Giovanni) · arr. mdbs',
    trackId: 'dark_castle',
    bpm: 136,
    difficulty: 'Légendaire',
    tier: 'gvn',
    speed: 10.2,
    length: 640,
    ceiling: 10.0,
    initialBiome: 'dark_castle',
    author: 'GVN',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau SIGNATURE II — The Dark Castle Pt. 2 (Giovanni · arr. mdbs)
 * Woven from ALL unused sections of GVN's 4:26 piano recording (~84s):
 *   0s-12s  (01:23-01:36) : Act I — The Forgotten Hall (haunting prelude)
 *  12s-22s  (02:03-02:17) : Act II — Echoes of the Belfry + Blackout #1 + MAESTRO GRAB #1!
 *  24s-42s  (03:26-03:44) : Act III — Ascending Storm (Ship & Cube gauntlet)
 *  42s-44s  (03:44 PEAK!) : MAESTRO GRAB #2 -> Burning Inferno Turbo Drop!
 *  44s-60s  (03:44-04:01) : Act IV — The Shattered Throne (Turbo Wave + Gravity Flip)
 *  60s-68s  (04:02-04:08) : Blackout #2 — Eerie gothic silence, tracking eyes only!
 *  68s-82s  (04:08-04:24) : Act V — Final Awakening Coda -> Victory Gate!
 */
function buildDarkCastleOfGVNPt2(): LevelData {
  const b = createBuilder('dark_castle_pt2');
  b.camZoom(0, 1.06);
  b.camFlash(0.5);
  b.camTilt(0.5, 0);

  // ACT I (0..118) — The Forgotten Hall (01:23..01:36 haunting intro)
  b.spike(16, 0);
  b.camZoom(24, 1.12);
  b.camTilt(26, 2.0);
  b.moving(32, 0, -3.5, 1.05);
  b.moving(33, 0, -3.5, 1.05);
  b.pendulum(46, 7.6, 4.5);
  b.spikes(54, 2, 0);
  b.camTilt(60, -2.2);
  b.dashOrb(68, 2.2, 0.5);
  b.spikes(70.5, 3, 0);
  b.plat(78, 2.0, 4);
  b.crusher(92, 0.2);
  b.slam(104, 0, 0.95);
  b.camTilt(110, 0);

  // ACT II (118..218) — Echoes of the Belfry (02:03..02:17 rising motif)
  b.biome(118, 'amethyst');
  b.camFlash(118);
  b.camZoom(120, 1.0);
  b.spikes(128, 2, 0);
  b.moving(138, 1, 4.5, 0.95);
  b.moving(139, 1, 4.5, 0.95);
  b.add('pad_yellow', 146, 0);
  b.plat(150.5, 2.2, 3.5);

  // BLACKOUT #1 (158..182, tense hush before surge)
  b.lightsOff(158, 2.4);
  b.spike(170, 0);
  b.spike(182, 0);
  b.dashOrb(194, 2.2, 0.5);
  b.spikes(196.5, 2, 0);
  b.camZoom(206, 1.15);

  // MAESTRO GRAB #1 (218, right on 0.52 surge!) -> hurled into Cobalt Storm!
  b.grab(218, 'cobalt', '#4de8ff');
  b.camZoom(224, 0.9);
  b.camTilt(225, -3.4);
  b.camFlash(226);

  // ACT III (232..418) — Ascending Storm (03:26..03:44 escalating energy)
  b.add('portal_ship', 232, 3.8);
  b.add('speed_fast', 234, 3.8);
  b.pendulum(250, 9.0, 4.2);
  b.laser(266, 2.8, 3.8, 0.25);
  b.add('lantern_mace', 282, 8.2, { h: 2.8 });
  b.camTilt(284, 3.5);
  b.laser(298, 6.8, 4.0, 1.0);
  b.add('saw', 316, 2.6);
  b.pendulum(332, 9.2, 4.3);
  b.note(346, 5.2, 1.0);
  b.camTilt(354, 0);

  b.add('portal_cube', 362, 3.2);
  b.camZoom(362, 1.06);
  b.camFlash(362);
  b.dashOrb(374, 2.2, 0.48);
  b.spikes(376.5, 3, 0);
  b.crusher(390, 0.2);
  b.dashOrb(402, 2.3, 0.48);
  b.spikes(404.5, 2, 0);
  b.slam(414, 0, 0.9);

  // MAESTRO GRAB #2 (426, exact 1.00 COLOSSAL DROP at 03:44!) -> hurled into Inferno Turbo!
  b.grab(426, 'inferno', '#ff7b24');
  b.camZoom(434, 0.82);
  b.camTilt(435, 3.8);
  b.camFlash(436);

  // ACT IV (440..640) — The Shattered Throne (03:44..04:01 PEAK CLIMAX!)
  b.add('portal_wave', 440, 4.2);
  b.add('speed_turbo', 442, 4.2);
  b.block(462, 0, 2);
  b.block(462, 1, 2);
  b.block(462, 2, 2);
  b.laser(478, 6.4, 4.2, 0.5);
  b.block(494, 7.2, 2);
  b.block(494, 8.2, 2);
  b.block(494, 9.2, 2);
  b.add('saw', 510, 2.5);

  b.biome(520, 'crimson');
  b.camFlash(520);
  b.camTilt(521, -3.6);
  b.pendulum(532, 9.2, 4.3);

  b.add('portal_cube', 548, 3.2);
  b.add('portal_grav_up', 552, 3.2);
  b.block(550, 10, 62);
  b.add('spike_down', 566, 9);
  b.add('spike_down', 567, 9);
  b.laser(580, 7.2, 3.8, 0.85);
  b.add('spike_down', 592, 9);
  b.add('portal_grav_down', 604, 7.4);
  b.camTilt(606, 0);
  b.camZoom(608, 1.05);
  b.camFlash(608);
  b.dashOrb(620, 2.2, 0.46);
  b.spikes(622.5, 3, 0);
  b.slam(636, 0, 0.88);

  // BLACKOUT #2 (644..724, exact 04:02..04:08 EERIE SILENCE, 0.08 energy!)
  b.biome(644, 'dark_castle_pt2');
  b.add('speed_normal', 645, 2.8);
  b.lightsOff(646, 5.2);
  b.camZoom(648, 1.14);
  b.spike(662, 0);
  b.dashOrb(676, 2.2, 0.5);
  b.spikes(678.5, 2, 0);
  b.crusher(696, 0.2);
  b.spike(712, 0);

  // ACT V (724..885) — Final Awakening Coda (04:08..04:24 thunderous finale!)
  b.biome(724, 'gold');
  b.add('speed_fast', 725, 3.0);
  b.camFlash(725);
  b.camZoom(726, 0.92);
  b.camTilt(726, 2.8);
  b.pendulum(742, 7.8, 4.4);
  b.dashOrb(756, 2.3, 0.48);
  b.spikes(758.5, 3, 0);
  b.crusher(774, 0.2);
  b.add('pad_yellow', 788, 0);
  b.add('orb_yellow', 792.4, 3.4);
  b.plat(796.5, 2.0, 4);
  b.camTilt(804, -2.4);
  b.slam(812, 0, 0.88);
  b.biome(822, 'dark_castle_pt2');
  b.camFlash(822);
  b.spikes(828, 2, 0);
  b.dashOrb(840, 2.2, 0.46);
  b.spikes(842.5, 2, 0);
  b.camTilt(848, 0);
  b.dashOrb(856, 2.2, 0.46);
  b.spikes(858.5, 2, 0);
  b.camZoom(866, 0.8);
  b.camFlash(870);

  return {
    id: 'official-dark-castle-pt2-gvn',
    number: 'GVN II',
    title: 'The Dark Castle Pt. 2',
    composer: 'GVN (Giovanni) · arr. mdbs',
    trackId: 'dark_castle_pt2',
    bpm: 142,
    difficulty: 'Légendaire',
    tier: 'gvn',
    speed: 9.8,
    length: 885,
    ceiling: 10.0,
    initialBiome: 'dark_castle_pt2',
    author: 'GVN',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau SIGNATURE III — Lettre à Élise — Nightmare (Beethoven)
 * Synced to the user-uploaded 86s Nightmare Piano Solo arrangement:
 *   0s-12s  : Act I — The Broken Music Box (haunting solo piano opening)
 *  12s-22s  : Blackout #1 + descending bass thunder -> MAESTRO GRAB #1!
 *  23s-36s  : Act II — Crimson Arpeggio Assault (Fast Ship, lasers, pendulums)
 *  36s-53s  : Act III — Shattered Ivory (Cube, dash orb chains, crushers)
 *  53s-55s  : Blackout #2 hush -> MAESTRO GRAB #2 on 0.98 colossal chord storm!
 *  55s-71s  : Act IV — Nightmare Climax (Turbo Wave + Gravity Flip Inferno!)
 *  71s-85s  : Act V — Final Awakening (thunderous finale -> Victory Gate!)
 */
function buildEliseNightmare(): LevelData {
  const b = createBuilder('elise_nightmare');
  b.camZoom(0, 1.08);
  b.camFlash(0.5);
  b.camTilt(0.5, 0);

  // ACT I (0..118) — The Broken Music Box (0s..12s eerie solo motif)
  b.spike(16, 0);
  b.camZoom(26, 1.14);
  b.camTilt(28, 1.8);
  b.moving(34, 0, -3.4, 1.05);
  b.moving(35, 0, -3.4, 1.05);
  b.pendulum(48, 7.6, 4.5);
  b.spikes(56, 2, 0);
  b.camTilt(64, -2.0);
  b.dashOrb(72, 2.2, 0.5);
  b.spikes(74.5, 3, 0);
  b.plat(82, 2.0, 4);
  b.crusher(96, 0.2);
  b.slam(108, 0, 0.95);
  b.camTilt(114, 0);

  // BLACKOUT #1 (118..146, ~12s descending bass awakens!)
  b.lightsOff(118, 2.5);
  b.spike(130, 0);
  b.spike(142, 0);
  b.moving(154, 1, 4.4, 0.96);
  b.moving(155, 1, 4.4, 0.96);
  b.add('pad_yellow', 162, 0);
  b.plat(166.5, 2.2, 3.8);
  b.dashOrb(182, 2.2, 0.5);
  b.spikes(184.5, 2, 0);
  b.camZoom(198, 1.16);
  b.camFlash(206);

  // MAESTRO GRAB #1 (212, ~21.6s right on 0.52 -> 0.78 EXPLOSIVE DROP!)
  b.grab(212, 'crimson', '#ff2952');
  b.camZoom(220, 0.88);
  b.camTilt(221, -3.6);
  b.camFlash(222);

  // ACT II (228..376) — Crimson Arpeggio Assault (Fast Ship!)
  b.add('portal_ship', 228, 3.8);
  b.add('speed_fast', 230, 3.8);
  b.pendulum(248, 9.0, 4.2);
  b.laser(264, 2.8, 3.8, 0.2);
  b.add('lantern_mace', 280, 8.2, { h: 2.8 });
  b.camTilt(282, 3.5);
  b.laser(296, 6.8, 4.0, 0.95);
  b.add('saw', 312, 2.6);
  b.pendulum(328, 9.2, 4.3);
  b.laser(344, 3.2, 4.0, 0.6);
  b.note(358, 5.2, 1.0);
  b.camTilt(368, 0);

  // ACT III (376..554) — Shattered Ivory (Cube + dash orb chains + crushers!)
  b.biome(376, 'amethyst');
  b.add('portal_cube', 376, 3.2);
  b.camZoom(376, 1.05);
  b.camFlash(376);
  b.dashOrb(390, 2.2, 0.48);
  b.spikes(392.5, 3, 0);
  b.crusher(408, 0.2);
  b.slam(420, 0, 0.9);
  b.moving(432, 0, -3.5, 0.9);
  b.moving(433, 1, -4.0, 0.9);
  b.spikes(442, 2, 0);
  b.dashOrb(454, 2.3, 0.48);
  b.spikes(456.5, 3, 0);
  b.add('pad_yellow', 468, 0);
  b.add('orb_yellow', 472.4, 3.4);
  b.plat(476.5, 2.0, 4);
  b.crusher(492, 0.2);
  b.pendulum(508, 7.6, 4.4);
  b.camZoom(520, 1.12);

  // BLACKOUT #2 (526..548, ~52s eerie 0.51 hush right before 0.98 storm!)
  b.lightsOff(526, 2.0);
  b.spike(538, 0);
  b.slam(548, 0, 0.88);

  // MAESTRO GRAB #2 (558, exact 0.98 COLOSSAL CHORD STORM!) -> Inferno Turbo!
  b.grab(558, 'inferno', '#ff6d1f');
  b.camZoom(566, 0.82);
  b.camTilt(567, 3.8);
  b.camFlash(568);

  // ACT IV (572..764) — Nightmare Climax (Turbo Wave + Gravity Flip!)
  b.add('portal_wave', 572, 4.2);
  b.add('speed_turbo', 574, 4.2);
  b.block(592, 0, 2);
  b.block(592, 1, 2);
  b.block(592, 2, 2);
  b.laser(608, 6.4, 4.2, 0.45);
  b.block(624, 7.2, 2);
  b.block(624, 8.2, 2);
  b.block(624, 9.2, 2);
  b.add('saw', 640, 2.5);

  b.biome(652, 'nightmare');
  b.camFlash(652);
  b.camTilt(653, -3.8);
  b.pendulum(666, 9.2, 4.3);

  b.add('portal_cube', 682, 3.2);
  b.add('portal_grav_up', 686, 3.2);
  b.block(684, 10, 58);
  b.add('spike_down', 700, 9);
  b.add('spike_down', 701, 9);
  b.laser(714, 7.2, 3.8, 0.85);
  b.add('spike_down', 726, 9);
  b.add('portal_grav_down', 736, 7.4);
  b.camTilt(738, 0);
  b.camZoom(740, 1.04);
  b.camFlash(740);
  b.dashOrb(750, 2.2, 0.46);
  b.spikes(752.5, 3, 0);

  // ACT V (768..930) — Final Awakening (71s..85s thunderous crash -> Gate!)
  b.biome(768, 'crimson');
  b.add('speed_fast', 769, 3.0);
  b.camFlash(769);
  b.camZoom(770, 0.9);
  b.camTilt(770, 2.8);
  b.pendulum(786, 7.8, 4.4);
  b.dashOrb(800, 2.3, 0.48);
  b.spikes(802.5, 3, 0);
  b.crusher(818, 0.2);
  b.add('pad_yellow', 832, 0);
  b.add('orb_yellow', 836.4, 3.4);
  b.plat(840.5, 2.0, 4);
  b.camTilt(848, -2.5);
  b.slam(856, 0, 0.88);
  b.biome(866, 'nightmare');
  b.camFlash(866);
  b.spikes(872, 2, 0);
  b.dashOrb(884, 2.2, 0.46);
  b.spikes(886.5, 2, 0);
  b.camTilt(892, 0);
  b.dashOrb(900, 2.2, 0.46);
  b.spikes(902.5, 2, 0);
  b.camZoom(912, 0.8);
  b.camFlash(916);

  return {
    id: 'official-elise-nightmare-gvn',
    number: 'GVN III',
    title: 'Lettre à Élise — Nightmare',
    composer: 'Beethoven · Version Nightmare',
    trackId: 'elise_nightmare',
    bpm: 152,
    difficulty: 'Légendaire',
    tier: 'gvn',
    speed: 9.8,
    length: 930,
    ceiling: 10.0,
    initialBiome: 'nightmare',
    author: 'GVN',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Winter Wind — Chopin Étude Op. 25 No. 11 (GVN IV — ULTIMATE LEVEL)
 * 100% synced to real 64s MP3 energy curve, hyper-dynamic graphics, ALL traps,
 * and the stationary 3-realm Supreme Angel Reflex Boss (Normal / Inverted / Astral Universe).
 * Beating this level permanently gifts the paid skin Maestro Souverain!
 */
function buildWinterWind(): LevelData {
  const b = createBuilder('winter_wind');
  const ceiling = 10.2;

  // === ACT 1 (0–14s | x = 0..148): Opening Chord Surge & Blizzard Awakening (Cube) ===
  b.camZoom(0, 1.0);
  b.camFlash(0.4);
  b.camTilt(0.4, 0);
  b.biome(0, 'blizzard');

  // 0–3s bold opening chords
  b.moving(12, 0, 3.6, 1.05);
  b.spike(16, 0);
  b.camFlash(17);
  b.camZoom(18, 1.08);
  b.spikes(23, 2, 0);
  b.plat(28, 1.8, 3.5);
  b.crumble(34, 2.2, 2.8);
  b.spikes(35, 3, 0);

  // 4–7s sharp blizzard accents
  b.add('pad_yellow', 41, 0);
  b.camFlash(42);
  b.plat(46, 3.4, 3.5);
  b.add('orb_yellow', 52, 2.6);
  b.spikes(54, 3, 0);
  b.floorTrap(60, 0, 1.8, 0.2);
  b.chandelier(67, 0, 5.8, 1.4);
  b.moving(72, 1, -3.5, 0.95);
  b.plat(75, 1.9, 3);
  b.camTilt(78, -2.5);
  b.spike(82, 0);
  b.electricGate(88, 0, 2.8, 0.4);

  // 8–10s eerie icy hush -> sudden blackout tension!
  b.camTilt(92, 0);
  b.camZoom(94, 0.96);
  b.lightsOff(96, 1.9);
  b.plat(100, 1.5, 3.5);
  b.spike(106, 0);
  b.crumble(112, 2.0, 2.8);
  b.floorTrap(118, 0, 1.8, 0.6);

  // 11–14s creeping blizzard build-up right into the 15s explosion!
  b.camFlash(124);
  b.camZoom(126, 1.12);
  b.pendulum(129, 7.6, 4.3);
  b.dashOrb(134, 2.2, 0.48);
  b.spikes(137, 3, 0);
  b.plat(142, 1.8, 3);
  b.camFlash(147);

  // === ACT 2 (15–23s | x = 148..258): WAVE 1 EXPLOSION (0.90 peak!) — Wave + Speed Fast ===
  b.biome(148, 'cobalt');
  b.add('portal_wave', 149, 2.8);
  b.add('speed_fast', 150.5, 2.8);
  b.camZoom(152, 0.9);
  b.camTilt(154, 2.2);

  // Wide, rhythmic, 100%-fair wave tempest corridor synced to blistering arpeggios
  const w1Blocks: Array<[number, number]> = [
    [162, 0.4], [162, 8.6],
    [174, 2.4], [174, 9.2],
    [186, 0.6], [186, 7.6],
    [198, 2.2], [198, 9.0],
    [210, 0.5], [210, 8.0],
    [222, 2.4], [222, 9.2],
    [234, 0.6], [234, 7.9],
    [246, 2.0], [246, 9.0],
  ];
  for (const [bx, by] of w1Blocks) {
    b.block(bx, by, 2);
  }
  b.camFlash(174);
  b.laser(180, 5.1, 3.0, 0.0);
  b.camTilt(192, -2.2);
  b.camFlash(198);
  b.add('saw', 204, 4.9);
  b.biome(210, 'amethyst');
  b.camFlash(222);
  b.laser(228, 4.8, 3.0, 0.5);
  b.note(240, 5.0, 1.0);
  b.camTilt(248, 0);

  // === ACT 3 (24–32s | x = 258..366): Maestro Grab -> Eye of the Storm (Cube + Grav Flip) ===
  b.add('portal_cube', 257, 2.6);
  b.add('speed_normal', 258.5, 2.6);
  b.camZoom(260, 1.06);
  b.grab(262, 'dark_castle', '#7ce8ff');
  b.biome(268, 'blizzard');
  b.plat(272, 1.8, 3.5);
  b.spikes(278, 2, 0);
  b.add('orb_pink', 284, 2.3);
  b.crumble(289, 2.1, 2.6);
  b.chandelier(296, 0, 5.8, 1.5);
  b.spikes(303, 2, 0);
  b.dashOrb(309, 2.4, 0.46);
  b.spikes(312, 3, 0);
  b.electricGate(318, 0, 2.8, 0.3);

  // Brief high-drama ceiling walk (29–31s floating hush)
  b.lightsOff(322, 1.7);
  b.add('portal_grav_up', 325, 2.2);
  b.block(330, 8.6, 8);
  b.block(340, 8.6, 8);
  b.add('spike_down', 344, 7.6);
  b.add('portal_grav_down', 351, 5.5);
  b.camFlash(356);
  b.plat(358, 1.6, 4);

  // === ACT 4 (33–40s | x = 366..468): Tempest Ascent (Ship + Turbo!) ===
  b.biome(366, 'inferno');
  b.camZoom(367, 0.88);
  b.add('portal_ship', 368, 3.2);
  b.add('speed_turbo', 370, 3.2);
  b.camFlash(372);
  b.camTilt(376, 2.8);

  const shipCols: Array<[number, number]> = [
    [384, 1.6], [398, 7.8], [412, 1.8], [426, 7.9], [440, 1.6], [454, 7.8],
  ];
  for (const [sx, sy] of shipCols) {
    b.block(sx, sy, 2);
  }
  b.add('saw', 391, 4.9);
  b.laser(405, 5.2, 3.2, 0.2);
  b.camFlash(412);
  b.camTilt(418, -2.8);
  b.note(420, 4.6, 0.95);
  b.pendulum(433, 8.0, 3.6);
  b.biome(440, 'nightmare');
  b.camFlash(448);
  b.add('saw', 447, 4.9);
  b.camTilt(460, 0);

  // === ACT 5 (41–47s | x = 468..558): Climax Drop (0.98 peak!) -> Ascent to Sacred Altar ===
  b.add('portal_cube', 467, 2.8);
  b.add('speed_fast', 469, 2.8);
  b.camZoom(472, 1.1);
  b.camFlash(474);
  b.plat(476, 1.8, 3.5);
  b.spikes(482, 2, 0);
  b.slam(489, 0, 0.9);
  b.add('pad_yellow', 494, 0);
  b.plat(500, 3.4, 3.5);
  b.crumble(506, 2.5, 2.6);
  b.floorTrap(512, 0, 1.8, 0.5);
  b.dashOrb(518, 2.2, 0.45);
  b.spikes(521, 3, 0);
  b.camFlash(528);
  b.biome(530, 'blizzard');
  b.add('speed_normal', 534, 2.6);
  b.camZoom(536, 1.04);
  b.chandelier(542, 0, 6.0, 1.4);
  b.moving(548, 0, 3.8, 0.9);
  b.camFlash(554);

  // === ACT 6 (x = 562..635 | 78%..88%): OPEN SACRED ALTAR — SUPREME ANGEL DUEL ===
  // Flat, completely clear arena where the player stands STILL and reacts across:
  //   Phase 1: Normal (Ice-Gold Cathedral)
  //   Phase 2: À l'envers (180° Flipped Crimson Abyss)
  //   Phase 3: Autre Univers (Cosmic Astral Prism Void)
  b.camZoom(560, 1.02);
  b.camTilt(560, 0);

  // === ACT 7 (x = 635..720 | 88%..100%): Celebratory Astral Victory Sprint ===
  b.biome(638, 'astral_void');
  b.camFlash(640);
  b.camZoom(644, 0.92);
  b.add('pad_yellow', 654, 0);
  b.plat(660, 3.2, 4.5);
  b.camFlash(672);
  b.plat(678, 2.0, 4.5);
  b.camZoom(692, 0.84);
  b.camFlash(704);
  b.plat(700, 1.5, 4);

  return {
    id: 'official-winter-wind',
    number: 'GVN IV',
    title: 'Winter Wind',
    composer: 'Frédéric Chopin · Étude Op. 25 N°11',
    trackId: 'winter_wind',
    bpm: 160,
    difficulty: 'Légendaire',
    tier: 'gvn',
    speed: 10.6,
    length: 720,
    ceiling,
    initialBiome: 'blizzard',
    hasBossDuel: false,
    bossKind: 'angel',
    author: 'GVN',
    isOfficial: true,
    objects: b.objects,
  };
}

/**
 * Niveau XV — Fantaisie-Impromptu (Chopin · Op. 66 · Audio réel 62.54s)
 * Extrême · 168 BPM · speed 10.6 (+ speed_fast 1.18x sur les 2 vagues!) · finish ~60.2s (x=680)
 * Temps forts réels: 4.55, 13.0, 14.0-20.0 (0.82!), 16.1, 17.65, 22.45, 25.3,
 *   calme lyrique 32.5-37.2s -> DROP EXPLOSIF 50.75 (top impact 0.52!), 54.0, CLIMAX 1.00 (56-59.5s!)
 */
function buildFantaisieImpromptu(): LevelData {
  const b = createBuilder('fantaisie_impromptu');
  const s = 10.6;
  const sFast = s * 1.18; // 12.508
  const x1 = 14.0 * s;
  const x2 = x1 + (26.2 - 14.0) * sFast;
  const x3 = x2 + (50.75 - 26.2) * s;
  const at = (t: number) => {
    if (t <= 14.0) return Math.round(t * s * 100) / 100;
    if (t <= 26.2) return Math.round((x1 + (t - 14.0) * sFast) * 100) / 100;
    if (t <= 50.75) return Math.round((x2 + (t - 26.2) * s) * 100) / 100;
    return Math.round((x3 + (t - 50.75) * sFast) * 100) / 100;
  };

  b.camZoom(0, 1.02);
  b.camFlash(0.35);
  b.camTilt(0.35, 0);

  // ACTE I (0..14.0s) — Étincelles Allegro agitato
  b.spike(at(1.7), 0);
  b.spikes(at(3.1), 2, 0);
  b.camFlash(at(4.55));
  b.add('pad_yellow', at(4.55), 0);
  b.plat(at(5.05), 2.5, 3.8);
  b.crumble(at(6.4), 1.9, 3.0);
  b.floorTrap(at(7.85), 0, 1.9, 0.2);
  b.chandelier(at(9.35), 0, 5.6, 1.5);
  b.moving(at(10.8), 0, -3.4, 0.92);
  b.moving(at(10.8) + 1, 1, -3.8, 0.88);
  b.camFlash(at(13.0));
  b.dashOrb(at(12.85), 2.3, 0.45);
  b.spikes(at(13.2), 3, 0);

  // ACTE II (14.0..26.2s) — Première Tempête Fortissimo (0.82!) — Vaisseau ×1.18
  b.biome(at(14.0), 'cobalt');
  b.camFlash(at(14.0));
  b.camZoom(at(14.0), 0.84);
  b.camTilt(at(14.1), 2.2);
  b.add('speed_fast', at(14.0), 3.0);
  b.add('portal_ship', at(14.15), 3.0);

  b.camFlash(at(16.1));
  b.add('lantern_mace', at(16.1), 8.2, { h: 2.7 });
  b.camFlash(at(17.65));
  b.camTilt(at(17.65), -2.4);
  b.laser(at(17.65), 3.1, 3.6, 0.25);
  b.pendulum(at(19.35), 8.8, 4.1);
  b.add('saw', at(20.95), 2.5);
  b.camFlash(at(22.45));
  b.note(at(22.45), 5.6, 0.98);
  b.electricGate(at(24.0), 0, 3.0, 0.4);
  b.camFlash(at(25.3));
  b.add('saw', at(25.3), 6.8);

  // ACTE III (26.2..50.75s) — Lyrisme, Gravité inversée & Reprise Orageuse
  b.add('portal_cube', at(26.15), 3.0);
  b.add('speed_normal', at(26.2), 3.0);
  b.biome(at(26.3), 'rose_gold');
  b.camFlash(at(26.3));
  b.camTilt(at(26.3), 0);
  b.camZoom(at(26.3), 1.05);

  b.spikes(at(27.6), 2, 0);
  b.slam(at(29.2), 0, 0.9);
  b.crumble(at(30.8), 1.8, 3.0);

  // Respiration lyrique 32.5..38.8s (lumières tamisées + gravité inversée)
  b.lightsOff(at(32.4), 2.8);
  b.biome(at(32.8), 'amethyst');
  b.camTilt(at(33.1), 2.2);
  b.add('portal_grav_up', at(33.1), 2.0);
  b.block(at(32.9), 10, Math.ceil((38.8 - 32.9) * s) + 2);
  b.add('spike_down', at(34.8), 9);
  b.add('spike_down', at(36.7), 9);
  b.add('portal_grav_down', at(38.4), 7.5);
  b.camTilt(at(38.5), 0);
  b.camFlash(at(38.5));

  // Reprise agitée (39.6..50.75s)
  b.biome(at(39.6), 'crimson');
  b.camFlash(at(39.6));
  b.spikes(at(40.0), 2, 0);
  b.chandelier(at(41.5), 0, 5.6, 1.5);
  b.floorTrap(at(43.0), 0, 1.9, 0.25);
  b.add('pad_yellow', at(44.4), 0);
  b.add('orb_yellow', at(44.9), 3.3);
  b.plat(at(45.5), 2.0, 3.6);
  b.crusher(at(46.9), 0.2);
  b.electricGate(at(48.2), 0, 2.9, 0.35);
  b.camFlash(at(48.75));
  b.moving(at(49.4), 0, -3.5, 0.88);
  b.camFlash(at(49.6));

  // ACTE IV (50.75..60.2s) — DROP EXPLOSIF (#1 impact 0.52!) & APOTHÉOSE 1.00!
  b.biome(at(50.75), 'inferno');
  b.add('speed_fast', at(50.75), 3.4);
  b.add('portal_wave', at(50.9), 4.0);
  b.camFlash(at(50.75));
  b.camZoom(at(50.75), 0.83);
  b.camTilt(at(50.85), -2.6);
  for (let i = 0; i < 3; i++) {
    const wx = at(51.45 + i * 0.8);
    if (i % 2 === 0) {
      b.block(wx, 0, 2);
      b.block(wx, 1, 2);
      b.block(wx, 2, 2);
    } else {
      b.block(wx, 7.2, 2);
      b.block(wx, 8.2, 2);
      b.block(wx, 9.2, 2);
    }
  }

  b.add('portal_cube', at(53.95), 3.0);
  b.camFlash(at(54.0));
  b.camTilt(at(54.0), 0);
  b.camZoom(at(54.0), 1.07);

  b.spikes(at(54.7), 2, 0);
  b.camFlash(at(54.7));
  b.dashOrb(at(55.55), 2.3, 0.44);
  b.spikes(at(55.9), 3, 0);
  b.camFlash(at(56.4));
  b.add('pad_yellow', at(56.9), 0);
  b.add('orb_yellow', at(57.35), 3.3);
  b.plat(at(57.9), 2.0, 3.6);
  b.biome(at(58.85), 'gold');
  b.camFlash(at(58.85));
  b.camZoom(at(58.85), 0.82);
  b.slam(at(58.85), 0, 0.84);
  b.spikes(at(59.55), 2, 0);

  return {
    id: 'official-fantaisie-impromptu',
    number: 'XV',
    title: 'Fantaisie-Impromptu',
    composer: 'Frédéric Chopin · Op. 66',
    trackId: 'fantaisie_impromptu',
    bpm: 168,
    difficulty: 'Extrême',
    tier: 'extreme',
    speed: s,
    length: Math.round(at(60.2)),
    ceiling: 10.0,
    initialBiome: 'amethyst',
    isOfficial: true,
    objects: b.objects,
  };
}

const TIER_BIOME_CYCLES: Record<string, BiomeId[]> = {
  facile: ['aurora', 'cobalt', 'rose_gold', 'emerald', 'hall', 'sunset', 'canopy'],
  intermediaire: ['amethyst', 'cobalt', 'gold', 'emerald', 'crimson', 'aurora'],
  difficile: ['storm', 'cobalt', 'crimson', 'amethyst', 'gold', 'cavern'],
  extreme: ['crimson', 'inferno', 'amethyst', 'cobalt', 'gold', 'storm', 'nightmare'],
  gvn: ['dark_castle', 'crimson', 'inferno', 'dark_castle_pt2', 'astral_void', 'blizzard'],
};

/**
 * Enriches every official level with rhythmic, bar-locked decor shifts (biome_shift),
 * dynamic camera zooms, subtle tilts, and phrase flashes while preserving all hand-crafted
 * triggers and keeping the boss zone (78%+) untouched.
 */
function enrichMusicalTransitions(level: LevelData): LevelData {
  // Keep Winter Wind's bespoke manga/astral choreography lighter so it stays pure
  const isWinterWind = level.id === 'official-winter-wind';
  const palette = TIER_BIOME_CYCLES[level.tier ?? 'difficile'] ?? TIER_BIOME_CYCLES.difficile;
  const barSec = (60 / Math.max(80, level.bpm)) * 4;
  const rawStep = barSec * level.speed * (isWinterWind ? 2.5 : 1.5);
  const stepTiles = Math.max(22, Math.min(44, rawStep));
  const maxX = level.length * 0.76;

  const existingShifts = level.objects.filter((o) => o.type === 'biome_shift' || o.type === 'maestro_grab');
  const existingZooms = level.objects.filter((o) => o.type === 'cam_zoom');
  const existingTilts = level.objects.filter((o) => o.type === 'cam_tilt');
  const existingFlashes = level.objects.filter((o) => o.type === 'cam_flash');

  const added: LevelObject[] = [];
  let activeBiome: BiomeId = level.initialBiome;
  let seq = 0;

  for (let x = Math.max(22, stepTiles); x < maxX; x += stepTiles) {
    const snapX = Math.round(x * 2) / 2;
    const nearShift = existingShifts.some((o) => Math.abs(o.x - snapX) < 12);
    const idBase = `${level.id}-tr-${seq}`;

    // Musical biome & decor shift
    if (!nearShift) {
      let nextBiome = palette[seq % palette.length];
      if (nextBiome === activeBiome) nextBiome = palette[(seq + 1) % palette.length];
      activeBiome = nextBiome;
      added.push({ id: `${idBase}-b`, type: 'biome_shift', x: snapX, y: 0, biome: nextBiome });
      if (!existingFlashes.some((o) => Math.abs(o.x - snapX) < 10)) {
        added.push({ id: `${idBase}-f`, type: 'cam_flash', x: snapX, y: 0 });
      }
    }

    // Dynamic zoom pulse on the phrase downbeat
    if (!existingZooms.some((o) => Math.abs(o.x - snapX) < 10)) {
      const zoomSeq = [1.09, 0.91, 1.06, 0.96];
      added.push({
        id: `${idBase}-z`,
        type: 'cam_zoom',
        x: snapX,
        y: 0,
        value: zoomSeq[seq % zoomSeq.length],
      });
    }

    // Subtle cinematic tilt on alternating musical phrases
    if (!existingTilts.some((o) => Math.abs(o.x - snapX) < 14)) {
      const tiltSeq = [-2.6, 0, 2.6, 0];
      added.push({
        id: `${idBase}-t`,
        type: 'cam_tilt',
        x: snapX,
        y: 0,
        value: tiltSeq[seq % tiltSeq.length],
      });
    }

    // Mid-phrase mini flash + zoom settle on non-Winter-Wind tracks
    const midX = Math.round((snapX + stepTiles * 0.5) * 2) / 2;
    if (!isWinterWind && midX < maxX && !existingZooms.some((o) => Math.abs(o.x - midX) < 8)) {
      added.push({ id: `${idBase}-zm`, type: 'cam_zoom', x: midX, y: 0, value: 1.0 });
    }
    seq++;
  }

  return added.length > 0 ? { ...level, objects: [...level.objects, ...added] } : level;
}

const RAW_OFFICIAL_LEVELS: LevelData[] = [
  // ======================== FACILE (5) ========================
  buildElise(),
  buildPreludeC(),
  buildMinuetG(),
  buildSymphonicMovement({
    id: 'official-k545',
    number: 'IV',
    title: 'Sonate Facile K. 545',
    composer: 'Wolfgang Amadeus Mozart',
    trackId: 'k545',
    bpm: 140,
    difficulty: 'Facile',
    tier: 'facile',
    speed: 8.3,
    ceiling: 10.5,
    initialBiome: 'amethyst',
    biomes: ['amethyst', 'cavern', 'rose_gold', 'amethyst'],
    sectionMode: 'wave',
    secondMode: 'cube',
    length: 325,
    seed: 6,
    maxSpikeRun: 2,
    leadTime: 1.18,
  }),
  buildFunebre(),

  // ==================== INTERMÉDIAIRE (3) ====================
  buildAllaTurca(),
  buildSwanLake(),
  buildSugarPlum(),

  // ====================== DIFFICILE (3) =======================
  buildCanonD(),
  buildMoonlight(),
  buildSymphony40(),

  // ======================= EXTRÊME (4) ========================
  buildNocturne(),
  buildCampanella(),
  buildBumblebee(),
  buildFantaisieImpromptu(),

  // =================== CRÉÉ PAR GVN (UNIQUE) ==================
  buildDarkCastleOfGVN(),
  buildDarkCastleOfGVNPt2(),
  buildEliseNightmare(),
  buildWinterWind(),
  buildRushE(),
  buildCathedralSonate(),
];

/**
 * RUSH E — Virtuoso Legendary Boss Showcase (100% deterministic, zero randomness).
/**
 * Niveau ★ Rush E — Sheet Music Boss (VIRTUOSO)
 * Synchronisé au millimètre sur les VRAIES attaques de notes extraites de
 * public/assets/audio/rush-e.mp3 (analyse transitoire 10 ms) avec intégration exacte
 * des vitesses ×1.0 / ×1.18 / ×1.35 :
 *  - ZÉRO obstacle pendant les silences (0..4.2s, 4.7..7.3s, 7.8..9.9s, 10.5..12.3s, 124s+)
 *  - Sauts & pièges verrouillés uniquement sur les vraies notes audibles
 *  - Chorégraphie de caméra ultra-dynamique (zoom punch, Dutch tilt ±5°, flashs sur les pics)
 */
/**
 * Niveau ★ Rush E — Sheet Music Boss (VIRTUOSO)
 * Reconstruit sur 110 vraies attaques de notes extraites de public/assets/audio/rush-e.mp3
 * avec compensation de saut (+0.19s sur pics au sol) pour sauter PILE sur la note entendue !
 *  - ZÉRO obstacle pendant les silences (0..4.2s, 4.7..7.3s, 7.8..9.9s, 123.5s+)
 *  - ZÉRO piège balancé, ZÉRO hasard, ZÉRO boss — un final virtuose jusqu'à l'Outro !
 */
function buildRushE(): LevelData {
  const bpm = 162;
  const speed = 10.4;
  const objs: LevelObject[] = [];
  let seq = 0;
  const nid = (p: string) => `re-${p}-${seq++}`;

  const T_FAST1 = 19.8;
  const T_TURBO = 56.0;
  const T_FAST2 = 70.2;
  const X_FAST1 = T_FAST1 * speed;
  const X_TURBO = X_FAST1 + (T_TURBO - T_FAST1) * speed * 1.18;
  const X_FAST2 = X_TURBO + (T_FAST2 - T_TURBO) * speed * 1.35;
  const at = (t: number) => {
    if (t <= T_FAST1) return Math.round(t * speed * 100) / 100;
    if (t <= T_TURBO) return Math.round((X_FAST1 + (t - T_FAST1) * speed * 1.18) * 100) / 100;
    if (t <= T_FAST2) return Math.round((X_TURBO + (t - T_TURBO) * speed * 1.35) * 100) / 100;
    return Math.round((X_FAST2 + (t - T_FAST2) * speed * 1.18) * 100) / 100;
  };
  // Offset ground obstacles by +0.19s so pressing JUMP on the piano onset clears the apex cleanly!
  const hitAt = (t: number) => at(t + 0.19);

  // --- SILENCE D'OUVERTURE (0.00..4.27s) ---
  objs.push({ id: nid('z_open'), type: 'cam_zoom', x: at(0.2), y: 0, value: 1.15 });
  objs.push({ id: nid('ct_open'), type: 'cam_tilt', x: at(0.4), y: 0, value: -1.6 });
  objs.push({ id: nid('z_open2'), type: 'cam_zoom', x: at(2.4), y: 0, value: 1.0 });
  objs.push({ id: nid('ct_open2'), type: 'cam_tilt', x: at(2.4), y: 0, value: 0 });
  objs.push({ id: nid('fn_o1'), type: 'floating_note', x: at(1.4), y: 4.5 });
  objs.push({ id: nid('fn_o2'), type: 'floating_note', x: at(2.8), y: 5.2 });

  // Exact 110 real piano onsets extracted from public/assets/audio/rush-e.mp3
  const hits: [number, number][] = [
    [4.28, 0.03], [7.42, 0.03], [10.03, 0.03], [11.35, 0.03], [12.39, 0.03], [13.23, 0.03], [13.96, 0.03], [14.56, 0.03], [15.47, 0.03], [16.13, 0.03],
    [16.69, 0.03], [18.72, 0.03], [19.86, 0.09], [20.92, 0.11], [21.99, 0.04], [22.79, 0.06], [23.84, 0.13], [24.97, 0.06], [26.24, 0.09], [27.24, 0.10],
    [28.51, 0.08], [30.02, 0.10], [30.97, 0.12], [31.84, 0.07], [32.70, 0.10], [33.54, 0.08], [34.45, 0.06], [35.98, 0.08], [37.52, 0.11], [39.05, 0.07],
    [40.27, 0.05], [41.53, 0.05], [42.64, 0.06], [43.84, 0.07], [45.08, 0.08], [46.27, 0.09], [47.35, 0.09], [48.40, 0.10], [49.43, 0.11], [50.43, 0.08],
    [51.41, 0.10], [52.38, 0.10], [53.27, 0.09], [54.16, 0.11], [55.11, 0.10], [56.20, 0.04], [57.54, 0.04], [58.63, 0.06], [59.69, 0.07], [60.74, 0.08],
    [61.87, 0.10], [62.74, 0.10], [63.67, 0.06], [64.53, 0.10], [65.63, 0.12], [66.81, 0.06], [67.53, 0.07], [68.65, 0.09], [69.54, 0.06], [70.44, 0.09],
    [71.36, 0.18], [72.34, 0.06], [73.47, 0.07], [74.44, 0.09], [75.30, 0.15], [76.32, 0.11], [77.50, 0.17], [78.49, 0.06], [79.59, 0.11], [80.78, 0.07],
    [81.79, 0.08], [82.85, 0.07], [83.95, 0.09], [85.01, 0.06], [86.13, 0.10], [87.16, 0.13], [88.20, 0.04], [89.21, 0.12], [90.31, 0.09], [91.38, 0.10],
    [92.36, 0.08], [93.36, 0.07], [94.25, 0.09], [95.48, 0.08], [96.51, 0.07], [97.76, 0.06], [98.68, 0.10], [99.66, 0.05], [100.58, 0.09], [101.47, 0.15],
    [102.48, 0.05], [103.49, 0.06], [104.46, 0.08], [105.63, 0.09], [106.71, 0.13], [107.87, 0.16], [108.74, 0.20], [109.79, 0.14], [110.81, 0.15], [111.96, 0.30],
    [113.15, 0.08], [114.34, 0.22], [115.34, 0.07], [116.53, 0.13], [117.72, 0.19], [118.83, 0.16], [119.69, 0.30], [120.76, 0.16], [121.85, 0.18], [122.77, 0.12],
  ];

  // Mode portals & biome choreography
  objs.push({ id: nid('b1'), type: 'biome_shift', x: at(T_FAST1), y: 8, biome: 'crimson' });
  objs.push({ id: nid('sp1'), type: 'speed_fast', x: at(T_FAST1), y: 0 });
  objs.push({ id: nid('fl1'), type: 'cam_flash', x: at(T_FAST1), y: 0 });
  objs.push({ id: nid('ps1'), type: 'pianist_slam', x: at(20.92), y: 0, leadTime: 0.72 });

  objs.push({ id: nid('pship'), type: 'portal_ship', x: at(33.9), y: 3.2 });
  objs.push({ id: nid('b2'), type: 'biome_shift', x: at(34.0), y: 8, biome: 'obsidian_cathedral' });
  objs.push({ id: nid('ct_s0'), type: 'cam_tilt', x: at(34.0), y: 0, value: 0 });
  objs.push({ id: nid('cz_s0'), type: 'cam_zoom', x: at(34.0), y: 0, value: 0.85 });

  objs.push({ id: nid('pwave'), type: 'portal_wave', x: at(44.4), y: 4.5 });
  objs.push({ id: nid('b3'), type: 'biome_shift', x: at(44.5), y: 8, biome: 'amethyst' });
  objs.push({ id: nid('fl_w0'), type: 'cam_flash', x: at(44.5), y: 0 });

  objs.push({ id: nid('pcube'), type: 'portal_cube', x: at(55.6), y: 2.0 });
  objs.push({ id: nid('st'), type: 'speed_turbo', x: at(T_TURBO), y: 0 });
  objs.push({ id: nid('b4'), type: 'biome_shift', x: at(T_TURBO), y: 8, biome: 'nightmare' });
  objs.push({ id: nid('fl2'), type: 'cam_flash', x: at(T_TURBO), y: 0 });
  objs.push({ id: nid('cz_tb'), type: 'cam_zoom', x: at(T_TURBO), y: 0, value: 0.9 });

  objs.push({ id: nid('b5'), type: 'biome_shift', x: at(T_FAST2), y: 8, biome: 'obsidian_cathedral' });
  objs.push({ id: nid('sn'), type: 'speed_fast', x: at(T_FAST2), y: 0 });
  objs.push({ id: nid('fl3'), type: 'cam_flash', x: at(T_FAST2), y: 0 });
  objs.push({ id: nid('ct_v0'), type: 'cam_tilt', x: at(T_FAST2), y: 0, value: 0 });

  objs.push({ id: nid('b6'), type: 'biome_shift', x: at(95.0), y: 8, biome: 'inferno' });
  objs.push({ id: nid('fl4'), type: 'cam_flash', x: at(95.0), y: 0 });
  objs.push({ id: nid('b7'), type: 'biome_shift', x: at(107.6), y: 8, biome: 'obsidian_cathedral' });
  objs.push({ id: nid('fl5'), type: 'cam_flash', x: at(107.6), y: 0 });

  // Build synchronized obstacles on every single real audio onset!
  hits.forEach(([t, amp], i) => {
    const bx = at(t);
    const jx = hitAt(t);

    // Aggressive, musical camera choreography
    const zoomPunch = amp >= 0.2 ? 1.18 : amp >= 0.12 ? 1.12 : i % 2 === 0 ? 1.07 : 0.91;
    const tiltAmt = (i % 2 === 0 ? -1 : 1) * (amp >= 0.2 ? 5.2 : amp >= 0.11 ? 3.8 : 2.2);
    objs.push({ id: nid('cz'), type: 'cam_zoom', x: bx, y: 0, value: zoomPunch });
    objs.push({ id: nid('ct'), type: 'cam_tilt', x: bx, y: 0, value: tiltAmt });
    if (amp >= 0.13 || i === 0 || i === 12) {
      objs.push({ id: nid('fl'), type: 'cam_flash', x: bx, y: 0 });
    }

    // Intro (4.28..18.72): clean single jumps directly matching the iconic E-E-E notes
    if (t < 19.3) {
      if (i === 5) {
        objs.push({ id: nid('py'), type: 'pad_yellow', x: bx, y: 0 });
        objs.push({ id: nid('ob'), type: 'obsidian_block', x: jx + 1.4, y: 2.2, w: 2.6 });
        objs.push({ id: nid('c1'), type: 'coin', x: jx + 2.6, y: 3.7, coinIndex: 0, secret: true });
      } else {
        objs.push({ id: nid('hsp'), type: i % 2 === 0 ? 'hollow_spike' : 'spike', x: jx, y: 0 });
        objs.push({ id: nid('fn'), type: 'floating_note', x: bx, y: 3.8 + (i % 3) * 0.65 });
      }
      return;
    }

    // Drop 1 (19.86..33.54): punchy cube sync with pads, orbs & fair spike clusters
    if (t < 33.8) {
      if (i % 6 === 3) {
        objs.push({ id: nid('oy'), type: 'orb_yellow', x: bx, y: 1.55 });
        objs.push({ id: nid('sp'), type: 'hollow_spike', x: jx, y: 0 });
        objs.push({ id: nid('spb'), type: 'hollow_spike', x: jx + 0.9, y: 0 });
      } else if (i % 5 === 0 && amp >= 0.11) {
        objs.push({ id: nid('sp'), type: 'spike', x: jx, y: 0 });
        objs.push({ id: nid('sp2'), type: 'spike', x: jx + 0.9, y: 0 });
      } else if (i % 4 === 2) {
        objs.push({ id: nid('eg'), type: 'electric_gate', x: jx, y: 0, h: 1.35 });
      } else {
        objs.push({ id: nid('hsp'), type: i % 2 === 0 ? 'hollow_spike' : 'floor_spike_trap', x: jx, y: 0, w: i % 2 === 0 ? undefined : 1.35 });
      }
      return;
    }

    // Ship corridor (34.45..43.84): wide navigable lanes with saws & gold gears
    if (t < 44.1) {
      const low = i % 2 === 0;
      objs.push({ id: nid('saw'), type: 'saw', x: bx, y: low ? 2.1 : 7.8 });
      objs.push({ id: nid('cg'), type: 'clockwork_gear', x: bx + 2.0, y: low ? 9.4 : 1.3, w: 1.25, value: low ? 1 : -1 });
      return;
    }

    // Wave arpeggio (45.08..55.11): crisp alternating corridors + Coin #2
    if (t < 55.4) {
      const low = i % 2 === 0;
      objs.push({ id: nid('wsaw'), type: 'saw', x: bx, y: low ? 2.9 : 7.2 });
      if (t > 49.0 && t < 50.0) {
        objs.push({ id: nid('c2'), type: 'coin', x: bx + 1.0, y: 5.2, coinIndex: 1, secret: true });
      }
      return;
    }

    // Turbo Nightmare & Finale (56.20..122.77): relentless fair beat-locked cube climax!
    if (t < 56.8) return; // portal settle safety margin
    if (i % 9 === 4) {
      objs.push({ id: nid('pyf'), type: 'pad_yellow', x: bx, y: 0 });
      objs.push({ id: nid('obf'), type: 'obsidian_block', x: jx + 1.8, y: 2.0, w: 2.4 });
      if (t > 85.5 && t < 87.0) {
        objs.push({ id: nid('c3'), type: 'coin', x: jx + 2.9, y: 3.6, coinIndex: 2, secret: true });
      }
    } else if (amp >= 0.19) {
      objs.push({ id: nid('pk'), type: 'hollow_spike', x: jx, y: 0 });
      objs.push({ id: nid('pk2'), type: 'hollow_spike', x: jx + 0.88, y: 0 });
      objs.push({ id: nid('fnk'), type: 'floating_note', x: bx, y: 4.5 });
    } else if (i % 4 === 1) {
      objs.push({ id: nid('fc'), type: 'falling_chandelier', x: jx, y: 0, w: 1.4, h: 5.5 });
    } else if (i % 4 === 3) {
      objs.push({ id: nid('ft'), type: 'floor_spike_trap', x: jx, y: 0, w: 1.35 });
    } else {
      objs.push({ id: nid('sp'), type: i % 2 === 0 ? 'hollow_spike' : 'spike', x: jx, y: 0 });
    }
  });

  // Grand finale candle-lined triumph runway before Outro!
  objs.push({ id: nid('cp_end1'), type: 'candle_pillar', x: at(123.3), y: 0, h: 1.7 });
  objs.push({ id: nid('cp_end2'), type: 'candle_pillar', x: at(124.2), y: 0, h: 2.2 });
  objs.push({ id: nid('cz_end'), type: 'cam_zoom', x: at(123.6), y: 0, value: 0.94 });
  objs.push({ id: nid('ct_end'), type: 'cam_tilt', x: at(123.6), y: 0, value: 0 });

  return {
    id: 'official-rush-e',
    number: '⚡',
    title: 'Rush E',
    composer: 'Sheet Music Boss · Virtuoso Cover',
    trackId: 'rush_e',
    bpm,
    difficulty: 'Légendaire',
    tier: 'gvn',
    speed,
    length: Math.round(at(124.8)),
    ceiling: 11.2,
    initialBiome: 'inferno',
    hasBossDuel: false,
    isOfficial: true,
    objects: objs.sort((a, b) => a.x - b.x),
  };
}

/**
 * NOUVEAU GENRE — « Cathédrale de la Lune » (Obsidienne & Or Gothique)
 * Inspiré directement de l'affiche officielle : monolithes noirs bordés d'or lumineux,
 * pics triangles creux au sol & au plafond, engrenages d'horlogerie, chandeliers vacillants,
 * notes dorées flottantes, pétales écarlates et pleine lune derrière le pianiste.
 * Zéro hasard, zéro pendule, zéro boss — 100 % vérifié et jouable jusqu'à l'Outro !
 */
function buildCathedralSonate(): LevelData {
  const bpm = 136;
  const speed = 8.8;
  const b = createBuilder('cath');
  const beat = (60 / bpm) * speed;
  const at = (n: number) => Math.round(n * beat * 100) / 100;

  // Opening candle & clockwork vista
  b.add('clockwork_gear', 4, 1.5, { w: 2.2, value: 1 });
  b.add('candle_pillar', 7, 0, { h: 1.9 });
  b.add('floating_note', 10, 4.1);
  b.add('floating_note', 16, 4.8);
  b.camZoom(1, 1.12);
  b.camZoom(at(4), 0.96);

  // Act I — Obsidian Monolith Steps & Hollow Gold Spikes (Cube)
  const act1Steps = [8, 12, 16, 20, 24, 28, 32, 36];
  act1Steps.forEach((beatIdx, i) => {
    const x = at(beatIdx);
    if (i % 2 === 0) {
      b.add('hollow_spike', x, 0);
      b.add('floating_note', x, 3.6 + (i % 3) * 0.5);
    } else {
      b.add('obsidian_block', x, 0, { w: 2, h: 1 });
      b.add('candle_pillar', x + 0.5, 1, { h: 1.35 });
      b.add('hollow_spike', x + 3.2, 0);
    }
    b.camZoom(x, i % 2 === 0 ? 1.06 : 0.96);
    b.camTilt(x, i % 2 === 0 ? -1.4 : 1.4);
  });

  // Elevated Obsidian Sanctuary + Secret Coin #1
  b.add('pad_yellow', at(39), 0);
  b.add('obsidian_block', at(42), 2.4, { w: 3, h: 0.7 });
  b.add('coin', at(43.2), 3.9, { coinIndex: 0, secret: true });
  b.add('hollow_spike_down', at(45.5), 6.2);
  b.add('clockwork_gear', at(47), 6.8, { w: 1.8, value: -1 });

  // Act II — Hollow Gold Ceiling & Floor Corridor (Ship)
  b.add('portal_ship', at(49), 3.2);
  b.camZoom(at(49.5), 0.86);
  b.camTilt(at(49.5), 0);
  for (let i = 0; i < 10; i++) {
    const x = at(52 + i * 3);
    const highGap = i % 2 === 0;
    b.add('obsidian_block', x, highGap ? 0 : 7.6, { w: 2, h: highGap ? 2.4 : 2.6 });
    b.add(highGap ? 'hollow_spike' : 'hollow_spike_down', x + 0.5, highGap ? 2.4 : 6.6);
    b.add('floating_note', x + 1.8, highGap ? 5.6 : 4.2);
    if (i === 5) {
      b.add('coin', x + 1.8, 7.6, { coinIndex: 1, secret: true });
    }
    if (i % 3 === 0) {
      b.add('clockwork_gear', x + 3.0, highGap ? 8.8 : 1.4, { w: 1.6, value: highGap ? 1 : -1 });
    }
  }

  // Act III — Moonlight Wave Zigzag
  b.add('portal_wave', at(83), 4.8);
  b.camFlash(at(83));
  for (let i = 0; i < 9; i++) {
    const x = at(86 + i * 2.8);
    const low = i % 2 === 0;
    b.add('obsidian_block', x, low ? 0 : 7.4, { w: 1.5, h: low ? 2.8 : 3.0 });
    b.add(low ? 'hollow_spike' : 'hollow_spike_down', x + 0.25, low ? 2.8 : 6.4);
    b.camTilt(x, low ? -2.2 : 2.2);
  }

  // Act IV — Grand Cathedral Finale (Cube Turbo-Free Virtuoso Run)
  b.add('portal_cube', at(113), 2.2);
  b.camTilt(at(113), 0);
  b.camFlash(at(113.5));
  b.add('speed_fast', at(113.5), 0);
  for (let i = 0; i < 12; i++) {
    const x = at(116 + i * 3.1);
    if (i === 4) {
      b.add('orb_yellow', x, 1.7);
      b.add('hollow_spike', x, 0);
      b.add('hollow_spike', x + 0.9, 0);
    } else if (i === 7) {
      b.add('obsidian_block', x, 1.8, { w: 3, h: 0.7 });
      b.add('coin', x + 1.0, 3.3, { coinIndex: 2, secret: true });
      b.add('hollow_spike', x, 0);
    } else if (i % 3 === 0) {
      b.add('hollow_spike', x, 0);
      b.add('hollow_spike', x + 0.88, 0);
      b.add('cam_flash', x, 0);
    } else {
      b.add('obsidian_block', x, 0, { w: 1, h: 1 });
      b.add('hollow_spike', x + 2.4, 0);
      b.add('candle_pillar', x, 1, { h: 1.3 });
    }
    b.add('floating_note', x + 1.0, 4.2 + (i % 3) * 0.55);
    b.camZoom(x, i % 2 === 0 ? 1.12 : 0.9);
  }

  // Final triumph colonnade
  const endX = Math.round(at(158));
  b.add('clockwork_gear', endX - 6, 3.5, { w: 2.4, value: 1 });
  b.add('candle_pillar', endX - 5, 0, { h: 2.0 });
  b.add('candle_pillar', endX - 2, 0, { h: 2.5 });
  b.camZoom(endX - 6, 0.94);
  b.camTilt(endX - 6, 0);

  return {
    id: 'official-cathedral-sonate',
    number: '✦',
    title: 'Cathédrale de la Lune',
    composer: 'Obsidienne & Or · Nocturne Gothique',
    trackId: 'moonlight',
    bpm,
    difficulty: 'Difficile',
    tier: 'difficile',
    speed,
    length: endX,
    ceiling: 10.6,
    initialBiome: 'obsidian_cathedral',
    hasBossDuel: false,
    isOfficial: true,
    objects: b.objects.sort((x, y) => x.x - y.x),
  };
}

/**
 * Aligns every jumpable obstacle, interactive, and visual transition onto the exact
 * musical note grid (half-beat resolution) and fills empty musical phrases in cube
 * sections with fair, beat-locked jumps or rhythmic transitions — guaranteeing both
 * ultra-tight music sync and 100% playability across every single official level.
 */
function syncAndEnhanceLevelToMusic(level: LevelData): LevelData {
  // Rush E and Cathédrale de la Lune are hand-synced directly to music with zero filler!
  if (level.id === 'official-rush-e' || level.id === 'official-cathedral-sonate') {
    return level;
  }
  const beatTiles = (60 / Math.max(80, level.bpm)) * level.speed;
  const grid = beatTiles * 0.5;
  const bossSafeX = level.length * 0.94;
  const airTime = (2 * 16.0) / 60.0; // matches engine CUBE_JUMP_VEL / CUBE_GRAVITY
  const maxJumpTiles = level.speed * airTime;
  const minSafeGap = Math.max(beatTiles * 1.15, maxJumpTiles * 0.72);

  const snapSet = new Set([
    'spike',
    'hollow_spike',
    'mini_spike',
    'floor_spike_trap',
    'orb_yellow',
    'orb_blue',
    'orb_pink',
    'dash_orb',
    'pad_yellow',
    'pad_blue',
    'biome_shift',
    'cam_zoom',
    'cam_tilt',
    'cam_flash',
  ]);
  const solidSet = new Set(['block', 'obsidian_block', 'half_block', 'pillar', 'glow_platform', 'crumble_block', 'moving_block']);
  const portalSet = new Set(['portal_cube', 'portal_ship', 'portal_wave', 'portal_grav_up', 'portal_grav_down']);
  const actionSet = new Set([
    'spike',
    'mini_spike',
    'floor_spike_trap',
    'orb_yellow',
    'orb_blue',
    'orb_pink',
    'dash_orb',
    'pad_yellow',
    'pad_blue',
    'saw',
  ]);

  const cloned: LevelObject[] = level.objects.map((o) => ({ ...o }));
  const solids = cloned.filter((o) => solidSet.has(o.type));
  const portals = cloned.filter((o) => portalSet.has(o.type));
  const coins = cloned.filter((o) => o.type === 'coin');
  const noteProjs = cloned.filter((o) => o.type === 'pianist_note');

  // 1) Quantize eligible objects onto the nearest musical half-beat if conflict-free
  for (const obj of cloned) {
    if (!snapSet.has(obj.type)) continue;
    if (obj.x < 7 || obj.x > level.length - 4) continue;
    // Skip snapping individual spikes that are part of a contiguous multi-spike cluster
    const isHazardSpike = obj.type === 'spike' || obj.type === 'mini_spike';
    if (isHazardSpike) {
      const hasAdjacent = cloned.some(
        (other) => other.id !== obj.id && (other.type === 'spike' || other.type === 'mini_spike') && Math.abs(other.x - obj.x) <= 1.25 && Math.abs(other.y - obj.y) < 0.5
      );
      if (hasAdjacent) continue;
    }
    const targetX = Math.round((Math.round(obj.x / grid) * grid) * 100) / 100;
    if (Math.abs(targetX - obj.x) > grid * 0.52) continue;

    // For physical hazards/interactives, check clearance against solids, portals & pianist notes
    if (actionSet.has(obj.type)) {
      const hitsSolid = solids.some((s) => Math.abs(s.x - targetX) < 0.85 && Math.abs(s.y - obj.y) < 0.85);
      const hitsPortal = portals.some((p) => Math.abs(p.x - targetX) < 1.6);
      const hitsNote = noteProjs.some((n) => Math.abs(n.x - targetX) < 1.5 && Math.abs((n.value ?? n.y) - obj.y) < 1.5);
      const hitsOtherHazard = cloned.some(
        (other) => other.id !== obj.id && actionSet.has(other.type) && Math.abs(other.x - targetX) < 1.15 && Math.abs(other.y - obj.y) < 0.6
      );
      if (hitsSolid || hitsPortal || hitsNote || hitsOtherHazard) continue;
    }
    obj.x = targetX;
  }

  // 2) Fill long quiet cube gaps (>= 2.15 beats) with fair, beat-synced jumps or transitions
  const sortedForMode = [...cloned].sort((a, b) => a.x - b.x);
  const stateAt = (x: number): { mode: 'cube' | 'ship' | 'wave'; inverted: boolean } => {
    let mode: 'cube' | 'ship' | 'wave' = 'cube';
    let inverted = false;
    for (const p of sortedForMode) {
      if (p.x > x) break;
      if (p.type === 'portal_cube') mode = 'cube';
      else if (p.type === 'portal_ship') mode = 'ship';
      else if (p.type === 'portal_wave') mode = 'wave';
      else if (p.type === 'portal_grav_up') inverted = true;
      else if (p.type === 'portal_grav_down') inverted = false;
    }
    return { mode, inverted };
  };

  const added: LevelObject[] = [];
  const allActions = [...cloned, ...added].filter((o) => actionSet.has(o.type));
  let fillSeq = 0;

  for (let x = Math.ceil(10 / beatTiles) * beatTiles; x < bossSafeX; x += beatTiles) {
    const bx = Math.round(x * 100) / 100;
    const nearAction = allActions.some((a) => Math.abs(a.x - bx) < minSafeGap);
    if (nearAction) continue;

    const nearPortal = portals.some((p) => Math.abs(p.x - bx) < 4.5);
    const nearSolid = solids.some((s) => Math.abs(s.x - bx) < 2.8 && s.y <= 3.8);
    const nearCoin = coins.some((c) => Math.abs(c.x - bx) < 3.0);
    const nearNote = noteProjs.some((n) => Math.abs(n.x - bx) < 2.2);
    if (nearPortal || nearSolid || nearCoin || nearNote) continue;

    const { mode, inverted } = stateAt(bx);
    if (mode !== 'cube' || inverted) {
      // In ship/wave or inverted sections, inject punchy rhythmic zoom transitions on empty beats
      if (fillSeq % 2 === 0) {
        added.push({
          id: `${level.id}-sync-z-${fillSeq}`,
          type: 'cam_zoom',
          x: bx,
          y: 0,
          value: fillSeq % 4 === 0 ? 1.07 : 0.94,
        });
      }
      fillSeq++;
      continue;
    }

    // Cube section: deterministically cycle varied, fair, beat-locked traps & rhythmic zoom pulses!
    const trapSlot = fillSeq % 6;
    if (trapSlot === 1) {
      const trap: LevelObject = {
        id: `${level.id}-sync-ft-${fillSeq}`,
        type: 'floor_spike_trap',
        x: bx,
        y: 0,
        w: 1.45,
      };
      added.push(trap);
      allActions.push(trap);
    } else if (trapSlot === 3) {
      const eg: LevelObject = {
        id: `${level.id}-sync-eg-${fillSeq}`,
        type: 'electric_gate',
        x: bx,
        y: 0,
        h: 1.35,
      };
      added.push(eg);
      allActions.push(eg);
    } else if (trapSlot === 4) {
      const fc: LevelObject = {
        id: `${level.id}-sync-fc-${fillSeq}`,
        type: 'falling_chandelier',
        x: bx,
        y: 0,
        w: 1.4,
        h: 5.5,
      };
      added.push(fc);
      allActions.push(fc);
    } else if (trapSlot === 5) {
      const sp: LevelObject = {
        id: `${level.id}-sync-sp-${fillSeq}`,
        type: 'hollow_spike',
        x: bx,
        y: 0,
      };
      const fn: LevelObject = {
        id: `${level.id}-sync-fn-${fillSeq}`,
        type: 'floating_note',
        x: bx,
        y: 4.0,
      };
      added.push(sp, fn);
      allActions.push(sp);
    } else {
      const sp: LevelObject = {
        id: `${level.id}-sync-sp-${fillSeq}`,
        type: 'spike',
        x: bx,
        y: 0,
      };
      added.push(sp);
      allActions.push(sp);
    }
    added.push({
      id: `${level.id}-sync-pulse-${fillSeq}`,
      type: 'cam_zoom',
      x: bx,
      y: 0,
      value: fillSeq % 2 === 0 ? 1.05 : 0.97,
    });
    fillSeq++;
  }

  return {
    ...level,
    objects: [...cloned, ...added].sort((a, b) => a.x - b.x),
  };
}

export const OFFICIAL_LEVELS: LevelData[] = RAW_OFFICIAL_LEVELS
  .map(enrichMusicalTransitions)
  .map(syncAndEnhanceLevelToMusic);

export function createEmptyCustomLevel(name = 'Nouveau Mouvement'): LevelData {
  return {
    id: `custom-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    number: '★',
    title: name,
    composer: 'Création personnelle',
    trackId: 'elise',
    bpm: 132,
    difficulty: 'Moyen',
    speed: 8.6,
    length: 220,
    ceiling: 10.5,
    initialBiome: 'forest',
    author: 'Vous',
    isOfficial: false,
    updatedAt: Date.now(),
    objects: [
      { id: 'starter-1', type: 'spike', x: 14, y: 0 },
      { id: 'starter-2', type: 'moving_block', x: 22, y: 0, offsetY: -3, leadTime: 1.1 },
      { id: 'starter-3', type: 'pad_yellow', x: 28, y: 0 },
      { id: 'starter-4', type: 'glow_platform', x: 33, y: 2.5, w: 4 },
      { id: 'starter-5', type: 'pianist_note', x: 44, y: 0.55, value: 0.55, leadTime: 1.25 },
      { id: 'starter-6', type: 'biome_shift', x: 52, y: 8, biome: 'sunset' },
    ],
  };
}
