import type { LevelData, SavedProgress, SkinId } from './types';

const PROGRESS_KEY = 'opus_dash_progress_v1';
const CUSTOM_LEVELS_KEY = 'opus_dash_custom_levels_v1';

const DEFAULT_PROGRESS: SavedProgress = {
  bestPercent: {},
  completed: {},
  attempts: {},
  selectedSkin: 'frost',
  muted: false,
  showControlsHint: true,
  exclusiveUnlocked: false,
  unlockedSkins: {},
  coins: {},
};

export function loadProgress(): SavedProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { ...DEFAULT_PROGRESS };
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    const unlockedSkins: Record<string, boolean> = { ...(parsed.unlockedSkins ?? {}) };
    if (parsed.exclusiveUnlocked) unlockedSkins.maestro_sovereign = true;
    return {
      bestPercent: parsed.bestPercent ?? {},
      completed: parsed.completed ?? {},
      attempts: parsed.attempts ?? {},
      selectedSkin: parsed.selectedSkin ?? 'frost',
      muted: parsed.muted ?? false,
      showControlsHint: parsed.showControlsHint ?? true,
      exclusiveUnlocked: Boolean(parsed.exclusiveUnlocked || unlockedSkins.maestro_sovereign),
      unlockedSkins,
      coins: parsed.coins ?? {},
    };
  } catch {
    return { ...DEFAULT_PROGRESS };
  }
}

export function saveProgress(progress: SavedProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // ignore quota errors
  }
}

export function recordAttempt(progress: SavedProgress, levelId: string): SavedProgress {
  const next: SavedProgress = {
    ...progress,
    attempts: {
      ...progress.attempts,
      [levelId]: (progress.attempts[levelId] ?? 0) + 1,
    },
  };
  saveProgress(next);
  return next;
}

export function recordPercent(progress: SavedProgress, levelId: string, percent: number): { progress: SavedProgress; isNewBest: boolean } {
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const prev = progress.bestPercent[levelId] ?? 0;
  const isNewBest = clamped > prev;
  const next: SavedProgress = {
    ...progress,
    bestPercent: {
      ...progress.bestPercent,
      [levelId]: Math.max(prev, clamped),
    },
    completed: {
      ...progress.completed,
      [levelId]: Boolean(progress.completed[levelId] || clamped >= 100),
    },
  };
  saveProgress(next);
  return { progress: next, isNewBest };
}

export function setSelectedSkin(progress: SavedProgress, skin: SkinId): SavedProgress {
  const next = { ...progress, selectedSkin: skin };
  saveProgress(next);
  return next;
}

export function recordLevelCoins(
  progress: SavedProgress,
  levelId: string,
  coinIndices: number[]
): SavedProgress {
  const existing = progress.coins?.[levelId] ?? [];
  const merged = Array.from(new Set([...existing, ...coinIndices.filter((i) => i >= 0 && i <= 2)])).sort();
  if (merged.length === existing.length) return progress;
  const next: SavedProgress = {
    ...progress,
    coins: {
      ...(progress.coins ?? {}),
      [levelId]: merged,
    },
  };
  saveProgress(next);
  return next;
}

export function loadCustomLevels(): LevelData[] {
  try {
    const raw = localStorage.getItem(CUSTOM_LEVELS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomLevels(levels: LevelData[]): void {
  try {
    localStorage.setItem(CUSTOM_LEVELS_KEY, JSON.stringify(levels));
  } catch {
    // ignore quota errors
  }
}

export function upsertCustomLevel(level: LevelData): LevelData[] {
  const list = loadCustomLevels();
  const clean: LevelData = { ...level, isOfficial: false, updatedAt: Date.now() };
  const idx = list.findIndex((l) => l.id === clean.id);
  if (idx >= 0) {
    list[idx] = clean;
  } else {
    list.unshift(clean);
  }
  saveCustomLevels(list);
  return list;
}

export function deleteCustomLevel(levelId: string): LevelData[] {
  const next = loadCustomLevels().filter((l) => l.id !== levelId);
  saveCustomLevels(next);
  return next;
}
