import { audioEngine } from './audio';
import {
  BIOMES,
  COYOTE_TIME,
  CUBE_GRAVITY,
  CUBE_JUMP_VEL,
  CUBE_ORB_PINK_VEL,
  CUBE_ORB_YELLOW_VEL,
  CUBE_PAD_YELLOW_VEL,
  FIXED_DT,
  JUMP_BUFFER_TIME,
  PLAYER_HALF_H,
  PLAYER_HALF_W,
  SHIP_GRAVITY,
  SHIP_MAX_VY,
  SHIP_THRUST,
  TILE,
  WAVE_SLOPE,
  lerpColor,
  type BiomePalette,
} from './constants';
import { drawDemonBoss, drawBossShockwave } from './bossRenderer';
import {
  drawAngelAttackVisual,
  drawSupremeAngelBoss,
  drawWinterWindVFX,
  type AngelRealm,
} from './angelBossRenderer';
import {
  drawAtmosphericBackdrop,
  drawMaestroGrabOverlay,
  drawMenuBackdrop,
  drawPianistBoss,
  type PianistVisualState,
} from './pianistRenderer';
import { drawPlayer, getSkinById } from './skins';
import type {
  AdminConfig,
  BiomeId,
  BossDuelHUDState,
  Checkpoint,
  CinematicHUDState,
  DodgeDirection,
  GameMode,
  LevelData,
  LevelObject,
  PianistCue,
  RuntimeHUDState,
  SkinId,
} from './types';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: string;
  gravity: number;
  kind: 'spark' | 'shard' | 'ring' | 'dust';
}

interface TrailPoint {
  x: number;
  y: number;
  age: number;
  mode: GameMode;
}

interface Firefly {
  rx: number;
  ry: number;
  speed: number;
  phase: number;
  size: number;
}

interface DynamicBlockState {
  cx: number;
  cy: number;
  progress: number; // 0 = offset, 1 = locked in playable spot
  active: boolean;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);
}

function easeInOutQuad(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c < 0.5 ? 2 * c * c : 1 - Math.pow(-2 * c + 2, 2) / 2;
}

export class OpusGameEngine {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private onHUDUpdate: (hud: RuntimeHUDState) => void;
  private onVictory: (stats: { levelId: string; percent: number; attempts: number; elapsedSec: number; isNewBest: boolean }) => void;
  private onProgress: (levelId: string, percent: number) => void;
  private onCoins?: (levelId: string, collected: number[]) => void;

  private rafId: number | null = null;
  private lastFrameMs = 0;
  private accumulator = 0;
  private worldTime = 0;
  private runElapsed = 0;

  // Game mode & level
  private phase: 'menu' | 'playing' | 'paused' | 'victory' = 'menu';
  private level: LevelData;
  private skinId: SkinId = 'frost';
  private fromEditor = false;
  private startX = 0;
  private practiceMode = false;
  private checkpoints: Checkpoint[] = [];
  private attempt = 1;
  private bestPercent = 0;
  private isNewBest = false;

  // Player physics state (tiles; y=0 ground surface, +UP)
  private px = 0;
  private py = PLAYER_HALF_H;
  private vy = 0;
  private grounded = true;
  private mode: GameMode = 'cube';
  private gravityDir: 1 | -1 = 1;
  private speedMult = 1;
  private rotation = 0;
  private coyoteTimer = 0;
  private jumpBuffer = 0;
  private dead = false;
  private deathTimer = 0;
  private hitstopTimer = 0;
  private squashX = 1;
  private squashY = 1;

  // Input state
  private inputHeld = false;
  private inputJustPressed = false;
  private orbCooldown = new Set<string>();
  private triggeredIds = new Set<string>();

  // Camera & lighting state
  private camX = 0;
  private camY = 2.6;
  private camZoom = 1.0;
  private targetZoom = 1.0;
  private camTilt = 0;
  private targetTilt = 0;
  private shakeAmp = 0;
  private flashAlpha = 0;
  private currentBiome: BiomeId = 'cavern';
  private targetBiome: BiomeId = 'cavern';
  private biomeBlend = 1;
  private biomeSweepProgress = 1;
  private activePalette: BiomePalette = BIOMES.cavern;
  private adminConfig: AdminConfig | null = null;
  private hasCustomBg = false;

  // Pianist reactive visual state
  private pianist: PianistVisualState = {
    intensity: 0.25,
    beatPulse: 0,
    attackCharge: 0,
    handLPos: 0.45,
    handRPos: 0.55,
    handLHit: 0,
    handRHit: 0,
    activeKeys: new Map(),
    leftHandX: 0,
    leftHandY: 0,
    rightHandX: 0,
    rightHandY: 0,
    handEmitterX: 0,
    handEmitterY: 0,
    lidEmitterX: 0,
    lidEmitterY: 0,
  };
  private unsubCue: (() => void) | null = null;

  // FX
  private particles: Particle[] = [];
  private trail: TrailPoint[] = [];
  private fireflies: Firefly[] = [];
  private hudEmitTimer = 0;

  // Waiting for external 3D portal intro overlay
  private waitingForIntro = false;

  // Per-run state for crumble blocks (object id -> elapsed seconds since stepped on)
  private crumbleState = new Map<string, number>();

  // Cinematic Intro & Outro
  private introTimer = 0;
  private readonly introDuration = 2.0;
  private outroTimer = 0;
  private readonly outroDuration = 0.85;
  private outroActive = false;
  private outroBurstTimer = 0;

  // 3-Coin system per level (includes secret/alternate path coins)
  private effectiveCoins: Array<{ id: string; x: number; y: number; coinIndex: 0 | 1 | 2; secret: boolean }> = [];
  private runCoins: [boolean, boolean, boolean] = [false, false, false];
  private bestCoins = 0;

  // Final Extreme Level 80% Boss Duel — Golden-Winged Hooded Demon (3 Head Stomps!)
  private duelActive = false;
  private duelCleared = false;
  private duelHp = 3;
  private readonly duelMaxHp = 3;
  private duelHits = 0;
  private readonly duelMaxHits = 3;
  private duelPauseTimer = 0;
  private duelFeedback: string | null = null;
  private duelFeedbackKind: 'perfect' | 'hit' | 'victory' | null = null;
  private duelFeedbackTimer = 0;
  private bossArenaX = 0;
  private bossRelX = 5.4;
  private bossRelY = 3.2;
  private bossPhase: 'glide' | 'windup' | 'swoop' | 'recover' | 'defeated' = 'glide';
  private bossPhaseTimer = 1.6;
  private bossVulnerable = false;
  private bossInvulnTimer = 0;
  private bossHurtTimer = 0;
  private bossAttackPulse = 0;
  private bossDefeatProgress = 0;
  private bossShockwaveCooldown = 1.3;
  private bossShockwaves: Array<{ x: number; y: number; vx: number; radius: number; hit: boolean }> = [];
  private bossMoveDir: -1 | 0 | 1 = 0;
  private bossPlayerInvuln = 0;
  private dodgeOffsetX = 0;
  private dodgeOffsetY = 0;
  private dodgeSpin = 0;

  // Supreme Angel Stationary Reflex Duel (Winter Wind — 3 Realms: Normal / Inverted / Other Universe!)
  private angelMode = false;
  private angelRealm: AngelRealm = 'normal';
  private angelWave = 0;
  private readonly angelTotalWaves = 12;
  private angelPromptDir: DodgeDirection = 'up';
  private angelAttackProgress = 0;
  private angelWindowSec = 1.1;
  private angelCombo = 0;
  private angelWorldRot = 0;
  private angelTargetWorldRot = 0;
  private angelLabel = 'LANCE CÉLESTE';
  private angelSequence: DodgeDirection[] = [];

  // Piano Tiles Boss Duel (every level without Angel or Demon boss!)
  private pianoTilesMode = false;
  private pianoNotes: Array<{
    id: number;
    lane: 0 | 1 | 2 | 3;
    spawnAt: number;
    travelSec: number;
    hit: boolean;
    missed: boolean;
  }> = [];
  private pianoNoteSeq = 1;
  private pianoElapsed = 0;
  private pianoSpawnTimer = 0;
  private pianoClearedCount = 0;
  private pianoTargetCount = 12;
  private pianoCombo = 0;
  private pianoLastLane = -1;
  private activeLaneFlash: number | null = null;
  private activeLaneFlashTimer = 0;

  // Dash orb propulsion timer
  private dashTimer = 0;

  // Lights-off blackout state (only Maestro's tracking eyes + neon edges shine!)
  private blackoutAlpha = 0;
  private targetBlackout = 0;
  private blackoutHoldTimer = 0;

  // Giant spectral Maestro Grab & Throw cinematic transition
  private grabActive = false;
  private grabTimer = 0;
  private readonly grabDuration = 1.65;
  private grabOriginX = 0;
  private grabOriginY = 0;
  private grabTargetBiome: BiomeId | null = null;
  private grabBiomeSwapped = false;
  private grabAccent = '#ff4f9e';

  // Demo attract state for Title Screen
  private demoX = 0;
  private demoY = PLAYER_HALF_H;
  private demoVy = 0;

  constructor(
    canvas: HTMLCanvasElement,
    initialLevel: LevelData,
    callbacks: {
      onHUDUpdate: (hud: RuntimeHUDState) => void;
      onVictory: (stats: { levelId: string; percent: number; attempts: number; elapsedSec: number; isNewBest: boolean }) => void;
      onProgress: (levelId: string, percent: number) => void;
      onCoins?: (levelId: string, collected: number[]) => void;
    }
  ) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D indisponible');
    this.ctx = ctx;
    this.level = initialLevel;
    this.currentBiome = initialLevel.initialBiome;
    this.targetBiome = initialLevel.initialBiome;
    this.activePalette = BIOMES[initialLevel.initialBiome];
    this.onHUDUpdate = callbacks.onHUDUpdate;
    this.onVictory = callbacks.onVictory;
    this.onProgress = callbacks.onProgress;
    this.onCoins = callbacks.onCoins;

    for (let i = 0; i < 42; i++) {
      this.fireflies.push({
        rx: Math.random(),
        ry: 0.08 + Math.random() * 0.78,
        speed: 0.008 + Math.random() * 0.022,
        phase: Math.random() * Math.PI * 2,
        size: 1.4 + Math.random() * 2.6,
      });
    }

    this.unsubCue = audioEngine.onCue((cue) => this.handleMusicCue(cue));
    this.handleResize();
    window.addEventListener('resize', this.handleResize);
    window.addEventListener('orientationchange', this.handleResize);
    this.lastFrameMs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  public destroy(): void {
    if (this.rafId !== null) cancelAnimationFrame(this.rafId);
    window.removeEventListener('resize', this.handleResize);
    window.removeEventListener('orientationchange', this.handleResize);
    this.unsubCue?.();
    audioEngine.stop();
  }

  public resize(): void {
    this.handleResize();
  }

