import { BIOMES } from './constants';
import type {
  AdminConfig,
  AdminKeyBindings,
  AdminMenuLayout,
  AdminPhysicsConfig,
  AdminThemeConfig,
  AdminTouchConfig,
  BiomeId,
  CustomElementStyle,
  DifficultyLabel,
  EditableFontFamily,
  LevelData,
  LevelMediaMeta,
  MenuButtonConfig,
  MenuButtonId,
  PlayerSkin,
  SkinAccessory,
  SkinAuraStyle,
  SkinCustomDesign,
  SkinEyeStyle,
  SkinId,
  SkinMouthStyle,
  SkinOverride,
  SkinPattern,
  SkinShape,
  TrackId,
} from './types';

const ADMIN_CONFIG_KEY = 'opus-dash-admin-config-v1';
const ADMIN_CRED_KEY = 'opus-dash-owner-cred-v1';
const PLAYER_ACCOUNTS_KEY = 'opus-dash-player-accounts-v1';

const VALID_BIOMES = new Set<string>(Object.keys(BIOMES));
const VALID_DIFFICULTIES = new Set<DifficultyLabel>(['Facile', 'Moyen', 'Intermédiaire', 'Difficile', 'Virtuose', 'Extrême', 'Légendaire']);
const VALID_TRACKS = new Set<TrackId>([
  'elise', 'prelude_c', 'funebre', 'minuet', 'turca', 'k545', 'swan',
  'sugarplum', 'canon', 'moonlight', 'sym40', 'nocturne', 'campanella', 'bumblebee',
  'dark_castle', 'dark_castle_pt2', 'elise_nightmare', 'winter_wind', 'fantaisie_impromptu', 'rush_e',
]);

export const OWNER_SKIN_EMAIL = 'giovannifanchini62@gmail.com';

export interface StoredCredential {
  pseudo: string;
  email?: string;
  salt: string;
  hash: string;
}

export interface SessionUser {
  pseudo: string;
  email?: string;
  isAdmin: boolean;
}

export function isOwnerSkinEligible(user: SessionUser | null): boolean {
  if (!user) return false;
  if (user.isAdmin) return true;
  const mail = (user.email || '').trim().toLowerCase();
  const pseudo = user.pseudo.trim().toLowerCase();
  return mail === OWNER_SKIN_EMAIL || pseudo === OWNER_SKIN_EMAIL;
}

const VALID_AURA_STYLES = new Set<SkinAuraStyle>([
  'default',
  'spark',
  'flame',
  'notes',
  'frost',
  'lightning',
  'prism',
]);

const VALID_EYE_STYLES = new Set<SkinEyeStyle>([
  'default', 'angry', 'round', 'visor', 'cyclops', 'diamond', 'happy', 'x', 'slit', 'pixel', 'hollow', 'stars', 'none',
]);
const VALID_MOUTH_STYLES = new Set<SkinMouthStyle>([
  'default', 'smile', 'grin', 'fangs', 'zigzag', 'smirk', 'equalizer', 'line', 'o', 'pixel', 'none',
]);
const VALID_ACCESSORIES = new Set<SkinAccessory>([
  'none', 'crown', 'horns', 'halo', 'ears', 'spikes', 'headband', 'shades', 'wings', 'bolts', 'gem', 'tophat',
]);
const VALID_PATTERNS = new Set<SkinPattern>([
  'none', 'gradient', 'stripes', 'diagonal', 'grid', 'checker', 'diamond', 'dots', 'cracks', 'circuit', 'pixel', 'ring',
]);
const VALID_SHAPES = new Set<SkinShape>(['rounded', 'sharp', 'chamfer', 'octagon']);

export const DEFAULT_KEYBINDINGS: AdminKeyBindings = {
  jump: 'Space',
  pause: 'KeyP',
  restart: 'KeyR',
  checkpoint: 'KeyC',
  pianoLane0: 'KeyQ',
  pianoLane1: 'KeyS',
  pianoLane2: 'KeyD',
  pianoLane3: 'KeyF',
  bossUp: 'ArrowUp',
  bossDown: 'ArrowDown',
  bossLeft: 'ArrowLeft',
  bossRight: 'ArrowRight',
};

export const DEFAULT_TOUCH_CONFIG: AdminTouchConfig = {
  touchMode: 'screen',
  showJumpButton: false,
  jumpButtonSide: 'right',
  jumpButtonSize: 'lg',
  jumpButtonLabel: 'SAUT',
  pianoLaneLabels: ['Q/A', 'S', 'D', 'F'],
  showControlsHint: true,
  customHintText: '',
  showProgressBar: true,
  showLevelTitle: true,
  showAttemptCounter: true,
  showCoinsHud: true,
  showMuteBtn: true,
  showRestartBtn: true,
  showPauseBtn: true,
};

export const DEFAULT_MENU_LAYOUT: AdminMenuLayout = {
  topButtons: [
    { id: 'tuto', visible: true, label: 'Tuto' },
    { id: 'shop', visible: true, label: 'Boutique' },
    { id: 'account', visible: true, label: 'Connexion' },
    { id: 'top_settings', visible: true, label: '' },
  ],
  trioButtons: [
    { id: 'icons', visible: true, label: 'ICONS' },
    { id: 'play', visible: true, label: 'PLAY' },
    { id: 'editor', visible: true, label: 'EDITOR' },
  ],
  bottomButtons: [
    { id: 'settings', visible: true, label: 'SETTINGS' },
    { id: 'stats', visible: true, label: 'STATS' },
    { id: 'trophies', visible: true, label: 'TROPHÉES' },
    { id: 'levels', visible: true, label: 'NIVEAUX' },
    { id: 'remix', visible: true, label: 'PLUS' },
  ],
  buttonScale: 1.0,
  showLogo: true,
  showClef: true,
  showNotes: true,
  showSubtitle: true,
};

