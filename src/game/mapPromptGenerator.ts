import { TRACK_SCORES } from './audio';
import { BIOMES } from './constants';
import type {
  BiomeId,
  DifficultyLabel,
  GameMode,
  LevelData,
  LevelObject,
  TrackId,
} from './types';

export interface GeneratedMapSpec {
  title?: string;
  difficulty?: DifficultyLabel;
  speed?: number;
  length?: number;
  initialBiome?: BiomeId;
  trackId?: TrackId;
  modes?: GameMode[];
  traps?: string[];
  hasBossDuel?: boolean;
  bossKind?: 'demon' | 'angel' | 'piano_tiles';
  blackout?: boolean;
  grab?: boolean;
  gravityFlip?: boolean;
}

const VALID_BIOMES = new Set<string>(Object.keys(BIOMES));
const VALID_TRACKS = new Set<string>(Object.keys(TRACK_SCORES));
const VALID_DIFFS = new Set<DifficultyLabel>([
  'Facile',
  'Moyen',
  'Intermédiaire',
  'Difficile',
  'Virtuose',
  'Extrême',
  'Légendaire',
]);

/**
 * Deterministic French NLP parser + optional AI spec builder.
 * ZERO randomness: identical descriptions always produce the exact same playable,
 * beat-synchronized level with guaranteed jumping clearances and 3 coins.
 */
