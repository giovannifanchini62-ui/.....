import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  ChevronRight,
  Crown,
  Flag,
  Hammer,
  Pause,
  PenTool,
  Play,
  Plus,
  RotateCcw,
  RotateCw,
  Settings,
  Shield,
  ShoppingBag,
  Sparkles,
  Trash2,
  Trophy,
  User,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from './components/Icons';
import { AccountAdminModal } from './components/AccountAdminModal';
import { BoutiqueModal } from './components/BoutiqueModal';
import {
  GDCircleButton,
  GDCrossButton,
  GDCrownBadge,
  GDGoldSparkle,
  GDTrebleClef,
} from './components/GDMenuButtons';
import { LevelEditor } from './components/LevelEditor';
import { LevelOutroCinematic } from './components/LevelOutroCinematic';
import { LiveStyleEditorOverlay, resolveEditableStyle } from './components/LiveStyleEditorOverlay';
import { PortalIntro3D } from './components/PortalIntro3D';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SkinSelector } from './components/SkinSelector';
import { TutorialModal } from './components/TutorialModal';
import { WinterWindMangaIntro } from './components/WinterWindMangaIntro';
import {
  formatKeyCode,
  getEffectiveLevels,
  isOwnerSkinEligible,
  loadAdminConfig,
  resetAdminConfig,
  sanitizeAdminConfig,
  saveAdminConfig,
  type SessionUser,
} from './game/admin';
import { audioEngine } from './game/audio';
import { BIOMES } from './game/constants';
import { OpusGameEngine } from './game/engine';
import { buildAllExclusiveUnlockedMap, isExclusiveSkinId } from './game/exclusiveSkins';
import { OFFICIAL_LEVELS, createEmptyCustomLevel } from './game/levels';
import { getSceneArtUrl } from './game/pianistRenderer';
import gothicMenuBackdropUrl from './assets/images/gothic_menu_backdrop_1798153929732.jpg';
import {
  deleteCustomLevel,
  loadCustomLevels,
  loadProgress,
  recordAttempt,
  recordLevelCoins,
  recordPercent,
  saveProgress,
  setSelectedSkin,
  upsertCustomLevel,
} from './game/storage';
import { audioMediaKey, bgMediaKey, getMediaObjectUrl } from './game/mediaStore';
import { getSkinById, setCustomSkinsRegistry } from './game/skins';
import type {
  AdminConfig,
  CustomElementStyle,
  LevelData,
  LevelTier,
  RuntimeHUDState,
  SavedProgress,
  SkinId,
} from './game/types';

const TIER_META: { id: LevelTier; label: string; count: number; accent: string; badge: string }[] = [
  { id: 'facile', label: 'Facile', count: 5, accent: '#48e5ff', badge: 'bg-cyan-500/20 text-cyan-200 border-cyan-400/50' },
  { id: 'intermediaire', label: 'Intermédiaire', count: 3, accent: '#ffd44d', badge: 'bg-amber-500/20 text-amber-200 border-amber-400/50' },
  { id: 'difficile', label: 'Difficile', count: 3, accent: '#ff526d', badge: 'bg-rose-500/20 text-rose-200 border-rose-400/50' },
  { id: 'extreme', label: 'Extrême', count: 4, accent: '#ff962e', badge: 'bg-orange-500/25 text-orange-200 border-orange-400/60' },
  { id: 'gvn', label: '★ Créé par GVN', count: 5, accent: '#d96bff', badge: 'bg-fuchsia-500/25 text-fuchsia-100 border-fuchsia-400/70' },
];

type Screen = 'menu' | 'playing' | 'editor';
type MenuModal = 'none' | 'levels_select' | 'settings' | 'stats' | 'trophies' | 'custom_list';

function CoinStrip({ coins, size = 'sm' }: { coins: [boolean, boolean, boolean]; size?: 'xs' | 'sm' | 'md' }) {
  const cls = size === 'xs' ? 'w-3.5 h-3.5' : size === 'md' ? 'w-6 h-6' : 'w-4 h-4';
  return (
    <span className="inline-flex items-center gap-1" aria-label={`${coins.filter(Boolean).length} sur 3 pièces`}>
      {coins.map((got, idx) => (
        <span
          key={idx}
          className={`${cls} rounded-full inline-flex items-center justify-center border transition-all duration-200 ${
            got
              ? 'bg-gradient-to-b from-[#fff7b2] via-[#facc15] to-[#d97706] border-[#fef08a] shadow-[0_0_10px_rgba(253,224,71,0.85)] scale-105'
              : 'bg-black/45 border-white/30'
          }`}
        >
          {got && <span className="w-[38%] h-[38%] rotate-45 bg-[#fef9c3] rounded-[1px]" />}
        </span>
      ))}
    </span>
  );
}

function GoldenCubeGlyph() {
  return (
    <svg width="62" height="62" viewBox="0 0 64 64" className="drop-shadow-[0_4px_10px_rgba(0,0,0,0.75)]">
      <defs>
        <linearGradient id="goldCubeG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff176" />
          <stop offset="48%" stopColor="#ffca28" />
          <stop offset="100%" stopColor="#d98200" />
        </linearGradient>
      </defs>
      <rect x="6" y="6" width="52" height="52" rx="4" fill="url(#goldCubeG)" stroke="#090414" strokeWidth="5.5" />
      <rect x="11" y="11" width="42" height="10" rx="1" fill="rgba(255,255,255,0.28)" />
      <rect x="15" y="18" width="12" height="12" fill="#ffd54f" stroke="#090414" strokeWidth="3.8" />
      <rect x="37" y="18" width="12" height="12" fill="#4ce8d2" stroke="#090414" strokeWidth="3.8" />
      <rect x="15" y="38" width="34" height="8" rx="1" fill="#e69a00" stroke="#090414" strokeWidth="3.8" />
    </svg>
  );
}

function PlayTriangleGlyph() {
  return (
    <svg width="92" height="92" viewBox="0 0 96 96" className="ml-2 drop-shadow-[0_6px_14px_rgba(0,0,0,0.78)]">
      <defs>
        <linearGradient id="goldPlayG" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#fff480" />
          <stop offset="45%" stopColor="#ffd01a" />
          <stop offset="100%" stopColor="#e38200" />
        </linearGradient>
      </defs>
      <path
        d="M16 12 L84 48 L16 84 Z"
        fill="url(#goldPlayG)"
        stroke="#080316"
        strokeWidth="7"
        strokeLinejoin="round"
      />
      <path d="M23 23 L68 47 L23 36 Z" fill="rgba(255,255,255,0.3)" />
    </svg>
  );
}

function EditorCrossToolsGlyph() {
  return (
    <div className="relative flex items-center justify-center w-16 h-16">
      <Hammer className="absolute w-12 h-12 text-[#22e5ff] stroke-[2.4] -rotate-12 -translate-x-0.5 drop-shadow-[0_0_8px_rgba(34,229,255,0.6)] drop-shadow-[0_3px_5px_rgba(0,0,0,0.9)]" />
      <Wrench className="absolute w-11 h-11 text-[#66d1ff] stroke-[2.4] rotate-12 translate-x-0.5 drop-shadow-[0_0_8px_rgba(90,190,255,0.5)] drop-shadow-[0_3px_5px_rgba(0,0,0,0.9)]" />
    </div>
  );
}

function StatsBarsGlyph() {
  return (
    <svg width="34" height="34" viewBox="0 0 36 36" className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
      <rect x="4" y="16" width="7" height="16" rx="1.5" fill="#46e6ff" stroke="#090418" strokeWidth="2" />
      <rect x="14.5" y="6" width="7" height="26" rx="1.5" fill="#829aff" stroke="#090418" strokeWidth="2" />
      <rect x="25" y="11" width="7" height="21" rx="1.5" fill="#d975ff" stroke="#090418" strokeWidth="2" />
    </svg>
  );
}