export const DEFAULT_PHYSICS_CONFIG: AdminPhysicsConfig = {
  cubeGravityMult: 1.0,
  cubeJumpMult: 1.0,
  shipGravityMult: 1.0,
  shipThrustMult: 1.0,
  waveSlopeMult: 1.0,
  hitboxForgiveness: 1.0,
  coyoteTimeSec: 0.068,
  jumpBufferSec: 0.115,
  bossHp: 4,
  bossHits: 12,
};

export function formatKeyCode(code: string): string {
  if (!code) return '—';
  if (code === 'Space') return 'Espace';
  if (code === 'Escape') return 'Échap';
  if (code === 'Enter') return 'Entrée';
  if (code === 'ShiftLeft' || code === 'ShiftRight') return 'Shift';
  if (code === 'ControlLeft' || code === 'ControlRight') return 'Ctrl';
  if (code === 'AltLeft' || code === 'AltRight') return 'Alt';
  if (code === 'ArrowUp') return '↑';
  if (code === 'ArrowDown') return '↓';
  if (code === 'ArrowLeft') return '←';
  if (code === 'ArrowRight') return '→';
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  return code;
}

export const DEFAULT_THEME: AdminThemeConfig = {
  menuBgTop: '#190a48',
  menuBgBottom: '#090617',
  accentColor: '#ffd84a',
  accentSecondary: '#b460ff',
  textColor: '#f5ecff',
  panelBg: '#110a2d',
  borderColor: '#a86eff',
  hudBarColor: '#52f0ff',
  subtitle: 'Créé par GVN',
  playLabel: 'PLAY',
  fontScale: 1.0,
  buttonRadius: 14,
};

export const DEFAULT_ADMIN_CONFIG: AdminConfig = {
  titleTop: 'THE SONATE OF',
  titleMain: 'GEOMETRY DASH',
  speedGlobalMult: 1.0,
  cameraMotionMult: 1.0,
  biomeCycleTiles: 36,
  pianistPowerMult: 1.0,
  showPianist: true,
  pianistTint: '#ffd84a',
  bossSpeedMult: 1.0,
  bossPressureMult: 1.0,
  masterVolume: 0.44,
  bassBoostDb: 3.2,
  audioFadeInSec: 1.4,
  audioFadeOutSec: 2.8,
  enableAutoBiome: true,
  enableScreenFlash: true,
  customIntroEnabled: true,
  hudOpacity: 1.0,
  showPercentHud: true,
  globalBgOpacity: 0.55,
  globalBgBlur: 0,
  globalBgDim: 0.35,
  globalBgName: undefined,
  globalBgKind: undefined,
  theme: { ...DEFAULT_THEME },
  keybindings: { ...DEFAULT_KEYBINDINGS },
  touch: { ...DEFAULT_TOUCH_CONFIG, pianoLaneLabels: [...DEFAULT_TOUCH_CONFIG.pianoLaneLabels] as [string, string, string, string] },
  menuLayout: structuredClone(DEFAULT_MENU_LAYOUT),
  physics: { ...DEFAULT_PHYSICS_CONFIG },
  levelMediaMeta: {},
  levelOverrides: {},
  deletedLevelIds: [],
  extraLevels: [],
  customSkins: [],
  skinOverrides: {},
};

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

function generateSaltHex(): string {
  const arr = new Uint8Array(16);
  crypto.getRandomValues(arr);
  return bytesToHex(arr);
}

/**
 * Hashes password with per-account random salt using Web Crypto SHA-256.
 * No plaintext password is ever stored or embedded in source code.
 */
async function hashPassword(password: string, saltHex: string): Promise<string> {
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    throw new Error('Chiffrement indisponible sur ce navigateur.');
  }
  const encoder = new TextEncoder();
  // Stretch with multiple rounds so offline guessing is slower
  let buf: ArrayBuffer = encoder.encode(`${saltHex}:${password}:opus-gd-v1`).buffer as ArrayBuffer;
  for (let i = 0; i < 1200; i++) {
    const nextInput = new Uint8Array(buf.byteLength + saltHex.length);
    nextInput.set(new Uint8Array(buf), 0);
    nextInput.set(encoder.encode(saltHex), buf.byteLength);
    buf = await crypto.subtle.digest('SHA-256', nextInput);
  }
  return bytesToHex(new Uint8Array(buf));
}

function safeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export function loadOwnerCredential(): StoredCredential | null {
  try {
    const raw = localStorage.getItem(ADMIN_CRED_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredCredential>;
    if (
      typeof parsed.pseudo === 'string' &&
      parsed.pseudo.trim().length >= 2 &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string'
    ) {
      return { pseudo: parsed.pseudo, salt: parsed.salt, hash: parsed.hash };
    }
  } catch {
    // ignore corrupt storage
  }
  return null;
}

export function isOwnerConfigured(): boolean {
  return loadOwnerCredential() !== null;
}

export async function claimOwnerAccount(pseudo: string, password: string): Promise<SessionUser> {
  if (isOwnerConfigured()) {
    throw new Error('Un compte propriétaire existe déjà sur cet appareil.');
  }
  const cleanPseudo = pseudo.trim();
  if (cleanPseudo.length < 3 || cleanPseudo.length > 24) {
    throw new Error('Le pseudo doit contenir entre 3 et 24 caractères.');
  }
  if (password.length < 6) {
    throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
  }
  const salt = generateSaltHex();
  const hash = await hashPassword(password, salt);
  const email = cleanPseudo.includes('@') ? cleanPseudo.toLowerCase() : undefined;
  const cred: StoredCredential = { pseudo: cleanPseudo, email, salt, hash };
  localStorage.setItem(ADMIN_CRED_KEY, JSON.stringify(cred));
  return { pseudo: cleanPseudo, email, isAdmin: true };
}

export async function updateOwnerCredentials(pseudo: string, newPassword: string): Promise<SessionUser> {
  const cleanPseudo = pseudo.trim();
  if (cleanPseudo.length < 3 || cleanPseudo.length > 24) {
    throw new Error('Le pseudo doit contenir entre 3 et 24 caractères.');
  }
  if (newPassword.length < 6) {
    throw new Error('Le mot de passe doit contenir au moins 6 caractères.');
  }
  const salt = generateSaltHex();
  const hash = await hashPassword(newPassword, salt);
  const cred: StoredCredential = { pseudo: cleanPseudo, salt, hash };
  localStorage.setItem(ADMIN_CRED_KEY, JSON.stringify(cred));
  return { pseudo: cleanPseudo, isAdmin: true };
}

function loadPlayerAccounts(): StoredCredential[] {
  try {
    const raw = localStorage.getItem(PLAYER_ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (c): c is StoredCredential =>
        c && typeof c.pseudo === 'string' && typeof c.salt === 'string' && typeof c.hash === 'string'
    );
  } catch {
    return [];
  }
}

export async function registerPlayerAccount(pseudo: string, password: string): Promise<SessionUser> {
  const cleanPseudo = pseudo.trim();
  if (cleanPseudo.length < 3 || cleanPseudo.length > 64) {
    throw new Error('Le pseudo doit contenir entre 3 et 64 caractères.');
  }
  if (password.length < 4) {
    throw new Error('Le mot de passe doit contenir au moins 4 caractères.');
  }
  if (cleanPseudo.toLowerCase() === OWNER_SKIN_EMAIL) {
    throw new Error('Cet e-mail est réservé au propriétaire : utilise « Créer Admin » ou « Connexion ».');
  }
  const owner = loadOwnerCredential();
  if (owner && owner.pseudo.toLowerCase() === cleanPseudo.toLowerCase()) {
    throw new Error('Ce pseudo est déjà réservé au propriétaire.');
  }
  const accounts = loadPlayerAccounts();
  if (accounts.some((a) => a.pseudo.toLowerCase() === cleanPseudo.toLowerCase())) {
    throw new Error('Ce pseudo existe déjà sur cet appareil.');
  }
  const salt = generateSaltHex();
  const hash = await hashPassword(password, salt);
  const email = cleanPseudo.includes('@') ? cleanPseudo.toLowerCase() : undefined;
  accounts.push({ pseudo: cleanPseudo, email, salt, hash });
  localStorage.setItem(PLAYER_ACCOUNTS_KEY, JSON.stringify(accounts));
  return { pseudo: cleanPseudo, email, isAdmin: false };
}

export async function loginAccount(pseudo: string, password: string): Promise<SessionUser> {
  const cleanPseudo = pseudo.trim();
  const needle = cleanPseudo.toLowerCase();
  if (!cleanPseudo || !password) {
    throw new Error('Entre ton pseudo ou e-mail et ton mot de passe.');
  }

  const owner = loadOwnerCredential();
  if (
    owner &&
    (owner.pseudo.toLowerCase() === needle || (owner.email && owner.email.toLowerCase() === needle))
  ) {
    const candidate = await hashPassword(password, owner.salt);
    if (safeEqualHex(candidate, owner.hash)) {
      return { pseudo: owner.pseudo, email: owner.email, isAdmin: true };
    }
    throw new Error('Identifiant ou mot de passe incorrect.');
  }

  const accounts = loadPlayerAccounts();
  const match = accounts.find(
    (a) => a.pseudo.toLowerCase() === needle || (a.email && a.email.toLowerCase() === needle)
  );
  if (match) {
    const candidate = await hashPassword(password, match.salt);
    if (safeEqualHex(candidate, match.hash)) {
      return { pseudo: match.pseudo, email: match.email, isAdmin: false };
    }
  }
  throw new Error('Identifiant ou mot de passe incorrect.');
}

function clampNum(v: unknown, min: number, max: number, fallback: number): number {
  const n = typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  return Math.max(min, Math.min(max, n));
}

function sanitizeText(v: unknown, maxLen: number, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  return v.slice(0, maxLen);
}

function sanitizeColor(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  const trimmed = v.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed;
  if (/^rgba\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*(0|1|0?\.\d+)\s*\)$/.test(trimmed)) return trimmed;
  return undefined;
}

function sanitizeImageDataUrl(v: unknown): string | undefined {
  if (typeof v !== 'string') return undefined;
  if (v.length > 650_000) return undefined;
  if (/^data:image\/(png|jpeg|jpg|webp|gif|svg\+xml);base64,[A-Za-z0-9+/=]+$/.test(v)) return v;
  return undefined;
}

