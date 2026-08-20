import type { ActiveRunState } from '../types/game';

interface GameOverScreenProps {
  run: ActiveRunState;
  canRetry: boolean;
  onTryAgain: () => void;
  onBackToLevels: () => void;
}

export default function GameOverScreen({ run, canRetry, onTryAgain, onBackToLevels }: GameOverScreenProps) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-danger/10 via-bg-950 to-bg-900 px-8 py-10 items-center justify-center text-center">
      <div className="text-6xl mb-4 animate-shake">💀</div>
      <h1 className="text-2xl font-extrabold text-danger mb-1">CAUGHT!</h1>
      <p className="text-gray-400 text-sm mb-6">Mom figured it out.</p>

      <div className="w-full bg-bg-800 border border-bg-700 rounded-2xl p-5 flex flex-col gap-3 mb-8">
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Hearts</span>
          <span className="text-danger font-semibold text-sm">0/3</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Level</span>
          <span className="text-white font-semibold text-sm">{run.level.title} — Failed</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-gray-400 text-sm">Turns Survived</span>
          <span className="text-white font-semibold text-sm">{run.stats.turns}</span>
        </div>
      </div>

      {!canRetry && (
        <p className="text-amber-400/90 text-xs mb-4 -mt-4">
          All hearts used up. Come back after they regenerate (up to 30 min each).
        </p>
      )}

      <div className="flex flex-col gap-3 w-full">
        <button
          onClick={onTryAgain}
          disabled={!canRetry}
          className="w-full py-3.5 rounded-2xl bg-accent text-white font-semibold text-[15px] shadow-lg shadow-accent/25 active:scale-[0.98] transition-transform disabled:opacity-40 disabled:active:scale-100"
        >
          TRY AGAIN
        </button>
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