function DailyCalendarGlyph() {
  return (
    <svg width="32" height="32" viewBox="0 0 36 36" className="drop-shadow-[0_2px_4px_rgba(0,0,0,0.7)]">
      <rect x="5" y="8" width="26" height="23" rx="4" fill="#eef6ff" stroke="#090418" strokeWidth="2.4" />
      <rect x="5" y="8" width="26" height="8" rx="3" fill="#46a6ff" stroke="#090418" strokeWidth="2.2" />
      <rect x="11" y="4" width="3.5" height="7" rx="1.5" fill="#d6ebff" stroke="#090418" strokeWidth="1.6" />
      <rect x="21.5" y="4" width="3.5" height="7" rx="1.5" fill="#d6ebff" stroke="#090418" strokeWidth="1.6" />
      <rect x="10" y="20" width="4" height="4" rx="1" fill="#6b4cff" />
      <rect x="16" y="20" width="4" height="4" rx="1" fill="#3a9fff" />
      <rect x="22" y="20" width="4" height="4" rx="1" fill="#c75eff" />
      <rect x="10" y="25.5" width="4" height="3" rx="0.8" fill="#6b4cff" opacity="0.6" />
      <rect x="16" y="25.5" width="4" height="3" rx="0.8" fill="#3a9fff" opacity="0.6" />
    </svg>
  );
}

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const engineRef = useRef<OpusGameEngine | null>(null);

  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [adminConfig, setAdminConfig] = useState<AdminConfig>(() => loadAdminConfig());
  const [sessionUser, setSessionUser] = useState<SessionUser | null>(null);
  const [showAccountModal, setShowAccountModal] = useState(false);
  const [customLevels, setCustomLevels] = useState<LevelData[]>(() => loadCustomLevels());
  const [selectedLevelId, setSelectedLevelId] = useState<string>(OFFICIAL_LEVELS[0].id);
  const [screen, setScreen] = useState<Screen>('menu');
  const [menuModal, setMenuModal] = useState<MenuModal>('none');
  const [practiceMode, setPracticeMode] = useState(false);
  const [showSkins, setShowSkins] = useState(false);
  const [showShop, setShowShop] = useState(false);
  const [showTutorial, setShowTutorial] = useState(false);
  const [liveEditMode, setLiveEditMode] = useState(false);
  const [levelTier, setLevelTier] = useState<LevelTier>('facile');
  const [editorLevel, setEditorLevel] = useState<LevelData | null>(null);
  const [editorTargetIsOfficial, setEditorTargetIsOfficial] = useState(false);
  const [forcedLandscape, setForcedLandscape] = useState(false);
  const [isPortraitViewport, setIsPortraitViewport] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < window.innerHeight
  );
  const [logicalSize, setLogicalSize] = useState(() => ({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 720,
  }));
  const [victoryStats, setVictoryStats] = useState<{
    levelId: string;
    percent: number;
    attempts: number;
    elapsedSec: number;
    isNewBest: boolean;
  } | null>(null);

  const [hud, setHud] = useState<RuntimeHUDState>({
    phase: 'menu',
    levelTitle: OFFICIAL_LEVELS[0].title,
    levelNumber: OFFICIAL_LEVELS[0].number,
    composer: OFFICIAL_LEVELS[0].composer,
    percent: 0,
    attempt: 1,
    practiceMode: false,
    checkpoints: 0,
    elapsedSec: 0,
    bestPercent: 0,
    isNewBest: false,
    fromEditor: false,
    mode: 'cube',
    muted: progress.muted,
    bossDuel: null,
    cinematic: null,
    runCoins: [false, false, false],
    bestCoins: 0,
  });

  const [introLevel, setIntroLevel] = useState<LevelData | null>(null);
  const [activeBgMedia, setActiveBgMedia] = useState<{
    url: string;
    kind: 'image' | 'video';
    opacity: number;
    blur: number;
  } | null>(null);
  const [mediaRevision, setMediaRevision] = useState(0);
  const [showSplash, setShowSplash] = useState(true);
  const [splashFading, setSplashFading] = useState(false);

  const dismissSplash = useCallback(() => {
    setSplashFading(true);
    window.setTimeout(() => setShowSplash(false), 380);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const timer = window.setTimeout(() => dismissSplash(), 2600);
    const onKey = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space' || e.code === 'Escape') {
        e.preventDefault();
        dismissSplash();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', onKey);
    };
  }, [showSplash, dismissSplash]);

  const effectiveLevels = useMemo(
    () => getEffectiveLevels(OFFICIAL_LEVELS, adminConfig),
    [adminConfig]
  );

  const activeLevel =
    effectiveLevels.find((l) => l.id === selectedLevelId) ??
    customLevels.find((l) => l.id === selectedLevelId) ??
    effectiveLevels[0] ??
    OFFICIAL_LEVELS[0];

  const getLevelTier = useCallback((lvl: LevelData): LevelTier => {
    if (lvl.tier) return lvl.tier;
    if (lvl.difficulty === 'Facile') return 'facile';
    if (lvl.difficulty === 'Intermédiaire' || lvl.difficulty === 'Moyen') return 'intermediaire';
    if (lvl.difficulty === 'Difficile') return 'difficile';
    return 'extreme';
  }, []);

  const tierLevels = useMemo(
    () => effectiveLevels.filter((l) => getLevelTier(l) === levelTier),
    [effectiveLevels, getLevelTier, levelTier]
  );

  // Mount game engine once
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    audioEngine.setMuted(progress.muted);

    const engine = new OpusGameEngine(canvas, OFFICIAL_LEVELS[0], {
      onHUDUpdate: (nextHud) => setHud(nextHud),
      onProgress: (levelId, percent) => {
        setProgress((prev) => {
          const next = recordPercent(prev, levelId, percent).progress;
          if (percent >= 100) {
            const coreLevels = OFFICIAL_LEVELS.filter((l) => l.tier !== 'gvn');
            const allDone = coreLevels.every((l) => next.completed[l.id]);
            const unlockedSkins: Record<string, boolean> = { ...(next.unlockedSkins ?? {}) };
            let changed = false;
            if ((levelId === 'official-winter-wind' || allDone) && !unlockedSkins.maestro_sovereign) {
              unlockedSkins.maestro_sovereign = true;
              changed = true;
            }
            if (levelId === 'official-rush-e' && !unlockedSkins.rush_e_sovereign) {
              unlockedSkins.rush_e_sovereign = true;
              changed = true;
            }
            if (changed) {
              const unlocked: SavedProgress = {
                ...next,
                exclusiveUnlocked: Boolean(next.exclusiveUnlocked || unlockedSkins.maestro_sovereign),
                unlockedSkins,
              };
              saveProgress(unlocked);
              return unlocked;
            }
          }
          return next;
        });
      },
      onVictory: (stats) => {
        setVictoryStats(stats);
      },
      onCoins: (levelId, collected) => {
        setProgress((prev) => recordLevelCoins(prev, levelId, collected));
      },
    });
    engine.setSkin(progress.selectedSkin);
    engineRef.current = engine;

    const orient = window.screen?.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
    orient?.lock?.('landscape')?.catch(() => {});

    return () => {
      engine.destroy();
      engineRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    engineRef.current?.setSkin(progress.selectedSkin);
  }, [progress.selectedSkin]);

  // Verify completed Stripe Checkout session on return from payment
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    if (params.get('checkout') !== 'success') return;
    const sessionId = params.get('session_id');
    if (!sessionId) return;
    fetch(`/api/payments/verify-session?session_id=${encodeURIComponent(sessionId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.paid && isExclusiveSkinId(data.skinId)) {
          const skinId: SkinId = data.skinId;
          setProgress((prev) => {
            const unlockedSkins: Record<string, boolean> = {
              ...(prev.unlockedSkins ?? {}),
              [skinId]: true,
            };
            const next: SavedProgress = {
              ...prev,
              exclusiveUnlocked: Boolean(prev.exclusiveUnlocked || skinId === 'maestro_sovereign'),
              unlockedSkins,
              selectedSkin: skinId,
            };
            saveProgress(next);
            return next;
          });
          audioEngine.playPortalSfx();
        }
      })
      .catch(() => {})
      .finally(() => {
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, '', cleanUrl);
      });
  }, []);

  useEffect(() => {
    setCustomSkinsRegistry(adminConfig.customSkins ?? []);
    engineRef.current?.setAdminConfig(adminConfig);
    audioEngine.setMasterVolume(adminConfig.masterVolume);
    audioEngine.setBassBoostDb(adminConfig.bassBoostDb);
    audioEngine.setFadeDurations(adminConfig.audioFadeInSec, adminConfig.audioFadeOutSec);

    const root = document.documentElement;
    const t = adminConfig.theme;
    root.style.setProperty('--admin-bg-top', t.menuBgTop);
    root.style.setProperty('--admin-bg-bottom', t.menuBgBottom);
    root.style.setProperty('--admin-accent', t.accentColor);
    root.style.setProperty('--admin-accent-2', t.accentSecondary);
    root.style.setProperty('--admin-text', t.textColor);
    root.style.setProperty('--admin-panel', t.panelBg);
    root.style.setProperty('--admin-border', t.borderColor);
    root.style.setProperty('--admin-hud', t.hudBarColor);
    root.style.setProperty('--admin-radius', `${t.buttonRadius}px`);
    root.style.setProperty('--admin-font-scale', String(t.fontScale));
  }, [adminConfig]);

  // Hydrate all custom audio files stored in IndexedDB into audioEngine
  useEffect(() => {
    let cancelled = false;
    const hydrateAudio = async () => {
      for (const lvl of effectiveLevels) {
        const meta = adminConfig.levelMediaMeta?.[lvl.id];
        if (!meta?.audioName) {
          audioEngine.setCustomAudioUrl(lvl.id, null);
          continue;
        }
        const found = await getMediaObjectUrl(audioMediaKey(lvl.id));
        if (!cancelled) {
          audioEngine.setCustomAudioUrl(lvl.id, found?.url ?? null);
        }
      }
    };
    void hydrateAudio();
    return () => {
      cancelled = true;
    };
  }, [adminConfig.levelMediaMeta, effectiveLevels, mediaRevision]);

  // Hydrate active custom background image/video for the current level (or global fallback)
  useEffect(() => {
    let cancelled = false;
    const hydrateBg = async () => {
      const levelMeta = adminConfig.levelMediaMeta?.[activeLevel.id];
      if (levelMeta?.bgName) {
        const found = await getMediaObjectUrl(bgMediaKey(activeLevel.id));
        if (!cancelled && found) {
          setActiveBgMedia({
            url: found.url,
            kind: levelMeta.bgKind ?? (found.entry.mime.startsWith('video/') ? 'video' : 'image'),
            opacity: levelMeta.bgOpacity ?? 0.65,
            blur: levelMeta.bgBlur ?? 0,
          });
          return;
        }
      }
      if (adminConfig.globalBgName) {
        const found = await getMediaObjectUrl(bgMediaKey('global'));
        if (!cancelled && found) {
          setActiveBgMedia({
            url: found.url,
            kind: adminConfig.globalBgKind ?? (found.entry.mime.startsWith('video/') ? 'video' : 'image'),
            opacity: adminConfig.globalBgOpacity ?? 0.55,
            blur: adminConfig.globalBgBlur ?? 0,
          });
          return;
        }
      }
      if (!cancelled) setActiveBgMedia(null);
    };
    void hydrateBg();
    return () => {
      cancelled = true;
    };
  }, [
    activeLevel.id,
    adminConfig.globalBgBlur,
    adminConfig.globalBgKind,
    adminConfig.globalBgName,
    adminConfig.globalBgOpacity,
    adminConfig.levelMediaMeta,
    mediaRevision,
  ]);

  useEffect(() => {
    engineRef.current?.setHasCustomBg(Boolean(activeBgMedia && screen === 'playing'));
  }, [activeBgMedia, screen]);

  useEffect(() => {
    const syncOrientation = () => {
      const vw = Math.round(window.visualViewport?.width || window.innerWidth);
      const vh = Math.round(window.visualViewport?.height || window.innerHeight);
      document.documentElement.style.setProperty('--app-vw', `${vw}px`);
      document.documentElement.style.setProperty('--app-vh', `${vh}px`);
      const portrait = vw < vh;
      setIsPortraitViewport(portrait);
      setLogicalSize({ w: vw, h: vh });
      if (!portrait) setForcedLandscape(false);
      requestAnimationFrame(() => engineRef.current?.resize());
    };
    syncOrientation();
    window.addEventListener('resize', syncOrientation);
    window.addEventListener('orientationchange', syncOrientation);
    window.visualViewport?.addEventListener('resize', syncOrientation);
    return () => {
      window.removeEventListener('resize', syncOrientation);
      window.removeEventListener('orientationchange', syncOrientation);
      window.visualViewport?.removeEventListener('resize', syncOrientation);
    };
  }, []);

  useEffect(() => {
    const id = requestAnimationFrame(() => engineRef.current?.resize());
    return () => cancelAnimationFrame(id);
  }, [forcedLandscape, isPortraitViewport, logicalSize.w, logicalSize.h]);

  const toggleLandscapeMode = useCallback(async () => {
    const orient = window.screen?.orientation as (ScreenOrientation & {
      lock?: (o: string) => Promise<void>;
      unlock?: () => void;
    }) | undefined;

    if (forcedLandscape) {
      setForcedLandscape(false);
      try {
        orient?.unlock?.();
        if (document.fullscreenElement) {
          await document.exitFullscreen?.();
        }
      } catch {
        // ignore exit errors
      }
      return;
    }

    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      // ignore fullscreen errors (e.g. iOS Safari / embedded WebView)
    }

    try {
      await orient?.lock?.('landscape');
    } catch {
      // browser blocked native orientation lock -> use CSS 90deg fallback below
    }

    setTimeout(() => {
      if (window.innerWidth < window.innerHeight) {
        setForcedLandscape(true);
      }
      engineRef.current?.resize();
    }, 180);
  }, [forcedLandscape]);

  useEffect(() => {
    if (screen === 'menu') {
      engineRef.current?.setMenuMode(activeLevel);
    }
  }, [activeLevel, screen]);

  const launchLevel = useCallback(
    (level: LevelData, opts: { fromEditor?: boolean; startX?: number; practice?: boolean } = {}) => {
      audioEngine.ensureContext();
      const orient = window.screen?.orientation as (ScreenOrientation & { lock?: (o: string) => Promise<void> }) | undefined;
      orient?.lock?.('landscape')?.catch(() => {});
      setVictoryStats(null);
      setMenuModal('none');
      setScreen('playing');
      setSelectedLevelId(level.id);
      if (!opts.fromEditor) {
        setProgress((prev) => recordAttempt(prev, level.id));
      }
      const show3DIntro = !opts.fromEditor && adminConfig.customIntroEnabled !== false;
      setIntroLevel(show3DIntro ? level : null);
      engineRef.current?.startLevel(level, {
        bestPercent: progress.bestPercent[level.id] ?? 0,
        bestCoins: progress.coins?.[level.id]?.length ?? 0,
        practiceMode: opts.practice ?? practiceMode,
        fromEditor: opts.fromEditor,
        startX: opts.startX ?? 0,
        initialAttempt: 1,
        holdForIntro: show3DIntro,
      });
    },
    [adminConfig.customIntroEnabled, practiceMode, progress.bestPercent, progress.coins]
  );

  const handleIntroComplete = useCallback(() => {
    setIntroLevel(null);
    engineRef.current?.beginFromIntro();
  }, []);

  const returnToMenu = useCallback(() => {
    setVictoryStats(null);
    setIntroLevel(null);
    setScreen('menu');
    engineRef.current?.setMenuMode(activeLevel);
  }, [activeLevel]);

  const returnToEditor = useCallback((lvl?: LevelData) => {
    setVictoryStats(null);
    audioEngine.stop();
    if (lvl) setEditorLevel(lvl);
    setScreen('editor');
  }, []);

  const toggleMute = useCallback(() => {
    setProgress((prev) => {
      const next = { ...prev, muted: !prev.muted };
      saveProgress(next);
      engineRef.current?.setMuted(next.muted);
      return next;
    });
  }, []);

  const handleSelectSkin = useCallback((skinId: SkinId) => {
    setProgress((prev) => setSelectedSkin(prev, skinId));
    audioEngine.playClickSfx();
  }, []);

  const resetAllProgress = () => {
    const fresh: SavedProgress = {
      bestPercent: {},
      completed: {},
      attempts: {},
      selectedSkin: progress.selectedSkin,
      muted: progress.muted,
      showControlsHint: true,
      coins: {},
    };
    saveProgress(fresh);
    setProgress(fresh);
  };

  // Global gameplay keyboard controls (also handles Level 1 Boss QTE dodges!)
  useEffect(() => {
    if (screen !== 'playing') return;

    const kb = adminConfig.keybindings;
    const onKeyDown = (e: KeyboardEvent) => {
      if (introLevel) return; // PortalIntro3D handles its own skip keys

      if (e.code === kb.jump || (kb.jump === 'Space' && (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ'))) {
        e.preventDefault();
        engineRef.current?.pressJump();
      } else if (e.code === kb.restart) {
        e.preventDefault();
        setVictoryStats(null);
        engineRef.current?.restartFull();
      } else if (e.code === kb.checkpoint) {
        e.preventDefault();
        engineRef.current?.placeCheckpoint();
      } else if (e.code === kb.pause || e.code === 'Escape') {
        e.preventDefault();
        if (hud.fromEditor && editorLevel) {
          returnToEditor(editorLevel);
        } else {
          engineRef.current?.togglePause();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === kb.jump || (kb.jump === 'Space' && (e.code === 'ArrowUp' || e.code === 'KeyW' || e.code === 'KeyZ'))) {
        engineRef.current?.releaseJump();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [adminConfig.keybindings, editorLevel, hud.fromEditor, introLevel, returnToEditor, screen]);

  const handleUpdateAdminConfig = useCallback((next: AdminConfig) => {
    const saved = saveAdminConfig(next);
    setAdminConfig(saved);
  }, []);

  const handleResetAdminConfig = useCallback(() => {
    const fresh = resetAdminConfig();
    setAdminConfig(fresh);
  }, []);

  // Expose live scripting hooks on window so exported JS scripts can apply or inspect 100% of game data
  useEffect(() => {
    const w = window as unknown as Record<string, unknown>;
    w.__SONATE_IMPORT_CONFIG__ = (raw: unknown) => {
      const clean = sanitizeAdminConfig(raw);
      const saved = saveAdminConfig(clean);
      setAdminConfig(saved);
      return saved;
    };
    w.__SONATE_EXPORT_GAME__ = () => ({
      adminConfig,
      levels: effectiveLevels,
      progress,
    });
    return () => {
      delete w.__SONATE_IMPORT_CONFIG__;
      delete w.__SONATE_EXPORT_GAME__;
    };
  }, [adminConfig, effectiveLevels, progress]);

  const handleSaveCustomLevel = (lvl: LevelData) => {
    if (editorTargetIsOfficial && sessionUser?.isAdmin) {
      handleUpdateAdminConfig({
        ...adminConfig,
        levelOverrides: { ...adminConfig.levelOverrides, [lvl.id]: lvl },
      });
      setEditorLevel(lvl);
      return;
    }
    const next = upsertCustomLevel(lvl);
    setCustomLevels(next);
    setEditorLevel(lvl);
  };

  const handleDeleteCustomLevel = (id: string) => {
    const next = deleteCustomLevel(id);
    setCustomLevels(next);
    if (selectedLevelId === id) setSelectedLevelId(effectiveLevels[0]?.id ?? OFFICIAL_LEVELS[0].id);
  };

  const nextOfficialLevel = (() => {
    const idx = effectiveLevels.findIndex((l) => l.id === activeLevel.id);
    if (idx >= 0 && idx < effectiveLevels.length - 1) return effectiveLevels[idx + 1];
    return null;
  })();

  const totalAttempts = Object.values(progress.attempts).reduce((a, b) => a + b, 0);
  const completedCount = OFFICIAL_LEVELS.filter((l) => progress.completed[l.id]).length;
  const ownerUnlocked = isOwnerSkinEligible(sessionUser);
  const exclusiveUnlocked = Boolean(
    progress.exclusiveUnlocked ||
      progress.unlockedSkins?.maestro_sovereign ||
      progress.completed['official-winter-wind'] ||
      completedCount >= OFFICIAL_LEVELS.length ||
      ownerUnlocked
  );
  const unlockedSkinsMap: Record<string, boolean> = {
    ...(progress.unlockedSkins ?? {}),
    ...(ownerUnlocked ? buildAllExclusiveUnlockedMap() : {}),
    maestro_sovereign: exclusiveUnlocked,
    rush_e_sovereign: Boolean(
      progress.unlockedSkins?.rush_e_sovereign ||
        progress.completed['official-rush-e'] ||
        ownerUnlocked
    ),
  };
  const elStyles = adminConfig.elementStyles ?? {};
  const elText = (id: string, fallback: string) => elStyles[id]?.textOverride || fallback;
  const elStyle = (id: string) => resolveEditableStyle(elStyles[id]);
  const handleUpdateElementStyle = (id: string, next: CustomElementStyle | null) => {
    const map = { ...(adminConfig.elementStyles ?? {}) };
    if (next === null) delete map[id];
    else map[id] = next;
    handleUpdateAdminConfig({ ...adminConfig, elementStyles: map });
  };
  const handleResetAllElementStyles = () => {
    handleUpdateAdminConfig({ ...adminConfig, elementStyles: {} });
  };

  const applyForcedLandscape = forcedLandscape && isPortraitViewport;
  const logicalH = applyForcedLandscape ? logicalSize.w : logicalSize.h;
  const isCompactLandscape = logicalH < 540;

  return (
    <div
      data-compact={isCompactLandscape ? 'true' : 'false'}
      className={
        applyForcedLandscape
          ? 'landscape-forced bg-[#090617]'
          : 'relative w-full h-full overflow-hidden bg-[#090617]'
      }
    >
      {/* Optional Admin-imported custom background video / image */}
      {activeBgMedia && (
        <div
          className="fixed inset-0 z-0 pointer-events-none overflow-hidden"
          style={{
            opacity: screen === 'playing' ? activeBgMedia.opacity : activeBgMedia.opacity * 0.45,
          }}
        >
          {activeBgMedia.kind === 'video' ? (
            <video
              key={activeBgMedia.url}
              src={activeBgMedia.url}
              autoPlay
              loop
              muted
              playsInline
              className="w-full h-full object-cover"
              style={activeBgMedia.blur > 0 ? { filter: `blur(${activeBgMedia.blur}px)` } : undefined}
            />
          ) : (
            <img
              src={activeBgMedia.url}
              alt=""
              className="w-full h-full object-cover"
              style={activeBgMedia.blur > 0 ? { filter: `blur(${activeBgMedia.blur}px)` } : undefined}
            />
          )}
        </div>
      )}

      {/* Persistent Full-Viewport Live Game Canvas */}
      <canvas
        ref={canvasRef}
        onPointerDown={() => {
          if (screen === 'playing' && hud.phase === 'playing' && adminConfig.touch.touchMode !== 'button') {
            engineRef.current?.pressJump();
          }
        }}
        onPointerUp={() => {
          if (adminConfig.touch.touchMode !== 'button') engineRef.current?.releaseJump();
        }}
        onPointerCancel={() => engineRef.current?.releaseJump()}
        onPointerLeave={() => engineRef.current?.releaseJump()}
        className="relative z-10 w-full h-full block touch-none"
      />

      {/* =================================================================== */}
      {/* SCREENSHOT-FAITHFUL GEOMETRY DASH TITLE MENU                        */}
      {/* =================================================================== */}
      {screen === 'menu' && (
        <div
          className="gd-menu-shell safe-pad fixed inset-0 z-20 flex flex-col items-center justify-between px-4 py-4 sm:py-6 pointer-events-none overflow-hidden"
          style={{
            background: 'radial-gradient(ellipse at 50% 35%, #2a1154 0%, #120624 55%, #070312 100%)',
          }}
        >
          {/* Always-visible full-viewport gothic anime pianist cathedral backdrop */}
          <img
            src={gothicMenuBackdropUrl}
            alt=""
            aria-hidden="true"
            loading="eager"
            decoding="sync"
            className="absolute inset-0 z-0 w-full h-full object-cover object-center select-none pointer-events-none scale-[1.01] opacity-100"
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 z-0 pointer-events-none"
            style={{
              background:
                'radial-gradient(ellipse at 50% 42%, rgba(28,10,68,0.06) 0%, rgba(12,4,34,0.34) 68%, rgba(5,2,16,0.68) 100%)',
            }}
          />
          {/* Top-left Official Game Logo + Install + Paysage button */}
          <div className="fixed top-2.5 left-3 sm:top-4 sm:left-5 z-30 flex items-center gap-2 pointer-events-auto">
            {adminConfig.menuLayout.showLogo && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playClickSfx();
                  setSplashFading(false);
                  setShowSplash(true);
                }}
                title="Revoir l'affiche cinématique"
                className="relative p-[2px] rounded-xl bg-gradient-to-br from-[#fff1a8] via-[#f5b92a] to-[#8f5200] shadow-[0_0_20px_rgba(255,208,74,0.55),0_0_28px_rgba(168,85,255,0.4)] hover:scale-105 active:scale-95 transition-transform"
              >
                <img
                  src="/logo.png"
                  alt="Logo The Sonate of Geometry Dash"
                  className="w-10 h-10 sm:w-12 sm:h-12 rounded-[10px] border border-[#0b041c] object-cover block"
                />
              </button>
            )}
            <PWAInstallButton variant="menu" />
            {(isPortraitViewport || forcedLandscape) && (
              <button
                onClick={toggleLandscapeMode}
                title={forcedLandscape ? 'Revenir en portrait' : 'Passer en mode paysage'}
                className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#2a156b]/90 border border-[#a86eff]/70 text-[#ffd84a] font-gd-sub font-bold text-[11px] uppercase hover:bg-[#3a1f8f] active:scale-95 transition-transform"
              >
                <RotateCw className="w-3.5 h-3.5" />
                {forcedLandscape ? 'Portrait' : 'Paysage'}
              </button>
            )}
          </div>

          {/* Top-right customizable action bar */}
          <div className="fixed top-2.5 right-3 sm:top-4 sm:right-5 z-30 flex items-center gap-2 pointer-events-auto">
            {adminConfig.menuLayout.topButtons
              .filter((b) => b.visible)
              .map((btn) => {
                if (btn.id === 'tuto') {
                  return (
                    <button
                      key={btn.id}
                      data-editable-id="btn-tuto"
                      style={elStyle('btn-tuto')}
                      onClick={() => {
                        audioEngine.playClickSfx();
                        setShowTutorial(true);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-[#48e5ff]/85 bg-[#0b1936]/80 backdrop-blur-sm text-[#e6faff] font-gd-sub font-bold text-xs uppercase shadow-[0_0_18px_rgba(72,229,255,0.42)] hover:brightness-115 active:scale-95 transition-all"
                      title="Tutoriel — Comment jouer"
                    >
                      <BookOpen className="w-4 h-4 text-[#5ce8ff]" />
                      <span className="hidden sm:inline">{elText('btn-tuto', btn.label || 'Tuto')}</span>
                    </button>
                  );
                }
                if (btn.id === 'shop') {
                  return (
                    <button
                      key={btn.id}
                      data-editable-id="btn-shop"
                      style={elStyle('btn-shop')}
                      onClick={() => {
                        audioEngine.playClickSfx();
                        setShowShop(true);
                      }}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 border-[#ffd84a]/85 bg-[#261808]/82 backdrop-blur-sm text-[#fff1b5] font-gd-sub font-bold text-xs uppercase shadow-[0_0_18px_rgba(255,212,74,0.38)] hover:brightness-115 active:scale-95 transition-all"
                      title="Boutique — Skins Légendaires 1,99 €"
                    >
                      <ShoppingBag className="w-4 h-4 text-[#ffd84a]" />
                      <span className="hidden sm:inline">{elText('btn-shop', btn.label || 'Boutique')}</span>
                    </button>
                  );
                }
                if (btn.id === 'account') {
                  return (
                    <button
                      key={btn.id}
                      data-editable-id="btn-account"
                      style={elStyle('btn-account')}
                      onClick={() => {
                        audioEngine.playClickSfx();
                        setShowAccountModal(true);
                      }}
                      className={`flex items-center gap-1.5 px-3.5 py-2 rounded-full border-2 font-gd-sub font-bold text-xs uppercase backdrop-blur-sm transition-all active:scale-95 ${
                        sessionUser?.isAdmin
                          ? 'bg-[#2a1b08]/88 text-[#ffe99a] border-[#ffd84a] shadow-[0_0_18px_rgba(255,216,74,0.5)] hover:brightness-115'
                          : 'bg-[#1a133c]/85 text-[#f5ecff] border-[#ffd84a]/70 shadow-[0_0_16px_rgba(168,85,255,0.28)] hover:bg-[#2a1f5e]'
                      }`}
                      title="Connexion / Compte / Studio Admin"
                    >
                      {sessionUser?.isAdmin ? (
                        <Shield className="w-4 h-4 text-[#ffd84a]" />
                      ) : (
                        <User className="w-4 h-4 text-[#ffd84a]" />
                      )}
                      <span className="hidden sm:inline">
                        {elText(
                          'btn-account',
                          sessionUser?.isAdmin
                            ? 'Admin A-Z'
                            : sessionUser
                              ? sessionUser.pseudo
                              : btn.label || 'Connexion'
                        )}
                      </span>
                    </button>
                  );
                }
                if (btn.id === 'top_settings') {
                  return (
                    <div key={btn.id} data-editable-id="btn-top_settings" style={elStyle('btn-top_settings')}>
                      <GDCircleButton size={52} sparkle={false} onClick={() => setMenuModal('settings')}>
                        <Settings className="w-6 h-6 text-[#e4c8ff] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" />
                      </GDCircleButton>
                    </div>
                  );
                }
                return null;
              })}
          </div>

          {/* 1. ROYAL PURPLE/GOLD TITLE LOCKUP: Crown + Curved Stave + Gold Treble Clef + Cyan-Magenta Title + Gold Notes */}
          <div className={`relative z-10 w-full max-w-5xl flex flex-col items-center justify-center ${isCompactLandscape ? 'mt-0' : 'mt-12 sm:mt-1'}`}>
            {/* Subtle glowing curved golden musical stave behind title */}
            <svg
              viewBox="0 0 1100 180"
              preserveAspectRatio="none"
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-x-0 top-1/2 -translate-y-1/2 w-full h-36 opacity-50"
            >
              {[0, 9, 18, 27, 36].map((dy) => (
                <path
                  key={dy}
                  d={`M -10 ${78 + dy} Q 275 ${22 + dy}, 550 ${66 + dy} T 1110 ${56 + dy}`}
                  fill="none"
                  stroke="#ffd666"
                  strokeWidth="1.2"
                  strokeOpacity="0.55"
                />
              ))}
            </svg>

            {/* Royal Crown + Sparkles above THE SONATE OF */}
            <div className="relative z-10 flex items-center justify-center gap-3 -mb-1 sm:-mb-2 select-none">
              <GDGoldSparkle className="w-3 h-3 sm:w-4 sm:h-4 text-[#ffe070]" />
              <GDCrownBadge className="w-10 h-6 sm:w-14 sm:h-9" />
              <GDGoldSparkle className="w-3 h-3 sm:w-4 sm:h-4 text-[#ffe070]" />
            </div>

            <div className="relative z-10 flex items-center justify-center">
              {adminConfig.menuLayout.showClef && (
                <GDTrebleClef className="gd-menu-clef hidden sm:block w-16 md:w-24 h-32 md:h-40 -mr-2 shrink-0 -translate-y-1" />
              )}
              <div className="text-center select-none px-1">
                <div className="flex items-center justify-center gap-2 sm:gap-3 mb-0.5 sm:mb-1">
                  <span className="hidden sm:block h-[2px] w-10 md:w-16 bg-gradient-to-r from-transparent to-[#ffe184]/90 rounded-full" />
                  <div
                    data-editable-id="menu-title-top"
                    style={elStyle('menu-title-top')}
                    className="gd-title-top text-base sm:text-2xl md:text-[32px] leading-none uppercase"
                  >
                    {elText('menu-title-top', adminConfig.titleTop)}
                  </div>
                  <GDGoldSparkle className="hidden sm:block w-3.5 h-3.5 text-[#ffe184]" />
                  <span className="hidden sm:block h-[2px] w-10 md:w-16 bg-gradient-to-l from-transparent to-[#ffe184]/90 rounded-full" />
                </div>
                <h1
                  data-editable-id="menu-title-main"
                  style={elStyle('menu-title-main')}
                  className="gd-title-main text-[30px] sm:text-6xl md:text-[80px] leading-[0.94]"
                >
                  {elText('menu-title-main', adminConfig.titleMain)}
                </h1>
                {adminConfig.menuLayout.showSubtitle && (
                  <div className="mt-1 sm:mt-2 flex items-center justify-center gap-2 sm:gap-3">
                    <span className="hidden sm:block h-[1.5px] w-12 md:w-20 bg-gradient-to-r from-transparent to-white/75 rounded-full" />
                    <div
                      data-editable-id="menu-subtitle"
                      className="font-gd-sub font-bold tracking-[0.22em] uppercase text-[10px] sm:text-xs md:text-sm drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
                      style={{ color: adminConfig.theme.textColor, ...elStyle('menu-subtitle') }}
                    >
                      {elText('menu-subtitle', adminConfig.theme.subtitle || 'Créé par GVN')}
                    </div>
                    <span className="hidden sm:block h-[1.5px] w-12 md:w-20 bg-gradient-to-l from-transparent to-white/75 rounded-full" />
                  </div>
                )}
              </div>
              {adminConfig.menuLayout.showNotes && (
                <div className="gd-menu-notes hidden sm:flex flex-col items-center -ml-1 gap-2 text-[#ffd85a] drop-shadow-[0_0_14px_rgba(255,208,74,0.95)] select-none -translate-y-2">
                  <span className="text-5xl md:text-6xl font-bold leading-none -rotate-12">♫</span>
                  <span className="text-4xl md:text-5xl font-bold leading-none translate-x-5 text-[#ffea94] drop-shadow-[0_0_14px_rgba(255,212,74,0.9)]">♪</span>
                </div>
              )}
            </div>
          </div>

          {/* 2. CENTER TRIO (customizable order, visibility, labels & scale) */}
          <div
            className="gd-menu-trio relative z-10 flex items-center justify-center gap-3 sm:gap-12 my-auto pointer-events-auto"
            style={
              adminConfig.menuLayout.buttonScale !== 1
                ? { transform: `scale(${adminConfig.menuLayout.buttonScale})` }
                : undefined
            }
          >
            {adminConfig.menuLayout.trioButtons
              .filter((b) => b.visible)
              .map((btn) => {
                if (btn.id === 'icons') {
                  return (
                    <div key={btn.id} data-editable-id="btn-icons" style={elStyle('btn-icons')}>
                      <GDCrossButton
                        size="md"
                        label={elText('btn-icons', btn.label || 'ICONS')}
                        onClick={() => {
                          audioEngine.playClickSfx();
                          setShowSkins(true);
                        }}
                      >
                        <GoldenCubeGlyph />
                      </GDCrossButton>
                    </div>
                  );
                }
                if (btn.id === 'play') {
                  return (
                    <div key={btn.id} data-editable-id="btn-play" style={elStyle('btn-play')}>
                      <GDCrossButton
                        size="lg"
                        orbitRings
                        label={elText('btn-play', btn.label || adminConfig.theme.playLabel || 'PLAY')}
                        onClick={() => {
                          audioEngine.playClickSfx();
                          setMenuModal('levels_select');
                        }}
                      >
                        <PlayTriangleGlyph />
                      </GDCrossButton>
                    </div>
                  );
                }
                if (btn.id === 'editor') {
                  return (
                    <div key={btn.id} data-editable-id="btn-editor" style={elStyle('btn-editor')}>
                      <GDCrossButton
                        size="md"
                        label={elText('btn-editor', btn.label || 'EDITOR')}
                        onClick={() => {
                          audioEngine.playClickSfx();
                          setEditorTargetIsOfficial(false);
                          setEditorLevel(createEmptyCustomLevel('Ma Sonate'));
                          setScreen('editor');
                        }}
                      >
                        <EditorCrossToolsGlyph />
                      </GDCrossButton>
                    </div>
                  );
                }
                return null;
              })}
          </div>

          {/* 3. BOTTOM CIRCULAR GD BUTTONS (customizable order, visibility & labels) */}
          <div
            className="gd-menu-bottom relative z-10 flex items-end justify-center gap-2 sm:gap-9 pb-0.5 sm:pb-2 pointer-events-auto max-w-full"
            style={
              adminConfig.menuLayout.buttonScale !== 1
                ? { transform: `scale(${Math.max(0.75, Math.min(1.15, adminConfig.menuLayout.buttonScale))})` }
                : undefined
            }
          >
            {adminConfig.menuLayout.bottomButtons
              .filter((b) => b.visible)
              .map((btn) => {
                if (btn.id === 'settings') {
                  return (
                    <div key={btn.id} data-editable-id="btn-settings" style={elStyle('btn-settings')}>
                      <GDCircleButton label={elText('btn-settings', btn.label || 'SETTINGS')} size={62} onClick={() => setMenuModal('settings')}>
                        <Settings className="w-8 h-8 text-[#42dcff] stroke-[2.2] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" />
                      </GDCircleButton>
                    </div>
                  );
                }
                if (btn.id === 'stats') {
                  return (
                    <div key={btn.id} data-editable-id="btn-stats" style={elStyle('btn-stats')}>
                      <GDCircleButton label={elText('btn-stats', btn.label || 'STATS')} size={62} onClick={() => setMenuModal('stats')}>
                        <StatsBarsGlyph />
                      </GDCircleButton>
                    </div>
                  );
                }
                if (btn.id === 'trophies') {
                  return (
                    <div key={btn.id} data-editable-id="btn-trophies" style={elStyle('btn-trophies')}>
                      <GDCircleButton label={elText('btn-trophies', btn.label || 'TROPHÉES')} size={62} onClick={() => setMenuModal('trophies')}>
                        <Trophy className="w-8 h-8 text-[#ffd842] fill-[#ffbd24]/40 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" />
                      </GDCircleButton>
                    </div>
                  );
                }
                if (btn.id === 'levels') {
                  return (
                    <div key={btn.id} data-editable-id="btn-levels" style={elStyle('btn-levels')}>
                      <GDCircleButton label={elText('btn-levels', btn.label || 'NIVEAUX')} size={62} onClick={() => setMenuModal('custom_list')}>
                        <DailyCalendarGlyph />
                      </GDCircleButton>
                    </div>
                  );
                }
                if (btn.id === 'remix') {
                  return (
                    <div key={btn.id} data-editable-id="btn-remix" style={elStyle('btn-remix')}>
                      <GDCircleButton
                        label={elText('btn-remix', btn.label || 'PLUS')}
                        size={62}
                        onClick={() => {
                          const remix: LevelData = {
                            ...structuredClone(activeLevel),
                            id: `custom-${Date.now()}`,
                            title: `${activeLevel.title} (Remix)`,
                            isOfficial: false,
                            number: '★',
                          };
                          setEditorLevel(remix);
                          setScreen('editor');
                        }}
                      >
                        <Plus className="w-9 h-9 text-[#ffd842] stroke-[3.5] drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]" />
                      </GDCircleButton>
                    </div>
                  );
                }
                return null;
              })}
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* PRO 4-TIER CATEGORIZED LEVEL SELECTOR (5 / 3 / 3 / 3)               */}
      {/* =================================================================== */}
      {screen === 'menu' && menuModal === 'levels_select' && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setMenuModal('none');
          }}
          className="safe-pad fixed inset-0 z-40 flex items-center justify-center bg-black/78 backdrop-blur-md p-2.5 sm:p-4"
        >
          <div className="w-full max-w-4xl max-h-[92%] flex flex-col bg-[#0c0820]/96 border-2 border-[#f2c14e]/60 rounded-2xl shadow-[0_0_60px_rgba(148,72,255,0.32)] overflow-hidden">
            {/* Key-Art Atmospheric Banner Header (3rd image) */}
            <div className="relative overflow-hidden border-b border-white/15 shrink-0">
              <img
                src="/assets/sonate-keyart.jpg"
                alt="The Sonate of Geometry Dash"
                className="w-full h-28 sm:h-36 object-cover object-center opacity-85 select-none pointer-events-none"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0c0820] via-[#0c0820]/55 to-[#0c0820]/25" />
              <div className="absolute inset-0 flex flex-wrap items-end justify-between gap-2 px-4 sm:px-6 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <button
                    onClick={() => setMenuModal('none')}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#ffd84a] text-[#110829] font-bold text-xs hover:bg-[#ffe478] active:scale-95 transition-transform shrink-0 shadow-[0_4px_14px_rgba(0,0,0,0.45)]"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    Retour
                  </button>
                  <div className="min-w-0">
                    <h2 className="font-gd text-lg sm:text-2xl text-[#fff5da] truncate leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.95)]">
                      Sélection des Niveaux
                    </h2>
                    <p className="text-[11px] text-[#e6d5b8] drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
                      {completedCount} / {OFFICIAL_LEVELS.length} œuvres maîtrisées
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPracticeMode((v) => !v)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-bold uppercase backdrop-blur-sm transition-colors ${
                      practiceMode
                        ? 'bg-[#1a684f]/90 border-[#5effb3] text-white'
                        : 'bg-[#0c0820]/70 border-white/25 text-[#f0e6d2] hover:bg-white/15'
                    }`}
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Entraînement
                  </button>
                  <button
                    onClick={() => setMenuModal('none')}
                    className="p-1.5 rounded-lg bg-[#0c0820]/70 border border-white/18 text-[#e6d5b8] hover:text-white hover:bg-white/18 backdrop-blur-sm"
                    aria-label="Fermer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* 5 Tier Tabs: Facile (5) · Intermédiaire (3) · Difficile (3) · Extrême (3) · ★ Créé par GVN (1) */}
            <div className="flex items-center gap-2 px-4 sm:px-6 py-2.5 border-b border-white/10 overflow-x-auto shrink-0 bg-black/25">
              {TIER_META.map((t) => {
                const count = effectiveLevels.filter((l) => getLevelTier(l) === t.id).length;
                const active = levelTier === t.id;
                const isGvn = t.id === 'gvn';
                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      audioEngine.playClickSfx();
                      setLevelTier(t.id);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-gd-sub font-bold whitespace-nowrap shrink-0 border transition-all ${
                      active
                        ? isGvn
                          ? 'bg-gradient-to-r from-[#53128f] to-[#a6144c] text-white border-[#ff70b8] shadow-[0_0_20px_rgba(255,79,158,0.45)]'
                          : 'bg-white/14 text-white border-white/60 shadow-[0_0_16px_rgba(120,210,255,0.28)]'
                        : isGvn
                          ? 'bg-fuchsia-950/45 text-fuchsia-200 border-fuchsia-400/40 hover:bg-fuchsia-900/55 hover:text-white'
                          : 'bg-white/5 text-[#aebee0] border-white/10 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: t.accent }} />
                    {t.label}
                    <span className="font-mono-nums text-[11px] opacity-80">· {count}</span>
                  </button>
                );
              })}
            </div>

            {/* Rich Color-Graded Gothic-Anime Level Cards Grid */}
            <div className="p-3 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {tierLevels.map((lvl) => {
                const pal = BIOMES[lvl.initialBiome] ?? BIOMES.cobalt;
                const pct = progress.bestPercent[lvl.id] ?? 0;
                const done = Boolean(progress.completed[lvl.id]);
                const thumbUrl = getSceneArtUrl(pal.sceneArt);
                return (
                  <button
                    key={lvl.id}
                    onClick={() => launchLevel(lvl)}
                    className="group relative flex flex-col justify-between overflow-hidden rounded-xl border text-left transition-transform hover:-translate-y-0.5 active:scale-[0.98] min-h-[146px]"
                    style={{
                      borderColor: done ? '#ffd84a' : `${pal.blockEdge}66`,
                      boxShadow: `0 8px 24px rgba(0,0,0,0.45)`,
                    }}
                  >
                    {/* Tinted full-bleed artwork thumbnail */}
                    <img
                      src={thumbUrl}
                      alt={lvl.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div
                      className="absolute inset-0"
                      style={{
                        backgroundColor: pal.tintHex,
                        mixBlendMode: 'color',
                        opacity: Math.min(0.85, pal.tintAlpha * 1.4),
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#040614]/95 via-[#040614]/55 to-[#040614]/35" />

                    {/* Top badges */}
                    <div className="relative z-10 flex items-center justify-between gap-2 p-3">
                      <span
                        className="px-2 py-0.5 rounded-md font-gd-sub font-bold text-xs text-white border border-white/25 bg-black/55"
                        style={{ color: pal.blockEdge }}
                      >
                        {lvl.number}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <CoinStrip
                          size="xs"
                          coins={[
                            Boolean(progress.coins?.[lvl.id]?.includes(0)),
                            Boolean(progress.coins?.[lvl.id]?.includes(1)),
                            Boolean(progress.coins?.[lvl.id]?.includes(2)),
                          ]}
                        />
                        {done && (
                          <span className="p-1 rounded-md bg-[#ffd84a] text-[#120829]" title="Terminé !">
                            <Crown className="w-3.5 h-3.5 fill-current" />
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Title & Progress Footer */}
                    <div className="relative z-10 p-3 pt-1">
                      <div className="font-gd text-lg text-white leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
                        {lvl.title}
                      </div>
                      <div className="text-[11px] text-white/75 truncate mt-0.5">
                        {lvl.composer} · {lvl.bpm} BPM
                      </div>
                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-black/65 border border-white/15 overflow-hidden">
                          <div
                            className="h-full transition-all duration-300"
                            style={{
                              width: `${pct}%`,
                              backgroundColor: done ? '#ffd84a' : pal.blockEdge,
                            }}
                          />
                        </div>
                        <span className="font-mono-nums text-xs font-bold text-white w-9 text-right">
                          {pct}%
                        </span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* SETTINGS / STATS / TROPHIES MODALS                                  */}
      {/* =================================================================== */}
      {screen === 'menu' && menuModal === 'settings' && (
        <div className="safe-pad fixed inset-0 z-40 flex items-center justify-center bg-black/68 backdrop-blur-md p-3">
          <div className="w-full max-w-md max-h-[92%] overflow-y-auto bg-[#110a2d]/95 border-2 border-[#a86eff]/70 rounded-2xl p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Logo du jeu" className="w-10 h-10 rounded-xl border border-white/25" />
                <h2 className="font-gd text-2xl text-[#f5ecff]">Paramètres</h2>
              </div>
              <button onClick={() => setMenuModal('none')} className="p-1.5 rounded-lg text-[#c5b5eb] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-3 text-sm">
              <PWAInstallButton variant="modal" />
              <button
                onClick={toggleMute}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14"
              >
                <span>Musique & effets sonores</span>
                <span className="font-semibold text-[#ffd84a]">
                  {progress.muted ? 'Coupé' : 'Activé'}
                </span>
              </button>
              <button
                onClick={toggleLandscapeMode}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14"
              >
                <span className="flex items-center gap-2">
                  <RotateCw className="w-4 h-4 text-[#ffd84a]" />
                  Mode paysage forcé (90°)
                </span>
                <span className="font-semibold text-[#ffd84a]">
                  {applyForcedLandscape ? 'Actif' : 'Inactif'}
                </span>
              </button>
              <button
                onClick={() => setPracticeMode((v) => !v)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14"
              >
                <span>Mode Entraînement (repères)</span>
                <span className="font-semibold text-[#5effb3]">
                  {practiceMode ? 'Actif' : 'Inactif'}
                </span>
              </button>
              <button
                onClick={resetAllProgress}
                className="w-full flex items-center justify-between px-4 py-3 rounded-xl bg-red-500/15 hover:bg-red-500/25 text-red-200"
              >
                <span>Réinitialiser les records</span>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {screen === 'menu' && menuModal === 'stats' && (
        <div className="safe-pad fixed inset-0 z-40 flex items-center justify-center bg-black/68 backdrop-blur-md p-3">
          <div className="w-full max-w-md max-h-[92%] overflow-y-auto bg-[#110a2d]/95 border-2 border-[#a86eff]/70 rounded-2xl p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-gd text-2xl text-[#f5ecff]">Statistiques</h2>
              <button onClick={() => setMenuModal('none')} className="p-1.5 rounded-lg text-[#c5b5eb] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3 mb-5 text-center">
              <div className="p-4 rounded-xl bg-white/8">
                <div className="font-mono-nums text-2xl font-bold text-[#ffd84a]">{totalAttempts}</div>
                <div className="text-xs text-[#c5b5eb]">Essais totaux</div>
              </div>
              <div className="p-4 rounded-xl bg-white/8">
                <div className="font-mono-nums text-2xl font-bold text-[#5efce0]">
                  {completedCount} / {effectiveLevels.length}
                </div>
                <div className="text-xs text-[#c5b5eb]">Œuvres terminées</div>
              </div>
            </div>
            <div className="space-y-2 text-xs">
              {effectiveLevels.map((l) => (
                <div key={l.id} className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white/5">
                  <span className="font-medium text-[#f5ecff]">{l.number}. {l.title}</span>
                  <span className="font-mono-nums text-[#ffd84a]">{progress.bestPercent[l.id] ?? 0}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {screen === 'menu' && menuModal === 'trophies' && (
        <div className="safe-pad fixed inset-0 z-40 flex items-center justify-center bg-black/68 backdrop-blur-md p-3">
          <div className="w-full max-w-md max-h-[92%] overflow-y-auto bg-[#110a2d]/95 border-2 border-[#a86eff]/70 rounded-2xl p-4 sm:p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h2 className="font-gd text-2xl text-[#f5ecff]">Trophées</h2>
              <button onClick={() => setMenuModal('none')} className="p-1.5 rounded-lg text-[#c5b5eb] hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2.5">
              {effectiveLevels.map((l) => {
                const done = Boolean(progress.completed[l.id]);
                return (
                  <div
                    key={l.id}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border ${
                      done ? 'bg-[#3b290e]/60 border-[#ffd84a]' : 'bg-white/5 border-white/10 opacity-70'
                    }`}
                  >
                    <Trophy className={`w-5 h-5 ${done ? 'text-[#ffd84a]' : 'text-[#8472ab]'}`} />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-semibold text-[#f5ecff] truncate">{l.title}</div>
                      <div className="text-xs text-[#b8a7e0]">
                        {done ? 'Pianiste vaincu (100%)' : `Record : ${progress.bestPercent[l.id] ?? 0}%`}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* ACTIVE GAME HUD (Classic GD Minimal Top Bar)                        */}
      {/* =================================================================== */}
      {screen === 'playing' && (
        <div
          className="safe-pad fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 sm:gap-4 px-4 sm:px-5 py-2 sm:py-3.5 pointer-events-none"
          style={{ opacity: adminConfig.hudOpacity }}
        >
          {(adminConfig.touch.showLevelTitle || adminConfig.touch.showAttemptCounter) && (
            <div className="hidden sm:flex items-center gap-2 text-xs text-[#f2ecff] whitespace-nowrap shrink-0 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)]">
              {adminConfig.touch.showLevelTitle && (
                <span className="font-gd-sub font-bold text-sm uppercase">{hud.levelTitle}</span>
              )}
              {adminConfig.touch.showLevelTitle && adminConfig.touch.showAttemptCounter && (
                <span className="text-white/40">·</span>
              )}
              {adminConfig.touch.showAttemptCounter && (
                <span className="font-mono-nums text-[#ffd84a]">Essai {hud.attempt}</span>
              )}
            </div>
          )}

          <div className="flex-1 max-w-lg mx-auto flex items-center gap-2.5">
            {adminConfig.touch.showProgressBar && (
              <div className="flex-1 h-3.5 rounded-full bg-[#09041c]/80 border-2 border-white/90 shadow-[0_0_16px_rgba(165,85,255,0.65)] overflow-hidden p-[1.5px]">
                <div
                  className="h-full rounded-full transition-[width] duration-75"
                  style={{
                    width: `${hud.percent}%`,
                    background: `linear-gradient(90deg, ${adminConfig.theme.accentSecondary}, ${adminConfig.theme.hudBarColor})`,
                  }}
                />
              </div>
            )}
            {adminConfig.showPercentHud && (
              <span className="gd-pct-label text-base sm:text-xl w-14 text-left tabular-nums">
                {hud.percent}%
              </span>
            )}
            {adminConfig.touch.showCoinsHud && (
              <div className="flex items-center pl-1 shrink-0">
                <CoinStrip coins={hud.runCoins} size="sm" />
              </div>
            )}
          </div>

          <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
            {hud.practiceMode && (
              <button
                onClick={() => engineRef.current?.placeCheckpoint()}
                title={`Poser un repère (${formatKeyCode(adminConfig.keybindings.checkpoint)})`}
                className="flex items-center gap-1 px-2.5 py-2 rounded-lg bg-black/50 border border-[#56f2a6]/50 text-[#56f2a6] hover:bg-black/75 text-xs font-medium"
              >
                <Flag className="w-3.5 h-3.5" />
                <span className="font-mono-nums">{hud.checkpoints}</span>
              </button>
            )}
            {adminConfig.touch.showMuteBtn && (
              <button
                onClick={toggleMute}
                aria-label="Son"
                className="p-2 rounded-lg bg-black/45 border border-white/15 text-white hover:bg-black/75 transition-colors"
              >
                {hud.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
            )}
            {adminConfig.touch.showRestartBtn && (
              <button
                onClick={() => engineRef.current?.restartFull()}
                title={`Recommencer (${formatKeyCode(adminConfig.keybindings.restart)})`}
                aria-label="Recommencer"
                className="p-2 rounded-lg bg-black/45 border border-white/15 text-white hover:bg-black/75 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            )}
            {hud.fromEditor && editorLevel ? (
              <button
                onClick={() => returnToEditor(editorLevel)}
                className="px-3 py-1.5 rounded-lg bg-[#ffd84a] text-[#110829] text-xs font-bold hover:bg-[#ffe478] transition-colors whitespace-nowrap"
              >
                Éditeur
              </button>
            ) : (
              adminConfig.touch.showPauseBtn && (
                <button
                  onClick={() => engineRef.current?.togglePause()}
                  title={`Pause (${formatKeyCode(adminConfig.keybindings.pause)})`}
                  aria-label="Pause"
                  className="p-2 rounded-lg bg-black/45 border border-white/15 text-white hover:bg-black/75 transition-colors"
                >
                  <Pause className="w-4 h-4" />
                </button>
              )
            )}
          </div>
        </div>
      )}

      {/* Optional Customizable Dedicated On-Screen Jump Button */}
      {screen === 'playing' &&
        hud.phase === 'playing' &&
        (adminConfig.touch.showJumpButton || adminConfig.touch.touchMode === 'button') && (
          <div
            className={`safe-pad fixed bottom-5 z-25 pointer-events-auto flex ${
              adminConfig.touch.jumpButtonSide === 'left'
                ? 'left-5'
                : adminConfig.touch.jumpButtonSide === 'center'
                  ? 'left-1/2 -translate-x-1/2'
                  : 'right-5'
            }`}
          >
            <button
              onPointerDown={(e) => {
                e.stopPropagation();
                engineRef.current?.pressJump();
              }}
              onPointerUp={(e) => {
                e.stopPropagation();
                engineRef.current?.releaseJump();
              }}
              onPointerCancel={() => engineRef.current?.releaseJump()}
              onPointerLeave={() => engineRef.current?.releaseJump()}
              className={`rounded-full font-gd font-black uppercase border-2 shadow-[0_0_28px_rgba(0,0,0,0.65)] active:scale-90 transition-transform select-none ${
                adminConfig.touch.jumpButtonSize === 'sm'
                  ? 'w-14 h-14 text-[10px]'
                  : adminConfig.touch.jumpButtonSize === 'md'
                    ? 'w-20 h-20 text-xs'
                    : 'w-24 h-24 text-sm'
              }`}
              style={{
                background: `radial-gradient(circle at 30% 30%, ${adminConfig.theme.accentColor}, ${adminConfig.theme.accentSecondary})`,
                borderColor: adminConfig.theme.borderColor,
                color: '#110829',
              }}
            >
              {adminConfig.touch.jumpButtonLabel || 'SAUT'}
            </button>
          </div>
        )}

      {screen === 'playing' &&
        adminConfig.touch.showControlsHint &&
        hud.percent < 12 &&
        hud.phase === 'playing' &&
        !hud.cinematic && (
          <div className="fixed bottom-4 left-6 z-20 text-xs text-white/75 drop-shadow-[0_2px_4px_rgba(0,0,0,0.85)] pointer-events-none">
            {adminConfig.touch.customHintText ||
              `${formatKeyCode(adminConfig.keybindings.jump)} / Clic pour sauter${
                hud.practiceMode ? ` · ${formatKeyCode(adminConfig.keybindings.checkpoint)} pour un repère` : ''
              }`}
          </div>
        )}

      {/* =================================================================== */}
      {/* CINEMATIC INTRO & OUTRO OVERLAY (plays cleanly on EVERY level!)     */}
      {/* =================================================================== */}
      {screen === 'playing' && hud.cinematic && (
        <div
          className="fixed inset-0 z-25 pointer-events-none flex flex-col justify-between transition-opacity duration-150"
          style={{ opacity: hud.cinematic.alpha }}
        >
          <div className="w-full h-[11vh] bg-black/85 border-b border-white/12" />
          <div className="flex flex-col items-center justify-center text-center px-4">
            <div
              className="font-gd-sub font-bold text-xs sm:text-sm uppercase tracking-[0.35em] mb-1.5 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]"
              style={{ color: hud.cinematic.accentColor }}
            >
              {hud.cinematic.kind === 'intro' ? `Mouvement ${hud.cinematic.levelNumber}` : 'Final Triomphant'}
            </div>
            <div className="font-gd text-3xl sm:text-5xl md:text-6xl text-white drop-shadow-[0_6px_22px_rgba(0,0,0,0.95)] leading-tight">
              {hud.cinematic.kind === 'intro' ? hud.cinematic.title : 'ŒUVRE MAÎTRISÉE'}
            </div>
            <div className="text-xs sm:text-base text-white/85 tracking-widest uppercase mt-2 font-gd-sub">
              {hud.cinematic.composer}
            </div>
            {hud.cinematic.kind === 'outro' && (
              <div className="mt-4 flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-black/60 border border-amber-300/50">
                <span className="text-[11px] font-gd-sub font-bold uppercase tracking-widest text-amber-200">
                  Pièces
                </span>
                <CoinStrip coins={hud.runCoins} size="md" />
              </div>
            )}
          </div>
          <div className="w-full h-[11vh] bg-black/85 border-t border-white/12" />
        </div>
      )}

      {/* =================================================================== */}
      {/* INTRO: MANGA SPECIAL FOR WINTER WIND / 3D PORTAL FOR ALL OTHERS     */}
      {/* =================================================================== */}
      {screen === 'playing' && introLevel && (
        introLevel.id === 'official-winter-wind' ? (
          <WinterWindMangaIntro onComplete={handleIntroComplete} />
        ) : (
          <PortalIntro3D
            skin={getSkinById(progress.selectedSkin, adminConfig.skinOverrides)}
            levelTitle={introLevel.title}
            levelNumber={introLevel.number}
            composer={introLevel.composer}
            bpm={introLevel.bpm}
            difficulty={introLevel.difficulty}
            accentColor={BIOMES[introLevel.initialBiome]?.blockEdge || adminConfig.theme.accentColor}
            biomeTop={BIOMES[introLevel.initialBiome]?.skyTop || '#070412'}
            biomeBottom={BIOMES[introLevel.initialBiome]?.skyBottom || '#1c0e3e'}
            sceneArtUrl={getSceneArtUrl(BIOMES[introLevel.initialBiome]?.sceneArt ?? 'cobalt')}
            titleTop={adminConfig.titleTop}
            titleMain={adminConfig.titleMain}
            onStartMusic={() => {
              audioEngine.ensureContext();
              audioEngine.startTrack(introLevel.trackId, 0, {
                levelId: introLevel.id,
                fadeInSec: Math.min(
                  0.65,
                  adminConfig.levelMediaMeta?.[introLevel.id]?.fadeInSec ??
                    adminConfig.audioFadeInSec
                ),
                allowLoop: true,
              });
            }}
            onComplete={handleIntroComplete}
          />
        )
      )}


      {/* =================================================================== */}
      {/* PAUSE OVERLAY                                                       */}
      {/* =================================================================== */}
      {screen === 'playing' && hud.phase === 'paused' && (
        <div className="safe-pad fixed inset-0 z-30 flex items-center justify-center bg-black/62 backdrop-blur-sm p-3">
          <div className="w-full max-w-sm max-h-[92%] overflow-y-auto bg-[#110a2d]/95 border-2 border-[#a86eff]/70 rounded-2xl p-4 sm:p-6 text-center shadow-2xl">
            <h2 className="font-gd text-3xl text-[#f5ecff]">PAUSE</h2>
            <p className="text-xs text-[#c7b9eb] mt-1">
              {hud.levelTitle} · {hud.percent} %
            </p>
            <div className="flex flex-col gap-2.5 mt-6">
              <button
                onClick={() => engineRef.current?.togglePause()}
                className="w-full py-3 rounded-xl bg-[#ffd84a] text-[#120829] font-bold text-sm hover:bg-[#ffe478] transition-colors"
              >
                Reprendre
              </button>
              <button
                onClick={() => engineRef.current?.restartFull()}
                className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/16 text-sm font-medium transition-colors"
              >
                Recommencer
              </button>
              <button
                onClick={returnToMenu}
                className="w-full py-2.5 rounded-xl text-[#c7b9eb] hover:text-white text-sm font-medium transition-colors"
              >
                Retour au menu
              </button>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================== */}
      {/* EPIC CINEMATIC OUTRO OVERLAY (plays cleanly on EVERY level!)        */}
      {/* =================================================================== */}
      {screen === 'playing' && victoryStats && (
        <LevelOutroCinematic
          skin={getSkinById(progress.selectedSkin, adminConfig.skinOverrides)}
          levelNumber={activeLevel.number}
          levelTitle={hud.levelTitle || activeLevel.title}
          composer={hud.composer || activeLevel.composer}
          difficulty={activeLevel.difficulty}
          accentColor={BIOMES[activeLevel.initialBiome]?.blockEdge || '#ffdf96'}
          biomeTop={BIOMES[activeLevel.initialBiome]?.skyTop || '#06040a'}
          biomeBottom={BIOMES[activeLevel.initialBiome]?.skyBottom || '#1a0c30'}
          sceneArtUrl={getSceneArtUrl(BIOMES[activeLevel.initialBiome]?.sceneArt ?? 'cobalt')}
          attempts={victoryStats.attempts}
          elapsedSec={victoryStats.elapsedSec}
          coins={hud.runCoins}
          isNewBest={victoryStats.isNewBest}
          hasNextLevel={Boolean((hud.fromEditor && editorLevel) || nextOfficialLevel)}
          nextLevelTitle={
            hud.fromEditor && editorLevel
              ? "Retour à l'éditeur"
              : nextOfficialLevel?.title
          }
          onReplay={() => {
            setVictoryStats(null);
            engineRef.current?.restartFull();
          }}
          onNextLevel={() => {
            setVictoryStats(null);
            if (hud.fromEditor && editorLevel) {
              returnToEditor(editorLevel);
            } else if (nextOfficialLevel) {
              launchLevel(nextOfficialLevel);
            }
          }}
          onMenu={returnToMenu}
        />
      )}

      {/* =================================================================== */}
      {/* FULL LEVEL EDITOR                                                   */}
      {/* =================================================================== */}
      {screen === 'editor' && editorLevel && (
        <LevelEditor
          initialLevel={editorLevel}
          onSave={handleSaveCustomLevel}
          onPlaytest={(lvl, startX) => {
            setEditorLevel(lvl);
            launchLevel(lvl, { fromEditor: true, startX, practice: false });
          }}
          onExit={returnToMenu}
        />
      )}

      {/* =================================================================== */}
      {/* CHARACTER / SKIN SELECTOR MODAL                                     */}
      {/* =================================================================== */}
      {showSkins && (
        <SkinSelector
          selectedSkin={progress.selectedSkin}
          skinOverrides={adminConfig.skinOverrides}
          customSkins={adminConfig.customSkins}
          exclusiveUnlocked={exclusiveUnlocked}
          unlockedSkins={unlockedSkinsMap}
          completedCount={completedCount}
          totalLevels={OFFICIAL_LEVELS.length}
          onSelect={handleSelectSkin}
          onOpenShop={() => {
            setShowSkins(false);
            setShowShop(true);
          }}
          onClose={() => setShowSkins(false)}
        />
      )}

      {showShop && (
        <BoutiqueModal
          unlocked={exclusiveUnlocked}
          unlockedSkins={unlockedSkinsMap}
          equippedSkin={progress.selectedSkin}
          completedCount={completedCount}
          totalLevels={OFFICIAL_LEVELS.length}
          skinOverrides={adminConfig.skinOverrides}
          onEquipSkin={(skinId) => {
            handleSelectSkin(skinId);
            setShowShop(false);
          }}
          onClose={() => setShowShop(false)}
        />
      )}

      {showTutorial && <TutorialModal onClose={() => setShowTutorial(false)} />}

      {showAccountModal && (
        <AccountAdminModal
          sessionUser={sessionUser}
          adminConfig={adminConfig}
          allLevels={effectiveLevels}
          progress={progress}
          initialTab={sessionUser?.isAdmin ? 'skins' : 'account'}
          onAuthChange={(user) => {
            setSessionUser(user);
            if (isOwnerSkinEligible(user)) {
              setProgress((prev) => {
                const next: SavedProgress = {
                  ...prev,
                  exclusiveUnlocked: true,
                  unlockedSkins: {
                    ...(prev.unlockedSkins ?? {}),
                    ...buildAllExclusiveUnlockedMap(),
                  },
                  selectedSkin: prev.selectedSkin,
                };
                saveProgress(next);
                return next;
              });
            }
          }}
          onUpdateConfig={handleUpdateAdminConfig}
          onResetConfig={handleResetAdminConfig}
          onOpenLevelEditor={(lvl) => {
            setEditorTargetIsOfficial(true);
            setEditorLevel(structuredClone(lvl));
            setScreen('editor');
          }}
          onMediaChanged={() => setMediaRevision((r) => r + 1)}
          onClose={() => setShowAccountModal(false)}
        />
      )}

      {/* =================================================================== */}
      {/* CUSTOM LEVELS DRAWER MODAL                                          */}
      {/* =================================================================== */}
      {screen === 'menu' && menuModal === 'custom_list' && (
        <div className="safe-pad fixed inset-0 z-50 flex items-center justify-center bg-black/72 backdrop-blur-md p-3">
          <div className="w-full max-w-lg max-h-[92%] flex flex-col bg-[#110a2d]/95 border-2 border-[#a86eff]/70 rounded-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
              <h2 className="font-gd text-xl text-[#f5ecff]">Niveaux créés</h2>
              <button
                onClick={() => setMenuModal('none')}
                className="p-1.5 rounded-lg text-[#c5b5eb] hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 max-h-[60vh] overflow-y-auto space-y-2.5">
              {customLevels.length === 0 ? (
                <p className="text-sm text-[#b8a7e0] py-6 text-center">
                  Aucun niveau personnalisé pour l’instant. Clique sur EDITOR pour composer ton propre niveau classique.
                </p>
              ) : (
                customLevels.map((lvl) => (
                  <div
                    key={lvl.id}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-white/8 border border-white/10"
                  >
                    <div className="min-w-0">
                      <div className="font-gd-sub text-base font-bold text-[#f5ecff] truncate">
                        {lvl.title}
                      </div>
                      <div className="text-xs text-[#b8a7e0]">
                        {lvl.difficulty} · {lvl.bpm} BPM · {lvl.objects.length} objets
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        onClick={() => launchLevel(lvl)}
                        className="px-3 py-1.5 rounded-md bg-[#ffd84a] text-[#110829] text-xs font-bold hover:bg-[#ffe478]"
                      >
                        Jouer
                      </button>
                      <button
                        onClick={() => {
                          setMenuModal('none');
                          setEditorLevel(lvl);
                          setScreen('editor');
                        }}
                        className="p-1.5 rounded-md bg-white/10 hover:bg-white/20"
                        title="Modifier"
                      >
                        <PenTool className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteCustomLevel(lvl.id)}
                        className="p-1.5 rounded-md bg-white/10 hover:bg-red-500/35 text-red-300"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
            <div className="px-5 py-3.5 border-t border-white/10 flex justify-end">
              <button
                onClick={() => {
                  setMenuModal('none');
                  setEditorLevel(createEmptyCustomLevel('Nouveau Mouvement'));
                  setScreen('editor');
                }}
                className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#ffd84a] text-[#110829] text-xs font-bold hover:bg-[#ffe478]"
              >
                Nouveau niveau
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {sessionUser?.isAdmin && screen === 'menu' && (
        <LiveStyleEditorOverlay
          active={liveEditMode}
          elementStyles={elStyles}
          onToggleActive={() => setLiveEditMode((v) => !v)}
          onUpdateElementStyle={handleUpdateElementStyle}
          onResetAllStyles={handleResetAllElementStyles}
        />
      )}
      {showSplash && screen === 'menu' && (
        <div
          role="button"
          tabIndex={0}
          onClick={dismissSplash}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') dismissSplash();
          }}
          aria-label="Entrer dans le jeu"
          className={`fixed inset-0 z-[100] flex flex-col items-center justify-end bg-[#050308] cursor-pointer overflow-hidden transition-opacity duration-350 ${
            splashFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
          }`}
        >
          <img
            src="/assets/sonate-keyart.jpg"
            alt="The Sonate of Geometry Dash"
            className="splash-ken-burns absolute inset-0 w-full h-full object-cover object-center select-none pointer-events-none"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#06030d]/90 via-transparent to-[#06030d]/35 pointer-events-none" />
          <div className="relative z-10 pb-8 sm:pb-10 flex flex-col items-center gap-2.5">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                audioEngine.playClickSfx();
                dismissSplash();
              }}
              className="px-7 py-2.5 rounded-full bg-gradient-to-r from-[#ffd84a] via-[#ffefb0] to-[#f0a500] text-[#120822] font-gd text-sm sm:text-base tracking-wider shadow-[0_0_28px_rgba(255,212,74,0.65)] hover:scale-105 active:scale-95 transition-transform border border-white/60"
            >
              ENTRER
            </button>
            <span className="text-[11px] font-gd-sub tracking-[0.2em] uppercase text-[#f7e7c4]/80 drop-shadow-[0_2px_6px_rgba(0,0,0,0.95)]">
              Appuie pour continuer
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