function sanitizeSkinDesign(raw: unknown): SkinCustomDesign | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const d = raw as SkinCustomDesign;
  const out: SkinCustomDesign = {};
  if (d.eyeStyle && VALID_EYE_STYLES.has(d.eyeStyle)) out.eyeStyle = d.eyeStyle;
  if (d.mouthStyle && VALID_MOUTH_STYLES.has(d.mouthStyle)) out.mouthStyle = d.mouthStyle;
  if (d.accessory && VALID_ACCESSORIES.has(d.accessory)) out.accessory = d.accessory;
  if (d.pattern && VALID_PATTERNS.has(d.pattern)) out.pattern = d.pattern;
  if (d.shape && VALID_SHAPES.has(d.shape)) out.shape = d.shape;
  const pc = sanitizeColor(d.patternColor);
  const mc = sanitizeColor(d.mouthColor);
  const ac = sanitizeColor(d.accessoryColor);
  if (pc) out.patternColor = pc;
  if (mc) out.mouthColor = mc;
  if (ac) out.accessoryColor = ac;
  if (typeof d.outlineWidth === 'number' && Number.isFinite(d.outlineWidth)) {
    out.outlineWidth = clampNum(d.outlineWidth, 0, 2.4, 1.0);
  }
  if (typeof d.innerBevel === 'boolean') out.innerBevel = d.innerBevel;
  const img = sanitizeImageDataUrl(d.imageUrl);
  if (img) out.imageUrl = img;
  return Object.keys(out).length > 0 ? out : undefined;
}

function sanitizeKeyCode(v: unknown, fallback: string): string {
  if (typeof v !== 'string') return fallback;
  const t = v.trim();
  if (/^[A-Za-z0-9]{1,24}$/.test(t)) return t;
  return fallback;
}

function sanitizeMenuButtonList(
  raw: unknown,
  defaults: MenuButtonConfig[]
): MenuButtonConfig[] {
  const allowed = new Set<MenuButtonId>(defaults.map((d) => d.id));
  const result: MenuButtonConfig[] = [];
  const seen = new Set<MenuButtonId>();
  if (Array.isArray(raw)) {
    for (const item of raw) {
      if (!item || typeof item !== 'object') continue;
      const b = item as Partial<MenuButtonConfig>;
      if (!b.id || !allowed.has(b.id) || seen.has(b.id)) continue;
      seen.add(b.id);
      const def = defaults.find((d) => d.id === b.id)!;
      result.push({
        id: b.id,
        visible: typeof b.visible === 'boolean' ? b.visible : def.visible,
        label: sanitizeText(b.label, 18, def.label),
      });
    }
  }
  for (const def of defaults) {
    if (!seen.has(def.id)) result.push({ ...def });
  }
  return result;
}

function sanitizeLevel(raw: unknown): LevelData | null {
  if (!raw || typeof raw !== 'object') return null;
  const l = raw as Partial<LevelData>;
  if (typeof l.id !== 'string' || !l.id.trim()) return null;
  if (!Array.isArray(l.objects)) return null;
  const trackId: TrackId = l.trackId && VALID_TRACKS.has(l.trackId) ? l.trackId : 'elise';
  const difficulty: DifficultyLabel =
    l.difficulty && VALID_DIFFICULTIES.has(l.difficulty) ? l.difficulty : 'Moyen';
  const initialBiome: BiomeId =
    l.initialBiome && VALID_BIOMES.has(l.initialBiome) ? l.initialBiome : 'cavern';
  return {
    id: l.id.slice(0, 64),
    number: sanitizeText(l.number, 8, '★'),
    title: sanitizeText(l.title, 60, 'Sans titre'),
    composer: sanitizeText(l.composer, 60, 'Inconnu'),
    trackId,
    bpm: Math.round(clampNum(l.bpm, 60, 240, 132)),
    difficulty,
    speed: clampNum(l.speed, 5, 16, 9),
    length: Math.round(clampNum(l.length, 60, 2000, 320)),
    ceiling: clampNum(l.ceiling, 8, 14, 10.5),
    initialBiome,
    isOfficial: Boolean(l.isOfficial),
    hasBossDuel: l.hasBossDuel,
    bossKind:
      l.bossKind === 'angel' || l.bossKind === 'demon' || l.bossKind === 'piano_tiles'
        ? l.bossKind
        : undefined,
    objects: l.objects.slice(0, 2000),
    updatedAt: Date.now(),
  };
}

