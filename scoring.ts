import type { ActiveRunState } from '../types/game';

// ---------------------------------------------------------------------------
// Score is computed at level-complete time from the run's stats. Lying isn't
// automatically rewarded: the biggest levers are hearts kept and how well
// suspicion was managed (staying low is worth more than spiking then
// recovering), plus a streak bonus for consistent, non-suspicious turns.
// ---------------------------------------------------------------------------

export function computeScore(run: ActiveRunState): number {
  const heartsComponent = run.hearts * 200; // up to 600
  const suspicionComponent = Math.round((100 - run.suspicion) * 4); // up to 400
  const streakComponent = run.stats.bestStreak * 30;
  const turnEfficiency = Math.max(0, 50 - run.stats.turns) * 2; // reward not stalling
  const contradictionPenalty = run.stats.contradictions * 75;

  const raw =
    heartsComponent +
    suspicionComponent +
    streakComponent +
    turnEfficiency -
    contradictionPenalty;

  return Math.max(0, Math.round(raw));
}