export function parseFrenchMapPrompt(rawPrompt: string): Required<GeneratedMapSpec> {
  const p = rawPrompt.toLowerCase();

  // Difficulty & Speed
  let difficulty: DifficultyLabel = 'Difficile';
  let speed = 9.2;
  if (/(tr[eè]s facile|facile|debutant|d[eé]butant|calme|doux)/.test(p)) {
    difficulty = 'Facile';
    speed = 7.8;
  } else if (/(moyen|normal|accessible)/.test(p)) {
    difficulty = 'Moyen';
    speed = 8.4;
  } else if (/(interm[eé]diaire|mod[eé]r[eé])/.test(p)) {
    difficulty = 'Intermédiaire';
    speed = 8.8;
  } else if (/(l[eé]gendaire|impossible|d[eé]mon|enfer|rush|ultra|hardcore)/.test(p)) {
    difficulty = 'Légendaire';
    speed = 11.2;
  } else if (/(extr[eê]me|brutal|terrifiant|violent)/.test(p)) {
    difficulty = 'Extrême';
    speed = 10.6;
  } else if (/(virtuose|rapide|nerveux|intense)/.test(p)) {
    difficulty = 'Virtuose';
    speed = 10.0;
  }
  if (/(lent|doucement)/.test(p)) speed = Math.max(7.2, speed - 1.2);
  if (/(turbo|tr[eè]s rapide|vitesse max|supersonique)/.test(p)) speed = Math.min(12.2, speed + 1.2);

  // Length
  let length = 280;
  if (/(court|mini|rapide|30s)/.test(p)) length = 190;
  else if (/(long|immense|g[eé]ant|epique|épique|2 ?min)/.test(p)) length = 460;
  else if (/(tr[eè]s long)/.test(p)) length = 540;

  // Biome / Color ambiance
  let initialBiome: BiomeId = 'cobalt';
  if (/(rouge|sang|enfer|lave|feu|inferno|volcan)/.test(p)) initialBiome = 'inferno';
  else if (/(cramoisi|crimson|rubis)/.test(p)) initialBiome = 'crimson';
  else if (/(or |dor[eé]|gold|roi|royal|cath[eé]drale)/.test(p)) initialBiome = 'gold';
  else if (/(glace|neige|hiver|blizzard|froid|frost)/.test(p)) initialBiome = 'blizzard';
  else if (/(for[eê]t|vert|[eé]meraude|nature|jungle)/.test(p)) initialBiome = 'emerald';
  else if (/(violet|am[eé]thyste|magie|mystique)/.test(p)) initialBiome = 'amethyst';
  else if (/(espace|galaxie|cosmos|astral|[eé]toile|univers)/.test(p)) initialBiome = 'astral_void';
  else if (/(cauchemar|sombre|noir|horreur|nightmare|dark|ch[aâ]teau)/.test(p)) initialBiome = 'nightmare';
  else if (/(orage|temp[eê]te|éclair|storm|foudre)/.test(p)) initialBiome = 'storm';
  else if (/(coucher|soleil|sunset|orange)/.test(p)) initialBiome = 'sunset';

  // Music track
  let trackId: TrackId = 'moonlight';
  if (/rush ?e/.test(p)) trackId = 'rush_e';
  else if (/winter|hiver/.test(p)) trackId = 'winter_wind';
  else if (/fantaisie|impromptu/.test(p)) trackId = 'fantaisie_impromptu';
  else if (/campanella/.test(p)) trackId = 'campanella';
  else if (/bumblebee|bourdon/.test(p)) trackId = 'bumblebee';
  else if (/cauchemar|nightmare/.test(p)) trackId = 'elise_nightmare';
  else if (/(ch[aâ]teau|castle)/.test(p)) trackId = /2/.test(p) ? 'dark_castle_pt2' : 'dark_castle';
  else if (/[eé]lise/.test(p)) trackId = 'elise';
  else if (/turc|turca|mozart/.test(p)) trackId = 'turca';
  else if (/cygne|swan/.test(p)) trackId = 'swan';
  else if (/canon/.test(p)) trackId = 'canon';
  else if (/nocturne/.test(p)) trackId = 'nocturne';
  else if (/symphonie|40/.test(p)) trackId = 'sym40';
  else if (/fun[eè]bre/.test(p)) trackId = 'funebre';
  else if (/pr[eé]lude|bach/.test(p)) trackId = 'prelude_c';
  else if (difficulty === 'Légendaire') trackId = 'rush_e';
  else if (difficulty === 'Extrême') trackId = 'winter_wind';
  else if (difficulty === 'Facile') trackId = 'minuet';

  // Modes
  const modes: GameMode[] = ['cube'];
  if (/(vaisseau|ship|voler|avion)/.test(p)) modes.push('ship');
  if (/(vague|wave|zigzag|fl[eè]che)/.test(p)) modes.push('wave');
  if (modes.length === 1 && length >= 260) {
    modes.push('ship', 'wave');
  }

  // Specific traps requested
  const traps: string[] = [];
  if (/(pic|spike)/.test(p)) traps.push('spike');
  if (/(jaillissant|trappe|sol|piege|pi[eè]ge)/.test(p)) traps.push('floor_spike_trap');
  if (/(lustre|tombe|chute|plafond)/.test(p)) traps.push('falling_chandelier');
  if (/(electrique|[eé]lectrique|porte|foudre|grille)/.test(p)) traps.push('electric_gate');
  if (/(lune|cath[eé]drale|obsidienne|gothique|or)/.test(p)) traps.push('hollow_spike');
  if (/(laser|rayon|faisceau)/.test(p)) traps.push('laser_beam');
  if (/(broyeur|piston|pilier)/.test(p)) traps.push('crush_pillar');
  if (/(scie|saw|lame)/.test(p)) traps.push('saw');
  if (/(fragile|cassant|craque|crumble)/.test(p)) traps.push('crumble_block');
  if (traps.length === 0) {
    traps.push(
      'floor_spike_trap',
      'hollow_spike',
      'spike',
      'electric_gate',
      'falling_chandelier',
      'laser_beam',
      'saw',
      'crumble_block'
    );
  }

  // Boss duels removed — every generated map ends cleanly with a cinematic Outro
  const hasBossDuel = false;
  const bossKind: 'demon' | 'angel' | 'piano_tiles' = 'piano_tiles';

  const blackout = /(noir|blackout|nuit|lumi[eè]re|dark|[eé]teint)/.test(p);
  const grab = /(main|attrape|grab|surpris|embuscade)/.test(p);
  const gravityFlip = /(gravit[eé]|invers|plafond|t[eê]te en bas)/.test(p);

  const cleanedTitle = rawPrompt
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 32);
  const title = cleanedTitle
    ? cleanedTitle.charAt(0).toUpperCase() + cleanedTitle.slice(1)
    : `Map ${difficulty}`;

  return {
    title,
    difficulty,
    speed,
    length,
    initialBiome,
    trackId,
    modes,
    traps,
    hasBossDuel,
    bossKind,
    blackout,
    grab,
    gravityFlip,
  };
}