  private handleResize = (): void => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    this.canvas.width = Math.round(w * dpr);
    this.canvas.height = Math.round(h * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  private handleMusicCue(cue: PianistCue): void {
    this.pianist.intensity = cue.intensity;
    if (cue.voice === 'lh' || cue.voice === 'timpani') {
      this.pianist.handLPos = Math.max(0.05, Math.min(0.95, (cue.midi - 28) / 36));
      this.pianist.handLHit = 1;
      if (cue.accent) {
        this.pianist.beatPulse = Math.min(1, this.pianist.beatPulse + 0.85 * cue.vel);
        if (this.phase === 'playing') {
          this.shakeAmp = Math.max(this.shakeAmp, cue.voice === 'timpani' ? 6.5 : 3.2);
        }
      }
    } else if (cue.voice === 'rh' || cue.voice === 'bell') {
      this.pianist.handRPos = Math.max(0.05, Math.min(0.95, (cue.midi - 52) / 40));
      this.pianist.handRHit = 1;
      if (cue.accent) {
        this.pianist.beatPulse = Math.min(1, this.pianist.beatPulse + 0.55 * cue.vel);
      }
    }
  }

  public setSkin(skinId: SkinId): void {
    this.skinId = skinId;
  }

  public setAdminConfig(cfg: AdminConfig): void {
    this.adminConfig = cfg;
    audioEngine.setFadeDurations(cfg.audioFadeInSec, cfg.audioFadeOutSec);
  }

  public setHasCustomBg(active: boolean): void {
    this.hasCustomBg = active;
  }

  private getLevelFadeInSec(): number {
    return (
      this.adminConfig?.levelMediaMeta?.[this.level.id]?.fadeInSec ??
      this.adminConfig?.audioFadeInSec ??
      1.4
    );
  }

  private getLevelFadeOutSec(): number {
    return (
      this.adminConfig?.levelMediaMeta?.[this.level.id]?.fadeOutSec ??
      this.adminConfig?.audioFadeOutSec ??
      2.8
    );
  }

  private getBossPressure(): number {
    const global = this.adminConfig?.bossPressureMult ?? 1.0;
    const perLevel = this.adminConfig?.levelMediaMeta?.[this.level.id]?.bossPressure ?? 1.0;
    return Math.max(0.5, Math.min(2.2, global * perLevel));
  }

  public setMenuMode(previewLevel: LevelData): void {
    this.phase = 'menu';
    this.level = previewLevel;
    this.currentBiome = previewLevel.initialBiome;
    this.targetBiome = previewLevel.initialBiome;
    this.biomeBlend = 1;
    this.activePalette = BIOMES[previewLevel.initialBiome];
    this.camZoom = 0.96;
    this.targetZoom = 0.96;
    this.camTilt = 0;
    this.targetTilt = 0;
    this.dead = false;
    this.particles = [];
    this.trail = [];
    audioEngine.fadeOutAndStop(0.25);
  }

  public startLevel(
    level: LevelData,
    opts: {
      bestPercent?: number;
      bestCoins?: number;
      practiceMode?: boolean;
      fromEditor?: boolean;
      startX?: number;
      initialAttempt?: number;
      holdForIntro?: boolean;
    } = {}
  ): void {
    this.level = level;
    this.phase = 'playing';
    this.bestPercent = opts.bestPercent ?? 0;
    this.bestCoins = opts.bestCoins ?? 0;
    this.runCoins = [false, false, false];
    this.isNewBest = false;
    this.practiceMode = Boolean(opts.practiceMode);
    this.fromEditor = Boolean(opts.fromEditor);
    this.startX = Math.max(0, opts.startX ?? 0);
    this.attempt = opts.initialAttempt ?? 1;
    this.checkpoints = [];
    this.runElapsed = 0;
    this.duelCleared = false;
    this.duelActive = false;
    this.pianoTilesMode = false;
    this.pianoNotes = [];
    this.outroActive = false;
    this.outroTimer = 0;
    this.outroBurstTimer = 0;
    this.buildEffectiveCoins();
    this.waitingForIntro = Boolean(opts.holdForIntro);
    // Use shorter title flash after the 3D portal intro finishes
    this.introTimer = this.fromEditor || this.waitingForIntro ? 0 : 1.1;
    this.resetRun(!this.waitingForIntro);
    this.emitHUD();
  }

  private buildEffectiveCoins(): void {
    const explicit = this.level.objects
      .filter((o) => o.type === 'coin')
      .slice(0, 3)
      .map((o, idx) => ({
        id: o.id,
        x: o.x,
        y: o.y,
        coinIndex: ((o.coinIndex ?? idx) as 0 | 1 | 2),
        secret: Boolean(o.secret),
      }));
    if (explicit.length >= 3) {
      this.effectiveCoins = explicit;
      return;
    }
    const len = Math.max(60, this.level.length);
    const defaults: Array<{ id: string; x: number; y: number; coinIndex: 0 | 1 | 2; secret: boolean }> = [
      { id: `${this.level.id}-coin-0`, x: Math.round(len * 0.25), y: 2.75, coinIndex: 0, secret: false },
      { id: `${this.level.id}-coin-1`, x: Math.round(len * 0.51), y: 3.65, coinIndex: 1, secret: true },
      { id: `${this.level.id}-coin-2`, x: Math.round(len * 0.72), y: 2.85, coinIndex: 2, secret: false },
    ];
    this.effectiveCoins = defaults.map((d, i) => explicit[i] ?? d);
  }

  private getSongTimeAtX(targetX: number): number {
    const x = Math.max(0, targetX);
    const baseSpeed = Math.max(1, this.level.speed);
    const speedChanges = this.level.objects
      .filter(
        (o) =>
          o.x > 0 &&
          o.x < x &&
          (o.type === 'speed_normal' || o.type === 'speed_fast' || o.type === 'speed_turbo')
      )
      .sort((a, b) => a.x - b.x);
    let curX = 0;
    let curMult = 1.0;
    let t = 0;
    for (const sc of speedChanges) {
      t += (sc.x - curX) / (baseSpeed * curMult);
      curX = sc.x;
      curMult = sc.type === 'speed_turbo' ? 1.35 : sc.type === 'speed_fast' ? 1.18 : 1.0;
    }
    t += (x - curX) / (baseSpeed * curMult);
    return t;
  }

  public beginFromIntro(): void {
    if (!this.waitingForIntro) return;
    this.waitingForIntro = false;
    this.introTimer = 0.65;
    this.flashAlpha = 0.52;
    this.shakeAmp = 5.5;
    this.spawnRing(this.px, this.py, '#fde047', 88);
    this.spawnSparks(this.px, this.py, '#fde047', 18);
    audioEngine.ensureContext();
    audioEngine.playPortalSfx();
    // Always sync audio strictly to the player's actual world-X (0.00s at start!)
    // so music and obstacles never drift apart after the cinematic intro.
    const offsetSec = this.getSongTimeAtX(this.px);
    audioEngine.startTrack(this.level.trackId, offsetSec, {
      levelId: this.level.id,
      fadeInSec: Math.min(0.32, this.getLevelFadeInSec()),
      allowLoop: !this.duelCleared,
    });
    this.emitHUD();
  }

  public setBossMove(dir: -1 | 0 | 1): void {
    this.bossMoveDir = dir;
  }

  public togglePause(): void {
    if (this.phase === 'playing') {
      this.phase = 'paused';
      audioEngine.fadeOutAndStop(0.22);
      this.emitHUD();
    } else if (this.phase === 'paused') {
      this.phase = 'playing';
      const songSec = this.getSongTimeAtX(this.px);
      audioEngine.startTrack(this.level.trackId, songSec, {
        levelId: this.level.id,
        fadeInSec: 0.45,
        allowLoop: !this.duelCleared,
      });
      this.emitHUD();
    }
  }

  public restartFull(): void {
    this.checkpoints = [];
    this.attempt++;
    this.runElapsed = 0;
    this.phase = 'playing';
    this.duelCleared = false;
    this.duelActive = false;
    this.pianoTilesMode = false;
    this.pianoNotes = [];
    this.angelMode = false;
    this.angelWorldRot = 0;
    this.angelTargetWorldRot = 0;
    this.outroActive = false;
    this.outroTimer = 0;
    this.outroBurstTimer = 0;
    this.introTimer = 0;
    this.runCoins = [false, false, false];
    this.resetRun(true);
    this.emitHUD();
  }

  public placeCheckpoint(): void {
    if (this.phase !== 'playing' || !this.practiceMode || this.dead) return;
    this.checkpoints.push({
      x: this.px,
      y: this.py,
      vy: this.vy,
      mode: this.mode,
      gravityDir: this.gravityDir,
      speedMult: this.speedMult,
      biome: this.targetBiome,
      camZoom: this.targetZoom,
      camTilt: this.targetTilt,
    });
    this.spawnRing(this.px, this.py, '#5bf2a4', 28);
    audioEngine.playClickSfx();
    this.emitHUD();
  }

  public removeLastCheckpoint(): void {
    if (this.checkpoints.length > 0) {
      this.checkpoints.pop();
      this.emitHUD();
    }
  }

  public pressJump(): void {
    if (this.phase !== 'playing') return;
    if (!this.inputHeld) {
      this.inputJustPressed = true;
      this.jumpBuffer = this.adminConfig?.physics?.jumpBufferSec ?? JUMP_BUFFER_TIME;
    }
    this.inputHeld = true;
    audioEngine.ensureContext();
  }

  public releaseJump(): void {
    this.inputHeld = false;
  }

  public setMuted(muted: boolean): void {
    audioEngine.setMuted(muted);
    this.emitHUD();
  }

  public dodgeBossNote(dir: DodgeDirection | 'any'): void {
    if (!this.duelActive || this.phase !== 'playing') return;
    if (this.angelMode) {
      if (dir !== 'any') this.parryAngelAttack(dir);
      return;
    }
    this.pressJump();
  }

  public parryAngelAttack(dir: DodgeDirection): void {
    if (!this.duelActive || !this.angelMode || this.phase !== 'playing') return;
    if (this.bossPhase === 'defeated' || this.duelPauseTimer > 0) return;

    if (dir === this.angelPromptDir) {
      this.angelCombo++;
      this.angelWave++;
      this.duelHits = this.angelWave;
      this.bossHurtTimer = 0.38;
      this.bossAttackPulse = 0.9;
      this.shakeAmp = 9;
      this.flashAlpha = 0.36;
      const color =
        this.angelRealm === 'universe' ? '#ffe478' : this.angelRealm === 'inverted' ? '#ff4f7a' : '#7ce8ff';
      this.spawnRing(this.px, this.py, color, 108);
      this.spawnSparks(this.px, this.py, color, 20);
      audioEngine.playPortalSfx();

      if (this.angelWave >= this.angelTotalWaves) {
        this.bossPhase = 'defeated';
        this.bossDefeatProgress = 0;
        this.angelTargetWorldRot = 0;
        this.duelFeedback = 'ANGE SUPRÊME VAINCU !';
        this.duelFeedbackKind = 'victory';
        this.duelFeedbackTimer = 2.0;
        this.flashAlpha = 0.72;
        this.shakeAmp = 16;
        audioEngine.setAllowTrackLoop(false);
        this.emitHUD();
        return;
      }

      const prevRealm = this.angelRealm;
      this.angelRealm =
        this.angelWave < 4 ? 'normal' : this.angelWave < 8 ? 'inverted' : 'universe';
      this.angelPromptDir = this.angelSequence[this.angelWave] ?? 'up';
      this.angelAttackProgress = 0;
      this.angelWindowSec =
        this.angelRealm === 'normal'
          ? Math.max(1.02, 1.38 - this.angelWave * 0.08)
          : this.angelRealm === 'inverted'
            ? Math.max(0.92, 1.18 - (this.angelWave - 4) * 0.06)
            : Math.max(0.78, 1.0 - (this.angelWave - 8) * 0.055);
      this.angelLabel =
        this.angelRealm === 'normal'
          ? 'LANCE CÉLESTE'
          : this.angelRealm === 'inverted'
            ? 'RAYON INVERSÉ'
            : 'JUGEMENT ASTRAL';

      if (this.angelRealm !== prevRealm) {
        this.duelPauseTimer = 1.05;
        this.flashAlpha = 0.68;
        this.shakeAmp = 14;
        if (this.angelRealm === 'inverted') {
          this.angelTargetWorldRot = Math.PI;
          this.currentBiome = this.targetBiome;
          this.targetBiome = 'nightmare';
          this.biomeBlend = 0;
          this.duelFeedback = 'MONDE INVERSÉ !';
        } else {
          this.angelTargetWorldRot = 0;
          this.currentBiome = this.targetBiome;
          this.targetBiome = 'astral_void';
          this.biomeBlend = 0;
          this.duelFeedback = 'AUTRE UNIVERS !';
        }
        this.duelFeedbackKind = 'perfect';
        this.duelFeedbackTimer = 1.25;
      } else {
        this.duelFeedback = this.angelCombo >= 4 ? `PARADE ×${this.angelCombo} !` : 'PARFAIT !';
        this.duelFeedbackKind = 'perfect';
        this.duelFeedbackTimer = 0.48;
      }
      this.emitHUD();
    } else {
      this.handleAngelMiss('MAUVAISE DIRECTION !');
    }
  }

  private handleAngelMiss(msg = 'TOUCHÉ !'): void {
    this.duelHp = Math.max(0, this.duelHp - 1);
    this.angelCombo = 0;
    this.duelFeedback = msg;
    this.duelFeedbackKind = 'hit';
    this.duelFeedbackTimer = 0.6;
    this.shakeAmp = 13;
    this.flashAlpha = 0.48;
    this.spawnSparks(this.px, this.py, '#ff2b5c', 22);
    audioEngine.playDeathSfx();
    this.angelAttackProgress = 0;

    if (this.duelHp <= 0) {
      // Generously reset just the Supreme Angel encounter instead of throwing player back to 0%!
      this.duelHp = 4;
      this.angelWave = 0;
      this.duelHits = 0;
      this.angelRealm = 'normal';
      this.angelTargetWorldRot = 0;
      this.targetBiome = 'blizzard';
      this.biomeBlend = 0;
      this.angelPromptDir = this.angelSequence[0] ?? 'up';
      this.angelWindowSec = 1.38;
      this.angelLabel = 'LANCE CÉLESTE';
      this.duelPauseTimer = 0.9;
      this.duelFeedback = 'DÉTERMINATION ! REPRENDS !';
    }
    this.emitHUD();
  }

  private startAngelDuel(): void {
    this.duelActive = true;
    this.angelMode = true;
    this.angelRealm = 'normal';
    this.angelWave = 0;
    this.duelHits = 0;
    this.duelHp = 4;
    this.angelCombo = 0;
    this.angelWorldRot = 0;
    this.angelTargetWorldRot = 0;
    this.angelSequence = [
      'up', 'right', 'down', 'left',
      'down', 'left', 'up', 'right',
      'left', 'up', 'right', 'down',
    ];
    this.angelPromptDir = this.angelSequence[0];
    this.angelAttackProgress = 0;
    this.angelWindowSec = 1.38;
    this.angelLabel = 'LANCE CÉLESTE';
    this.bossArenaX = this.px;
    this.bossRelX = 5.4;
    this.bossRelY = 3.2;
    this.bossPhase = 'glide';
    this.bossHurtTimer = 0;
    this.bossAttackPulse = 1.0;
    this.bossDefeatProgress = 0;
    this.duelPauseTimer = 1.25;
    this.duelFeedback = 'ANGE SUPRÊME — RESTE IMMOBILE !';
    this.duelFeedbackKind = 'perfect';
    this.duelFeedbackTimer = 1.35;
    this.mode = 'cube';
    this.gravityDir = 1;
    this.vy = 0;
    this.py = PLAYER_HALF_H;
    this.grounded = true;
    this.rotation = 0;
    this.targetZoom = 1.02;
    this.targetTilt = 0;
    this.camY = 2.85;
    this.currentBiome = this.targetBiome;
    this.targetBiome = 'blizzard';
    this.biomeBlend = 0;
    this.flashAlpha = 0.6;
    this.shakeAmp = 14;
    this.spawnRing(this.px, this.py, '#7ce8ff', 110);
    audioEngine.playPortalSfx();
    this.emitHUD();
  }

  private stepAngelDuel(dt: number): void {
    this.bossHurtTimer = Math.max(0, this.bossHurtTimer - dt);
    this.bossAttackPulse = Math.max(0, this.bossAttackPulse - dt * 1.4);
    this.angelWorldRot += (this.angelTargetWorldRot - this.angelWorldRot) * Math.min(1, dt * 6.5);

    // Player stands completely still on the sacred altar!
    this.px = this.bossArenaX;
    this.py = PLAYER_HALF_H;
    this.vy = 0;
    this.rotation = 0;
    this.camX = this.bossArenaX + 1.8;

    if (this.duelFeedbackTimer > 0) {
      this.duelFeedbackTimer -= dt;
      if (this.duelFeedbackTimer <= 0 && this.bossPhase !== 'defeated') {
        this.duelFeedback = null;
      }
    }

    if (this.bossPhase === 'defeated') {
      this.bossDefeatProgress = Math.min(1, this.bossDefeatProgress + dt * 0.78);
      if (this.bossDefeatProgress >= 1) {
        this.duelActive = false;
        this.angelMode = false;
        this.duelCleared = true;
        this.duelFeedback = null;
        this.angelWorldRot = 0;
        this.angelTargetWorldRot = 0;
        this.targetZoom = 1.0;
        this.targetBiome = 'astral_void';
        this.flashAlpha = 0.58;
        this.emitHUD();
      }
      return;
    }

    if (this.duelPauseTimer > 0) {
      this.duelPauseTimer -= dt;
      return;
    }

    this.angelAttackProgress += dt / Math.max(0.45, this.angelWindowSec);
    if (this.angelAttackProgress > 0.65) {
      this.bossAttackPulse = Math.max(this.bossAttackPulse, 0.55);
    }
    if (this.angelAttackProgress >= 1) {
      this.handleAngelMiss('TROP TARD !');
    }
    this.emitHUD();
  }

  private handleDuelMiss(): void {
    if (this.bossPlayerInvuln > 0) return;
    this.duelHp = Math.max(0, this.duelHp - 1);
    this.bossPlayerInvuln = 1.0;
    this.duelFeedback = 'TOUCHÉ !';
    this.duelFeedbackKind = 'hit';
    this.duelFeedbackTimer = 0.65;
    this.shakeAmp = 11;
    this.flashAlpha = 0.36;
    this.spawnSparks(this.px, this.py, '#ff4d6d', 16);
    audioEngine.playDeathSfx();
    if (this.duelHp <= 0) {
      // Generously restart the boss duel instead of punishing back to 0%!
      this.duelHp = this.duelMaxHp;
      this.duelHits = 0;
      this.bossShockwaves = [];
      this.bossPhase = 'glide';
      this.bossPhaseTimer = 1.25;
      this.bossVulnerable = false;
      this.bossRelX = 5.4;
      this.bossRelY = 3.2;
      this.duelFeedback = 'NOUVEL ASSAUT !';
      this.duelPauseTimer = 0.55;
    }
    this.emitHUD();
  }

  private startBossDuel(): void {
    this.duelActive = true;
    this.duelHits = 0;
    this.duelHp = this.duelMaxHp;
    this.bossArenaX = this.px;
    this.bossRelX = 5.8;
    this.bossRelY = 3.4;
    this.bossPhase = 'glide';
    this.bossPhaseTimer = 1.35;
    this.bossVulnerable = false;
    this.bossInvulnTimer = 0;
    this.bossHurtTimer = 0;
    this.bossAttackPulse = 0;
    this.bossDefeatProgress = 0;
    this.bossShockwaveCooldown = 1.15;
    this.bossShockwaves = [];
    this.bossPlayerInvuln = 0.5;
    this.bossMoveDir = 0;
    this.duelPauseTimer = 0.7;
    this.duelFeedback = 'DÉMON AUX AILES D\'OR !';
    this.duelFeedbackKind = 'perfect';
    this.duelFeedbackTimer = 1.15;
    this.dodgeOffsetX = 0;
    this.dodgeOffsetY = 0;
    this.dodgeSpin = 0;
    this.mode = 'cube';
    this.gravityDir = 1;
    this.vy = 0;
    this.py = PLAYER_HALF_H;
    this.grounded = true;
    this.targetZoom = 1.08;
    this.targetTilt = 0;
    this.camY = 2.9;
    this.flashAlpha = 0.48;
    this.shakeAmp = 10;
    this.spawnRing(this.px, this.py, '#fde047', 96);
    this.spawnSparks(this.px + 5, 3.0, '#fde047', 22);
    audioEngine.playPortalSfx();
    this.emitHUD();
  }

  public hitPianoLane(lane: 0 | 1 | 2 | 3): void {
    if (!this.duelActive || !this.pianoTilesMode || this.bossPhase === 'defeated') return;
    this.activeLaneFlash = lane;
    this.activeLaneFlashTimer = 0.14;

    // Pick closest active note in this lane inside generous strike zone [0.58 .. 1.24]
    let bestNote: (typeof this.pianoNotes)[number] | null = null;
    let bestDist = 999;
    for (const n of this.pianoNotes) {
      if (n.lane !== lane || n.hit || n.missed) continue;
      const prog = (this.pianoElapsed - n.spawnAt) / n.travelSec;
      if (prog < 0.62 || prog > 1.25) continue;
      const d = Math.abs(prog - 1.0);
      if (d < bestDist) {
        bestDist = d;
        bestNote = n;
      }
    }

    if (!bestNote) {
      this.shakeAmp = Math.max(this.shakeAmp, 2.5);
      this.emitHUD();
      return;
    }

    bestNote.hit = true;
    this.pianoClearedCount++;
    this.pianoCombo++;
    this.pianist.beatPulse = 1.0;
    this.pianist.handLHit = lane < 2 ? 1.0 : this.pianist.handLHit;
    this.pianist.handRHit = lane >= 2 ? 1.0 : this.pianist.handRHit;
    this.pianist.handLPos = lane < 2 ? 0.18 + lane * 0.22 : this.pianist.handLPos;
    this.pianist.handRPos = lane >= 2 ? 0.55 + (lane - 2) * 0.22 : this.pianist.handRPos;
    // Musical pentatonic chord progression keyed to the combo phrase!
    const phraseShift = (Math.floor(this.pianoClearedCount / 4) % 4) * 2;
    const laneMidis = [64, 67, 71, 74]; // E4, G4, B4, D5
    audioEngine.playPianoNoteSfx(laneMidis[lane] + phraseShift, bestDist < 0.12 ? 0.56 : 0.44);
    this.spawnRing(this.px, this.py + 0.3, bestDist < 0.12 ? '#fde047' : '#7dd3fc', 56);
    this.duelFeedback = bestDist < 0.11 ? 'PARFAIT !' : 'BIEN !';
    this.duelFeedbackKind = 'perfect';
    this.duelFeedbackTimer = 0.42;

    if (this.pianoClearedCount >= this.pianoTargetCount) {
      this.bossPhase = 'defeated';
      this.bossDefeatProgress = 0;
      this.pianoNotes = [];
      this.duelFeedback = 'BOSS VAINCU !';
      this.duelFeedbackKind = 'victory';
      this.duelFeedbackTimer = 1.1;
      this.flashAlpha = 0.62;
      this.shakeAmp = 14;
      this.spawnRing(this.px, this.py, '#fde047', 120);
      this.spawnSparks(this.px, this.py + 1.0, '#fde047', 32);
      audioEngine.setAllowTrackLoop(false);
      audioEngine.playPortalSfx();
    }
    this.emitHUD();
  }

  private startPianoTilesDuel(): void {
    const tier = this.level.tier ?? (this.level.difficulty === 'Facile' ? 'facile' : this.level.difficulty === 'Intermédiaire' || this.level.difficulty === 'Moyen' ? 'intermediaire' : this.level.difficulty === 'Difficile' ? 'difficile' : 'extreme');
    this.pianoTargetCount = tier === 'facile' ? 10 : tier === 'intermediaire' ? 12 : tier === 'difficile' ? 14 : 16;
    this.pianoTilesMode = true;
    this.duelActive = true;
    this.duelHp = 4;
    this.bossArenaX = this.px;
    this.pianoNotes = [];
    this.pianoElapsed = 0;
    this.pianoSpawnTimer = 0.25;
    this.pianoClearedCount = 0;
    this.pianoCombo = 0;
    this.pianoLastLane = -1;
    this.bossPhase = 'glide';
    this.bossDefeatProgress = 0;
    this.activeLaneFlash = null;
    this.activeLaneFlashTimer = 0;
    this.duelFeedback = 'DUEL AU PIANO !';
    this.duelFeedbackKind = 'perfect';
    this.duelFeedbackTimer = 1.0;
    this.targetZoom = 1.08;
    this.vy = 0;
    this.py = PLAYER_HALF_H;
    this.grounded = true;
    this.flashAlpha = 0.38;
    this.shakeAmp = 7;
    this.spawnRing(this.px, this.py, '#fde047', 86);
    // Do NOT stop audioEngine — music keeps playing continuously!
    this.emitHUD();
  }

  private stepPianoTilesDuel(dt: number): void {
    this.pianoElapsed += dt;
    if (this.activeLaneFlashTimer > 0) {
      this.activeLaneFlashTimer -= dt;
      if (this.activeLaneFlashTimer <= 0) this.activeLaneFlash = null;
    }

    if (this.bossPhase === 'defeated') {
      this.bossDefeatProgress = Math.min(1, this.bossDefeatProgress + dt * 1.15);
      if (this.bossDefeatProgress >= 1) {
        this.duelActive = false;
        this.pianoTilesMode = false;
        this.duelCleared = true;
        this.duelFeedback = null;
        this.targetZoom = 1.0;
        this.flashAlpha = 0.38;
        // Music keeps flowing seamlessly to the finish gate & outro!
        this.emitHUD();
      }
      return;
    }

    // Lock note travel & spawn cadence strictly to the playing track's BPM, live energy & boss pressure!
    const beatSec = 60 / Math.max(80, this.level.bpm);
    const songTime = audioEngine.getSongTimeSec();
    const liveEnergy = audioEngine.getTrackEnergyAt(this.level.trackId, songTime);
    const pressure = this.getBossPressure();
    const speedMult = this.adminConfig?.bossSpeedMult ?? 1.0;
    const progressRatio = Math.min(1, this.pianoClearedCount / Math.max(1, this.pianoTargetCount));
    const lowHpBoost = this.duelHp <= 2 ? 1.14 : 1.0;
    const intensityRamp = (1 + progressRatio * 0.22) * pressure * speedMult * lowHpBoost;
    const highTier = this.pianoTargetCount >= 14;
    // Escalating cadence as the duel reaches its climax!
    const baseInterval = liveEnergy > 0.76 || (highTier && progressRatio > 0.45)
      ? Math.max(0.29, beatSec * 0.72)
      : Math.max(0.36, Math.min(0.58, beatSec * 0.94));
    const interval = Math.max(0.24, Math.min(0.62, baseInterval / Math.max(0.75, intensityRamp * 0.92)));
    // Notes travel for an exact rhythmic beat multiple — brisker under high pressure!
    const travelSec = Math.max(
      0.72,
      Math.min(1.36, (beatSec * 2.35) / Math.max(0.75, intensityRamp * 0.95))
    );
    const spawnedCount = this.pianoNotes.length;
    const totalNeeded = Math.max(this.pianoTargetCount + 4, this.pianoClearedCount + 2);
    this.pianoSpawnTimer -= dt;
    if (this.pianoSpawnTimer <= 0 && this.pianoClearedCount + this.pianoNotes.filter((n) => !n.hit && !n.missed).length < totalNeeded && spawnedCount < this.pianoTargetCount + 12) {
      // Deterministic musical lane sequence seeded by level id + note index (never random!)
      let seed = this.pianoNoteSeq * 2654435761;
      for (let i = 0; i < this.level.id.length; i++) {
        seed = (seed * 31 + this.level.id.charCodeAt(i)) | 0;
      }
      seed = Math.abs(seed ^ (seed >>> 13));
      let lane = (seed % 4) as 0 | 1 | 2 | 3;
      if (lane === this.pianoLastLane) {
        const step = 1 + ((seed >>> 3) % 2);
        lane = ((lane + step) % 4) as 0 | 1 | 2 | 3;
      }
      this.pianoLastLane = lane;
      this.pianoNotes.push({
        id: this.pianoNoteSeq++,
        lane,
        spawnAt: this.pianoElapsed,
        travelSec,
        hit: false,
        missed: false,
      });
      this.pianoSpawnTimer = interval;
      // Intense pulsing heartbeat synced to spawned note + climax tension
      this.pianist.beatPulse = Math.max(this.pianist.beatPulse, 0.5 + liveEnergy * 0.4 + progressRatio * 0.2);
      if (progressRatio > 0.55 || this.duelHp <= 2) {
        this.shakeAmp = Math.max(this.shakeAmp, 3.2 * pressure);
      }
    }

    // Check missed notes
    for (const n of this.pianoNotes) {
      if (n.hit || n.missed) continue;
      const prog = (this.pianoElapsed - n.spawnAt) / n.travelSec;
      if (prog > 1.24) {
        n.missed = true;
        this.pianoCombo = 0;
        this.duelHp = Math.max(0, this.duelHp - 1);
        this.duelFeedback = this.duelHp <= 1 ? 'DANGER !' : 'RATÉ !';
        this.duelFeedbackKind = 'hit';
        this.duelFeedbackTimer = 0.55;
        this.shakeAmp = 12 * pressure;
        this.flashAlpha = 0.36;
        this.targetTilt = (this.duelHp % 2 === 0 ? 1 : -1) * 0.04;
        if (this.duelHp <= 0) {
          // Generously restart the Piano Tiles duel so player never gets punished back to 0%
          this.duelHp = 4;
          this.pianoClearedCount = 0;
          this.pianoNotes = [];
          this.pianoSpawnTimer = 0.5;
          this.duelFeedback = 'NOUVEL ASSAUT !';
        }
      }
    }

    // Keep list trimmed
    this.pianoNotes = this.pianoNotes.filter((n) => {
      if (n.hit || n.missed) return false;
      return (this.pianoElapsed - n.spawnAt) / n.travelSec < 1.32;
    });

    this.emitHUD();
  }

  private stepBossDuel(dt: number): void {
    if (this.pianoTilesMode) {
      this.stepPianoTilesDuel(dt);
      return;
    }
    if (this.angelMode) {
      this.stepAngelDuel(dt);
      return;
    }
    this.bossInvulnTimer = Math.max(0, this.bossInvulnTimer - dt);
    this.bossHurtTimer = Math.max(0, this.bossHurtTimer - dt);
    this.bossAttackPulse = Math.max(0, this.bossAttackPulse - dt * 1.8);
    this.bossPlayerInvuln = Math.max(0, this.bossPlayerInvuln - dt);

    if (this.bossPhase === 'defeated') {
      this.bossDefeatProgress = Math.min(1, this.bossDefeatProgress + dt * 1.05);
      if (this.bossDefeatProgress >= 1) {
        this.duelActive = false;
        this.duelCleared = true;
        this.duelFeedback = null;
        this.targetZoom = 1.0;
        this.flashAlpha = 0.42;
        this.emitHUD();
      }
      return;
    }

    if (this.duelPauseTimer > 0) {
      this.duelPauseTimer -= dt;
      return;
    }

    // Player arena movement (single-tap jump works completely solo; optional gentle left/right nudge!)
    const arenaMinX = this.bossArenaX - 2.6;
    const arenaMaxX = this.bossArenaX + 2.6;
    this.px += this.bossMoveDir * 5.2 * dt;
    this.px = Math.max(arenaMinX, Math.min(arenaMaxX, this.px));

    // Responsive jump physics
    if (this.grounded && (this.jumpBuffer > 0 || this.inputJustPressed || this.inputHeld)) {
      this.vy = CUBE_JUMP_VEL * 1.08;
      this.grounded = false;
      this.jumpBuffer = 0;
      this.squashX = 0.82;
      this.squashY = 1.22;
      this.spawnDust(this.px, 0, 7);
      audioEngine.playJumpSfx();
    }
    this.inputJustPressed = false;
    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;

    this.vy -= CUBE_GRAVITY * dt;
    this.py += this.vy * dt;
    if (this.py <= PLAYER_HALF_H) {
      this.py = PLAYER_HALF_H;
      this.vy = 0;
      if (!this.grounded) {
        this.squashX = 1.18;
        this.squashY = 0.84;
        this.spawnDust(this.px, 0, 5);
      }
      this.grounded = true;
      this.rotation = Math.round(this.rotation / (Math.PI / 2)) * (Math.PI / 2);
    } else {
      this.grounded = false;
      this.rotation += dt * 9.5;
    }
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    // Boss state machine: glide & throw shockwaves -> swoop low right above player -> vulnerable head stomp!
    this.bossPhaseTimer -= dt;
    if (this.bossPhase === 'glide') {
      this.bossVulnerable = false;
      const targetRX = 4.6 + Math.sin(this.worldTime * 1.7) * 1.1;
      const targetRY = 3.25 + Math.sin(this.worldTime * 2.8) * 0.45;
      this.bossRelX += (targetRX - this.bossRelX) * Math.min(1, dt * 3.5);
      this.bossRelY += (targetRY - this.bossRelY) * Math.min(1, dt * 3.5);

      this.bossShockwaveCooldown -= dt;
      if (this.bossShockwaveCooldown <= 0) {
        this.bossShockwaveCooldown = Math.max(1.25, 1.85 - this.duelHits * 0.2);
        this.bossAttackPulse = 1.0;
        this.bossShockwaves.push({
          x: this.bossArenaX + this.bossRelX - 0.5,
          y: 0.05,
          vx: -(8.6 + this.duelHits * 1.15),
          radius: 0.58,
          hit: false,
        });
        audioEngine.playClickSfx();
      }
      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'windup';
        this.bossPhaseTimer = 0.55;
        this.bossAttackPulse = 0.9;
        this.duelFeedback = 'IL PLONGE ! SAUTE SUR SA TÊTE !';
        this.duelFeedbackKind = 'perfect';
        this.duelFeedbackTimer = 1.4;
      }
    } else if (this.bossPhase === 'windup') {
      // Rise slightly and glow golden signaling imminent swoop
      this.bossVulnerable = false;
      this.bossRelX += (4.4 - this.bossRelX) * Math.min(1, dt * 5);
      this.bossRelY += (4.1 - this.bossRelY) * Math.min(1, dt * 5);
      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'swoop';
        this.bossPhaseTimer = 2.15;
        this.bossVulnerable = true;
      }
    } else if (this.bossPhase === 'swoop') {
      // Swoop smoothly right into jumpable range near the player's current X!
      this.bossVulnerable = true;
      const aimRelX = Math.max(-2.1, Math.min(2.1, this.px - this.bossArenaX));
      this.bossRelX += (aimRelX - this.bossRelX) * Math.min(1, dt * 2.2);
      const targetRY = 1.45 + Math.sin(this.worldTime * 4.5) * 0.14;
      this.bossRelY += (targetRY - this.bossRelY) * Math.min(1, dt * 6.0);
      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'recover';
        this.bossPhaseTimer = 0.7;
        this.bossVulnerable = false;
      }
    } else if (this.bossPhase === 'recover') {
      this.bossVulnerable = false;
      this.bossRelX += (5.2 - this.bossRelX) * Math.min(1, dt * 4.5);
      this.bossRelY += (3.4 - this.bossRelY) * Math.min(1, dt * 4.5);
      if (this.bossPhaseTimer <= 0) {
        this.bossPhase = 'glide';
        this.bossPhaseTimer = Math.max(1.8, 2.5 - this.duelHits * 0.25);
        this.bossShockwaveCooldown = 0.65;
      }
    }

    // Update ground shockwaves
    for (const sw of this.bossShockwaves) {
      sw.x += sw.vx * dt;
      if (!sw.hit && Math.abs(this.px - sw.x) < 0.56 && this.py - PLAYER_HALF_H < 0.78) {
        sw.hit = true;
        this.handleDuelMiss();
      }
    }
    this.bossShockwaves = this.bossShockwaves.filter((sw) => sw.x > this.bossArenaX - 8 && !sw.hit);

    // Boss Head-Stomp & Body Collision
    const bossWX = this.bossArenaX + this.bossRelX;
    const bossWY = this.bossRelY;
    const dx = Math.abs(this.px - bossWX);
    const dy = this.py - bossWY;
    if (this.bossInvulnTimer <= 0 && dx < 1.15 && dy > -1.05 && dy < 1.35) {
      const stompingTop = this.bossVulnerable && this.vy <= 3.5 && this.py >= bossWY + 0.15;
      if (stompingTop) {
        this.duelHits++;
        this.bossInvulnTimer = 0.85;
        this.bossHurtTimer = 0.65;
        this.vy = CUBE_JUMP_VEL * 1.15;
        this.grounded = false;
        this.hitstopTimer = 0.065;
        this.shakeAmp = 14;
        this.flashAlpha = 0.45;
        this.spawnRing(bossWX, bossWY + 0.4, '#fde047', 105);
        this.spawnSparks(bossWX, bossWY + 0.4, '#fde047', 26);
        audioEngine.playOrbSfx();

        if (this.duelHits >= this.duelMaxHits) {
          this.bossPhase = 'defeated';
          this.bossVulnerable = false;
          this.bossDefeatProgress = 0;
          this.bossShockwaves = [];
          this.duelFeedback = 'DÉMON VAINCU !';
          this.duelFeedbackKind = 'victory';
          this.duelFeedbackTimer = 1.4;
          this.flashAlpha = 0.65;
          this.shakeAmp = 16;
          this.spawnRing(bossWX, bossWY, '#fffbeb', 130);
          audioEngine.setAllowTrackLoop(false);
          audioEngine.playPortalSfx();
        } else {
          this.bossPhase = 'recover';
          this.bossPhaseTimer = 0.8;
          this.bossVulnerable = false;
          this.duelFeedback = `COUP ${this.duelHits}/${this.duelMaxHits} !`;
          this.duelFeedbackKind = 'perfect';
          this.duelFeedbackTimer = 0.9;
        }
        this.emitHUD();
      } else if (!this.bossVulnerable || dy < -0.15) {
        this.handleDuelMiss();
      }
    }

    // Frame arena cleanly around player & golden demon
    this.camX += (this.bossArenaX + 1.15 - this.camX) * Math.min(1, dt * 4.5);
    this.camY += (2.8 - this.camY) * Math.min(1, dt * 4.5);
    this.camZoom += (this.targetZoom - this.camZoom) * Math.min(1, dt * 4.5);
  }

  private resetRun(restartAudio: boolean): void {
    const cp = this.practiceMode && this.checkpoints.length > 0
      ? this.checkpoints[this.checkpoints.length - 1]
      : null;

    this.px = cp ? cp.x : this.startX;
    this.py = cp ? cp.y : PLAYER_HALF_H;
    this.vy = cp ? cp.vy : 0;
    this.grounded = !cp;
    this.mode = cp ? cp.mode : 'cube';
    this.gravityDir = cp ? cp.gravityDir : 1;
    this.speedMult = cp ? cp.speedMult : 1;
    this.rotation = 0;
    this.coyoteTimer = 0;
    this.jumpBuffer = 0;
    this.dead = false;
    this.deathTimer = 0;
    this.hitstopTimer = 0;
    this.orbCooldown.clear();
    this.triggeredIds.clear();
    // Skip triggers already behind spawn X
    for (const o of this.level.objects) {
      if (o.x < this.px - 0.5 && (o.type === 'cam_zoom' || o.type === 'cam_tilt' || o.type === 'cam_flash' || o.type === 'biome_shift')) {
        this.triggeredIds.add(o.id);
      }
    }
    this.trail = [];
    this.particles = [];
    this.targetBiome = cp ? cp.biome : this.level.initialBiome;
    this.currentBiome = this.targetBiome;
    this.biomeBlend = 1;
    this.activePalette = BIOMES[this.targetBiome];
    this.camZoom = cp ? cp.camZoom : 1.0;
    this.targetZoom = this.camZoom;
    this.camTilt = cp ? cp.camTilt : 0;
    this.targetTilt = this.camTilt;
    this.camX = this.px;
    this.camY = Math.max(2.6, this.py + 1.2);
    this.shakeAmp = 0;
    this.flashAlpha = 0.25;
    this.duelActive = false;
    this.pianoTilesMode = false;
    this.pianoNotes = [];
    this.angelMode = false;
    this.angelWorldRot = 0;
    this.angelTargetWorldRot = 0;
    this.duelFeedback = null;
    this.duelFeedbackTimer = 0;
    this.bossShockwaves = [];
    this.bossVulnerable = false;
    this.crumbleState.clear();
    this.dodgeOffsetX = 0;
    this.dodgeOffsetY = 0;
    this.dodgeSpin = 0;
    this.outroActive = false;
    this.outroTimer = 0;
    this.outroBurstTimer = 0;
    this.dashTimer = 0;
    this.blackoutAlpha = 0;
    this.targetBlackout = 0;
    this.blackoutHoldTimer = 0;
    this.grabActive = false;
    this.grabTimer = 0;
    this.grabTargetBiome = null;
    this.grabBiomeSwapped = false;

    if (restartAudio) {
      const offsetSec = Math.max(0, this.px / Math.max(1, this.level.speed));
      audioEngine.startTrack(this.level.trackId, offsetSec, {
        levelId: this.level.id,
        fadeInSec: this.getLevelFadeInSec(),
        allowLoop: !this.duelCleared,
      });
    }
  }

  private loop = (nowMs: number): void => {
    const rawDt = Math.min(0.05, Math.max(0, (nowMs - this.lastFrameMs) / 1000));
    this.lastFrameMs = nowMs;

    this.worldTime += rawDt;

    // Smooth decay of pianist reactive values
    this.pianist.beatPulse = Math.max(0, this.pianist.beatPulse - rawDt * 2.8);
    this.pianist.handLHit = Math.max(0, this.pianist.handLHit - rawDt * 4.5);
    this.pianist.handRHit = Math.max(0, this.pianist.handRHit - rawDt * 4.5);
    this.pianist.activeKeys = audioEngine.getActiveKeys();
    this.shakeAmp = Math.max(0, this.shakeAmp - rawDt * 18);
    this.flashAlpha = Math.max(0, this.flashAlpha - rawDt * 2.2);

    // Smooth rapid biome/color palette interpolation + diagonal sweep wipe
    if (this.biomeBlend < 1) {
      this.biomeBlend = Math.min(1, this.biomeBlend + rawDt * 1.55);
      this.activePalette = this.blendPalettes(BIOMES[this.currentBiome], BIOMES[this.targetBiome], easeInOutQuad(this.biomeBlend));
      if (this.biomeBlend >= 1) this.currentBiome = this.targetBiome;
    }
    if (this.biomeSweepProgress < 1) {
      this.biomeSweepProgress = Math.min(1, this.biomeSweepProgress + rawDt * 1.45);
    }

    // Preserve each level's signature monochrome gothic-neon color palette!
    // Only biome_shift triggers perform dramatic palette wipes during a run.
    this.pianist.bossRage = this.duelActive ? 1.0 : 0;

    // Smooth decay of boss dodge dash offsets
    this.dodgeOffsetX += (0 - this.dodgeOffsetX) * Math.min(1, rawDt * 8.5);
    this.dodgeOffsetY += (0 - this.dodgeOffsetY) * Math.min(1, rawDt * 8.5);
    this.dodgeSpin += (0 - this.dodgeSpin) * Math.min(1, rawDt * 9.0);
    if (this.dashTimer > 0) this.dashTimer = Math.max(0, this.dashTimer - rawDt);

    // Smooth lights-off blackout hold & dramatic snap-back-on flash!
    if (this.blackoutHoldTimer > 0) {
      this.blackoutHoldTimer -= rawDt;
      if (this.blackoutHoldTimer <= 0) {
        this.targetBlackout = 0;
        this.flashAlpha = Math.max(this.flashAlpha, 0.48);
        this.shakeAmp = Math.max(this.shakeAmp, 6.5);
      }
    }
    const blkSpeed = this.targetBlackout > this.blackoutAlpha ? 7.5 : 4.2;
    this.blackoutAlpha += (this.targetBlackout - this.blackoutAlpha) * Math.min(1, rawDt * blkSpeed);
    this.pianist.blackoutAlpha = this.blackoutAlpha;

    if (this.duelFeedbackTimer > 0) {
      this.duelFeedbackTimer -= rawDt;
      if (this.duelFeedbackTimer <= 0) {
        this.duelFeedback = null;
        this.duelFeedbackKind = null;
      }
    }

    if (this.phase === 'menu') {
      this.updateMenuDemo(rawDt);
    } else if (this.phase === 'playing') {
      if (this.grabActive) {
        this.grabTimer += rawDt;
        const gp = Math.min(1, this.grabTimer / this.grabDuration);
        this.pianist.bossRage = 1.0;
        // Mid-vortex: whip camera, swap biome, and burst into the new Dark Castle drop!
        if (gp >= 0.54 && !this.grabBiomeSwapped) {
          this.grabBiomeSwapped = true;
          if (this.grabTargetBiome) {
            this.triggerBiomeShift(this.grabTargetBiome, 0.55);
          }
          this.targetBlackout = 0;
          this.blackoutHoldTimer = 0;
          this.targetZoom = 0.92;
          this.targetTilt = -0.05;
          this.shakeAmp = 14;
          audioEngine.playPortalSfx();
        }
        // Subtle forward glide so player clears the transition zone cleanly
        this.px += this.level.speed * 0.48 * rawDt;
        this.py = Math.max(2.0, this.py + (3.2 - this.py) * Math.min(1, rawDt * 6));
        this.camX = this.px;
        this.rotation += rawDt * 12;
        this.shakeAmp = Math.max(this.shakeAmp, gp < 0.7 ? 7 : 10);
        if (gp >= 1) {
          this.grabActive = false;
          this.vy = 4.5;
          this.dashTimer = 0.3;
          this.targetZoom = 1.0;
          this.targetTilt = 0;
          this.flashAlpha = 0.6;
          this.spawnRing(this.px, this.py, this.grabAccent, 96);
          this.spawnSparks(this.px, this.py, this.grabAccent, 24);
        }
      } else if (this.waitingForIntro) {
        // Hold smoothly on the opening cathedral scene beneath PortalIntro3D
        this.pianist.intensity = 0.45;
      } else if (this.introTimer > 0) {
        this.introTimer = Math.max(0, this.introTimer - rawDt);
        this.pianist.intensity = 0.55;
      } else if (this.outroActive) {
        this.outroTimer += rawDt;
        this.pianist.beatPulse = Math.max(this.pianist.beatPulse, 0.42 + Math.sin(this.worldTime * 8) * 0.15);
        this.pianist.intensity = 0.85;
        this.targetZoom = 0.92;
        this.camZoom += (this.targetZoom - this.camZoom) * Math.min(1, rawDt * 2.5);
        this.px += 3.5 * rawDt;
        this.camX = this.px;
        this.outroBurstTimer -= rawDt;
        if (this.outroBurstTimer <= 0) {
          this.outroBurstTimer = 0.42;
          this.spawnSparks(this.px + (Math.random() - 0.5) * 4, this.py + 1 + Math.random() * 2, '#fde047', 10);
          this.spawnRing(this.px, this.py, '#fde047', 58);
        }
        if (this.outroTimer >= this.outroDuration) {
          this.outroActive = false;
          this.phase = 'victory';
          audioEngine.playVictorySfx();
          this.onProgress(this.level.id, 100);
          this.onVictory({
            levelId: this.level.id,
            percent: 100,
            attempts: this.attempt,
            elapsedSec: this.runElapsed,
            isNewBest: this.isNewBest,
          });
          this.emitHUD();
        }
      } else if (this.duelActive) {
        if (this.hitstopTimer > 0) {
          this.hitstopTimer -= rawDt;
        } else {
          this.stepBossDuel(rawDt);
        }
      } else if (this.hitstopTimer > 0) {
        this.hitstopTimer -= rawDt;
      } else {
        this.runElapsed += rawDt;
        this.accumulator += rawDt;
        while (this.accumulator >= FIXED_DT) {
          this.stepPhysics(FIXED_DT);
          this.accumulator -= FIXED_DT;
        }
      }
      this.updateParticles(rawDt);
      this.hudEmitTimer += rawDt;
      if (this.hudEmitTimer >= 0.06) {
        this.hudEmitTimer = 0;
        this.emitHUD();
      }
    }

    this.render();
    this.rafId = requestAnimationFrame(this.loop);
  };

  private updateMenuDemo(dt: number): void {
    const speed = 5.4;
    this.demoX += speed * dt;
    // Gentle rhythmic hops on menu horizon
    if (this.demoY <= PLAYER_HALF_H + 0.01 && Math.sin(this.worldTime * 2.6) > 0.85) {
      this.demoVy = 13.5;
      this.spawnDust(this.demoX, 0, 5);
    }
    this.demoVy -= 42 * dt;
    this.demoY += this.demoVy * dt;
    if (this.demoY <= PLAYER_HALF_H) {
      this.demoY = PLAYER_HALF_H;
      this.demoVy = 0;
      this.rotation = Math.round(this.rotation / (Math.PI / 2)) * (Math.PI / 2);
    } else {
      this.rotation += dt * 6.5;
    }
    this.camX = this.demoX;
    this.camY = 2.6;
    this.pianist.intensity = 0.45 + Math.sin(this.worldTime * 0.5) * 0.25;
    this.pianist.handRPos = 0.5 + Math.sin(this.worldTime * 2.3) * 0.35;
    this.pianist.handLPos = 0.25 + Math.cos(this.worldTime * 1.6) * 0.14;
    this.pianist.attackCharge = Math.max(0, Math.sin(this.worldTime * 0.65) - 0.65) * 1.8;
    this.trail.push({ x: this.demoX, y: this.demoY, age: 0, mode: 'cube' });
    this.updateParticles(dt);
    for (const tp of this.trail) tp.age += dt;
    this.trail = this.trail.filter((tp) => tp.age < 0.42);
  }

  private getDynamicBlockState(obj: LevelObject): DynamicBlockState {
    if (obj.type !== 'moving_block') {
      return { cx: obj.x, cy: obj.y, progress: 1, active: false };
    }
    const lead = obj.leadTime ?? 1.1;
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const distTiles = obj.x - this.px;
    const startDist = lead * speed;
    if (distTiles > startDist) {
      return {
        cx: obj.x + (obj.offsetX ?? 0),
        cy: obj.y + (obj.offsetY ?? -3.2),
        progress: 0,
        active: false,
      };
    }
    // Finishes gliding smoothly 0.28s BEFORE player arrives so landing is always 100% fair!
    const lockDist = 0.28 * speed;
    const rawT = (startDist - distTiles) / Math.max(0.5, startDist - lockDist);
    const p = easeOutCubic(rawT);
    return {
      cx: obj.x + (obj.offsetX ?? 0) * (1 - p),
      cy: obj.y + (obj.offsetY ?? -3.2) * (1 - p),
      progress: p,
      active: p < 0.99,
    };
  }

  private getPianistSlamY(obj: LevelObject): { cy: number; telegraph: number; slamming: boolean } {
    const lead = obj.leadTime ?? 1.1;
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const timeUntil = (obj.x - this.px) / speed;
    // Hammer telegraphs far ahead, slams briefly down to ground (leaving gap before arrival), then rises cleanly above head!
    const targetBottom = Math.max(0, obj.y);
    if (timeUntil > lead) {
      return { cy: targetBottom + 10, telegraph: 0, slamming: false };
    }
    if (timeUntil > 0.55) {
      // Telegraphing warning beam & dramatic hover
      const tele = Math.min(1, (lead - timeUntil) / Math.max(0.2, lead - 0.55));
      return { cy: targetBottom + 8.5 - tele * 1.4, telegraph: tele, slamming: false };
    }
    if (timeUntil > 0.16) {
      // Dramatic fast slam down right before player jumps over/past!
      // Actually lifts smoothly back up right as player arrives, or stays narrow & low so player jumps cleanly!
      const s = easeOutCubic((0.55 - timeUntil) / 0.14);
      const lift = timeUntil < 0.28 ? easeInOutQuad((0.28 - timeUntil) / 0.12) * 3.8 : 0;
      return { cy: targetBottom + 7.1 * (1 - s) + lift, telegraph: 1, slamming: timeUntil >= 0.28 };
    }
    // Safely retracted high overhead once player reaches x
    const retract = easeOutCubic((0.16 - timeUntil) / 0.35);
    return { cy: targetBottom + 3.8 + retract * 5.2, telegraph: Math.max(0, 1 - retract * 2), slamming: false };
  }

  private getNoteProjectilePos(obj: LevelObject): { cx: number; cy: number; active: boolean; telegraph: number } {
    const lead = obj.leadTime ?? 1.25;
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const timeUntil = (obj.x - this.px) / speed;
    const targetY = obj.value ?? obj.y;
    if (timeUntil > lead || timeUntil < -0.9) {
      return { cx: obj.x, cy: targetY, active: false, telegraph: 0 };
    }
    // Sweeps leftward from ahead of the player toward (obj.x, targetY) at a clear jumpable speed
    const rel = timeUntil / lead; // 1 -> 0 -> negative
    const cx = obj.x + rel * 7.5;
    const arcY = targetY + Math.max(0, rel) * Math.sin(rel * Math.PI) * 1.4;
    return { cx, cy: arcY, active: true, telegraph: Math.max(0, Math.min(1, 1 - rel * 0.6)) };
  }

  /** Deterministic song-position clock so every trap is 100% repeatable on every attempt. */
  private getSongTrapClock(): number {
    if (this.phase === 'menu') return this.worldTime;
    return this.px / Math.max(1, this.level.speed);
  }

  private getBeatFreq(): number {
    return Math.max(0.75, Math.min(1.65, this.level.bpm / 120));
  }

  private getLanternMaceState(obj: LevelObject): { swingAng: number; mx: number; my: number; chainLen: number } {
    const chainLen = obj.h ?? 2.6;
    // Fixed gothic hanging lantern (zero swinging / zero randomness)
    return {
      swingAng: 0,
      chainLen,
      mx: obj.x,
      my: obj.y - chainLen * 0.22,
    };
  }

  private getLaserBeamState(obj: LevelObject): { isFiring: boolean; telegraph: number } {
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const timeUntil = (obj.x - this.px) / speed;
    if (timeUntil <= 1.25 && timeUntil >= -0.45) {
      // Beat-locked approach: amber telegraph -> dramatic firing burst -> crisp safe opening window
      const isFiring = timeUntil > 0.42 && timeUntil < 0.92;
      const telegraph = timeUntil >= 0.92 ? (1.25 - timeUntil) / 0.33 : isFiring ? 1 : 0;
      return { isFiring, telegraph };
    }
    const phase = (this.getSongTrapClock() * this.getBeatFreq() * 1.25 + (obj.value ?? obj.x * 0.2)) % 2.4;
    return { isFiring: phase > 1.35 && phase < 2.05, telegraph: phase > 0.9 ? 0.85 : 0.35 };
  }

  private getCrushPillarState(obj: LevelObject): { drop: number; bottomY: number } {
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const timeUntil = (obj.x - this.px) / speed;
    let drop = 0;
    if (timeUntil <= 1.2 && timeUntil >= -0.5) {
      // Slams ahead of the player and smoothly retracts open right as the player passes on the beat
      if (timeUntil > 0.72) {
        drop = easeInOutQuad((1.2 - timeUntil) / 0.48);
      } else if (timeUntil > 0.44) {
        drop = 1;
      } else if (timeUntil > 0.14) {
        drop = 1 - easeOutCubic((0.44 - timeUntil) / 0.3);
      } else {
        drop = 0;
      }
    } else {
      const ph = Math.sin(this.getSongTrapClock() * this.getBeatFreq() * 2.1 + obj.x * 0.3);
      drop = Math.max(0, ph);
    }
    return { drop, bottomY: obj.y + 4.4 * (1 - drop) };
  }

  private getFloorSpikeTrapState(obj: LevelObject): { armed: boolean; telegraph: boolean; rise: number } {
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const timeUntil = (obj.x - this.px) / speed;
    if (timeUntil <= 1.15 && timeUntil >= -0.55) {
      // Deterministic rhythm jump: yellow telegraph warning -> spikes snap UP cleanly as you approach -> jump over!
      const telegraph = timeUntil > 0.62;
      const armed = timeUntil <= 0.62 && timeUntil > -0.32;
      const rise = armed
        ? Math.min(1, 0.35 + ((0.62 - timeUntil) / 0.14) * 0.65)
        : telegraph
          ? 0.2 + Math.sin((1.15 - timeUntil) * 32) * 0.06
          : 0.08;
      return { armed, telegraph, rise };
    }
    const cycle = (this.getSongTrapClock() * this.getBeatFreq() * 1.3 + (obj.value ?? obj.x * 0.25)) % 2.4;
    const armed = cycle > 1.1 && cycle < 2.0;
    const telegraph = cycle > 0.6 && !armed;
    return { armed, telegraph, rise: armed ? 1 : telegraph ? 0.18 : 0.05 };
  }

  private getElectricGateState(obj: LevelObject): { active: boolean; warn: boolean } {
    const speed = Math.max(1, this.level.speed * this.speedMult);
    const timeUntil = (obj.x - this.px) / speed;
    if (timeUntil <= 1.35 && timeUntil >= -0.45) {
      // Clear warning -> lightning burst -> guaranteed open beat window as player rushes through
      const warn = timeUntil > 0.92;
      const active = timeUntil <= 0.92 && timeUntil > 0.44;
      return { active, warn };
    }
    const cycle = (this.getSongTrapClock() * this.getBeatFreq() * 1.35 + (obj.value ?? obj.x * 0.22)) % 2.6;
    const active = cycle > 1.25 && cycle < 2.15;
    return { active, warn: cycle > 0.8 && !active };
  }

  private stepPhysics(dt: number): void {
    if (this.dead) {
      this.deathTimer -= dt;
      if (this.deathTimer <= 0) {
        this.attempt++;
        this.resetRun(true);
        this.emitHUD();
      }
      return;
    }

    const speed = this.level.speed * this.speedMult * (this.adminConfig?.speedGlobalMult ?? 1.0);
    const prevX = this.px;
    const prevY = this.py;
    this.px += speed * dt;

    // Trail emission (capped for silky mobile FPS)
    if (this.trail.length === 0 || Math.hypot(this.px - this.trail[this.trail.length - 1].x, this.py - this.trail[this.trail.length - 1].y) > 0.18) {
      this.trail.push({ x: this.px, y: this.py, age: 0, mode: this.mode });
      if (this.trail.length > 28) this.trail.shift();
    }
    for (const tp of this.trail) tp.age += dt;
    this.trail = this.trail.filter((tp) => tp.age < 0.38);

    // Update timers
    if (this.coyoteTimer > 0) this.coyoteTimer -= dt;
    if (this.jumpBuffer > 0) this.jumpBuffer -= dt;

    // Compute pianist attack charge from nearby upcoming attacks / moving blocks
    let maxCharge = 0;
    for (const obj of this.level.objects) {
      if (obj.type === 'pianist_slam' || obj.type === 'pianist_note' || obj.type === 'moving_block') {
        const dtAhead = (obj.x - this.px) / speed;
        const lead = obj.leadTime ?? 1.15;
        if (dtAhead > 0.05 && dtAhead < lead) {
          maxCharge = Math.max(maxCharge, 1 - dtAhead / lead);
        }
      }
    }
    this.pianist.attackCharge = Math.min(1.5, maxCharge * (this.adminConfig?.pianistPowerMult ?? 1.0));

    const phys = this.adminConfig?.physics;
    const cubeGrav = CUBE_GRAVITY * (phys?.cubeGravityMult ?? 1.0);
    const cubeJump = CUBE_JUMP_VEL * (phys?.cubeJumpMult ?? 1.0);
    const shipGrav = SHIP_GRAVITY * (phys?.shipGravityMult ?? 1.0);
    const shipThrust = SHIP_THRUST * (phys?.shipThrustMult ?? 1.0);
    const waveSlope = WAVE_SLOPE * (phys?.waveSlopeMult ?? 1.0);

    // Mode-specific vertical motion
    const ceiling = this.level.ceiling ?? 10.5;
    if (this.dashTimer > 0) {
      // Horizontal dash streak suspends gravity cleanly!
      this.vy = 0;
      this.grounded = false;
      this.rotation += dt * 16 * this.gravityDir;
    } else if (this.mode === 'cube') {
      const canJump = this.grounded || this.coyoteTimer > 0;
      if (canJump && (this.jumpBuffer > 0 || this.inputHeld)) {
        this.vy = cubeJump * this.gravityDir;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBuffer = 0;
        this.squashX = 0.84;
        this.squashY = 1.18;
        this.spawnDust(this.px, this.py - PLAYER_HALF_H * this.gravityDir, 6);
        audioEngine.playJumpSfx();
      }
      this.vy -= cubeGrav * this.gravityDir * dt;
      this.py += this.vy * dt;

      if (this.grounded) {
        this.rotation = Math.round(this.rotation / (Math.PI / 2)) * (Math.PI / 2);
      } else {
        this.rotation += dt * 10.6 * this.gravityDir;
      }
    } else if (this.mode === 'ship') {
      const accel = (this.inputHeld ? shipThrust - shipGrav : -shipGrav) * this.gravityDir;
      this.vy = Math.max(-SHIP_MAX_VY, Math.min(SHIP_MAX_VY, this.vy + accel * dt));
      this.py += this.vy * dt;
      this.rotation = Math.max(-0.55, Math.min(0.55, -this.vy * 0.045 * this.gravityDir));
      this.grounded = false;
    } else {
      // Wave zigzag
      this.vy = speed * waveSlope * (this.inputHeld ? 1 : -1) * this.gravityDir;
      this.py += this.vy * dt;
      this.rotation = Math.atan2(-this.vy * this.gravityDir, speed);
      this.grounded = false;
    }

    // Ground collision
    let landedThisStep = false;
    if (this.py - PLAYER_HALF_H < 0) {
      this.py = PLAYER_HALF_H;
      if (this.vy < 0) this.vy = 0;
      if (this.gravityDir === 1 && this.mode === 'cube') {
        if (!this.grounded && prevY - PLAYER_HALF_H > 0.08) {
          this.spawnDust(this.px, 0, 5);
        }
        landedThisStep = true;
      }
    }

    // Ceiling clamp (for ship/wave & inverted gravity)
    if (this.py + PLAYER_HALF_H > ceiling) {
      this.py = ceiling - PLAYER_HALF_H;
      if (this.vy > 0) this.vy = 0;
      if (this.gravityDir === -1 && this.mode === 'cube') {
        landedThisStep = true;
      }
    }

    // World object interactions & collisions (hitbox forgiveness tunable from Admin Studio)
    const hbScale = phys?.hitboxForgiveness ?? 1.0;
    const pLeft = this.px - PLAYER_HALF_W * hbScale;
    const pRight = this.px + PLAYER_HALF_W * hbScale;
    const pBottom = this.py - PLAYER_HALF_H * hbScale;
    const pTop = this.py + PLAYER_HALF_H * hbScale;

    for (const obj of this.level.objects) {
      // Broad-phase culling
      if (Math.abs(obj.x - this.px) > 16) continue;

      // Camera & Biome triggers (one-shot)
      if (!this.triggeredIds.has(obj.id) && prevX <= obj.x && this.px >= obj.x) {
        if (obj.type === 'cam_zoom') {
          this.triggeredIds.add(obj.id);
          this.targetZoom = Math.max(0.72, Math.min(1.28, obj.value ?? 1.0));
          continue;
        }
        if (obj.type === 'cam_tilt') {
          this.triggeredIds.add(obj.id);
          this.targetTilt = ((obj.value ?? 0) * Math.PI) / 180;
          continue;
        }
        if (obj.type === 'cam_flash') {
          this.triggeredIds.add(obj.id);
          this.flashAlpha = Math.max(this.flashAlpha, 0.34);
          this.shakeAmp = Math.max(this.shakeAmp, 4);
          continue;
        }
        if (obj.type === 'biome_shift' && obj.biome) {
          this.triggeredIds.add(obj.id);
          if (obj.biome !== this.targetBiome) {
            this.triggerBiomeShift(obj.biome, 0.28);
          }
          continue;
        }
        if (obj.type === 'light_switch') {
          this.triggeredIds.add(obj.id);
          const dur = obj.value ?? 2.6;
          if (dur <= 0) {
            this.targetBlackout = 0;
            this.blackoutHoldTimer = 0;
            this.flashAlpha = Math.max(this.flashAlpha, 0.45);
          } else {
            this.targetBlackout = 0.96;
            this.blackoutHoldTimer = dur;
            this.shakeAmp = Math.max(this.shakeAmp, 4.2);
          }
          continue;
        }
        if (obj.type === 'maestro_grab') {
          this.triggeredIds.add(obj.id);
          this.grabActive = true;
          this.grabTimer = 0;
          this.grabOriginX = this.pianist.rightHandX || 480;
          this.grabOriginY = this.pianist.rightHandY || 260;
          this.grabTargetBiome = obj.biome ?? 'crimson';
          this.grabBiomeSwapped = false;
          this.grabAccent = obj.color ?? BIOMES[this.grabTargetBiome].blockEdge;
          this.dashTimer = 0;
          this.vy = 0;
          this.shakeAmp = 10;
          this.flashAlpha = 0.45;
          audioEngine.playDeathSfx();
          return;
        }
      }

      // Solid blocks, moving blocks, obsidian monoliths & crumble blocks
      if (
        obj.type === 'block' ||
        obj.type === 'obsidian_block' ||
        obj.type === 'half_block' ||
        obj.type === 'pillar' ||
        obj.type === 'glow_platform' ||
        obj.type === 'moving_block' ||
        obj.type === 'crumble_block'
      ) {
        const dyn = this.getDynamicBlockState(obj);
        let crumbleDrop = 0;
        if (obj.type === 'crumble_block') {
          const ct = this.crumbleState.get(obj.id);
          if (ct !== undefined) {
            this.crumbleState.set(obj.id, ct + dt);
            if (ct > 0.38) {
              crumbleDrop = Math.pow(ct - 0.38, 2) * 16;
            }
            if (ct > 0.65) continue; // Fallen away — no collision
          }
        }
        const bx = dyn.cx;
        const by = dyn.cy - crumbleDrop;
        const bw = obj.type === 'glow_platform' || obj.type === 'crumble_block' ? obj.w ?? 2 : obj.w ?? 1;
        const bh =
          obj.type === 'half_block'
            ? 0.5
            : obj.type === 'glow_platform' || obj.type === 'crumble_block'
              ? 0.48
              : obj.type === 'pillar'
                ? obj.h ?? 3
                : 1;

        const bLeft = bx - 0.5;
        const bRight = bx - 0.5 + bw;
        const bBottom = by;
        const bTop = by + bh;

        if (pRight > bLeft && pLeft < bRight && pTop > bBottom && pBottom < bTop) {
          const prevBottom = prevY - PLAYER_HALF_H;
          const prevTop = prevY + PLAYER_HALF_H;
          const landingTop = this.gravityDir === 1 && prevBottom >= bTop - 0.36 && this.vy <= 2;
          const landingBottom = this.gravityDir === -1 && prevTop <= bBottom + 0.36 && this.vy >= -2;

          if (landingTop || (this.mode === 'ship' && prevBottom >= bTop - 0.32)) {
            this.py = bTop + PLAYER_HALF_H;
            this.vy = 0;
            if (this.gravityDir === 1 && this.mode === 'cube') landedThisStep = true;
            if (obj.type === 'crumble_block' && !this.crumbleState.has(obj.id)) {
              this.crumbleState.set(obj.id, 0);
              this.spawnDust(this.px, bTop, 8);
              this.shakeAmp = Math.max(this.shakeAmp, 2.2);
            }
          } else if (landingBottom || (this.mode === 'ship' && prevTop <= bBottom + 0.32)) {
            this.py = bBottom - PLAYER_HALF_H;
            this.vy = 0;
            if (this.gravityDir === -1 && this.mode === 'cube') landedThisStep = true;
          } else {
            // Side impact crash! (Wave also crashes on solids)
            this.triggerDeath();
            return;
          }
        }
        continue;
      }

      // Slope ramps (smooth lift)
      if (obj.type === 'slope_up' || obj.type === 'slope_down') {
        const sLeft = obj.x - 0.5;
        const sRight = obj.x + 0.5;
        if (pRight > sLeft && pLeft < sRight) {
          const t = Math.max(0, Math.min(1, (this.px - sLeft) / 1.0));
          const surfY = obj.type === 'slope_up' ? obj.y + t : obj.y + (1 - t);
          if (pBottom <= surfY + 0.12 && prevY - PLAYER_HALF_H >= obj.y - 0.25) {
            this.py = surfY + PLAYER_HALF_H;
            this.vy = Math.max(0, this.vy);
            if (this.mode === 'cube') landedThisStep = true;
          }
        }
        continue;
      }

      // Spikes & hollow gold wireframe spikes (forgiving inner core triangle hitbox)
      if (obj.type === 'spike' || obj.type === 'mini_spike' || obj.type === 'hollow_spike') {
        const h = obj.type === 'mini_spike' ? 0.42 : 0.62;
        const hw = obj.type === 'mini_spike' ? 0.14 : 0.18;
        if (pRight > obj.x - hw && pLeft < obj.x + hw && pTop > obj.y + 0.05 && pBottom < obj.y + h) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      if (obj.type === 'spike_down' || obj.type === 'hollow_spike_down') {
        const hw = 0.18;
        if (pRight > obj.x - hw && pLeft < obj.x + hw && pTop > obj.y + 0.35 && pBottom < obj.y + 1) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Rotating saw blade
      if (obj.type === 'saw') {
        const dist = Math.hypot(this.px - obj.x, this.py - obj.y);
        if (dist < 0.72) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Swinging chained lantern mace (deterministic song-synced pendulum)
      if (obj.type === 'lantern_mace') {
        const lm = this.getLanternMaceState(obj);
        if (Math.hypot(this.px - lm.mx, this.py - lm.my) < 0.64) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Pianist hammer slam
      if (obj.type === 'pianist_slam') {
        const slam = this.getPianistSlamY(obj);
        if (slam.slamming && pRight > obj.x - 0.42 && pLeft < obj.x + 0.42 && pTop > slam.cy && pBottom < slam.cy + 3.2) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Pianist note projectile
      if (obj.type === 'pianist_note') {
        const np = this.getNoteProjectilePos(obj);
        if (np.active && Math.hypot(this.px - np.cx, this.py - np.cy) < 0.52) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Legacy pendulum_blade removed — zero swinging traps in the game
      if (obj.type === 'pendulum_blade') {
        continue;
      }

      // Pulsing neon laser beam (beat-locked telegraph & safe window)
      if (obj.type === 'laser_beam') {
        const beamW = obj.w ?? 3.4;
        const lb = this.getLaserBeamState(obj);
        if (
          lb.isFiring &&
          pRight > obj.x - beamW * 0.5 &&
          pLeft < obj.x + beamW * 0.5 &&
          pTop > obj.y - 0.22 &&
          pBottom < obj.y + 0.22
        ) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Rhythmic crush pillar (deterministic beat-locked piston)
      if (obj.type === 'crush_pillar') {
        const cp = this.getCrushPillarState(obj);
        if (pRight > obj.x - 0.48 && pLeft < obj.x + 0.48 && pTop > cp.bottomY && pBottom < cp.bottomY + 3.4) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Pop-up Floor Spike Trap (deterministic beat-synced telegraph & jump)
      if (obj.type === 'floor_spike_trap') {
        const fst = this.getFloorSpikeTrapState(obj);
        const wHalf = (obj.w ?? 1.8) * 0.42;
        if (fst.armed && pRight > obj.x - wHalf && pLeft < obj.x + wHalf && pBottom < obj.y + 0.58 && pTop > obj.y + 0.04) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // 2. NEW TRAP: Falling Gothic Chandelier (trembles overhead, drops down sharply right before/at x)
      if (obj.type === 'falling_chandelier') {
        const speed = Math.max(1, this.level.speed * this.speedMult);
        const timeUntil = (obj.x - this.px) / speed;
        const startH = obj.y + (obj.h ?? 5.6);
        let cy = startH;
        if (timeUntil < 0.72 && timeUntil > -0.4) {
          const dropT = Math.min(1, Math.max(0, (0.72 - timeUntil) / 0.44));
          cy = startH - easeInOutQuad(dropT) * (obj.h ?? 5.6);
        } else if (timeUntil <= -0.4) {
          cy = obj.y;
        }
        const halfW = (obj.w ?? 1.5) * 0.44;
        if (pRight > obj.x - halfW && pLeft < obj.x + halfW && pTop > cy && pBottom < cy + 0.85) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Electric Gate (deterministic beat-locked opening window)
      if (obj.type === 'electric_gate') {
        const eg = this.getElectricGateState(obj);
        const hGate = obj.h ?? 2.8;
        if (eg.active && pRight > obj.x - 0.26 && pLeft < obj.x + 0.26 && pTop > obj.y + 0.08 && pBottom < obj.y + hGate) {
          this.triggerDeath();
          return;
        }
        continue;
      }

      // Horizontal Dash Orb (rockets straight across wide gaps!)
      if (obj.type === 'dash_orb') {
        const dist = Math.hypot(this.px - obj.x, this.py - obj.y);
        if (
          dist < 1.28 &&
          !this.orbCooldown.has(obj.id) &&
          (this.inputJustPressed || this.jumpBuffer > 0 || this.inputHeld)
        ) {
          this.orbCooldown.add(obj.id);
          this.jumpBuffer = 0;
          this.dashTimer = obj.value ?? 0.48;
          this.vy = 0;
          this.grounded = false;
          this.shakeAmp = Math.max(this.shakeAmp, 5.5);
          this.flashAlpha = Math.max(this.flashAlpha, 0.22);
          this.spawnRing(obj.x, obj.y, '#64ffda', 56);
          this.spawnSparks(obj.x, obj.y, '#64ffda', 14);
          audioEngine.playPortalSfx();
        }
        continue;
      }

      // Jump pads (automatic bounce)
      if (obj.type === 'pad_yellow' || obj.type === 'pad_blue') {
        if (!this.triggeredIds.has(obj.id) && pRight > obj.x - 0.48 && pLeft < obj.x + 0.48 && pTop > obj.y - 0.1 && pBottom < obj.y + 0.55) {
          this.triggeredIds.add(obj.id);
          if (obj.type === 'pad_yellow') {
            this.vy = CUBE_PAD_YELLOW_VEL * this.gravityDir;
            this.grounded = false;
            this.spawnRing(obj.x, obj.y + 0.2, '#ffd85c', 30);
          } else {
            this.gravityDir = (this.gravityDir === 1 ? -1 : 1);
            this.vy = 11.5 * this.gravityDir;
            this.grounded = false;
            this.spawnRing(obj.x, obj.y + 0.2, '#5ed6ff', 30);
          }
          this.shakeAmp = Math.max(this.shakeAmp, 3.2);
          audioEngine.playOrbSfx();
        }
        continue;
      }

      // Jump orbs (require press or buffered jump)
      if (obj.type === 'orb_yellow' || obj.type === 'orb_pink' || obj.type === 'orb_blue') {
        const dist = Math.hypot(this.px - obj.x, this.py - obj.y);
        if (dist < 1.15 && !this.orbCooldown.has(obj.id) && (this.inputJustPressed || this.jumpBuffer > 0 || (this.inputHeld && this.orbCooldown.size === 0))) {
          this.orbCooldown.add(obj.id);
          this.jumpBuffer = 0;
          if (obj.type === 'orb_yellow') {
            this.vy = CUBE_ORB_YELLOW_VEL * this.gravityDir;
            this.spawnRing(obj.x, obj.y, '#ffe066', 34);
          } else if (obj.type === 'orb_pink') {
            this.vy = CUBE_ORB_PINK_VEL * this.gravityDir;
            this.spawnRing(obj.x, obj.y, '#ff78d4', 30);
          } else {
            this.gravityDir = this.gravityDir === 1 ? -1 : 1;
            this.vy = 12 * this.gravityDir;
            this.spawnRing(obj.x, obj.y, '#5ce4ff', 34);
          }
          this.grounded = false;
          this.shakeAmp = Math.max(this.shakeAmp, 2.4);
          audioEngine.playOrbSfx();
        }
        continue;
      }

      // Portals
      if (
        obj.type === 'portal_cube' ||
        obj.type === 'portal_ship' ||
        obj.type === 'portal_wave' ||
        obj.type === 'portal_grav_up' ||
        obj.type === 'portal_grav_down' ||
        obj.type === 'speed_normal' ||
        obj.type === 'speed_fast' ||
        obj.type === 'speed_turbo'
      ) {
        if (!this.triggeredIds.has(obj.id) && Math.abs(this.px - obj.x) < 0.72 && Math.abs(this.py - obj.y) < 3.6) {
          this.triggeredIds.add(obj.id);
          if (obj.type === 'portal_cube') {
            this.mode = 'cube';
            this.spawnRing(obj.x, obj.y, '#69f062', 44);
          } else if (obj.type === 'portal_ship') {
            this.mode = 'ship';
            this.spawnRing(obj.x, obj.y, '#ff7de0', 44);
          } else if (obj.type === 'portal_wave') {
            this.mode = 'wave';
            this.spawnRing(obj.x, obj.y, '#5cf2ff', 44);
          } else if (obj.type === 'portal_grav_up') {
            this.gravityDir = -1;
            this.spawnRing(obj.x, obj.y, '#ffe066', 40);
          } else if (obj.type === 'portal_grav_down') {
            this.gravityDir = 1;
            this.spawnRing(obj.x, obj.y, '#62baff', 40);
          } else if (obj.type === 'speed_normal') {
            this.speedMult = 1.0;
          } else if (obj.type === 'speed_fast') {
            this.speedMult = 1.18;
          } else if (obj.type === 'speed_turbo') {
            this.speedMult = 1.35;
          }
          this.spawnSparks(obj.x, obj.y, obj.type === 'portal_wave' ? '#5cf2ff' : obj.type === 'portal_ship' ? '#ff7de0' : '#ffd84a', 10);
          if (this.adminConfig?.enableScreenFlash ?? true) {
            this.flashAlpha = Math.max(this.flashAlpha, 0.28);
          }
          this.shakeAmp = Math.max(this.shakeAmp, 4.5);
          audioEngine.playPortalSfx();
        }
      }
    }

    // Coyote time & landing squash handling
    const coyoteSec = this.adminConfig?.physics?.coyoteTimeSec ?? COYOTE_TIME;
    if (landedThisStep) {
      if (!this.grounded) {
        this.squashX = 1.16;
        this.squashY = 0.85;
      }
      this.grounded = true;
      this.coyoteTimer = coyoteSec;
    } else if (this.grounded) {
      this.grounded = false;
      this.coyoteTimer = coyoteSec;
    }
    this.squashX += (1 - this.squashX) * Math.min(1, dt * 14);
    this.squashY += (1 - this.squashY) * Math.min(1, dt * 14);

    this.inputJustPressed = false;

    // Smooth Dynamic Camera Follow
    const targetCamY = this.mode === 'cube'
      ? Math.max(2.6, Math.min(ceiling - 1.5, this.py + 0.85))
      : ceiling * 0.48;
    this.camX = this.px;
    this.camY += (targetCamY - this.camY) * Math.min(1, dt * 5.8);
    this.camZoom += (this.targetZoom - this.camZoom) * Math.min(1, dt * 5.2);
    this.camTilt += (this.targetTilt - this.camTilt) * Math.min(1, dt * 4.8);

    // Collect 3 golden coins (including secret-route bonus coins!)
    for (const c of this.effectiveCoins) {
      if (this.runCoins[c.coinIndex]) continue;
      if (Math.hypot(this.px - c.x, this.py - c.y) < 1.18) {
        this.runCoins[c.coinIndex] = true;
        const collected: number[] = [];
        for (let i = 0; i < 3; i++) {
          if (this.runCoins[i]) collected.push(i);
        }
        this.bestCoins = Math.max(this.bestCoins, collected.length);
        this.spawnRing(c.x, c.y, c.secret ? '#7dd3fc' : '#fde047', 66);
        this.spawnSparks(c.x, c.y, c.secret ? '#e0f2fe' : '#fde047', 16);
        this.flashAlpha = Math.max(this.flashAlpha, 0.22);
        audioEngine.playOrbSfx();
        if (!this.fromEditor) {
          this.onCoins?.(this.level.id, collected);
        }
        this.emitHUD();
      }
    }

    // Boss duels intentionally removed — every level plays cleanly straight to its cinematic Outro!

    // Check progress & trigger stylish Outro before Victory screen
    const pct = Math.max(0, Math.min(100, (this.px / Math.max(1, this.level.length)) * 100));
    if (pct > this.bestPercent && !this.fromEditor) {
      this.bestPercent = Math.round(pct);
      this.isNewBest = true;
    }
    if (this.px >= this.level.length && !this.outroActive) {
      this.outroActive = true;
      this.outroTimer = 0;
      this.outroBurstTimer = 0.1;
      this.flashAlpha = 0.56;
      this.spawnRing(this.px, this.py, '#ffe066', 105);
      this.spawnSparks(this.px, this.py, '#ffe066', 28);
      audioEngine.beginOutroFade(this.getLevelFadeOutSec());
      this.emitHUD();
    }
  }

  private triggerDeath(): void {
    if (this.dead) return;
    this.dead = true;
    this.deathTimer = 0.58;
    this.hitstopTimer = 0.05;
    this.shakeAmp = 14;
    this.flashAlpha = 0.35;
    audioEngine.playDeathSfx();
    audioEngine.fadeOutAndStop(0.24);

    const pct = Math.max(0, Math.min(99, Math.round((this.px / Math.max(1, this.level.length)) * 100)));
    if (!this.fromEditor) {
      this.onProgress(this.level.id, pct);
    }

    // Geometry Dash shatter burst!
    const skin = getSkinById(this.skinId, this.adminConfig?.skinOverrides);
    for (let i = 0; i < 24; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 14;
      this.particles.push({
        x: this.px,
        y: this.py,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + 3,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
        size: 4 + Math.random() * 8,
        color: i % 2 === 0 ? skin.primary : skin.secondary,
        gravity: -28,
        kind: 'shard',
      });
    }
    this.spawnRing(this.px, this.py, skin.secondary, 58);
  }

  private spawnDust(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: x + (Math.random() - 0.5) * 0.4,
        y: y + 0.05,
        vx: -2 - Math.random() * 3,
        vy: 0.5 + Math.random() * 2.5,
        life: 0,
        maxLife: 0.28 + Math.random() * 0.16,
        size: 3 + Math.random() * 4,
        color: this.activePalette.particleColor,
        gravity: -2,
        kind: 'dust',
      });
    }
  }

  private triggerBiomeShift(nextBiome: BiomeId, flash = 0.22): void {
    this.currentBiome = this.targetBiome;
    this.targetBiome = nextBiome;
    this.biomeBlend = 0;
    this.biomeSweepProgress = 0;
    if (this.adminConfig?.enableScreenFlash ?? true) {
      this.flashAlpha = Math.max(this.flashAlpha, flash);
    }
    this.shakeAmp = Math.max(this.shakeAmp, 3.2);
    this.spawnRing(this.px, this.py, BIOMES[nextBiome].blockEdge, 68);
  }

  private spawnSparks(x: number, y: number, color: string, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 3 + Math.random() * 10;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd + 1.5,
        life: 0,
        maxLife: 0.26 + Math.random() * 0.22,
        size: 3 + Math.random() * 4.5,
        color,
        gravity: -16,
        kind: 'spark',
      });
    }
  }

  private spawnRing(x: number, y: number, color: string, size: number): void {
    this.particles.push({
      x,
      y,
      vx: 0,
      vy: 0,
      life: 0,
      maxLife: 0.36,
      size,
      color,
      gravity: 0,
      kind: 'ring',
    });
  }

  private updateParticles(dt: number): void {
    for (const p of this.particles) {
      p.life += dt;
      p.vy += p.gravity * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
    }
    this.particles = this.particles.filter((p) => p.life < p.maxLife);
    if (this.particles.length > 48) {
      this.particles.splice(0, this.particles.length - 48);
    }
  }

  private blendPalettes(a: BiomePalette, b: BiomePalette, t: number): BiomePalette {
    return {
      ...b,
      skyTop: lerpColor(a.skyTop, b.skyTop, t),
      skyMid: lerpColor(a.skyMid, b.skyMid, t),
      skyBottom: lerpColor(a.skyBottom, b.skyBottom, t),
      farHill: lerpColor(a.farHill, b.farHill, t),
      midHill: lerpColor(a.midHill, b.midHill, t),
      nearHill: lerpColor(a.nearHill, b.nearHill, t),
      groundTop: lerpColor(a.groundTop, b.groundTop, t),
      groundBody: lerpColor(a.groundBody, b.groundBody, t),
      groundAccent: lerpColor(a.groundAccent, b.groundAccent, t),
      blockFill: lerpColor(a.blockFill, b.blockFill, t),
      blockEdge: lerpColor(a.blockEdge, b.blockEdge, t),
      particleColor: lerpColor(a.particleColor, b.particleColor, t),
      pianistRim: lerpColor(a.pianistRim, b.pianistRim, t),
    };
  }

  private emitHUD(): void {
    const pct =
      this.phase === 'victory' || this.outroActive
        ? 100
        : Math.max(0, Math.min(99, Math.floor((this.px / Math.max(1, this.level.length)) * 100)));

    let bossDuel: BossDuelHUDState | null = null;
    if (this.duelActive) {
      if (this.pianoTilesMode) {
        bossDuel = {
          active: true,
          bossKind: 'piano_tiles',
          bossName: 'Duel du Pianiste',
          hits: this.pianoClearedCount,
          maxHits: this.pianoTargetCount,
          vulnerable: false,
          wave: this.pianoClearedCount + 1,
          totalWaves: this.pianoTargetCount,
          hp: this.duelHp,
          maxHp: 4,
          direction: 'up',
          combo: this.pianoCombo,
          timeRatio: 1 - this.pianoClearedCount / Math.max(1, this.pianoTargetCount),
          feedback: this.duelFeedback,
          feedbackKind: this.duelFeedbackKind,
          pianoNotes: this.pianoNotes.map((n) => ({
            id: n.id,
            lane: n.lane,
            progress: Math.max(0, Math.min(1.25, (this.pianoElapsed - n.spawnAt) / n.travelSec)),
            hit: n.hit,
            missed: n.missed,
          })),
          activeLaneFlash: this.activeLaneFlash,
        };
      } else if (this.angelMode) {
        bossDuel = {
          active: true,
          bossKind: 'angel',
          bossName: 'Ange Suprême',
          hits: this.angelWave,
          maxHits: this.angelTotalWaves,
          vulnerable: false,
          wave: this.angelWave + 1,
          totalWaves: this.angelTotalWaves,
          hp: this.duelHp,
          maxHp: 4,
          direction: this.angelPromptDir,
          promptDir: this.angelPromptDir,
          realm: this.angelRealm,
          attackLabel: this.angelLabel,
          combo: this.angelCombo,
          timeRatio: Math.max(0, Math.min(1, 1 - this.angelAttackProgress)),
          feedback: this.duelFeedback,
          feedbackKind: this.duelFeedbackKind,
        };
      } else {
        bossDuel = {
          active: true,
          bossKind: 'demon',
          bossName: "Démon aux Ailes d'Or",
          hits: this.duelHits,
          maxHits: this.duelMaxHits,
          vulnerable: this.bossVulnerable,
          wave: this.duelHits + 1,
          totalWaves: this.duelMaxHits,
          hp: this.duelHp,
          maxHp: this.duelMaxHp,
          direction: 'up',
          timeRatio: this.bossPhase === 'swoop' ? Math.max(0, Math.min(1, this.bossPhaseTimer / 2.15)) : 1,
          feedback: this.duelFeedback,
          feedbackKind: this.duelFeedbackKind,
        };
      }
    }

    let cinematic: CinematicHUDState | null = null;
    if (this.phase === 'playing' && this.introTimer > 0) {
      const p = 1 - this.introTimer / this.introDuration;
      const alpha = p < 0.2 ? p / 0.2 : p > 0.72 ? (1 - p) / 0.28 : 1;
      cinematic = {
        kind: 'intro',
        alpha: Math.max(0, Math.min(1, alpha)),
        levelNumber: this.level.number,
        title: this.level.title,
        composer: this.level.composer,
        accentColor: this.activePalette.blockEdge,
      };
    } else if (this.phase === 'playing' && this.outroActive) {
      const p = this.outroTimer / this.outroDuration;
      const alpha = p < 0.22 ? p / 0.22 : 1;
      cinematic = {
        kind: 'outro',
        alpha: Math.max(0, Math.min(1, alpha)),
        levelNumber: this.level.number,
        title: this.level.title,
        composer: this.level.composer,
        accentColor: '#ffe078',
      };
    }

    this.onHUDUpdate({
      phase: this.phase,
      levelTitle: this.level.title,
      levelNumber: this.level.number,
      composer: this.level.composer,
      percent: pct,
      attempt: this.attempt,
      practiceMode: this.practiceMode,
      checkpoints: this.checkpoints.length,
      elapsedSec: this.runElapsed,
      bestPercent: this.bestPercent,
      isNewBest: this.isNewBest,
      fromEditor: this.fromEditor,
      mode: this.mode,
      muted: audioEngine.isMuted(),
      bossDuel,
      cinematic,
      runCoins: [...this.runCoins] as [boolean, boolean, boolean],
      bestCoins: this.bestCoins,
    });
  }

  // =========================================================================
  // RENDERING
  // =========================================================================

  private render(): void {
    const ctx = this.ctx;
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    const p = this.activePalette;

    // Dedicated electric-purple Geometry Dash Title Menu backdrop!
    if (this.phase === 'menu') {
      drawMenuBackdrop(ctx, w, h, this.demoX * TILE, this.worldTime, this.pianist.beatPulse);
      const unit = TILE * Math.max(0.75, Math.min(1.05, h / 700));
      const groundScreenY = h * 0.855;
      const cubeX = w * 0.145 + Math.sin(this.worldTime * 0.9) * 14;
      const cubeY = groundScreenY - Math.max(0.6, this.demoY * 1.15) * unit - 52;

      // Iconic GD square pixel trail behind floating leaping cube
      ctx.save();
      for (let i = 0; i < 8; i++) {
        const tx = cubeX - 24 - i * 16;
        const ty = cubeY + i * 7 + Math.sin(this.worldTime * 4 + i) * 4;
        const sz = Math.max(4, 16 - i * 1.6);
        ctx.fillStyle = i % 2 === 0 ? '#76e8ff' : '#d66bff';
        ctx.globalAlpha = Math.max(0, 0.8 - i * 0.09);
        ctx.fillRect(tx - sz / 2, ty - sz / 2, sz, sz);
      }
      ctx.restore();

      ctx.save();
      ctx.translate(cubeX, cubeY);
      drawPlayer(ctx, getSkinById(this.skinId, this.adminConfig?.skinOverrides), 'cube', 50, this.rotation * 0.65 - 0.3, 1, this.worldTime, false);
      ctx.restore();
      return;
    }

    // 4. World-space dynamic camera transform — smart sightline + punchy beat zoom, speed pull-back, expressive tilt & shake!
    const camMult = this.adminConfig?.cameraMotionMult ?? 1.0;
    const isPortrait = w < h;
    const beatZoom = 1 + this.pianist.beatPulse * 0.082 * camMult;
    const speedZoom = this.speedMult > 1.1 ? 0.91 : 1.0;
    const responsiveBaseZoom = isPortrait
      ? Math.max(0.56, Math.min(0.82, w / (11.2 * TILE)))
      : Math.max(0.54, Math.min(1.12, h / 650));
    const zoom = (1 + (this.camZoom - 1) * camMult) * beatZoom * speedZoom * responsiveBaseZoom;
    const unit = TILE * zoom;
    const anchorX = isPortrait ? w * 0.21 : w * 0.26;
    const groundScreenY = (isPortrait ? h * 0.72 : h < 500 ? h * 0.8 : h * 0.78) + (this.camY - 2.6) * unit * 0.72;
    const sxShake = (Math.random() - 0.5) * this.shakeAmp * 2 * Math.max(0.2, camMult);
    const syShake = (Math.random() - 0.5) * this.shakeAmp * 2 * Math.max(0.2, camMult);

    const toScreenX = (wx: number) => anchorX + (wx - this.camX) * unit;
    const toScreenY = (wy: number) => groundScreenY - wy * unit;

    // 1. Multi-layer painterly sky + subtle GD grid backdrop (or transparent over custom image/video bg!)
    if (this.hasCustomBg) {
      ctx.clearRect(0, 0, w, h);
      const dim = this.adminConfig?.levelMediaMeta?.[this.level.id]?.bgDim ?? this.adminConfig?.globalBgDim ?? 0.35;
      const tint = this.adminConfig?.levelMediaMeta?.[this.level.id]?.bgColorTint;
      if (tint) {
        ctx.save();
        ctx.globalAlpha = Math.max(0.08, Math.min(0.45, dim * 0.65));
        ctx.fillStyle = tint;
        ctx.fillRect(0, 0, w, h);
        ctx.restore();
      }
      if (dim > 0) {
        ctx.fillStyle = `rgba(6, 4, 18, ${Math.min(0.85, dim)})`;
        ctx.fillRect(0, 0, w, h);
      }
    } else {
      drawAtmosphericBackdrop(ctx, w, h, this.camX * TILE, this.worldTime, p, this.pianist.beatPulse);
    }

    // Feed live player coordinates to the Maestro so his eyes follow your every jump!
    this.pianist.playerScreenX = toScreenX(this.px + this.dodgeOffsetX);
    this.pianist.playerScreenY = toScreenY(this.py + this.dodgeOffsetY);

    // 2. Alive Gothic-Anime Pianist Boss tracking you & glowing through blackouts!
    if (this.adminConfig?.showPianist !== false) {
      drawPianistBoss(ctx, w, h, this.worldTime, p, this.pianist);
    }

    // 3. Ambient glowing dust / fireflies drifting across scene
    ctx.save();
    for (const f of this.fireflies) {
      const fx = (((f.rx - this.camX * f.speed * 0.16) % 1) + 1) % 1 * w;
      const fy = f.ry * h + Math.sin(this.worldTime * 1.5 + f.phase) * 18;
      const alpha = 0.25 + 0.48 * (0.5 + 0.5 * Math.sin(this.worldTime * 3 + f.phase));
      ctx.fillStyle = p.particleColor;
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(fx, fy, f.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Winter Wind Ultra-HD Blizzard, Speedlines & Astral Universe VFX layer
    if (this.level.id === 'official-winter-wind') {
      drawWinterWindVFX(
        ctx,
        w,
        h,
        this.worldTime,
        Math.max(this.pianist.intensity, this.angelMode ? 0.92 : 0.6),
        this.angelMode ? this.angelRealm : this.targetBiome === 'astral_void' ? 'universe' : 'normal',
        this.pianist.beatPulse,
      );
    }

    // Gothic Obsidian Moonlit Cathedral VFX (full moon halo, swirling gold staves, crimson rose petals!)
    if (p.id === 'obsidian_cathedral') {
      this.drawObsidianCathedralVFX(ctx, w, h);
    }

    const dynamicBeatTilt = Math.sin(this.worldTime * 2.2) * 0.028 * camMult * Math.max(0.45, this.pianist.intensity);
    ctx.save();
    ctx.translate(w / 2 + sxShake, h / 2 + syShake);
    ctx.rotate(this.camTilt * camMult + dynamicBeatTilt + this.angelWorldRot);
    ctx.translate(-w / 2, -h / 2);

    // 5. Lush illuminated GD Ground & optional Ceiling corridor
    this.drawGroundAndCeiling(ctx, w, h, groundScreenY, unit, p);

    // 6. Pianist magic energy ribbons & launch beams linking his hands DIRECTLY to moving blocks & attacks!
    this.drawPianistMagicThreads(ctx, toScreenX, toScreenY, p);

    // 7. World objects (classic beveled GD blocks, sharp spikes, swinging maces, orbs, pads, portals, pianist attacks)
    this.drawWorldObjects(ctx, w, h, unit, toScreenX, toScreenY, p);

    // 7.5 Spinning golden coins (with secret-route shimmer!)
    this.drawCoins(ctx, w, unit, toScreenX, toScreenY);

    // 8. Practice mode checkpoint gems
    for (const cp of this.checkpoints) {
      const cx = toScreenX(cp.x);
      const cy = toScreenY(cp.y);
      ctx.save();
      ctx.fillStyle = '#56f2a6';
      ctx.beginPath();
      ctx.moveTo(cx, cy - 16);
      ctx.lineTo(cx + 10, cy);
      ctx.lineTo(cx, cy + 16);
      ctx.lineTo(cx - 10, cy);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // 9. Victory Gate arch at end of level
    this.drawFinishGate(ctx, toScreenX(this.level.length), groundScreenY, unit, p);

    // 10. Signature dashed white arc trail (like screenshot 2!) + subtle GD pixel sparkles
    const skin = getSkinById(this.skinId, this.adminConfig?.skinOverrides);
    if (this.trail.length > 1) {
      ctx.save();
      if (this.mode === 'cube') {
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.lineWidth = 4.2 * zoom;
        ctx.setLineDash([10 * zoom, 8 * zoom]);
        ctx.lineCap = 'round';
        ctx.beginPath();
        for (let i = 0; i < this.trail.length; i++) {
          const tp = this.trail[i];
          const sx = toScreenX(tp.x);
          const sy = toScreenY(tp.y);
          if (i === 0) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
        }
        ctx.stroke();
        ctx.setLineDash([]);
      } else {
        for (let i = 1; i < this.trail.length; i++) {
          const a = this.trail[i - 1];
          const b = this.trail[i];
          const alpha = Math.max(0, 1 - b.age / 0.38) * (b.mode === 'wave' ? 0.92 : 0.65);
          ctx.strokeStyle = skin.trail;
          ctx.globalAlpha = alpha;
          ctx.lineWidth = (b.mode === 'wave' ? 7 : 11) * (1 - b.age / 0.38) * zoom;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(toScreenX(a.x), toScreenY(a.y));
          ctx.lineTo(toScreenX(b.x), toScreenY(b.y));
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    // 11. Draw Live Player with soft spotlight halo, dodge offset & juicy squash/stretch
    if (!this.dead) {
      const px = toScreenX(this.px + this.dodgeOffsetX);
      const py = toScreenY(this.py + this.dodgeOffsetY);
      const haloR = (44 + this.pianist.beatPulse * 10) * zoom;
      const halo = ctx.createRadialGradient(px, py, 4, px, py, haloR);
      halo.addColorStop(0, `${skin.trail}55`);
      halo.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(px, py, haloR, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(px, py);
      ctx.scale(this.squashX, this.squashY);
      drawPlayer(
        ctx,
        skin,
        this.mode,
        42 * zoom,
        this.rotation + this.dodgeSpin,
        this.gravityDir,
        this.worldTime,
        this.inputHeld
      );
      ctx.restore();
    }

    // 11.5 Finale Boss Rendering: Supreme Angel (Winter Wind) OR Golden-Winged Demon (Bumblebee)!
    if (this.duelActive && !this.pianoTilesMode) {
      const bossWX = this.bossArenaX + this.bossRelX;
      const bossWY = this.bossRelY;
      const bx = toScreenX(bossWX);
      const by = toScreenY(bossWY);
      const pxS = toScreenX(this.px);
      const pyS = toScreenY(this.py);

      if (this.angelMode) {
        drawSupremeAngelBoss(ctx, {
          x: bx,
          y: by,
          time: this.worldTime,
          realm: this.angelRealm,
          attackPulse: this.bossAttackPulse,
          hurtTimer: this.bossHurtTimer,
          defeated: this.bossPhase === 'defeated',
          defeatProgress: this.bossDefeatProgress,
          scale: zoom * 1.15,
          promptDir: this.angelPromptDir,
        });

        if (this.bossPhase !== 'defeated' && this.duelPauseTimer <= 0) {
          drawAngelAttackVisual(ctx, {
            playerX: pxS,
            playerY: pyS,
            angelX: bx,
            angelY: by,
            direction: this.angelPromptDir,
            progress: this.angelAttackProgress,
            realm: this.angelRealm,
            time: this.worldTime,
            scale: zoom,
          });
        }
      } else {
        const lookAngle = Math.atan2(pyS - by, pxS - bx);

        // Ground shockwaves racing toward the player
        for (const sw of this.bossShockwaves) {
          drawBossShockwave(ctx, {
            x: toScreenX(sw.x),
            y: toScreenY(0.02),
            radius: sw.radius * unit,
            time: this.worldTime,
            direction: sw.vx,
            alpha: 0.96,
          });
        }

        drawDemonBoss(ctx, {
          x: bx,
          y: by,
          time: this.worldTime,
          vulnerable: this.bossVulnerable,
          invulnTimer: this.bossInvulnTimer,
          hurtTimer: this.bossHurtTimer,
          hits: this.duelHits,
          maxHits: this.duelMaxHits,
          lookAngle,
          attackPulse: this.bossAttackPulse,
          defeated: this.bossPhase === 'defeated',
          defeatProgress: this.bossDefeatProgress,
          scale: zoom * 1.04,
        });
      }
    }

    // 12. Particles
    for (const pt of this.particles) {
      const t = pt.life / pt.maxLife;
      const sx = toScreenX(pt.x);
      const sy = toScreenY(pt.y);
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - t);
      if (pt.kind === 'ring') {
        ctx.strokeStyle = pt.color;
        ctx.lineWidth = Math.max(1, (1 - t) * 4.5);
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size * (0.25 + t * 1.1) * zoom, 0, Math.PI * 2);
        ctx.stroke();
      } else if (pt.kind === 'shard') {
        ctx.translate(sx, sy);
        ctx.rotate(t * 7 + pt.size);
        ctx.fillStyle = pt.color;
        ctx.fillRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
        ctx.strokeStyle = '#090b0e';
        ctx.lineWidth = 1.4;
        ctx.strokeRect(-pt.size / 2, -pt.size / 2, pt.size, pt.size);
      } else {
        ctx.fillStyle = pt.color;
        ctx.fillRect(sx - pt.size * 0.5, sy - pt.size * 0.5, pt.size * (1 - t * 0.4), pt.size * (1 - t * 0.4));
      }
      ctx.restore();
    }

    ctx.restore(); // end camera transform

    // 13. Electric horizontal speed lines during fast/turbo passages
    if (this.speedMult > 1.1) {
      ctx.save();
      const intensity = Math.min(1, (this.speedMult - 1.1) * 3.5);
      ctx.strokeStyle = p.blockEdge;
      ctx.lineWidth = 2;
      for (let i = 0; i < 8; i++) {
        const y = ((i * 117 + 31) % Math.max(100, h - 80)) + 40;
        const speedPx = 1100 + (i % 3) * 320;
        const len = 70 + (i % 4) * 38;
        const x = w - (((this.worldTime * speedPx + i * 271) % (w + len * 2)) - len);
        ctx.globalAlpha = 0.16 * intensity;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + len, y);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 13.5 Foreground soft bokeh depth lights drifting rapidly past camera
    ctx.save();
    for (let i = 0; i < 8; i++) {
      const bx = (((i * 0.173 - this.camX * 0.09) % 1) + 1) % 1 * w;
      const by = ((i * 197 + 60) % Math.max(120, h - 80)) + 40 + Math.sin(this.worldTime * 1.4 + i) * 16;
      const br = 18 + (i % 3) * 14;
      const bg = ctx.createRadialGradient(bx, by, 1, bx, by, br);
      bg.addColorStop(0, `${p.blockEdge}2a`);
      bg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 14. Vignette, diagonal biome light-sweep transition & musical light flash
    const vig = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.34, w / 2, h / 2, Math.max(w, h) * 0.72);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, `rgba(4,6,10,${0.46 - this.pianist.beatPulse * 0.14})`);
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, w, h);

    // Beat-reactive neon side pulse aura
    if (this.pianist.beatPulse > 0.06) {
      const sideA = Math.min(0.28, this.pianist.beatPulse * 0.24);
      const lg = ctx.createLinearGradient(0, 0, w * 0.18, 0);
      lg.addColorStop(0, p.blockEdge);
      lg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.save();
      ctx.globalAlpha = sideA;
      ctx.fillStyle = lg;
      ctx.fillRect(0, 0, w * 0.18, h);
      const rg = ctx.createLinearGradient(w, 0, w * 0.82, 0);
      rg.addColorStop(0, p.blockEdge);
      rg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = rg;
      ctx.fillRect(w * 0.82, 0, w * 0.18, h);
      ctx.restore();
    }

    // Dynamic beat-reactive speedlines & musical impact aura for extra energy!
    const energyNow = this.phase === 'playing'
      ? Math.max(this.pianist.beatPulse, this.speedMult > 1.1 || this.mode !== 'cube' || this.duelActive ? 0.55 : 0.18)
      : 0;
    if (energyNow > 0.34) {
      const lineCount = this.duelActive ? 14 : 9;
      ctx.save();
      ctx.strokeStyle = this.duelActive ? '#fde047' : p.blockEdge;
      ctx.lineCap = 'round';
      for (let i = 0; i < lineCount; i++) {
        const yFrac = ((i * 0.317 + 0.08) % 0.88) + 0.06;
        const fromTopBottom = yFrac < 0.22 || yFrac > 0.78 || this.mode !== 'cube';
        if (!fromTopBottom) continue;
        const speedPx = (620 + (i % 4) * 260) * this.speedMult;
        const segLen = 58 + (i % 3) * 44 + energyNow * 68;
        const x = w - (((this.worldTime * speedPx + i * 241) % (w + segLen + 140)) - 70);
        const y = h * yFrac;
        ctx.globalAlpha = Math.min(0.44, (energyNow - 0.22) * (0.28 + (i % 3) * 0.12));
        ctx.lineWidth = i % 2 === 0 ? 2.2 : 1.3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x + segLen, y);
        ctx.stroke();
      }
      // Subtle center-horizon musical shockwave ring on strong note hits
      if (this.pianist.beatPulse > 0.42 && this.phase === 'playing') {
        const rPulse = (1 - this.pianist.beatPulse) * Math.min(w, h) * 0.55 + 48;
        ctx.globalAlpha = (this.pianist.beatPulse - 0.35) * 0.28;
        ctx.lineWidth = 2.6;
        ctx.strokeStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(toScreenX(this.px), toScreenY(this.py), rPulse * 0.36, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // Cinematic diagonal luminous light-sweep wipe on every biome shift!
    if (this.biomeSweepProgress < 1 && (this.adminConfig?.enableScreenFlash ?? true)) {
      const t = this.biomeSweepProgress;
      const sweepX = -w * 0.45 + t * (w * 1.9);
      ctx.save();
      ctx.globalAlpha = Math.sin(t * Math.PI) * 0.42;
      const sg = ctx.createLinearGradient(sweepX - 180, 0, sweepX + 180, h * 0.35);
      sg.addColorStop(0, 'rgba(255,255,255,0)');
      sg.addColorStop(0.5, p.blockEdge);
      sg.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.moveTo(sweepX - 140, 0);
      ctx.lineTo(sweepX + 200, 0);
      ctx.lineTo(sweepX + 40, h);
      ctx.lineTo(sweepX - 300, h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    if (this.flashAlpha > 0.01 && (this.adminConfig?.enableScreenFlash ?? true)) {
      ctx.save();
      ctx.globalAlpha = Math.min(0.45, this.flashAlpha);
      ctx.fillStyle = p.blockEdge;
      ctx.fillRect(0, 0, w, h);
      ctx.restore();
    }

    // 15. Giant spectral Maestro Grab & Throw cinematic overlay!
    if (this.grabActive) {
      drawMaestroGrabOverlay(
        ctx,
        w,
        h,
        Math.min(1, this.grabTimer / this.grabDuration),
        toScreenX(this.px),
        toScreenY(this.py),
        this.grabOriginX,
        this.grabOriginY,
        this.grabAccent,
        this.worldTime
      );
    }
  }

  private drawGroundAndCeiling(
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
    groundY: number,
    unit: number,
    p: BiomePalette
  ): void {
    // Ground body with dark diagonal chevron bands matching screenshot 2!
    const gGrad = ctx.createLinearGradient(0, groundY, 0, groundY + 260);
    gGrad.addColorStop(0, p.groundBody);
    gGrad.addColorStop(1, '#04010c');
    ctx.fillStyle = gGrad;
    ctx.fillRect(-160, groundY, w + 320, h + 300);

    // Diagonal dark chevron pattern scrolling beneath the glowing neon floor line
    const tileStep = unit;
    const offset = ((this.camX * unit) % tileStep + tileStep) % tileStep;
    ctx.save();
    ctx.fillStyle = `${p.groundAccent}28`;
    for (let x = -offset - tileStep * 2; x < w + tileStep * 2; x += tileStep) {
      ctx.beginPath();
      ctx.moveTo(x, groundY + 4);
      ctx.lineTo(x + tileStep * 0.5, groundY + 4);
      ctx.lineTo(x + tileStep * 0.25, groundY + tileStep * 1.1);
      ctx.lineTo(x - tileStep * 0.25, groundY + tileStep * 1.1);
      ctx.closePath();
      ctx.fill();
    }
    ctx.strokeStyle = `${p.groundAccent}48`;
    ctx.lineWidth = 1.2;
    for (let x = -offset - tileStep; x < w + tileStep * 2; x += tileStep) {
      ctx.strokeRect(x, groundY + 2, tileStep, tileStep);
    }
    ctx.restore();

    // Luminous white-core neon floor beam (magenta-violet-cyan gradient glow!)
    ctx.save();
    const beamGrad = ctx.createLinearGradient(0, groundY, w, groundY);
    beamGrad.addColorStop(0, p.blockEdge);
    beamGrad.addColorStop(0.5, p.groundTop);
    beamGrad.addColorStop(1, p.blockEdge);
    ctx.fillStyle = `${p.groundTop}44`;
    ctx.fillRect(-160, groundY - 7, w + 320, 14);
    ctx.fillStyle = beamGrad;
    ctx.fillRect(-160, groundY - 2, w + 320, 5);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
    ctx.fillRect(-160, groundY - 1, w + 320, 2);
    ctx.restore();

    // Subtle ceiling guide bar during Ship/Wave/Inverted sections
    if (this.phase !== 'menu' && (this.mode !== 'cube' || this.gravityDir === -1)) {
      const ceilY = groundY - (this.level.ceiling ?? 10.5) * unit;
      ctx.fillStyle = p.groundBody;
      ctx.fillRect(-160, ceilY - 220, w + 320, 220);
      ctx.save();
      ctx.fillStyle = `${p.groundTop}40`;
      ctx.fillRect(-160, ceilY - 5, w + 320, 10);
      ctx.fillStyle = p.groundTop;
      ctx.fillRect(-160, ceilY - 2, w + 320, 4);
      ctx.restore();
    }
  }

  private drawPianistMagicThreads(
    ctx: CanvasRenderingContext2D,
    toScreenX: (wx: number) => number,
    toScreenY: (wy: number) => number,
    p: BiomePalette
  ): void {
    // 1. Live obstacle-conjuring arcs from the maestro's foreground fingertips to the 3 closest spawning obstacles!
    let conjuredCount = 0;
    for (const obj of this.level.objects) {
      if (conjuredCount >= 3) break;
      if (
        obj.type !== 'block' &&
        obj.type !== 'obsidian_block' &&
        obj.type !== 'half_block' &&
        obj.type !== 'spike' &&
        obj.type !== 'hollow_spike' &&
        obj.type !== 'spike_down' &&
        obj.type !== 'hollow_spike_down' &&
        obj.type !== 'glow_platform' &&
        obj.type !== 'laser_beam' &&
        obj.type !== 'crush_pillar' &&
        obj.type !== 'dash_orb'
      ) {
        continue;
      }
      const dist = obj.x - this.px;
      if (dist > 6.5 && dist < 14.5) {
        conjuredCount++;
        const alpha = Math.sin(((dist - 6.5) / 8) * Math.PI) * 0.62;
        const tx = toScreenX(obj.x);
        const ty = toScreenY(obj.y + 0.5);
        const sx = conjuredCount === 2 ? this.pianist.leftHandX : this.pianist.rightHandX;
        const sy = conjuredCount === 2 ? this.pianist.leftHandY : this.pianist.rightHandY;
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        ctx.globalAlpha = Math.max(0.08, alpha);
        ctx.strokeStyle = p.blockEdge;
        ctx.lineWidth = 2.0;
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo((sx + tx) * 0.5, Math.min(sy, ty) - 48, tx, ty);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(tx, ty, 3.6, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    // 2. Signature thick golden/crimson beams linking hands to moving blocks, hammers & flying notes
    for (const obj of this.level.objects) {
      if (obj.type !== 'moving_block' && obj.type !== 'pianist_slam' && obj.type !== 'pianist_note') continue;
      if (obj.x < this.px - 2 || obj.x > this.px + 19) continue;

      if (obj.type === 'moving_block') {
        const dyn = this.getDynamicBlockState(obj);
        if (dyn.progress >= 0.99 || (!dyn.active && dyn.progress === 0)) continue;

        const tx = toScreenX(dyn.cx);
        const ty = toScreenY(dyn.cy + 0.5);
        const useLeft = tx < this.pianist.lidEmitterX;
        const startX = useLeft ? this.pianist.leftHandX : this.pianist.rightHandX;
        const startY = useLeft ? this.pianist.leftHandY : this.pianist.rightHandY;

        ctx.save();
        ctx.strokeStyle = p.blockEdge;
        ctx.lineWidth = 3.4;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + tx) * 0.5, Math.min(startY, ty) - 42, tx, ty);
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([8, 8]);
        ctx.lineDashOffset = -this.worldTime * 90;
        ctx.beginPath();
        ctx.moveTo(startX, startY);
        ctx.quadraticCurveTo((startX + tx) * 0.5, Math.min(startY, ty) - 42, tx, ty);
        ctx.stroke();
        ctx.restore();
      } else if (obj.type === 'pianist_slam') {
        const slam = this.getPianistSlamY(obj);
        if (slam.telegraph <= 0.05) continue;
        const tx = toScreenX(obj.x);
        const ty = toScreenY(slam.cy + 1.6);
        ctx.save();
        ctx.strokeStyle = `rgba(255, 86, 62, ${0.46 + slam.telegraph * 0.5})`;
        ctx.lineWidth = 3.2;
        [
          [this.pianist.leftHandX, this.pianist.leftHandY],
          [this.pianist.rightHandX, this.pianist.rightHandY],
        ].forEach(([sx, sy]) => {
          ctx.beginPath();
          ctx.moveTo(sx, sy);
          ctx.quadraticCurveTo((sx + tx) * 0.5, Math.min(sy, ty) - 54, tx, ty);
          ctx.stroke();
        });
        ctx.restore();
      } else if (obj.type === 'pianist_note') {
        const np = this.getNoteProjectilePos(obj);
        if (!np.active) continue;
        const nx = toScreenX(np.cx);
        const ny = toScreenY(np.cy);
        ctx.save();
        const grad = ctx.createLinearGradient(this.pianist.rightHandX, this.pianist.rightHandY, nx, ny);
        grad.addColorStop(0, p.blockEdge);
        grad.addColorStop(1, 'rgba(255, 224, 130, 0.12)');
        ctx.strokeStyle = grad;
        ctx.lineWidth = 3.0;
        ctx.beginPath();
        ctx.moveTo(this.pianist.rightHandX, this.pianist.rightHandY);
        ctx.quadraticCurveTo(
          (this.pianist.rightHandX + nx) * 0.5,
          Math.min(this.pianist.rightHandY, ny) - 48,
          nx,
          ny
        );
        ctx.stroke();
        ctx.restore();
      }
    }
  }

  private drawWorldObjects(
    ctx: CanvasRenderingContext2D,
    w: number,
    _h: number,
    unit: number,
    toScreenX: (wx: number) => number,
    toScreenY: (wy: number) => number,
    p: BiomePalette
  ): void {
    for (const obj of this.level.objects) {
      const sx = toScreenX(obj.x);
      if (sx < -240 || sx > w + 260) continue;

      if (obj.type === 'obsidian_block') {
        const bw = (obj.w ?? 1) * unit;
        const bh = (obj.h ?? 1) * unit;
        const bx = toScreenX(obj.x - 0.5);
        const by = toScreenY(obj.y) - bh;
        ctx.save();
        // Pure matte obsidian monolith
        const og = ctx.createLinearGradient(bx, by, bx, by + bh);
        og.addColorStop(0, '#0c0910');
        og.addColorStop(0.55, '#050408');
        og.addColorStop(1, '#020204');
        ctx.fillStyle = og;
        ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
        // Warm luminous ivory-gold outer glow (matches gothic cathedral keyart!)
        ctx.strokeStyle = 'rgba(255, 212, 130, 0.28)';
        ctx.lineWidth = 7;
        ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
        ctx.strokeStyle = '#ffdf96';
        ctx.lineWidth = 2.6;
        ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);
        ctx.strokeStyle = 'rgba(255, 244, 214, 0.9)';
        ctx.lineWidth = 1.1;
        ctx.strokeRect(bx + 3, by + 3, bw - 6, bh - 6);
        // Etched inner gothic frame lines & vertical seam bars
        const cols = Math.max(1, Math.round(bw / unit));
        ctx.strokeStyle = 'rgba(245, 198, 108, 0.24)';
        ctx.lineWidth = 1.2;
        for (let ci = 0; ci < cols; ci++) {
          const cx0 = bx + ci * unit;
          const innerW = Math.min(unit, bw) - 16;
          const innerH = Math.min(unit, bh) - 16;
          if (innerW > 8 && innerH > 8) {
            ctx.strokeRect(cx0 + 8, by + 8, innerW, innerH);
          }
          if (ci > 0) {
            ctx.beginPath();
            ctx.moveTo(cx0, by + 4);
            ctx.lineTo(cx0, by + bh - 4);
            ctx.stroke();
          }
        }
        // Bright ivory corner diamonds
        ctx.fillStyle = '#fff4d6';
        ctx.fillRect(bx + 0.5, by + 0.5, 4.5, 4.5);
        ctx.fillRect(bx + bw - 5, by + 0.5, 4.5, 4.5);
        ctx.restore();
        continue;
      }

      if (obj.type === 'hollow_spike' || obj.type === 'hollow_spike_down') {
        const down = obj.type === 'hollow_spike_down';
        const h = 0.96 * unit;
        const hw = 0.46 * unit;
        const baseY = down ? toScreenY(obj.y + 1) : toScreenY(obj.y);
        const tipY = down ? baseY + h : baseY - h;
        ctx.save();
        if (down && obj.y >= 3.2) {
          ctx.strokeStyle = 'rgba(255, 224, 152, 0.32)';
          ctx.lineWidth = 1.8;
          ctx.beginPath();
          ctx.moveTo(sx, -180);
          ctx.lineTo(sx, baseY);
          ctx.stroke();
        }
        // Pitch black hollow interior with warm glowing ivory-gold neon outline!
        ctx.beginPath();
        ctx.moveTo(sx, tipY);
        ctx.lineTo(sx + hw, baseY);
        ctx.lineTo(sx - hw, baseY);
        ctx.closePath();
        ctx.fillStyle = 'rgba(4, 3, 7, 0.9)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(255, 206, 120, 0.36)';
        ctx.lineWidth = 7.5;
        ctx.stroke();
        ctx.strokeStyle = '#ffdf96';
        ctx.lineWidth = 3.0;
        ctx.stroke();
        ctx.strokeStyle = '#fff8e6';
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'clockwork_gear') {
        const sy = toScreenY(obj.y);
        const r = (obj.w ?? 1.9) * unit;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate((this.worldTime * 0.42 + obj.x * 0.1) * ((obj.value ?? 1) >= 0 ? 1 : -1));
        const teeth = 12;
        ctx.fillStyle = 'rgba(8, 6, 12, 0.92)';
        ctx.strokeStyle = 'rgba(255, 218, 138, 0.72)';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < teeth * 2; i++) {
          const ang = (i * Math.PI) / teeth;
          const rad = i % 2 === 0 ? r : r * 0.82;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Cutout inner ring & gothic spokes
        ctx.strokeStyle = 'rgba(255, 224, 152, 0.45)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.56, 0, Math.PI * 2);
        ctx.stroke();
        for (let s = 0; s < 6; s++) {
          const a = (s * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(Math.cos(a) * r * 0.22, Math.sin(a) * r * 0.22);
          ctx.lineTo(Math.cos(a) * r * 0.56, Math.sin(a) * r * 0.56);
          ctx.stroke();
        }
        ctx.fillStyle = '#050408';
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffe9b8';
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'candle_pillar') {
        const baseY = toScreenY(obj.y);
        const hPx = (obj.h ?? 1.8) * unit;
        const flicker = 0.86 + Math.sin(this.worldTime * 11 + obj.x * 3.1) * 0.14;
        ctx.save();
        // Warm golden candlelight halo
        const glow = ctx.createRadialGradient(sx, baseY - hPx - 14, 2, sx, baseY - hPx - 14, 82 * flicker);
        glow.addColorStop(0, 'rgba(255, 234, 168, 0.42)');
        glow.addColorStop(0.5, 'rgba(255, 180, 72, 0.12)');
        glow.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(sx, baseY - hPx - 14, 82 * flicker, 0, Math.PI * 2);
        ctx.fill();
        // Iron stand & 3 ivory candles
        ctx.strokeStyle = '#c89b46';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.moveTo(sx, baseY);
        ctx.lineTo(sx, baseY - hPx);
        ctx.moveTo(sx - 18, baseY - hPx + 8);
        ctx.quadraticCurveTo(sx, baseY - hPx + 18, sx + 18, baseY - hPx + 8);
        ctx.stroke();
        [-18, 0, 18].forEach((ox, idx) => {
          const ch = idx === 1 ? 26 : 19;
          ctx.fillStyle = '#f5ead2';
          ctx.fillRect(sx + ox - 3, baseY - hPx - ch + (idx === 1 ? 0 : 7), 6, ch);
          const fy = baseY - hPx - ch + (idx === 1 ? 0 : 7) - 5;
          ctx.fillStyle = '#ffe88a';
          ctx.beginPath();
          ctx.ellipse(sx + ox, fy, 3.2, 6.2 * flicker, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.ellipse(sx + ox, fy + 1.5, 1.4, 3.0, 0, 0, Math.PI * 2);
          ctx.fill();
        });
        ctx.restore();
        continue;
      }

      if (obj.type === 'floating_note') {
        const ny = toScreenY(obj.y) + Math.sin(this.worldTime * 2.5 + obj.x * 0.7) * 9;
        ctx.save();
        ctx.translate(sx, ny);
        ctx.rotate(Math.sin(this.worldTime * 1.4 + obj.x) * 0.14);
        ctx.fillStyle = 'rgba(255, 224, 152, 0.22)';
        ctx.beginPath();
        ctx.arc(0, 0, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffe8aa';
        ctx.strokeStyle = '#ffcf66';
        ctx.lineWidth = 1.6;
        // Double eighth note silhouette
        ctx.beginPath();
        ctx.ellipse(-7, 6, 5.5, 4.2, -0.35, 0, Math.PI * 2);
        ctx.ellipse(8, 2, 5.5, 4.2, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-2, 5);
        ctx.lineTo(-2, -13);
        ctx.lineTo(13, -17);
        ctx.lineTo(13, 1);
        ctx.stroke();
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(-2, -13);
        ctx.lineTo(13, -17);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'block' || obj.type === 'half_block' || obj.type === 'pillar' || obj.type === 'glow_platform' || obj.type === 'moving_block' || obj.type === 'crumble_block') {
        const dyn = this.getDynamicBlockState(obj);
        let crumbleDrop = 0;
        let crumbleShakeX = 0;
        let crumbleAlpha = 1;
        if (obj.type === 'crumble_block') {
          const ct = this.crumbleState.get(obj.id);
          if (ct !== undefined) {
            if (ct > 0.65) continue;
            crumbleShakeX = ct < 0.38 ? Math.sin(this.worldTime * 55) * 4.5 : 0;
            if (ct > 0.38) {
              crumbleDrop = Math.pow(ct - 0.38, 2) * 16;
              crumbleAlpha = Math.max(0.15, 1 - (ct - 0.38) / 0.28);
            }
          }
        }
        const bx = toScreenX(dyn.cx - 0.5) + crumbleShakeX;
        const bw = (obj.type === 'glow_platform' || obj.type === 'crumble_block' ? obj.w ?? 2 : obj.w ?? 1) * unit;
        const bh =
          (obj.type === 'half_block'
            ? 0.5
            : obj.type === 'glow_platform' || obj.type === 'crumble_block'
              ? 0.48
              : obj.type === 'pillar'
                ? obj.h ?? 3
                : 1) * unit;
        const by = toScreenY(dyn.cy - crumbleDrop) - bh;

        // Signature glowing vertical suspension cables for floating platforms
        if (dyn.cy > 2.2 && obj.type !== 'pillar' && obj.type !== 'crumble_block') {
          ctx.save();
          ctx.strokeStyle = 'rgba(182, 218, 255, 0.52)';
          ctx.lineWidth = 2.2;
          ctx.beginPath();
          ctx.moveTo(bx + 12, -200);
          ctx.lineTo(bx + 12, by);
          if (bw >= unit * 1.4) {
            ctx.moveTo(bx + bw - 12, -200);
            ctx.lineTo(bx + bw - 12, by);
          }
          ctx.stroke();
          ctx.restore();
        }

        // If moving block isn't locked yet, show subtle ghost outline of final resting position
        if (obj.type === 'moving_block' && dyn.progress < 0.99) {
          const gx = toScreenX(obj.x - 0.5);
          const gy = toScreenY(obj.y) - bh;
          ctx.save();
          ctx.strokeStyle = `${p.blockEdge}66`;
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1.6;
          ctx.strokeRect(gx + 2, gy + 2, bw - 4, bh - 4);
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = crumbleAlpha;
        const edgeColor =
          obj.type === 'crumble_block'
            ? '#fbbf24'
            : obj.type === 'moving_block'
              ? '#ffd275'
              : p.blockEdge;

        // Deep obsidian-violet block fill with richer specular vertical bevel
        const bGrad = ctx.createLinearGradient(bx, by, bx, by + bh);
        bGrad.addColorStop(0, obj.type === 'crumble_block' ? '#452815' : p.blockFill);
        bGrad.addColorStop(0.55, '#120826');
        bGrad.addColorStop(1, '#05020f');
        ctx.fillStyle = bGrad;
        ctx.fillRect(bx + 1, by + 1, bw - 2, bh - 2);

        // Soft glowing drop reflection strip beneath floating platforms
        if (dyn.cy > 0.6) {
          ctx.fillStyle = `${edgeColor}1a`;
          ctx.fillRect(bx + 4, by + bh + 1, bw - 8, 8);
        }

        // Fast translucent neon outer halo + crisp edge (zero shadowBlur!)
        ctx.strokeStyle = `${edgeColor}44`;
        ctx.lineWidth = 6;
        ctx.strokeRect(bx + 1, by + 1, bw - 2, bh - 2);
        ctx.strokeStyle = edgeColor;
        ctx.lineWidth = obj.type === 'moving_block' || obj.type === 'crumble_block' ? 3 : 2.5;
        ctx.strokeRect(bx + 1.5, by + 1.5, bw - 3, bh - 3);

        // Fractured golden crack lines for crumble blocks!
        if (obj.type === 'crumble_block') {
          ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(bx + bw * 0.25, by + 2);
          ctx.lineTo(bx + bw * 0.36, by + bh * 0.55);
          ctx.lineTo(bx + bw * 0.28, by + bh - 2);
          ctx.moveTo(bx + bw * 0.68, by + 2);
          ctx.lineTo(bx + bw * 0.6, by + bh * 0.62);
          ctx.lineTo(bx + bw * 0.74, by + bh - 2);
          ctx.stroke();
        }

        // Crisp magenta bottom accent bar matching glowing purple/cyan block rim
        if (obj.type === 'glow_platform' || dyn.cy > 2.2) {
          ctx.fillStyle = 'rgba(206, 98, 255, 0.72)';
          ctx.fillRect(bx + 4, by + bh - 6, bw - 8, 3);
        }

        // Crisp inner architectural GD square recess
        if (bh >= unit * 0.42 && obj.type !== 'crumble_block') {
          ctx.strokeStyle = `${edgeColor}55`;
          ctx.lineWidth = 1.3;
          const cols = Math.max(1, Math.round(bw / unit));
          for (let ci = 0; ci < cols; ci++) {
            const tx0 = bx + ci * unit;
            const innerH = Math.min(unit, bh) - 14;
            if (innerH > 6) {
              ctx.strokeRect(tx0 + 7, by + 7, Math.min(unit, bw) - 14, innerH);
            }
          }
        }

        // Corner jewel glints + ultra-bright white top landing strip
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(bx + 1, by + 1, 4, 4);
        ctx.fillRect(bx + bw - 5, by + 1, 4, 4);
        ctx.fillStyle = obj.type === 'moving_block' || obj.type === 'crumble_block' ? 'rgba(255, 240, 180, 0.9)' : 'rgba(235, 252, 255, 0.85)';
        ctx.fillRect(bx + 3, by + 1.5, bw - 6, 2.5);
        ctx.restore();
        continue;
      }

      if (obj.type === 'slope_up' || obj.type === 'slope_down') {
        const bx = toScreenX(obj.x - 0.5);
        const by = toScreenY(obj.y);
        ctx.save();
        ctx.fillStyle = p.blockFill;
        ctx.strokeStyle = p.blockEdge;
        ctx.lineWidth = 2;
        ctx.beginPath();
        if (obj.type === 'slope_up') {
          ctx.moveTo(bx, by);
          ctx.lineTo(bx + unit, by - unit);
          ctx.lineTo(bx + unit, by);
        } else {
          ctx.moveTo(bx, by - unit);
          ctx.lineTo(bx + unit, by);
          ctx.lineTo(bx, by);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'spike' || obj.type === 'mini_spike') {
        const h = (obj.type === 'mini_spike' ? 0.58 : 0.96) * unit;
        const hw = (obj.type === 'mini_spike' ? 0.36 : 0.44) * unit;
        const by = toScreenY(obj.y);
        ctx.save();
        const sg = ctx.createLinearGradient(sx, by - h, sx, by);
        sg.addColorStop(0, p.blockEdge);
        sg.addColorStop(0.35, p.blockFill);
        sg.addColorStop(1, '#04020c');
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx, by - h);
        ctx.lineTo(sx + hw, by);
        ctx.lineTo(sx - hw, by);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `${p.blockEdge}66`;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.9;
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'spike_down') {
        const h = 0.96 * unit;
        const hw = 0.44 * unit;
        const ty = toScreenY(obj.y + 1);
        ctx.save();
        // Dramatic hanging chain above suspended neon spike!
        ctx.strokeStyle = `${p.blockEdge}66`;
        ctx.lineWidth = 2.6;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(sx, -160);
        ctx.lineTo(sx, ty);
        ctx.stroke();
        ctx.setLineDash([]);

        const sg = ctx.createLinearGradient(sx, ty, sx, ty + h);
        sg.addColorStop(0, '#04020c');
        sg.addColorStop(0.65, p.blockFill);
        sg.addColorStop(1, p.blockEdge);
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.moveTo(sx, ty + h);
        ctx.lineTo(sx + hw, ty);
        ctx.lineTo(sx - hw, ty);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = `${p.blockEdge}66`;
        ctx.lineWidth = 5;
        ctx.stroke();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1.9;
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'saw') {
        const sy = toScreenY(obj.y);
        const r = 0.78 * unit;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(this.worldTime * 4.5 + obj.x);
        ctx.fillStyle = '#141920';
        ctx.strokeStyle = '#ff9d75';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        const teeth = 10;
        for (let i = 0; i < teeth * 2; i++) {
          const ang = (i * Math.PI) / teeth;
          const rad = i % 2 === 0 ? r : r * 0.68;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.25, 0, Math.PI * 2);
        ctx.fillStyle = '#ff9d75';
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (obj.type === 'lantern_mace') {
        const lm = this.getLanternMaceState(obj);
        const chainLen = lm.chainLen;
        const swingAng = lm.swingAng;
        const anchorX = sx;
        const anchorY = toScreenY(obj.y + chainLen);
        const mx = toScreenX(lm.mx);
        const my = toScreenY(lm.my);

        // Chain
        ctx.strokeStyle = 'rgba(220, 195, 160, 0.55)';
        ctx.lineWidth = 3;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(anchorX, anchorY);
        ctx.lineTo(mx, my);
        ctx.stroke();
        ctx.setLineDash([]);

        // Glowing ember halo
        const mr = 0.62 * unit;
        const halo = ctx.createRadialGradient(mx, my, 4, mx, my, mr * 2.1);
        halo.addColorStop(0, 'rgba(255, 128, 52, 0.68)');
        halo.addColorStop(1, 'rgba(255, 80, 20, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(mx, my, mr * 2.1, 0, Math.PI * 2);
        ctx.fill();

        // Spiked iron orb
        ctx.save();
        ctx.translate(mx, my);
        ctx.rotate(swingAng * 2);
        ctx.fillStyle = '#241816';
        ctx.strokeStyle = '#ff9948';
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const ang = (i * Math.PI) / 8;
          const rad = i % 2 === 0 ? mr * 1.15 : mr * 0.78;
          if (i === 0) ctx.moveTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
          else ctx.lineTo(Math.cos(ang) * rad, Math.sin(ang) * rad);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#ffbc58';
        ctx.beginPath();
        ctx.arc(0, 0, mr * 0.28, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (obj.type === 'pianist_slam') {
        const slam = this.getPianistSlamY(obj);
        if (slam.telegraph <= 0.02) continue;

        // Vertical warning shaft
        const beamW = 0.96 * unit;
        ctx.save();
        ctx.fillStyle = `rgba(255, 76, 56, ${slam.telegraph * 0.16})`;
        ctx.fillRect(sx - beamW / 2, toScreenY(11), beamW, 11 * unit);

        // Heavy gilded piano hammer block descending
        const hy = toScreenY(slam.cy) - 3.2 * unit;
        ctx.fillStyle = '#181014';
        ctx.strokeStyle = '#ff7d5e';
        ctx.lineWidth = 2.6;
        ctx.beginPath();
        ctx.roundRect(sx - 0.45 * unit, hy, 0.9 * unit, 3.2 * unit, 5);
        ctx.fill();
        ctx.stroke();
        // Ivory & ebony key stripes across hammer face
        ctx.fillStyle = '#f5ede0';
        ctx.fillRect(sx - 0.36 * unit, hy + 2.6 * unit, 0.72 * unit, 0.45 * unit);
        ctx.fillStyle = '#141216';
        ctx.fillRect(sx - 0.22 * unit, hy + 2.6 * unit, 0.12 * unit, 0.28 * unit);
        ctx.fillRect(sx + 0.1 * unit, hy + 2.6 * unit, 0.12 * unit, 0.28 * unit);
        ctx.restore();
        continue;
      }

      if (obj.type === 'pianist_note') {
        const np = this.getNoteProjectilePos(obj);
        if (!np.active) continue;
        const nx = toScreenX(np.cx);
        const ny = toScreenY(np.cy);
        const tx = toScreenX(obj.x);
        const ty = toScreenY(obj.value ?? obj.y);

        // Subtle dashed trajectory guide so player always has fair sightline!
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 130, 92, 0.36)';
        ctx.lineWidth = 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(tx, ty);
        ctx.lineTo(nx, ny);
        ctx.stroke();
        ctx.restore();

        // Glowing eighth-note projectile orb
        ctx.save();
        ctx.translate(nx, ny);
        const ng = ctx.createRadialGradient(0, 0, 2, 0, 0, 0.8 * unit);
        ng.addColorStop(0, '#fff0c8');
        ng.addColorStop(0.45, '#ff5c44');
        ng.addColorStop(1, 'rgba(255, 80, 40, 0)');
        ctx.fillStyle = ng;
        ctx.beginPath();
        ctx.arc(0, 0, 0.8 * unit, 0, Math.PI * 2);
        ctx.fill();

        // Crisp musical note glyph
        ctx.fillStyle = '#fff9eb';
        ctx.beginPath();
        ctx.ellipse(-4, 5, 8, 6, -0.35, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(2, -16, 3.5, 22);
        ctx.beginPath();
        ctx.moveTo(5, -16);
        ctx.quadraticCurveTo(18, -10, 12, -1);
        ctx.lineTo(5, -8);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (obj.type === 'pendulum_blade') {
        continue;
      }

      if (obj.type === 'laser_beam') {
        const beamW = (obj.w ?? 3.4) * unit;
        const py = toScreenY(obj.y);
        const lb = this.getLaserBeamState(obj);
        const isFiring = lb.isFiring;
        ctx.save();
        // Emitter pylons at left & right edges
        ctx.fillStyle = '#140a24';
        ctx.strokeStyle = isFiring ? '#ff3a6e' : lb.telegraph > 0.5 ? '#fbbf24' : p.blockEdge;
        ctx.lineWidth = 2;
        ctx.fillRect(sx - beamW / 2 - 8, py - 10, 10, 20);
        ctx.strokeRect(sx - beamW / 2 - 8, py - 10, 10, 20);
        ctx.fillRect(sx + beamW / 2 - 2, py - 10, 10, 20);
        ctx.strokeRect(sx + beamW / 2 - 2, py - 10, 10, 20);

        if (isFiring) {
          ctx.fillStyle = 'rgba(255, 58, 110, 0.42)';
          ctx.fillRect(sx - beamW / 2, py - 11, beamW, 22);
          ctx.fillStyle = '#ff3a6e';
          ctx.fillRect(sx - beamW / 2, py - 5, beamW, 10);
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(sx - beamW / 2, py - 2, beamW, 4);
        } else {
          // Clear beat-locked telegraph dotted line
          ctx.strokeStyle = lb.telegraph > 0.5
            ? `rgba(251, 191, 36, ${Math.min(0.95, 0.45 + lb.telegraph * 0.5)})`
            : 'rgba(125, 211, 252, 0.35)';
          ctx.lineWidth = lb.telegraph > 0.5 ? 2.6 : 1.6;
          ctx.setLineDash([7, 6]);
          ctx.beginPath();
          ctx.moveTo(sx - beamW / 2, py);
          ctx.lineTo(sx + beamW / 2, py);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
        continue;
      }

      if (obj.type === 'crush_pillar') {
        const cp = this.getCrushPillarState(obj);
        const drop = cp.drop;
        const bottomY = cp.bottomY;
        const phPx = 3.4 * unit;
        const pwPx = 0.96 * unit;
        const pyTop = toScreenY(bottomY) - phPx;
        ctx.save();
        // Danger guide lane
        ctx.fillStyle = `rgba(255, 62, 120, ${0.06 + drop * 0.14})`;
        ctx.fillRect(sx - pwPx / 2, toScreenY(obj.y + 7.8), pwPx, 7.8 * unit);

        ctx.fillStyle = '#140822';
        ctx.strokeStyle = drop > 0.72 ? '#ff4275' : p.blockEdge;
        ctx.lineWidth = 2.6;
        ctx.fillRect(sx - pwPx / 2, pyTop, pwPx, phPx);
        ctx.strokeRect(sx - pwPx / 2, pyTop, pwPx, phPx);
        // Bottom glowing crusher teeth
        ctx.fillStyle = '#ff4275';
        ctx.fillRect(sx - pwPx / 2 + 4, pyTop + phPx - 8, pwPx - 8, 6);
        ctx.restore();
        continue;
      }

      // 1. NEW TRAP: Floor Spike Trap (glowing recessed floor grate -> sharp erupting spikes!)
      if (obj.type === 'floor_spike_trap') {
        const wPx = (obj.w ?? 1.8) * unit;
        const fst = this.getFloorSpikeTrapState(obj);
        const armed = fst.armed;
        const telegraph = fst.telegraph;
        const rise = fst.rise;
        const by = toScreenY(obj.y);
        ctx.save();
        // Metallic recessed trap plate
        ctx.fillStyle = '#140c1f';
        ctx.strokeStyle = armed ? '#ff3a6e' : telegraph ? '#fbbf24' : p.blockEdge;
        ctx.lineWidth = 2;
        ctx.fillRect(sx - wPx / 2, by - 6, wPx, 8);
        ctx.strokeRect(sx - wPx / 2, by - 6, wPx, 8);
        // Erupting twin/triple razor spikes
        const count = Math.max(2, Math.round((obj.w ?? 1.8) * 1.5));
        const sw = wPx / count;
        for (let i = 0; i < count; i++) {
          const cx = sx - wPx / 2 + sw * (i + 0.5);
          const sh = 0.72 * unit * rise;
          const sg = ctx.createLinearGradient(cx, by - sh, cx, by);
          sg.addColorStop(0, '#ffffff');
          sg.addColorStop(0.45, armed ? '#ff4d6d' : '#fbbf24');
          sg.addColorStop(1, '#18061c');
          ctx.fillStyle = sg;
          ctx.beginPath();
          ctx.moveTo(cx, by - sh);
          ctx.lineTo(cx + sw * 0.36, by - 3);
          ctx.lineTo(cx - sw * 0.36, by - 3);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      // 2. NEW TRAP: Falling Gothic Chandelier (golden glowing candelabra plunging from rafters!)
      if (obj.type === 'falling_chandelier') {
        const speed = Math.max(1, this.level.speed * this.speedMult);
        const timeUntil = (obj.x - this.px) / speed;
        const startH = obj.y + (obj.h ?? 5.6);
        let cyW = startH;
        let shakeX = 0;
        let warning = 0;
        if (timeUntil < 1.15 && timeUntil >= 0.72) {
          warning = 1 - (timeUntil - 0.72) / 0.43;
          shakeX = Math.sin(this.worldTime * 48) * 4 * warning;
        } else if (timeUntil < 0.72 && timeUntil > -0.4) {
          const dropT = Math.min(1, Math.max(0, (0.72 - timeUntil) / 0.44));
          cyW = startH - easeInOutQuad(dropT) * (obj.h ?? 5.6);
          warning = 1;
        } else if (timeUntil <= -0.4) {
          cyW = obj.y;
        }
        const cw = (obj.w ?? 1.5) * unit;
        const cx = sx + shakeX;
        const cy = toScreenY(cyW);
        ctx.save();
        // Danger drop lane beam
        if (warning > 0.05 && cyW > obj.y + 0.3) {
          ctx.fillStyle = `rgba(251, 191, 36, ${warning * 0.14})`;
          ctx.fillRect(sx - cw * 0.45, cy, cw * 0.9, toScreenY(obj.y) - cy);
        }
        // Hanging iron chain
        ctx.strokeStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.lineWidth = 2.4;
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(cx, -140);
        ctx.lineTo(cx, cy - 0.7 * unit);
        ctx.stroke();
        ctx.setLineDash([]);
        // Ornate golden chandelier crown & candles
        const halo = ctx.createRadialGradient(cx, cy - 0.2 * unit, 4, cx, cy - 0.2 * unit, cw * 0.9);
        halo.addColorStop(0, 'rgba(254, 240, 138, 0.52)');
        halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
        ctx.fillStyle = halo;
        ctx.beginPath();
        ctx.arc(cx, cy - 0.2 * unit, cw * 0.9, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#24140d';
        ctx.strokeStyle = '#fbbf24';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(cx - cw * 0.5, cy - 0.35 * unit);
        ctx.quadraticCurveTo(cx, cy + 0.12 * unit, cx + cw * 0.5, cy - 0.35 * unit);
        ctx.lineTo(cx + cw * 0.4, cy - 0.58 * unit);
        ctx.lineTo(cx - cw * 0.4, cy - 0.58 * unit);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        // Glowing candle flames along rim
        for (let i = -1; i <= 1; i++) {
          const fx = cx + i * cw * 0.3;
          const fy = cy - 0.64 * unit;
          ctx.fillStyle = '#fef08a';
          ctx.beginPath();
          ctx.ellipse(fx, fy - Math.sin(this.worldTime * 16 + i) * 2, 4, 8, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
        continue;
      }

      // 3. NEW TRAP: Electric Gate (crackling vertical lightning arcs between twin pylons!)
      if (obj.type === 'electric_gate') {
        const eg = this.getElectricGateState(obj);
        const active = eg.active;
        const warn = eg.warn;
        const hGate = (obj.h ?? 2.8) * unit;
        const by = toScreenY(obj.y);
        const ty = by - hGate;
        ctx.save();
        // Top & bottom obsidian pylons
        ctx.fillStyle = '#120822';
        ctx.strokeStyle = active ? '#38bdf8' : warn ? '#fbbf24' : p.blockEdge;
        ctx.lineWidth = 2.2;
        ctx.fillRect(sx - 12, by - 12, 24, 14);
        ctx.strokeRect(sx - 12, by - 12, 24, 14);
        ctx.fillRect(sx - 12, ty - 4, 24, 14);
        ctx.strokeRect(sx - 12, ty - 4, 24, 14);

        if (active) {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.42)';
          ctx.lineWidth = 14;
          ctx.beginPath();
          ctx.moveTo(sx, by - 10);
          ctx.lineTo(sx, ty + 8);
          ctx.stroke();

          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 2.8;
          ctx.beginPath();
          const segs = 7;
          for (let i = 0; i <= segs; i++) {
            const pT = i / segs;
            const lx = sx + (i === 0 || i === segs ? 0 : Math.sin(this.worldTime * 42 + i * 3.1) * 9);
            const ly = by - 10 - pT * (hGate - 18);
            if (i === 0) ctx.moveTo(lx, ly);
            else ctx.lineTo(lx, ly);
          }
          ctx.stroke();
        } else {
          ctx.strokeStyle = warn ? 'rgba(251, 191, 36, 0.85)' : 'rgba(125, 211, 252, 0.3)';
          ctx.lineWidth = warn ? 2.4 : 1.5;
          ctx.setLineDash([5, 6]);
          ctx.beginPath();
          ctx.moveTo(sx, by - 10);
          ctx.lineTo(sx, ty + 8);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
        continue;
      }

      if (obj.type === 'dash_orb') {
        const oy = toScreenY(obj.y);
        const pulse = 1 + Math.sin(this.worldTime * 10 + obj.x) * 0.12;
        const r = 0.44 * unit * pulse;
        ctx.save();
        ctx.translate(sx, oy);
        ctx.strokeStyle = 'rgba(100, 255, 218, 0.45)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = '#64ffda';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, r * 1.25, 0, Math.PI * 2);
        ctx.stroke();
        // Forward double-chevron arrow glyph inside!
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 3.2;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        ctx.moveTo(-6, -8);
        ctx.lineTo(4, 0);
        ctx.lineTo(-6, 8);
        ctx.moveTo(2, -8);
        ctx.lineTo(12, 0);
        ctx.lineTo(2, 8);
        ctx.stroke();
        ctx.restore();
        continue;
      }

      if (obj.type === 'orb_yellow' || obj.type === 'orb_pink' || obj.type === 'orb_blue') {
        const oy = toScreenY(obj.y);
        const color = obj.type === 'orb_yellow' ? '#ffd94a' : obj.type === 'orb_pink' ? '#ff6fd2' : '#4ce4ff';
        const pulse = 1 + Math.sin(this.worldTime * 8 + obj.x) * 0.1 + this.pianist.beatPulse * 0.12;
        const r = 0.4 * unit * pulse;
        ctx.save();
        ctx.strokeStyle = `${color}55`;
        ctx.lineWidth = 7;
        ctx.beginPath();
        ctx.arc(sx, oy, r * 1.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(sx, oy, r * 1.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(sx, oy, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (obj.type === 'pad_yellow' || obj.type === 'pad_blue') {
        const py = toScreenY(obj.y);
        const color = obj.type === 'pad_yellow' ? '#ffd94a' : '#4ce4ff';
        ctx.save();
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.ellipse(sx, py - 3, 0.42 * unit, 0.14 * unit, 0, Math.PI, 0, true);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
        continue;
      }

      if (
        obj.type === 'portal_cube' ||
        obj.type === 'portal_ship' ||
        obj.type === 'portal_wave' ||
        obj.type === 'portal_grav_up' ||
        obj.type === 'portal_grav_down'
      ) {
        const py = toScreenY(obj.y);
        const color =
          obj.type === 'portal_cube'
            ? '#3be8ff'
            : obj.type === 'portal_ship'
              ? '#ff62e0'
              : obj.type === 'portal_wave'
                ? '#48f5ff'
                : obj.type === 'portal_grav_up'
                  ? '#ffe066'
                  : '#5eb8ff';
        ctx.save();
        // Dark interior portal core + bright neon outer ring + white inner ring
        ctx.fillStyle = 'rgba(7, 3, 24, 0.65)';
        ctx.beginPath();
        ctx.ellipse(sx, py, 0.42 * unit, 1.48 * unit, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = `${color}48`;
        ctx.lineWidth = 14;
        ctx.beginPath();
        ctx.ellipse(sx, py, 0.46 * unit, 1.56 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.strokeStyle = color;
        ctx.lineWidth = 6.5;
        ctx.beginPath();
        ctx.ellipse(sx, py, 0.46 * unit, 1.56 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();

        ctx.lineWidth = 2.4;
        ctx.strokeStyle = '#ffffff';
        ctx.beginPath();
        ctx.ellipse(sx, py, 0.31 * unit, 1.28 * unit, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Orbiting square pixel sparks bursting off portal rim (signature detail from screenshot 2!)
        for (let i = 0; i < 6; i++) {
          const ang = this.worldTime * 2.8 + i * 1.05 + obj.x;
          const ox = sx + Math.cos(ang) * 0.62 * unit;
          const oy = py + Math.sin(ang) * 1.45 * unit;
          const sq = (4 + (i % 2) * 3) * (unit / TILE);
          ctx.fillStyle = i % 2 === 0 ? color : '#ffffff';
          ctx.fillRect(ox - sq / 2, oy - sq / 2, sq, sq);
        }
        ctx.restore();
        continue;
      }

      if (obj.type === 'speed_normal' || obj.type === 'speed_fast' || obj.type === 'speed_turbo') {
        const py = toScreenY(obj.y);
        const color = obj.type === 'speed_normal' ? '#62d4ff' : obj.type === 'speed_fast' ? '#ffbc42' : '#ff5e62';
        ctx.save();
        ctx.strokeStyle = color;
        ctx.lineWidth = 4;
        const chevrons = obj.type === 'speed_normal' ? 1 : obj.type === 'speed_fast' ? 2 : 3;
        for (let i = 0; i < chevrons; i++) {
          const ox = sx + (i - (chevrons - 1) / 2) * 10;
          ctx.beginPath();
          ctx.moveTo(ox - 8, py - 18);
          ctx.lineTo(ox + 8, py);
          ctx.lineTo(ox - 8, py + 18);
          ctx.stroke();
        }
        ctx.restore();
      }
    }
  }

  private drawCoins(
    ctx: CanvasRenderingContext2D,
    w: number,
    unit: number,
    toScreenX: (wx: number) => number,
    toScreenY: (wy: number) => number
  ): void {
    for (const c of this.effectiveCoins) {
      if (this.runCoins[c.coinIndex]) continue;
      const sx = toScreenX(c.x);
      if (sx < -80 || sx > w + 80) continue;
      const bob = Math.sin(this.worldTime * 3.8 + c.coinIndex * 1.9) * 0.14;
      const sy = toScreenY(c.y + bob);
      const r = 0.42 * unit;
      const spinX = Math.max(0.24, Math.abs(Math.cos(this.worldTime * 3.2 + c.coinIndex)));

      ctx.save();
      ctx.translate(sx, sy);

      // Pulsing radial aura (extra diamond cyan shimmer for secret-path coins!)
      const halo = ctx.createRadialGradient(0, 0, r * 0.2, 0, 0, r * 2.1);
      if (c.secret) {
        halo.addColorStop(0, 'rgba(186, 230, 253, 0.72)');
        halo.addColorStop(0.5, 'rgba(253, 224, 71, 0.35)');
        halo.addColorStop(1, 'rgba(253, 224, 71, 0)');
      } else {
        halo.addColorStop(0, 'rgba(254, 240, 138, 0.72)');
        halo.addColorStop(0.5, 'rgba(245, 158, 11, 0.28)');
        halo.addColorStop(1, 'rgba(245, 158, 11, 0)');
      }
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2);
      ctx.fill();

      // Subtle orbiting sparkles
      for (let i = 0; i < 3; i++) {
        const a = this.worldTime * 2.8 + i * ((Math.PI * 2) / 3);
        ctx.fillStyle = c.secret ? '#e0f2fe' : '#fef9c3';
        ctx.beginPath();
        ctx.arc(Math.cos(a) * r * 1.35, Math.sin(a) * r * 1.35, 2.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // Coin disc foreshortened by spinX
      ctx.scale(spinX, 1);
      const bodyGrad = ctx.createLinearGradient(0, -r, 0, r);
      bodyGrad.addColorStop(0, '#fff7b2');
      bodyGrad.addColorStop(0.5, '#facc15');
      bodyGrad.addColorStop(1, '#d97706');
      ctx.fillStyle = bodyGrad;
      ctx.strokeStyle = c.secret ? '#e0f2fe' : '#78350f';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Inner star / treble diamond glyph
      ctx.fillStyle = c.secret ? '#0284c7' : '#fef9c3';
      ctx.beginPath();
      ctx.moveTo(0, -r * 0.48);
      ctx.lineTo(r * 0.26, 0);
      ctx.lineTo(0, r * 0.48);
      ctx.lineTo(-r * 0.26, 0);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    }
  }

  private drawFinishGate(
    ctx: CanvasRenderingContext2D,
    sx: number,
    groundY: number,
    unit: number,
    p: BiomePalette
  ): void {
    const gateH = 8.5 * unit;
    ctx.save();
    const g = ctx.createLinearGradient(sx, groundY - gateH, sx, groundY);
    g.addColorStop(0, 'rgba(255, 224, 130, 0)');
    g.addColorStop(0.5, 'rgba(255, 224, 130, 0.42)');
    g.addColorStop(1, 'rgba(255, 224, 130, 0.92)');
    ctx.fillStyle = g;
    ctx.fillRect(sx - 18, groundY - gateH, 36, gateH);

    ctx.strokeStyle = '#ffe59c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(sx, groundY);
    ctx.lineTo(sx, groundY - gateH);
    ctx.stroke();
    ctx.restore();
  }

  private drawObsidianCathedralVFX(ctx: CanvasRenderingContext2D, w: number, h: number): void {
    const t = this.worldTime;
    const pulse = this.pianist.beatPulse;
    const moonX = w * 0.5;
    const moonY = h * 0.28;
    const moonR = Math.min(w, h) * (0.21 + pulse * 0.015);

    ctx.save();
    // 1. Giant luminous pearl-ivory Full Moon halo
    const moonGlow = ctx.createRadialGradient(moonX, moonY, moonR * 0.4, moonX, moonY, moonR * 2.1);
    moonGlow.addColorStop(0, 'rgba(255, 248, 228, 0.28)');
    moonGlow.addColorStop(0.45, 'rgba(255, 214, 138, 0.10)');
    moonGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = moonGlow;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    const moonDisk = ctx.createRadialGradient(moonX - moonR * 0.16, moonY - moonR * 0.18, 6, moonX, moonY, moonR);
    moonDisk.addColorStop(0, 'rgba(255, 252, 242, 0.42)');
    moonDisk.addColorStop(0.75, 'rgba(232, 216, 186, 0.24)');
    moonDisk.addColorStop(1, 'rgba(180, 152, 108, 0.04)');
    ctx.fillStyle = moonDisk;
    ctx.beginPath();
    ctx.arc(moonX, moonY, moonR, 0, Math.PI * 2);
    ctx.fill();

    // 2. Swirling glowing golden musical staves curving around the moon
    ctx.strokeStyle = 'rgba(255, 224, 148, 0.24)';
    ctx.lineWidth = 1.1;
    for (let s = 0; s < 5; s++) {
      const yOff = (s - 2) * 7.5;
      ctx.beginPath();
      for (let i = 0; i <= 40; i++) {
        const u = i / 40;
        const x = u * w;
        const y = moonY + 12 + yOff + Math.sin(u * Math.PI * 2.4 + t * 0.7 - this.camX * 0.03) * 44;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // 3. Gothic pointed stained-glass lancet arch silhouette in deep center-bottom background
    const archW = Math.min(200, w * 0.2);
    const archH = h * 0.36;
    const archX = w * 0.68 - ((this.camX * 6) % (w * 0.45));
    const archY = h * 0.82;
    ctx.strokeStyle = 'rgba(255, 220, 140, 0.14)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(archX - archW * 0.5, archY);
    ctx.lineTo(archX - archW * 0.5, archY - archH * 0.58);
    ctx.quadraticCurveTo(archX - archW * 0.45, archY - archH * 0.92, archX, archY - archH);
    ctx.quadraticCurveTo(archX + archW * 0.45, archY - archH * 0.92, archX + archW * 0.5, archY - archH * 0.58);
    ctx.lineTo(archX + archW * 0.5, archY);
    ctx.stroke();

    // 4. Drifting crimson rose petals (deterministic seeded loop — zero randomness)
    for (let i = 0; i < 16; i++) {
      const seed = i * 1.73 + 0.4;
      const px = ((((seed * 197.3) - this.camX * 14 - t * (26 + (i % 4) * 8)) % (w + 80)) + (w + 80)) % (w + 80) - 40;
      const py = (((seed * 131.7 + t * (18 + (i % 3) * 9)) % (h + 60)) + (h + 60)) % (h + 60) - 30;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(t * (0.9 + (i % 3) * 0.35) + seed);
      ctx.fillStyle = i % 2 === 0 ? 'rgba(176, 22, 48, 0.62)' : 'rgba(220, 48, 72, 0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 0, 7 + (i % 3) * 2, 3.6, 0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Floating torn sheet-music pages in far parallax
    for (let i = 0; i < 4; i++) {
      const px = ((((i * 380) - this.camX * 9 - t * 14) % (w + 180)) + (w + 180)) % (w + 180) - 90;
      const py = h * (0.18 + (i % 3) * 0.22) + Math.sin(t * 0.8 + i * 2) * 18;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(-0.22 + Math.sin(t * 0.6 + i) * 0.12);
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = '#efe2c6';
      ctx.fillRect(-16, -22, 32, 44);
      ctx.fillStyle = '#3b2b18';
      for (let ln = 0; ln < 5; ln++) {
        ctx.fillRect(-12, -14 + ln * 7, 24, 1.2);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}