export function sanitizeAdminConfig(raw: unknown): AdminConfig {
  if (!raw || typeof raw !== 'object') return structuredClone(DEFAULT_ADMIN_CONFIG);
  const c = raw as Partial<AdminConfig>;

  const levelOverrides: Record<string, LevelData> = {};
  if (c.levelOverrides && typeof c.levelOverrides === 'object') {
    for (const [k, v] of Object.entries(c.levelOverrides)) {
      const clean = sanitizeLevel(v);
      if (clean && typeof k === 'string') levelOverrides[k.slice(0, 64)] = clean;
    }
  }

  const extraLevels: LevelData[] = [];
  if (Array.isArray(c.extraLevels)) {
    for (const item of c.extraLevels.slice(0, 60)) {
      const clean = sanitizeLevel(item);
      if (clean) extraLevels.push(clean);
    }
  }

  const skinOverrides: Partial<Record<SkinId, SkinOverride>> = {};
  if (c.skinOverrides && typeof c.skinOverrides === 'object') {
    for (const [k, v] of Object.entries(c.skinOverrides)) {
      if (!v || typeof v !== 'object') continue;
      const sv = v as SkinOverride;
      const entry: SkinOverride = {};
      if (typeof sv.name === 'string' && sv.name.trim()) entry.name = sv.name.trim().slice(0, 32);
      const primary = sanitizeColor(sv.primary);
      const secondary = sanitizeColor(sv.secondary);
      const glow = sanitizeColor(sv.glow);
      const trail = sanitizeColor(sv.trail);
      const eyeColor = sanitizeColor(sv.eyeColor);
      const outlineColor = sanitizeColor(sv.outlineColor);
      if (primary) entry.primary = primary;
      if (secondary) entry.secondary = secondary;
      if (glow) entry.glow = glow;
      if (trail) entry.trail = trail;
      if (eyeColor) entry.eyeColor = eyeColor;
      if (outlineColor) entry.outlineColor = outlineColor;
      if (sv.auraStyle && VALID_AURA_STYLES.has(sv.auraStyle)) entry.auraStyle = sv.auraStyle;
      if (typeof sv.scaleMult === 'number' && Number.isFinite(sv.scaleMult)) {
        entry.scaleMult = clampNum(sv.scaleMult, 0.75, 1.35, 1.0);
      }
      const design = sanitizeSkinDesign(sv.design);
      if (design) entry.design = design;
      if (Object.keys(entry).length > 0) {
        skinOverrides[k as SkinId] = entry;
      }
    }
  }

  const customSkins: PlayerSkin[] = [];
  if (Array.isArray(c.customSkins)) {
    for (const rawSkin of c.customSkins.slice(0, 40)) {
      if (!rawSkin || typeof rawSkin !== 'object') continue;
      const s = rawSkin as Partial<PlayerSkin>;
      if (typeof s.id !== 'string' || !s.id.trim()) continue;
      customSkins.push({
        id: s.id.slice(0, 48) as SkinId,
        name: sanitizeText(s.name, 32, 'Skin Custom'),
        category: s.category ?? 'classic',
        primary: sanitizeColor(s.primary) ?? '#ffd84a',
        secondary: sanitizeColor(s.secondary) ?? '#1a103a',
        glow: sanitizeColor(s.glow) ?? '#ffd84a',
        trail: sanitizeColor(s.trail) ?? '#ffd84a',
        eyeColor: sanitizeColor(s.eyeColor),
        outlineColor: sanitizeColor(s.outlineColor),
        auraStyle: s.auraStyle && VALID_AURA_STYLES.has(s.auraStyle) ? s.auraStyle : undefined,
        scaleMult:
          typeof s.scaleMult === 'number' && Number.isFinite(s.scaleMult)
            ? clampNum(s.scaleMult, 0.75, 1.35, 1.0)
            : undefined,
        design: sanitizeSkinDesign(s.design),
      });
    }
  }

  const rawTheme = (c.theme ?? {}) as Partial<AdminThemeConfig>;
  const theme: AdminThemeConfig = {
    menuBgTop: sanitizeColor(rawTheme.menuBgTop) ?? DEFAULT_THEME.menuBgTop,
    menuBgBottom: sanitizeColor(rawTheme.menuBgBottom) ?? DEFAULT_THEME.menuBgBottom,
    accentColor: sanitizeColor(rawTheme.accentColor) ?? DEFAULT_THEME.accentColor,
    accentSecondary: sanitizeColor(rawTheme.accentSecondary) ?? DEFAULT_THEME.accentSecondary,
    textColor: sanitizeColor(rawTheme.textColor) ?? DEFAULT_THEME.textColor,
    panelBg: sanitizeColor(rawTheme.panelBg) ?? DEFAULT_THEME.panelBg,
    borderColor: sanitizeColor(rawTheme.borderColor) ?? DEFAULT_THEME.borderColor,
    hudBarColor: sanitizeColor(rawTheme.hudBarColor) ?? DEFAULT_THEME.hudBarColor,
    subtitle: sanitizeText(rawTheme.subtitle, 48, DEFAULT_THEME.subtitle),
    playLabel: sanitizeText(rawTheme.playLabel, 18, DEFAULT_THEME.playLabel),
    fontScale: clampNum(rawTheme.fontScale, 0.82, 1.25, DEFAULT_THEME.fontScale),
    buttonRadius: Math.round(clampNum(rawTheme.buttonRadius, 4, 28, DEFAULT_THEME.buttonRadius)),
  };

  const levelMediaMeta: Record<string, LevelMediaMeta> = {};
  if (c.levelMediaMeta && typeof c.levelMediaMeta === 'object') {
    for (const [k, v] of Object.entries(c.levelMediaMeta)) {
      if (!v || typeof v !== 'object') continue;
      const m = v as LevelMediaMeta;
      const cleanMeta: LevelMediaMeta = {};
      if (typeof m.audioName === 'string') cleanMeta.audioName = m.audioName.slice(0, 80);
      if (typeof m.bgName === 'string') cleanMeta.bgName = m.bgName.slice(0, 80);
      if (m.bgKind === 'image' || m.bgKind === 'video') cleanMeta.bgKind = m.bgKind;
      if (typeof m.bgOpacity === 'number') cleanMeta.bgOpacity = clampNum(m.bgOpacity, 0, 1, 0.6);
      if (typeof m.bgBlur === 'number') cleanMeta.bgBlur = clampNum(m.bgBlur, 0, 20, 0);
      if (typeof m.bgDim === 'number') cleanMeta.bgDim = clampNum(m.bgDim, 0, 0.9, 0.3);
      const tint = sanitizeColor(m.bgColorTint);
      if (tint) cleanMeta.bgColorTint = tint;
      if (typeof m.bossPressure === 'number') cleanMeta.bossPressure = clampNum(m.bossPressure, 0.5, 2.0, 1.0);
      if (typeof m.fadeInSec === 'number') cleanMeta.fadeInSec = clampNum(m.fadeInSec, 0.1, 6.0, 1.4);
      if (typeof m.fadeOutSec === 'number') cleanMeta.fadeOutSec = clampNum(m.fadeOutSec, 0.2, 8.0, 2.8);
      if (Object.keys(cleanMeta).length > 0) levelMediaMeta[k.slice(0, 64)] = cleanMeta;
    }
  }

  const deletedLevelIds = Array.isArray(c.deletedLevelIds)
    ? c.deletedLevelIds.filter((id): id is string => typeof id === 'string').slice(0, 60)
    : [];

  const rk = (c.keybindings ?? {}) as Partial<AdminKeyBindings>;
  const keybindings: AdminKeyBindings = {
    jump: sanitizeKeyCode(rk.jump, DEFAULT_KEYBINDINGS.jump),
    pause: sanitizeKeyCode(rk.pause, DEFAULT_KEYBINDINGS.pause),
    restart: sanitizeKeyCode(rk.restart, DEFAULT_KEYBINDINGS.restart),
    checkpoint: sanitizeKeyCode(rk.checkpoint, DEFAULT_KEYBINDINGS.checkpoint),
    pianoLane0: sanitizeKeyCode(rk.pianoLane0, DEFAULT_KEYBINDINGS.pianoLane0),
    pianoLane1: sanitizeKeyCode(rk.pianoLane1, DEFAULT_KEYBINDINGS.pianoLane1),
    pianoLane2: sanitizeKeyCode(rk.pianoLane2, DEFAULT_KEYBINDINGS.pianoLane2),
    pianoLane3: sanitizeKeyCode(rk.pianoLane3, DEFAULT_KEYBINDINGS.pianoLane3),
    bossUp: sanitizeKeyCode(rk.bossUp, DEFAULT_KEYBINDINGS.bossUp),
    bossDown: sanitizeKeyCode(rk.bossDown, DEFAULT_KEYBINDINGS.bossDown),
    bossLeft: sanitizeKeyCode(rk.bossLeft, DEFAULT_KEYBINDINGS.bossLeft),
    bossRight: sanitizeKeyCode(rk.bossRight, DEFAULT_KEYBINDINGS.bossRight),
  };

  const rt = (c.touch ?? {}) as Partial<AdminTouchConfig>;
  const laneLabels = Array.isArray(rt.pianoLaneLabels) && rt.pianoLaneLabels.length === 4
    ? ([0, 1, 2, 3].map((i) => sanitizeText(rt.pianoLaneLabels![i], 6, DEFAULT_TOUCH_CONFIG.pianoLaneLabels[i])) as [string, string, string, string])
    : ([...DEFAULT_TOUCH_CONFIG.pianoLaneLabels] as [string, string, string, string]);
  const touch: AdminTouchConfig = {
    touchMode: rt.touchMode === 'button' ? 'button' : 'screen',
    showJumpButton: typeof rt.showJumpButton === 'boolean' ? rt.showJumpButton : DEFAULT_TOUCH_CONFIG.showJumpButton,
    jumpButtonSide:
      rt.jumpButtonSide === 'left' || rt.jumpButtonSide === 'center' || rt.jumpButtonSide === 'right'
        ? rt.jumpButtonSide
        : DEFAULT_TOUCH_CONFIG.jumpButtonSide,
    jumpButtonSize:
      rt.jumpButtonSize === 'sm' || rt.jumpButtonSize === 'md' || rt.jumpButtonSize === 'lg'
        ? rt.jumpButtonSize
        : DEFAULT_TOUCH_CONFIG.jumpButtonSize,
    jumpButtonLabel: sanitizeText(rt.jumpButtonLabel, 12, DEFAULT_TOUCH_CONFIG.jumpButtonLabel),
    pianoLaneLabels: laneLabels,
    showControlsHint: typeof rt.showControlsHint === 'boolean' ? rt.showControlsHint : DEFAULT_TOUCH_CONFIG.showControlsHint,
    customHintText: sanitizeText(rt.customHintText, 100, DEFAULT_TOUCH_CONFIG.customHintText),
    showProgressBar: typeof rt.showProgressBar === 'boolean' ? rt.showProgressBar : DEFAULT_TOUCH_CONFIG.showProgressBar,
    showLevelTitle: typeof rt.showLevelTitle === 'boolean' ? rt.showLevelTitle : DEFAULT_TOUCH_CONFIG.showLevelTitle,
    showAttemptCounter: typeof rt.showAttemptCounter === 'boolean' ? rt.showAttemptCounter : DEFAULT_TOUCH_CONFIG.showAttemptCounter,
    showCoinsHud: typeof rt.showCoinsHud === 'boolean' ? rt.showCoinsHud : DEFAULT_TOUCH_CONFIG.showCoinsHud,
    showMuteBtn: typeof rt.showMuteBtn === 'boolean' ? rt.showMuteBtn : DEFAULT_TOUCH_CONFIG.showMuteBtn,
    showRestartBtn: typeof rt.showRestartBtn === 'boolean' ? rt.showRestartBtn : DEFAULT_TOUCH_CONFIG.showRestartBtn,
    showPauseBtn: typeof rt.showPauseBtn === 'boolean' ? rt.showPauseBtn : DEFAULT_TOUCH_CONFIG.showPauseBtn,
  };

  const rm = (c.menuLayout ?? {}) as Partial<AdminMenuLayout>;
  const menuLayout: AdminMenuLayout = {
    topButtons: sanitizeMenuButtonList(rm.topButtons, DEFAULT_MENU_LAYOUT.topButtons),
    trioButtons: sanitizeMenuButtonList(rm.trioButtons, DEFAULT_MENU_LAYOUT.trioButtons),
    bottomButtons: sanitizeMenuButtonList(rm.bottomButtons, DEFAULT_MENU_LAYOUT.bottomButtons),
    buttonScale: clampNum(rm.buttonScale, 0.72, 1.25, DEFAULT_MENU_LAYOUT.buttonScale),
    showLogo: typeof rm.showLogo === 'boolean' ? rm.showLogo : DEFAULT_MENU_LAYOUT.showLogo,
    showClef: typeof rm.showClef === 'boolean' ? rm.showClef : DEFAULT_MENU_LAYOUT.showClef,
    showNotes: typeof rm.showNotes === 'boolean' ? rm.showNotes : DEFAULT_MENU_LAYOUT.showNotes,
    showSubtitle: typeof rm.showSubtitle === 'boolean' ? rm.showSubtitle : DEFAULT_MENU_LAYOUT.showSubtitle,
  };

  const rp = (c.physics ?? {}) as Partial<AdminPhysicsConfig>;
  const physics: AdminPhysicsConfig = {
    cubeGravityMult: clampNum(rp.cubeGravityMult, 0.55, 1.6, DEFAULT_PHYSICS_CONFIG.cubeGravityMult),
    cubeJumpMult: clampNum(rp.cubeJumpMult, 0.7, 1.45, DEFAULT_PHYSICS_CONFIG.cubeJumpMult),
    shipGravityMult: clampNum(rp.shipGravityMult, 0.5, 1.7, DEFAULT_PHYSICS_CONFIG.shipGravityMult),
    shipThrustMult: clampNum(rp.shipThrustMult, 0.6, 1.6, DEFAULT_PHYSICS_CONFIG.shipThrustMult),
    waveSlopeMult: clampNum(rp.waveSlopeMult, 0.55, 1.6, DEFAULT_PHYSICS_CONFIG.waveSlopeMult),
    hitboxForgiveness: clampNum(rp.hitboxForgiveness, 0.55, 1.4, DEFAULT_PHYSICS_CONFIG.hitboxForgiveness),
    coyoteTimeSec: clampNum(rp.coyoteTimeSec, 0.01, 0.18, DEFAULT_PHYSICS_CONFIG.coyoteTimeSec),
    jumpBufferSec: clampNum(rp.jumpBufferSec, 0.02, 0.28, DEFAULT_PHYSICS_CONFIG.jumpBufferSec),
    bossHp: Math.round(clampNum(rp.bossHp, 1, 10, DEFAULT_PHYSICS_CONFIG.bossHp)),
    bossHits: Math.round(clampNum(rp.bossHits, 4, 48, DEFAULT_PHYSICS_CONFIG.bossHits)),
  };

  return {
    titleTop: sanitizeText(c.titleTop, 36, DEFAULT_ADMIN_CONFIG.titleTop),
    titleMain: sanitizeText(c.titleMain, 36, DEFAULT_ADMIN_CONFIG.titleMain),
    speedGlobalMult: clampNum(c.speedGlobalMult, 0.5, 1.8, 1.0),
    cameraMotionMult: clampNum(c.cameraMotionMult, 0, 2.2, 1.0),
    biomeCycleTiles: Math.round(clampNum(c.biomeCycleTiles, 16, 120, 36)),
    pianistPowerMult: clampNum(c.pianistPowerMult, 0, 2.0, 1.0),
    showPianist: typeof c.showPianist === 'boolean' ? c.showPianist : true,
    pianistTint: sanitizeColor(c.pianistTint) ?? '#ffd84a',
    bossSpeedMult: clampNum(c.bossSpeedMult, 0.6, 1.8, 1.0),
    bossPressureMult: clampNum(c.bossPressureMult, 0.4, 2.0, 1.0),
    masterVolume: clampNum(c.masterVolume, 0.05, 0.65, 0.44),
    bassBoostDb: clampNum(c.bassBoostDb, 0, 6, 3.2),
    audioFadeInSec: clampNum(c.audioFadeInSec, 0.1, 6.0, 1.4),
    audioFadeOutSec: clampNum(c.audioFadeOutSec, 0.2, 8.0, 2.8),
    enableAutoBiome: typeof c.enableAutoBiome === 'boolean' ? c.enableAutoBiome : true,
    enableScreenFlash: typeof c.enableScreenFlash === 'boolean' ? c.enableScreenFlash : true,
    customIntroEnabled: typeof c.customIntroEnabled === 'boolean' ? c.customIntroEnabled : true,
    hudOpacity: clampNum(c.hudOpacity, 0.35, 1.0, 1.0),
    showPercentHud: typeof c.showPercentHud === 'boolean' ? c.showPercentHud : true,
    globalBgOpacity: clampNum(c.globalBgOpacity, 0, 1, 0.55),
    globalBgBlur: clampNum(c.globalBgBlur, 0, 20, 0),
    globalBgDim: clampNum(c.globalBgDim, 0, 0.9, 0.35),
    globalBgName: typeof c.globalBgName === 'string' ? c.globalBgName.slice(0, 80) : undefined,
    globalBgKind: c.globalBgKind === 'image' || c.globalBgKind === 'video' ? c.globalBgKind : undefined,
    theme,
    keybindings,
    touch,
    menuLayout,
    physics,
    levelMediaMeta,
    levelOverrides,
    deletedLevelIds,
    extraLevels,
    customSkins,
    skinOverrides,
    elementStyles: sanitizeElementStyles(c.elementStyles),
  };
}

