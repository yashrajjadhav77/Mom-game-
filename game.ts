// ---------------------------------------------------------------------------
// Core game types shared across the frontend (and mirrored loosely by the
// backend AI route). Keep this the single source of truth for game state
// shape so new levels/features stay consistent.
// ---------------------------------------------------------------------------

export type Difficulty = 'EASY' | 'NORMAL' | 'HARD' | 'NIGHTMARE';

export type MomEmotion =
  | 'curious'
  | 'suspicious'
  | 'calm'
  | 'disappointed'
  | 'angry'
  | 'relieved'
  | 'amused';

export type Sender = 'mom' | 'player' | 'system';

export interface ChatMessage {
  id: string;
  sender: Sender;
  text: string;
  timestamp: number; // epoch ms
  /** Set briefly on the newest mom message so it can type-animate once. */
  isNew?: boolean;
}

/** A fact the AI decided is worth remembering and later cross-checking. */
export interface KnownFact {
  id: string;
  fact: string;
  turnIntroduced: number;
}

export interface LevelDefinition {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  /** Mom's first message when the level starts. */
  openingLine: string;
  /** Short scenario briefing shown to the player before they start typing. */
  briefing: string;
  /** High-level objective the AI is told to pursue/track. */
  objective: string;
  /** Extra characters present for this level (e.g. Level 7 has Dad + Teacher). */
  extraParticipants?: string[];
  unlockRequirement: number; // level id that must be completed first (0 = always unlocked)
}

export interface LevelProgress {
  levelId: number;
  unlocked: boolean;
  completed: boolean;
  bestScore: number;
  bestHeartsRemaining: number;
}

export interface GameSettings {
  difficulty: Difficulty;
  soundEnabled: boolean;
  reducedMotion: boolean;
}

export interface SaveData {
  version: 1;
  levels: Record<number, LevelProgress>;
  highestLevelUnlocked: number;
  settings: GameSettings;
  hearts: number;
  heartRegenStartedAt: number | null; // epoch ms; null when hearts are full
  createdAt: number;
}

/** Structured response the AI backend must return for every Mom turn. */
export interface MomAIResponse {
  message: string;
  suspicionChange: number; // can be negative (player calmed her down)
  heartLost: boolean;
  reason: string;
  newFact: string | null;
  emotion: MomEmotion;
  objectiveProgressed: boolean;
  levelComplete: boolean;
  isTyping?: boolean;
}

export type GameScreen =
  | 'main-menu'
  | 'levels'
  | 'how-to-play'
  | 'settings'
  | 'chat'
  | 'level-complete'
  | 'game-over';

export interface RunStats {
  startedAt: number;
  turns: number;
  contradictions: number;
  bestStreak: number;
  currentStreak: number; // consecutive turns without suspicion rising
}

export interface ActiveRunState {
  level: LevelDefinition;
  messages: ChatMessage[];
  facts: KnownFact[];
  suspicion: number; // 0-100
  hearts: number;
  difficulty: Difficulty;
  stats: RunStats;
  objectiveProgressed: boolean;
  emotion: MomEmotion;
  ended: 'won' | 'lost' | null;
}
