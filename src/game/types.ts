export type TrackId =
  | 'elise'
  | 'prelude_c'
  | 'funebre'
  | 'minuet'
  | 'turca'
  | 'k545'
  | 'swan'
  | 'sugarplum'
  | 'canon'
  | 'moonlight'
  | 'sym40'
  | 'nocturne'
  | 'campanella'
  | 'bumblebee'
  | 'dark_castle'
  | 'dark_castle_pt2'
  | 'elise_nightmare'
  | 'winter_wind'
  | 'fantaisie_impromptu'
  | 'rush_e';

export type GameMode = 'cube' | 'ship' | 'wave';

export type DifficultyLabel = 'Facile' | 'Moyen' | 'Intermédiaire' | 'Difficile' | 'Virtuose' | 'Extrême' | 'Légendaire';

export type LevelTier = 'facile' | 'intermediaire' | 'difficile' | 'extreme' | 'gvn';

export type BiomeId =
  | 'cavern'
  | 'forest'
  | 'canopy'
  | 'sunset'
  | 'storm'
  | 'aurora'
  | 'hall'
  | 'cobalt'
  | 'gold'
  | 'crimson'
  | 'emerald'
  | 'amethyst'
  | 'rose_gold'
  | 'inferno'
  | 'dark_castle'
  | 'dark_castle_pt2'
  | 'nightmare'
  | 'blizzard'
  | 'astral_void'
  | 'obsidian_cathedral';

export type SceneArtId = 'cobalt' | 'gold' | 'crimson';

export type ObjectType =
  // Solids / Relief
  | 'block'
  | 'half_block'
  | 'pillar'
  | 'glow_platform'
  | 'slope_up'
  | 'slope_down'
  // Hazards
  | 'spike'
  | 'spike_down'
  | 'mini_spike'
  | 'lantern_mace'
  | 'saw'
  | 'pendulum_blade'
  | 'laser_beam'
  | 'crush_pillar'
  | 'floor_spike_trap'
  | 'falling_chandelier'
  | 'electric_gate'
  | 'crumble_block'
  // Gothic Obsidian & Gold Cathedral style
  | 'obsidian_block'
  | 'hollow_spike'
  | 'hollow_spike_down'
  | 'clockwork_gear'
  | 'candle_pillar'
  | 'floating_note'
  // Interactives
  | 'orb_yellow'
  | 'orb_blue'
  | 'orb_pink'
  | 'dash_orb'
  | 'pad_yellow'
  | 'pad_blue'
  | 'coin'
  // Portals
  | 'portal_cube'
  | 'portal_ship'
  | 'portal_wave'
  | 'portal_grav_up'
  | 'portal_grav_down'
  | 'speed_normal'
  | 'speed_fast'
  | 'speed_turbo'
  // Pianist & Camera triggers
  | 'moving_block'
  | 'pianist_slam'
  | 'pianist_note'
  | 'cam_zoom'
  | 'cam_tilt'
  | 'cam_flash'
  | 'biome_shift'
  | 'light_switch'
  | 'maestro_grab';

export interface LevelObject {
  id: string;
  type: ObjectType;
  /** World X coordinate in tile units (0 = start). */
  x: number;
  /** World Y coordinate in tile units (0 = top of ground, positive = UP). */
  y: number;
  /** Optional width in tiles (used for glow_platform, pillar). */
  w?: number;
  /** Optional height in tiles (used for pillar, lantern_mace chain length). */
  h?: number;
  /** Moving block start Y offset in tiles (positive = drops down from above, negative = rises from below). */
  offsetY?: number;
  /** Moving block start X offset in tiles. */
  offsetX?: number;
  /** Lead time in seconds before player reaches x for pianist movement/attack animation. */
  leadTime?: number;
  /** Trigger value: zoom factor, tilt degrees, or note attack height. */
  value?: number;
  /** Biome id for biome_shift triggers. */
  biome?: BiomeId;
  /** Optional custom tint hex. */
  color?: string;
  /** Coin index (0, 1, or 2) for 3-coin-per-level collection. */
  coinIndex?: 0 | 1 | 2;
  /** Whether this coin sits on a secret / alternate path. */
  secret?: boolean;
}

export interface LevelData {
  id: string;
  number: string;
  title: string;
  composer: string;
  trackId: TrackId;
  bpm: number;
  difficulty: DifficultyLabel;
  tier?: LevelTier;
  /** Base speed in tiles per second. */
  speed: number;
  /** Total level length in tiles (end gate X). */
  length: number;
  /** Initial biome palette. */
  initialBiome: BiomeId;
  /** Optional ceiling height for ship/wave corridors in tiles (default 11). */
  ceiling?: number;
  /** Author name for custom levels. */
  author?: string;
  /** Timestamp of creation/update for custom levels. */
  updatedAt?: number;
  /** Enables the interactive 80% boss QTE duel. */
  hasBossDuel?: boolean;
  /** Selects the boss duel encounter type. */
  bossKind?: 'demon' | 'angel' | 'piano_tiles';
  objects: LevelObject[];
  isOfficial?: boolean;
}