const VALID_FONTS = new Set<EditableFontFamily>([
  'default', 'serif', 'sans', 'mono', 'cinzel', 'display', 'italic',
]);

function sanitizeElementStyles(raw: unknown): Record<string, CustomElementStyle> {
  const out: Record<string, CustomElementStyle> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!v || typeof v !== 'object') continue;
    const key = k.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 48);
    if (!key) continue;
    const s = v as Partial<CustomElementStyle>;
    const clean: CustomElementStyle = {};
    if (s.fontFamily && VALID_FONTS.has(s.fontFamily)) clean.fontFamily = s.fontFamily;
    if (typeof s.fontSizeMult === 'number' && Number.isFinite(s.fontSizeMult)) {
      clean.fontSizeMult = clampNum(s.fontSizeMult, 0.6, 2.0, 1.0);
    }
    const color = sanitizeColor(s.color);
    const bgColor = sanitizeColor(s.bgColor);
    const borderColor = sanitizeColor(s.borderColor);
    const shadowGlow = sanitizeColor(s.shadowGlow);
    if (color) clean.color = color;
    if (bgColor) clean.bgColor = bgColor;
    if (borderColor) clean.borderColor = borderColor;
    if (shadowGlow) clean.shadowGlow = shadowGlow;
    if (typeof s.borderRadius === 'number' && Number.isFinite(s.borderRadius)) {
      clean.borderRadius = Math.round(clampNum(s.borderRadius, 0, 48, 12));
    }
    if (typeof s.scale === 'number' && Number.isFinite(s.scale)) {
      clean.scale = clampNum(s.scale, 0.6, 1.8, 1.0);
    }
    if (typeof s.textOverride === 'string' && s.textOverride.trim()) {
      clean.textOverride = sanitizeText(s.textOverride, 64, '');
    }
    if (typeof s.hidden === 'boolean') clean.hidden = s.hidden;
    if (Object.keys(clean).length > 0) out[key] = clean;
  }
  return out;
}

