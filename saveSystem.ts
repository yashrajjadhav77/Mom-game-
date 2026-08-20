import type { SaveData, LevelProgress, GameSettings } from '../types/game';
import { LEVELS } from './levels';

// ---------------------------------------------------------------------------
// Save system. Everything goes through this module's functions rather than
// touching localStorage directly elsewhere, so swapping to a real backend/DB
// later just means rewriting the bodies of these functions (same signatures).
// ---------------------------------------------------------------------------

const SAVE_KEY = 'mom-ai-excuse-trap:save:v1';
const MAX_HEARTS = 3;
const HEART_REGEN_MS = 30 * 60 * 1000; // 30 minutes

function defaultLevelProgress(): Record<number, LevelProgress> {
  const record: Record<number, LevelProgress> = {};
  for (const level of LEVELS) {
    record[level.id] = {
      levelId: level.id,
      unlocked: level.unlockRequirement === 0,
      completed: false,
      bestScore: 0,
      bestHeartsRemaining: 0,
    };
  }
  return record;
}

function defaultSettings(): GameSettings {
  return {
    difficulty: 'NORMAL',
    soundEnabled: true,
    reducedMotion: false,
  };
}

export function createDefaultSave(): SaveData {
  return {
    version: 1,
    levels: defaultLevelProgress(),
    highestLevelUnlocked: 1,
    settings: defaultSettings(),
    hearts: MAX_HEARTS,
    heartRegenStartedAt: null,
    createdAt: Date.now(),
  };
}

export function loadSave(): SaveData {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return createDefaultSave();
    const parsed = JSON.parse(raw) as SaveData;
    if (parsed.version !== 1) return createDefaultSave();
    // Backfill any newly-added levels that weren't in an older save.
    for (const level of LEVELS) {
      if (!parsed.levels[level.id]) {
        parsed.levels[level.id] = {
          levelId: level.id,
          unlocked: level.unlockRequirement === 0,
          completed: false,
          bestScore: 0,
          bestHeartsRemaining: 0,
        };
      }
    }
    return parsed;
  } catch {
    return createDefaultSave();
  }
}

export function persistSave(save: SaveData): void {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(save));
  } catch {
    // Storage unavailable (private browsing, quota, etc.) — fail silently,
    // game remains playable for the session.
  }
}

/** Applies heart regeneration based on real elapsed time. Call on load/focus. */
export function applyHeartRegen(save: SaveData): SaveData {
  if (save.hearts >= MAX_HEARTS || save.heartRegenStartedAt === null) {
    return save;
  }
  const elapsed = Date.now() - save.heartRegenStartedAt;
  const heartsGained = Math.floor(elapsed / HEART_REGEN_MS);
  if (heartsGained <= 0) return save;

  const newHearts = Math.min(MAX_HEARTS, save.hearts + heartsGained);
  const stillRegenerating = newHearts < MAX_HEARTS;
  const remainder = elapsed % HEART_REGEN_MS;

  return {
    ...save,
    hearts: newHearts,
    heartRegenStartedAt: stillRegenerating ? Date.now() - remainder : null,
  };
}

export function msUntilNextHeart(save: SaveData): number | null {
  if (save.hearts >= MAX_HEARTS || save.heartRegenStartedAt === null) return null;
  const elapsed = Date.now() - save.heartRegenStartedAt;
  return Math.max(0, HEART_REGEN_MS - (elapsed % HEART_REGEN_MS));
}

export function loseHeart(save: SaveData): SaveData {
  const newHearts = Math.max(0, save.hearts - 1);
  return {
    ...save,
    hearts: newHearts,
    heartRegenStartedAt: save.heartRegenStartedAt ?? Date.now(),
  };
}

export function completeLevel(
  save: SaveData,
  levelId: number,
  score: number,
  heartsRemaining: number
): SaveData {
  const existing = save.levels[levelId];
  const updatedLevel: LevelProgress = {
    ...existing,
    completed: true,
    bestScore: Math.max(existing?.bestScore ?? 0, score),
    bestHeartsRemaining: Math.max(existing?.bestHeartsRemaining ?? 0, heartsRemaining),
  };

  const nextLevelId = levelId + 1;
  const nextLevel = save.levels[nextLevelId];
  const updatedLevels = { ...save.levels, [levelId]: updatedLevel };
  if (nextLevel) {
    updatedLevels[nextLevelId] = { ...nextLevel, unlocked: true };
  }

  return {
    ...save,
    levels: updatedLevels,
    highestLevelUnlocked: Math.max(save.highestLevelUnlocked, nextLevelId),
  };
}

export function updateSettings(save: SaveData, settings: Partial<GameSettings>): SaveData {
  return { ...save, settings: { ...save.settings, ...settings } };
}

export const MAX_HEARTS_CONST = MAX_HEARTS;
export const HEART_REGEN_MS_CONST = HEART_REGEN_MS;