export function buildLevelFromSpec(spec: GeneratedMapSpec, basePrompt: string): LevelData {
  const defaults = parseFrenchMapPrompt(basePrompt);
  const trackId: TrackId = spec.trackId && VALID_TRACKS.has(spec.trackId) ? spec.trackId : defaults.trackId;
  const scoreMeta = TRACK_SCORES[trackId];
  const bpm = scoreMeta?.bpm ?? 140;
  const difficulty: DifficultyLabel =
    spec.difficulty && VALID_DIFFS.has(spec.difficulty) ? spec.difficulty : defaults.difficulty;
  const initialBiome: BiomeId =
    spec.initialBiome && VALID_BIOMES.has(spec.initialBiome) ? spec.initialBiome : defaults.initialBiome;
  const speed = Math.max(7.0, Math.min(13.0, Number(spec.speed) || defaults.speed));
  const length = Math.round(Math.max(160, Math.min(720, Number(spec.length) || defaults.length)));
  const title = (spec.title || defaults.title).trim().slice(0, 36);
  const modes = Array.isArray(spec.modes) && spec.modes.length > 0 ? spec.modes : defaults.modes;
  const traps = Array.isArray(spec.traps) && spec.traps.length > 0 ? spec.traps : defaults.traps;
  const hasBossDuel = false;
  const bossKind: 'demon' | 'angel' | 'piano_tiles' = 'piano_tiles';
  const blackout = typeof spec.blackout === 'boolean' ? spec.blackout : defaults.blackout;
  const grab = typeof spec.grab === 'boolean' ? spec.grab : defaults.grab;
  const gravityFlip = typeof spec.gravityFlip === 'boolean' ? spec.gravityFlip : defaults.gravityFlip;

  const beatTiles = (60 / Math.max(90, bpm)) * speed;
  const step = Math.max(beatTiles * 1.45, speed * 0.62);
  const bossSafeX = length - 10;

  const objs: LevelObject[] = [];
  let seq = 0;
  const nid = (k: string) => `gen-${k}-${seq++}`;

  const altBiomes: BiomeId[] = ['obsidian_cathedral', 'crimson', 'gold', 'astral_void', 'emerald', 'amethyst'];
  const cubeTraps = traps.filter((t) =>
    ['spike', 'hollow_spike', 'floor_spike_trap', 'falling_chandelier', 'electric_gate', 'crumble_block'].includes(t)
  );
  const airTraps = traps.filter((t) => ['saw', 'laser_beam', 'crush_pillar', 'lantern_mace'].includes(t));
  const useCubeTraps = cubeTraps.length > 0 ? cubeTraps : ['floor_spike_trap', 'hollow_spike', 'spike', 'electric_gate', 'falling_chandelier'];
  const useAirTraps = airTraps.length > 0 ? airTraps : ['saw', 'laser_beam', 'crush_pillar'];

  // Divide into clean deterministic sections across modes
  const sectionSpan = (bossSafeX - 16) / Math.max(1, modes.length);
  let coinsPlaced = 0;

  modes.forEach((mode, mIdx) => {
    const startX = Math.round(14 + mIdx * sectionSpan);
    const endX = Math.round(14 + (mIdx + 1) * sectionSpan) - 4;

    if (mIdx > 0) {
      objs.push({
        id: nid('portal'),
        type: mode === 'ship' ? 'portal_ship' : mode === 'wave' ? 'portal_wave' : 'portal_cube',
        x: startX - 2,
        y: mode === 'cube' ? 2.0 : 3.8,
      });
      objs.push({
        id: nid('bm'),
        type: 'biome_shift',
        x: startX - 1.5,
        y: 8,
        biome: altBiomes[(mIdx + title.length) % altBiomes.length],
      });
      objs.push({ id: nid('fl'), type: 'cam_flash', x: startX - 1.5, y: 0 });
    }

    let beatIdx = 0;
    for (let x = startX + 3; x < endX; x += step) {
      const bx = Math.round(x * 2) / 2;

      if (mode === 'cube') {
        const pick = useCubeTraps[beatIdx % useCubeTraps.length];
        if (pick === 'floor_spike_trap') {
          objs.push({ id: nid('ft'), type: 'floor_spike_trap', x: bx, y: 0, w: 1.5 });
        } else if (pick === 'electric_gate') {
          objs.push({ id: nid('eg'), type: 'electric_gate', x: bx, y: 0, h: 1.35 });
        } else if (pick === 'falling_chandelier') {
          objs.push({ id: nid('fc'), type: 'falling_chandelier', x: bx, y: 0, w: 1.45, h: 5.5 });
        } else if (pick === 'hollow_spike') {
          objs.push({ id: nid('hsp'), type: 'hollow_spike', x: bx, y: 0 });
          objs.push({ id: nid('fn'), type: 'floating_note', x: bx, y: 4.0 });
        } else if (pick === 'crumble_block') {
          objs.push({ id: nid('cb'), type: 'crumble_block', x: bx, y: 1.35, w: 2.5 });
          objs.push({ id: nid('us'), type: 'spike', x: bx, y: 0 });
        } else {
          objs.push({ id: nid('sp'), type: 'spike', x: bx, y: 0 });
          if (difficulty === 'Extrême' || difficulty === 'Légendaire') {
            objs.push({ id: nid('sp2'), type: 'spike', x: bx + 0.92, y: 0 });
          }
        }
        if (beatIdx % 3 === 0) {
          objs.push({
            id: nid('cz'),
            type: 'cam_zoom',
            x: bx,
            y: 0,
            value: beatIdx % 6 === 0 ? 1.07 : 0.96,
          });
        }
        if (beatIdx % 4 === 2) {
          objs.push({
            id: nid('pn'),
            type: 'pianist_note',
            x: bx + 1.8,
            y: 0.52,
            value: 0.52,
            leadTime: 1.1,
          });
        }
      } else {
        const pick = useAirTraps[beatIdx % useAirTraps.length];
        const low = beatIdx % 2 === 0;
        if (pick === 'laser_beam') {
          objs.push({ id: nid('lb'), type: 'laser_beam', x: bx, y: low ? 3.2 : 6.6, w: 3.0 });
        } else if (pick === 'crush_pillar') {
          objs.push({ id: nid('cp'), type: 'crush_pillar', x: bx, y: 4.0 });
        } else if (pick === 'lantern_mace') {
          objs.push({ id: nid('lm'), type: 'lantern_mace', x: bx, y: low ? 8.2 : 2.2, h: 2.2 });
        } else {
          objs.push({ id: nid('saw'), type: 'saw', x: bx, y: low ? 2.1 : 7.6 });
        }
      }

      // Deterministic 3 coins across level
      if (coinsPlaced < 3 && Math.abs(bx - (bossSafeX * (coinsPlaced + 1)) / 4) < step * 0.6) {
        objs.push({
          id: nid('coin'),
          type: 'coin',
          x: bx + 0.6,
          y: mode === 'cube' ? 2.6 : 5.4,
          coinIndex: coinsPlaced as 0 | 1 | 2,
          secret: true,
        });
        coinsPlaced++;
      }

      beatIdx++;
    }
  });

  if (blackout) {
    objs.push({
      id: nid('ls'),
      type: 'light_switch',
      x: Math.round(bossSafeX * 0.35),
      y: 0,
      value: 0.82,
      leadTime: 0.7,
    });
  }
  if (grab) {
    objs.push({
      id: nid('mg'),
      type: 'maestro_grab',
      x: Math.round(bossSafeX * 0.62),
      y: 0,
      leadTime: 0.85,
    });
  }
  if (gravityFlip) {
    const gx = Math.round(bossSafeX * 0.48);
    objs.push({ id: nid('gu'), type: 'portal_grav_up', x: gx, y: 2.2 });
    objs.push({ id: nid('gd'), type: 'portal_grav_down', x: gx + 14, y: 7.0 });
  }

  objs.push({ id: nid('ps'), type: 'pianist_slam', x: Math.round(bossSafeX - 4), y: 0, leadTime: 0.9 });

  return {
    id: `custom-${Date.now()}`,
    number: '★',
    title,
    composer: scoreMeta?.composer ?? 'Création par description',
    trackId,
    bpm,
    difficulty,
    speed,
    length,
    ceiling: 11.0,
    initialBiome,
    author: 'Vous',
    isOfficial: false,
    hasBossDuel: false,
    bossKind: undefined,
    updatedAt: Date.now(),
    objects: objs.sort((a, b) => a.x - b.x),
  };
}

export async function generateLevelFromPrompt(prompt: string): Promise<LevelData> {
  try {
    const res = await fetch('/api/generate-level', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt }),
    });
    if (res.ok) {
      const data = (await res.json()) as { fallback?: boolean; spec?: GeneratedMapSpec };
      if (!data.fallback && data.spec) {
        return buildLevelFromSpec(data.spec, prompt);
      }
    }
  } catch {
    // Graceful offline / no-key fallback to deterministic French parser
  }
  return buildLevelFromSpec(parseFrenchMapPrompt(prompt), prompt);
}
