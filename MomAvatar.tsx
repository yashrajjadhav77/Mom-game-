import type { MomEmotion } from '../types/game';

interface MomAvatarProps {
  emotion?: MomEmotion;
  online?: boolean;
  size?: 'sm' | 'md' | 'lg';
}

const emotionEmoji: Record<MomEmotion, string> = {
  curious: '🤔',
  suspicious: '🧐',
  calm: '🙂',
  disappointed: '😞',
  angry: '😠',
  relieved: '😌',
  amused: '😏',
};

export default function MomAvatar({ emotion = 'calm', online = true, size = 'md' }: MomAvatarProps) {
  const dims = size === 'sm' ? 'w-8 h-8 text-base' : size === 'lg' ? 'w-16 h-16 text-3xl' : 'w-10 h-10 text-lg';
  return (
    <div className="relative shrink-0">
      <div
        className={`${dims} rounded-full bg-gradient-to-br from-accent-light to-accent-dim flex items-center justify-center select-none`}
      >
        <span aria-hidden>{emotionEmoji[emotion]}</span>
      </div>
      {online && (
        <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-success ring-2 ring-bg-900" />
      )}
    </div>
  );
}
