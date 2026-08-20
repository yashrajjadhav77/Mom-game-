import type { MomEmotion } from '../types/game';
import MomAvatar from './MomAvatar';
import HeartDisplay from './HeartDisplay';
import SuspicionMeter from './SuspicionMeter';

interface ChatHeaderProps {
  levelId: number;
  totalLevels: number;
  title: string;
  emotion: MomEmotion;
  isTyping: boolean;
  hearts: number;
  suspicion: number;
  onBack: () => void;
}

const emotionLabel: Record<MomEmotion, string> = {
  curious: 'curious',
  suspicious: 'suspicious...',
  calm: 'online',
  disappointed: 'disappointed',
  angry: 'upset',
  relieved: 'relieved',
  amused: 'amused',
};

export default function ChatHeader({
  levelId,
  totalLevels,
  title,
  emotion,
  isTyping,
  hearts,
  suspicion,
  onBack,
}: ChatHeaderProps) {
  return (
    <div className="sticky top-0 z-10 bg-bg-900/95 backdrop-blur border-b border-bg-700">
      <div className="flex items-center gap-3 px-3 pt-3 pb-2">
        <button
          onClick={onBack}
          className="text-gray-400 hover:text-white p-1 -ml-1 rounded-full active:bg-bg-800 transition-colors"
          aria-label="Back to levels"
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M15 18l-6-6 6-6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <MomAvatar emotion={emotion} size="sm" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-white truncate">Mom</div>
          <div className="text-[11px] text-gray-400 truncate">
            {isTyping ? (
              <span className="text-accent-light">typing...</span>
            ) : (
              emotionLabel[emotion]
            )}
          </div>
        </div>
        <HeartDisplay hearts={hearts} size="sm" />
      </div>
      <div className="px-3 pb-2 flex items-center gap-3">
        <span className="text-[10px] uppercase tracking-wide text-gray-500 whitespace-nowrap">
          Lvl {levelId}/{totalLevels} · {title}
        </span>
        <div className="flex-1">
          <SuspicionMeter suspicion={suspicion} />
        </div>
      </div>
    </div>
  );
}