export interface MusicEvent {
  /** Beat offset from start of track (quarter notes = 1.0). */
  beat: number;
  /** MIDI note number (60 = C4). */
  midi: number;
  /** Duration in beats. */
  dur: number;
  /** Velocity 0..1. */
  vel: number;
  /** Instrument voice. */
  voice: 'rh' | 'lh' | 'bell' | 'string' | 'timpani' | 'snare';
  /** Whether this event drives a strong pianist attack / light pulse. */
  accent?: boolean;
}

export interface PianistCue {
  time: number; // audio seconds
  midi: number;
  vel: number;
  voice: MusicEvent['voice'];
  accent: boolean;
  /** Normalized intensity 0..1 at current section of piece. */
  intensity: number;
}

export type SkinCategory =
  | 'exclusive'
  | 'composer'
  | 'cosmic'
  | 'superhero'
  | 'manga'
  | 'videogame'
  | 'demon'
  | 'fun'
  | 'classic'
  | 'pixel';

export type SkinId =
  // Exclusive Paid Legendary Skins (12 total)
  | 'maestro_sovereign'
  | 'rush_e_sovereign'
  | 'moonlight_phantom'
  | 'cathedral_gold'
  | 'crimson_rose'
  | 'clockwork_archon'
  | 'chopin_nocturne'
  | 'inferno_toccata'
  | 'glacier_requiem'
  | 'emerald_baroque'
  | 'violet_organ'
  | 'celestial_symphony'
  // Original 8
  | 'demon'
  | 'goofy'
  | 'frost'
  | 'bolt'
  | 'automaton'
  | 'classic_amber'
  | 'pixel_green'
  | 'classic_rose'
  // 20 expressive GD skins
  | 'crimson_fang'
  | 'shadow_reaper'
  | 'toxic_viper'
  | 'magma_beast'
  | 'phantom_blaze'
  | 'void_king'
  | 'cheshire_pink'
  | 'jester_gold'
  | 'cyclops_teal'
  | 'mad_pumpkin'
  | 'slimy_acid'
  | 'cyber_visor'
  | 'emerald_knight'
  | 'sakura_zen'
  | 'solar_flare'
  | 'cobalt_ninja'
  | 'pixel_tnt'
  | 'pixel_end'
  | 'pixel_gold'
  | 'pixel_ice'
  // 6 Superhero-inspired skins
  | 'hero_arachnid'
  | 'hero_bat'
  | 'hero_iron'
  | 'hero_shield'
  | 'hero_flash'
  | 'hero_solar'
  // 6 Manga/Anime-inspired skins
  | 'manga_saiyan'
  | 'manga_fox'
  | 'manga_blade'
  | 'manga_pirate'
  | 'manga_titan'
  | 'manga_domain'
  // 6 Video-Game-inspired skins
  | 'game_plumber'
  | 'game_hyrule'
  | 'game_sonic'
  | 'game_spartan'
  | 'game_hollow'
  | 'game_portal'
  // 6 Composer skins
  | 'comp_beethoven'
  | 'comp_mozart'
  | 'comp_chopin'
  | 'comp_liszt'
  | 'comp_vivaldi'
  | 'comp_bach'
  // 6 Cosmic skins
  | 'cosmic_nebula'
  | 'cosmic_eclipse'
  | 'cosmic_supernova'
  | 'cosmic_comet'
  | 'cosmic_galaxy'
  | 'cosmic_aurora'
  // 8 Extra pro skins
  | 'hero_thunder'
  | 'manga_eclipse'
  | 'game_samurai'
  | 'demon_eclipse'
  | 'gold_emperor'
  | 'cyber_neon'
  | 'pixel_prism'
  | 'fun_disco';

export interface PlayerSkin {
  id: SkinId;
  name: string;
  category: SkinCategory;
  primary: string;
  secondary: string;
  glow: string;
  trail: string;
  exclusive?: boolean;
  priceLabel?: string;
  eyeColor?: string;
  outlineColor?: string;
  auraStyle?: SkinAuraStyle;
  scaleMult?: number;
  design?: SkinCustomDesign;
}

export interface ValidationIssue {
  id: string;
  severity: 'error' | 'warning';
  x: number;
  y: number;
  message: string;
  objectId?: string;
}

