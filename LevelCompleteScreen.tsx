import type { ActiveRunState } from '../types/game';
import HeartDisplay from './HeartDisplay';
import { LEVELS } from '../game/levels';

interface LevelCompleteScreenProps {
  run: ActiveRunState;
  score: number;
  onNextLevel: () => void;
  onBackToLevels: () => void;
}

export default function LevelCompleteScreen({
  run,
  score,
  onNextLevel,
  onBackToLevels,
}: LevelCompleteScreenProps) {
  const hasNext = LEVELS.some((l) => l.id === run.level.id + 1);

  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-success/10 via-bg-950 to-bg-900 px-8 py-10 items-center justify-center text-center">
      <div className="text-6xl mb-4 animate-fade-up">🎉</div>
      <h1 className="text-2xl font-extrabold text-white mb-1 animate-fade-up">LEVEL COMPLETE!</h1>
      <p className="text-gray-400 text-sm mb-6">You survived "{run.level.title}"</p>

      <div className="w-full bg-bg-800 border border-bg-700 rounded-2xl p-5 flex flex-col gap-3 mb-8">
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Hearts Remaining</span>
          <HeartDisplay hearts={run.hearts} size="sm" />
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Suspicion Level</span>
          <span className="text-white font-semibold text-sm">{Math.round(run.suspicion)}/100</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Best Streak</span>
          <span className="text-white font-semibold text-sm">{run.stats.bestStreak} turns</span>
        </div>
        <div className="h-px bg-bg-700 my-1" />
        <div className="flex items-center justify-between">
          <span className="text-gray-200 font-semibold text-sm">Conversation Score</span>
          <span className="text-success font-extrabold text-lg">{score}</span>
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full">
        {hasNext ? (
          <button
            onClick={onNextLevel}
            className="w-full py-3.5 rounded-2xl bg-accent text-white font-semibold text-[15px] shadow-lg shadow-accent/25 active:scale-[0.98] transition-transform"
          >
            NEXT LEVEL
          </button>
        ) : (
          <div className="text-accent-light text-sm font-semibold">
            🏆 You've completed every level!
          </div>
        )}
        <button
          onClick={onBackToLevels}
          className="w-full py-3.5 rounded-2xl bg-bg-800 text-gray-200 font-semibold text-[15px] border border-bg-700 active:scale-[0.98] transition-transform"
        >
          BACK TO LEVELS
        </button>
      </div>
    </div>
  );
}