export function loadAdminConfig(): AdminConfig {
  try {
    const raw = localStorage.getItem(ADMIN_CONFIG_KEY);
    if (!raw) return structuredClone(DEFAULT_ADMIN_CONFIG);
    return sanitizeAdminConfig(JSON.parse(raw));
  } catch {
    return structuredClone(DEFAULT_ADMIN_CONFIG);
  }
}

export function saveAdminConfig(cfg: AdminConfig): AdminConfig {
  const clean = sanitizeAdminConfig(cfg);
  try {
    localStorage.setItem(ADMIN_CONFIG_KEY, JSON.stringify(clean));
  } catch {
    // ignore quota errors
  }
  return clean;
}

export function resetAdminConfig(): AdminConfig {
  localStorage.removeItem(ADMIN_CONFIG_KEY);
  return structuredClone(DEFAULT_ADMIN_CONFIG);
}

export function getEffectiveLevels(baseLevels: LevelData[], cfg: AdminConfig): LevelData[] {
  const deleted = new Set(cfg.deletedLevelIds);
  const officials = baseLevels
    .filter((l) => !deleted.has(l.id))
    .map((l) => cfg.levelOverrides[l.id] ?? l);
  const extras = cfg.extraLevels
    .filter((l) => !deleted.has(l.id))
    .map((l) => cfg.levelOverrides[l.id] ?? l);
  return [...officials, ...extras];
}

export function applySkinOverrides(skin: PlayerSkin, cfg?: AdminConfig): PlayerSkin {
  const ov = cfg?.skinOverrides?.[skin.id];
  if (!ov) return skin;
  const mergedDesign = ov.design || skin.design ? { ...(skin.design ?? {}), ...(ov.design ?? {}) } : undefined;
  return {
    ...skin,
    name: ov.name ?? skin.name,
    primary: ov.primary ?? skin.primary,
    secondary: ov.secondary ?? skin.secondary,
    glow: ov.glow ?? skin.glow,
    trail: ov.trail ?? skin.trail,
    eyeColor: ov.eyeColor ?? skin.eyeColor,
    outlineColor: ov.outlineColor ?? skin.outlineColor,
    auraStyle: ov.auraStyle ?? skin.auraStyle,
    scaleMult: ov.scaleMult ?? skin.scaleMult,
    design: mergedDesign,
  };
}

export function getEffectiveSkins(baseSkins: PlayerSkin[], cfg: AdminConfig): PlayerSkin[] {
  return [...baseSkins, ...(cfg.customSkins ?? [])].map((s) => applySkinOverrides(s, cfg));
}