export interface SavedProgress {
  bestPercent: Record<string, number>;
  completed: Record<string, boolean>;
  attempts: Record<string, number>;
  selectedSkin: SkinId;
  muted: boolean;
  showControlsHint: boolean;
  exclusiveUnlocked?: boolean;
  /** Per-skin unlock flags (e.g. maestro_sovereign, rush_e_sovereign). */
  unlockedSkins?: Record<string, boolean>;
  /** Collected coin indices (0, 1, 2) per levelId. */
  coins?: Record<string, number[]>;
}

export interface Checkpoint {
  x: number;
  y: number;
  vy: number;
  mode: GameMode;
  gravityDir: 1 | -1;
  speedMult: number;
  biome: BiomeId;
  camZoom: number;
  camTilt: number;
}

export type DodgeDirection = 'up' | 'down' | 'left' | 'right';

export interface PianoTileNoteHUD {
  id: number;
  lane: 0 | 1 | 2 | 3;
  /** 0 = top of track, 1 = strike line, >1 = passed */
  progress: number;
  hit?: boolean;
  missed?: boolean;
}

export interface BossDuelHUDState {
  active: boolean;
  bossKind?: 'demon' | 'angel' | 'piano_tiles';
  bossName: string;
  hits: number; // 0 -> maxHits
  maxHits: number;
  hp: number;
  maxHp: number;
  vulnerable: boolean;
  wave: number;
  totalWaves: number;
  direction: DodgeDirection;
  promptDir?: DodgeDirection | null;
  realm?: 'normal' | 'inverted' | 'universe';
  attackLabel?: string;
  combo?: number;
  timeRatio: number; // 1 -> 0 remaining
  feedback: string | null;
  feedbackKind: 'perfect' | 'hit' | 'victory' | null;
  /** Falling piano notes for the Piano Tiles boss duel. */
  pianoNotes?: PianoTileNoteHUD[];
  activeLaneFlash?: number | null;
}

export interface CinematicHUDState {
  kind: 'intro' | 'outro';
  alpha: number; // 0..1
  levelNumber: string;
  title: string;
  composer: string;
  accentColor: string;
}

export interface RuntimeHUDState {
  phase: 'menu' | 'playing' | 'paused' | 'victory' | 'editor';
  levelTitle: string;
  levelNumber: string;
  composer: string;
  percent: number;
  attempt: number;
  practiceMode: boolean;
  checkpoints: number;
  elapsedSec: number;
  bestPercent: number;
  isNewBest: boolean;
  fromEditor: boolean;
  mode: GameMode;
  muted: boolean;
  bossDuel: BossDuelHUDState | null;
  cinematic: CinematicHUDState | null;
  /** Which of the 3 level coins have been collected this run. */
  runCoins: [boolean, boolean, boolean];
  /** Total best coins collected across runs for current level (0..3). */
  bestCoins: number;
}

export type SkinAuraStyle =
  | 'default'
  | 'spark'
  | 'flame'
  | 'notes'
  | 'frost'
  | 'lightning'
  | 'prism';

export type SkinEyeStyle =
  | 'default'
  | 'angry'
  | 'round'
  | 'visor'
  | 'cyclops'
  | 'diamond'
  | 'happy'
  | 'x'
  | 'slit'
  | 'pixel'
  | 'hollow'
  | 'stars'
  | 'none';

export type SkinMouthStyle =
  | 'default'
  | 'smile'
  | 'grin'
  | 'fangs'
  | 'zigzag'
  | 'smirk'
  | 'equalizer'
  | 'line'
  | 'o'
  | 'pixel'
  | 'none';

export type SkinAccessory =
  | 'none'
  | 'crown'
  | 'horns'
  | 'halo'
  | 'ears'
  | 'spikes'
  | 'headband'
  | 'shades'
  | 'wings'
  | 'bolts'
  | 'gem'
  | 'tophat';

export type SkinPattern =
  | 'none'
  | 'gradient'
  | 'stripes'
  | 'diagonal'
  | 'grid'
  | 'checker'
  | 'diamond'
  | 'dots'
  | 'cracks'
  | 'circuit'
  | 'pixel'
  | 'ring';

export type SkinShape = 'rounded' | 'sharp' | 'chamfer' | 'octagon';

export interface SkinCustomDesign {
  eyeStyle?: SkinEyeStyle;
  mouthStyle?: SkinMouthStyle;
  accessory?: SkinAccessory;
  pattern?: SkinPattern;
  shape?: SkinShape;
  patternColor?: string;
  mouthColor?: string;
  accessoryColor?: string;
  outlineWidth?: number;
  innerBevel?: boolean;
  imageUrl?: string;
}

