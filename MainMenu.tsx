import type { GameScreen } from '../types/game';
import HeartDisplay from './HeartDisplay';

interface MainMenuProps {
  hearts: number;
  onNavigate: (screen: GameScreen) => void;
}

export default function MainMenu({ hearts, onNavigate }: MainMenuProps) {
  return (
    <div className="flex flex-col h-full bg-gradient-to-b from-bg-900 via-bg-950 to-bg-900 px-8 py-10">
      <div className="flex-1 flex flex-col items-center justify-center text-center gap-2">
        <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-accent-light to-accent-dim flex items-center justify-center text-4xl mb-4 shadow-lg shadow-accent/20">
          🕵️‍♀️
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white">MOM AI</h1>
        <p className="text-accent-light font-semibold text-sm tracking-wide uppercase">
          The Excuse Trap
        </p>
        <p className="text-gray-400 text-sm mt-3 italic">"Can you survive Mom?"</p>

        <div className="mt-6">
          <HeartDisplay hearts={hearts} size="lg" />
        </div>
      </div>

      <div className="flex flex-col gap-3 w-full">
        <button
          onClick={() => onNavigate('levels')}
          className="w-full py-3.5 rounded-2xl bg-accent text-white font-semibold text-[15px] shadow-lg shadow-accent/25 active:scale-[0.98] transition-transform"
        >
          START GAME
        </button>
        <button
          onClick={() => onNavigate('levels')}
          className="w-full py-3.5 rounded-2xl bg-bg-800 text-gray-200 font-semibold text-[15px] border border-bg-700 active:scale-[0.98] transition-transform"
        >
          LEVELS
        </button>
        <button
          onClick={() => onNavigate('how-to-play')}
          className="w-full py-3.5 rounded-2xl bg-bg-800 text-gray-200 font-semibold text-[15px] border border-bg-700 active:scale-[0.98] transition-transform"
        >
          HOW TO PLAY
        </button>
        <button
          onClick={() => onNavigate('settings')}
          className="w-full py-3.5 rounded-2xl bg-bg-800 text-gray-200 font-semibold text-[15px] border border-bg-700 active:scale-[0.98] transition-transform"
        >
          SETTINGS
        </button>
      </div>

      <p className="text-center text-[11px] text-gray-600 mt-6">Created by Yashraj Jadhav</p>
    </div>
  );
}
