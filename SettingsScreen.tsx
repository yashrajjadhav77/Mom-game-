import type { Difficulty, GameSettings } from '../types/game';

interface SettingsScreenProps {
  settings: GameSettings;
  onBack: () => void;
  onChange: (partial: Partial<GameSettings>) => void;
}

const difficulties: { value: Difficulty; label: string; desc: string }[] = [
  { value: 'EASY', label: 'Easy', desc: 'Mom remembers basic information.' },
  { value: 'NORMAL', label: 'Normal', desc: 'Mom catches simple contradictions.' },
  { value: 'HARD', label: 'Hard', desc: 'Mom connects distant statements.' },
  { value: 'NIGHTMARE', label: 'Nightmare', desc: 'Mom actively hunts inconsistencies.' },
];

export default function SettingsScreen({ settings, onBack, onChange }: SettingsScreenProps) {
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
        <h2 className="text-lg font-bold text-white">Settings</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-6">
        <div>
          <h3 className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold mb-2">
            Difficulty
          </h3>
          <div className="flex flex-col gap-2">
            {difficulties.map((d) => {
              const active = settings.difficulty === d.value;
              return (
                <button
                  key={d.value}
                  onClick={() => onChange({ difficulty: d.value })}
                  className={`text-left rounded-xl p-3.5 border transition-colors ${
                    active
                      ? 'bg-accent/15 border-accent'
                      : 'bg-bg-800 border-bg-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`font-semibold text-sm ${active ? 'text-accent-light' : 'text-gray-200'}`}>
                      {d.label}
                    </span>
                    {active && <span className="text-accent-light text-xs">✓ Selected</span>}
                  </div>
                  <p className="text-gray-400 text-xs mt-0.5">{d.desc}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold mb-2">
            Audio
          </h3>
          <button
            onClick={() => onChange({ soundEnabled: !settings.soundEnabled })}
            className="w-full flex items-center justify-between bg-bg-800 border border-bg-700 rounded-xl p-3.5"
          >
            <span className="text-gray-200 text-sm font-medium">Sound Effects</span>
            <span
              className={`w-11 h-6 rounded-full relative transition-colors ${
                settings.soundEnabled ? 'bg-accent' : 'bg-bg-700'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>
        </div>

        <div>
          <h3 className="text-[11px] uppercase tracking-wide text-gray-500 font-semibold mb-2">
            Accessibility
          </h3>
          <button
            onClick={() => onChange({ reducedMotion: !settings.reducedMotion })}
            className="w-full flex items-center justify-between bg-bg-800 border border-bg-700 rounded-xl p-3.5"
          >
            <span className="text-gray-200 text-sm font-medium">Reduced Motion</span>
            <span
              className={`w-11 h-6 rounded-full relative transition-colors ${
                settings.reducedMotion ? 'bg-accent' : 'bg-bg-700'
              }`}
            >
              <span
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  settings.reducedMotion ? 'translate-x-5' : 'translate-x-0.5'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