export interface SkinOverride {
  name?: string;
  primary?: string;
  secondary?: string;
  glow?: string;
  trail?: string;
  eyeColor?: string;
  outlineColor?: string;
  auraStyle?: SkinAuraStyle;
  scaleMult?: number;
  design?: SkinCustomDesign;
}

export interface AdminKeyBindings {
  jump: string;
  pause: string;
  restart: string;
  checkpoint: string;
  pianoLane0: string;
  pianoLane1: string;
  pianoLane2: string;
  pianoLane3: string;
  bossUp: string;
  bossDown: string;
  bossLeft: string;
  bossRight: string;
}

export interface AdminTouchConfig {
  touchMode: 'screen' | 'button';
  showJumpButton: boolean;
  jumpButtonSide: 'left' | 'right' | 'center';
  jumpButtonSize: 'sm' | 'md' | 'lg';
  jumpButtonLabel: string;
  pianoLaneLabels: [string, string, string, string];
  showControlsHint: boolean;
  customHintText: string;
  showProgressBar: boolean;
  showLevelTitle: boolean;
  showAttemptCounter: boolean;
  showCoinsHud: boolean;
  showMuteBtn: boolean;
  showRestartBtn: boolean;
  showPauseBtn: boolean;
}

export type MenuButtonId =
  | 'tuto'
  | 'shop'
  | 'account'
  | 'top_settings'
  | 'icons'
  | 'play'
  | 'editor'
  | 'settings'
  | 'stats'
  | 'trophies'
  | 'levels'
  | 'remix';

export interface MenuButtonConfig {
  id: MenuButtonId;
  visible: boolean;
  label: string;
}

export interface AdminMenuLayout {
  topButtons: MenuButtonConfig[];
  trioButtons: MenuButtonConfig[];
  bottomButtons: MenuButtonConfig[];
  buttonScale: number;
  showLogo: boolean;
  showClef: boolean;
  showNotes: boolean;
  showSubtitle: boolean;
}

export interface AdminPhysicsConfig {
  cubeGravityMult: number;
  cubeJumpMult: number;
  shipGravityMult: number;
  shipThrustMult: number;
  waveSlopeMult: number;
  hitboxForgiveness: number;
  coyoteTimeSec: number;
  jumpBufferSec: number;
  bossHp: number;
  bossHits: number;
}

export interface AdminThemeConfig {
  menuBgTop: string;
  menuBgBottom: string;
  accentColor: string;
  accentSecondary: string;
  textColor: string;
  panelBg: string;
  borderColor: string;
  hudBarColor: string;
  subtitle: string;
  playLabel: string;
  fontScale: number;
  buttonRadius: number;
}

export interface LevelMediaMeta {
  audioName?: string;
  bgName?: string;
  bgKind?: 'image' | 'video';
  bgOpacity?: number;
  bgBlur?: number;
  bgDim?: number;
  bgColorTint?: string;
  bossPressure?: number;
  fadeInSec?: number;
  fadeOutSec?: number;
}

export type EditableFontFamily =
  | 'default'
  | 'serif'
  | 'sans'
  | 'mono'
  | 'cinzel'
  | 'display'
  | 'italic';

export interface CustomElementStyle {
  fontFamily?: EditableFontFamily;
  fontSizeMult?: number;
  color?: string;
  bgColor?: string;
  borderColor?: string;
  borderRadius?: number;
  scale?: number;
  shadowGlow?: string;
  textOverride?: string;
  hidden?: boolean;
}

export interface AdminConfig {
  titleTop: string;
  titleMain: string;
  speedGlobalMult: number;
  cameraMotionMult: number;
  biomeCycleTiles: number;
  pianistPowerMult: number;
  showPianist: boolean;
  pianistTint: string;
  bossSpeedMult: number;
  bossPressureMult: number;
  masterVolume: number;
  bassBoostDb: number;
  audioFadeInSec: number;
  audioFadeOutSec: number;
  enableAutoBiome: boolean;
  enableScreenFlash: boolean;
  customIntroEnabled: boolean;
  hudOpacity: number;
  showPercentHud: boolean;
  globalBgOpacity: number;
  globalBgBlur: number;
  globalBgDim: number;
  globalBgName?: string;
  globalBgKind?: 'image' | 'video';
  theme: AdminThemeConfig;
  keybindings: AdminKeyBindings;
  touch: AdminTouchConfig;
  menuLayout: AdminMenuLayout;
  physics: AdminPhysicsConfig;
  levelMediaMeta: Record<string, LevelMediaMeta>;
  levelOverrides: Record<string, LevelData>;
  deletedLevelIds: string[];
  extraLevels: LevelData[];
  customSkins: PlayerSkin[];
  skinOverrides: Record<string, SkinOverride>;
  elementStyles?: Record<string, CustomElementStyle>;
}
