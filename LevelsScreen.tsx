import { LEVELS } from '../game/levels';
import type { LevelDefinition, SaveData } from '../types/game';

interface LevelsScreenProps {
  save: SaveData;
  onBack: () => void;
  onSelectLevel: (level: LevelDefinition) => void;
}

export default function LevelsScreen({ save, onBack, onSelectLevel }: LevelsScreenProps) {
  return (
    <div className="flex flex-col h-full bg-bg-900">
      <div className="flex items-center gap-3 px-4 pt-4 pb-3 border-b border-bg-700">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-white p-1 -ml-1 rounded-full active:bg-bg-800"
          aria-label="Back"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h2 className="text-lg font-bold text-white">Levels</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {LEVELS.map((level) => {
          const progress = save.levels[level.id];
          const unlocked = progress?.unlocked ?? level.unlockRequirement === 0;
          const completed = progress?.completed ?? false;

          return (
            <button
              key={level.id}
              disabled={!unlocked}
              onClick={() => unlocked && onSelectLevel(level)}
              className={`text-left rounded-2xl p-4 border transition-transform active:scale-[0.98] ${
                unlocked
                  ? 'bg-bg-800 border-bg-700 hover:border-accent-dim'
                  : 'bg-bg-800/40 border-bg-700/40 opacity-50'
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <span className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold">
                  Level {level.id}
                </span>
                {completed && (
                  <span className="text-[11px] text-success font-semibold flex items-center gap-1">
                    ✓ Best: {progress.bestScore}
                  </span>
                )}
                {!unlocked && <span className="text-gray-500">🔒</span>}
              </div>
              <h3 className="text-white font-bold text-[15px]">{level.title}</h3>
              <p className="text-gray-400 text-[13px] mt-0.5">{level.subtitle}</p>
            </button>
          );
        })}
      </div>
    </div>
  );
}
