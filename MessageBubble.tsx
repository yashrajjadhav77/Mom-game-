import type { ChatMessage } from '../types/game';

interface MessageBubbleProps {
  message: ChatMessage;
  momName?: string;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  const hours = d.getHours();
  const minutes = d.getMinutes().toString().padStart(2, '0');
  const period = hours >= 12 ? 'PM' : 'AM';
  const h12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${h12}:${minutes} ${period}`;
}

/** Detects a "Speaker: text" prefix (used in multi-character Level 7) and splits it out. */
function splitSpeaker(text: string): { speaker: string | null; body: string } {
  const match = text.match(/^([A-Za-z][A-Za-z\s.]{0,12}):\s*(.+)$/s);
  if (match && ['Mom', 'Dad', 'Teacher'].includes(match[1].trim())) {
    return { speaker: match[1].trim(), body: match[2].trim() };
  }
  return { speaker: null, body: text };
}

const speakerColor: Record<string, string> = {
  Mom: 'text-accent-light',
  Dad: 'text-emerald-400',
  Teacher: 'text-amber-400',
};

export default function MessageBubble({ message }: MessageBubbleProps) {
  if (message.sender === 'system') {
    return (
      <div className="flex justify-center my-2 animate-fade-up">
        <span className="text-[11px] text-gray-500 bg-bg-800/60 px-3 py-1 rounded-full">
          {message.text}
        </span>
      </div>
    );
  }

  const isPlayer = message.sender === 'player';
  const { speaker, body } = isPlayer ? { speaker: null, body: message.text } : splitSpeaker(message.text);

  return (
    <div
      className={`flex ${isPlayer ? 'justify-end' : 'justify-start'} mb-2 animate-bubble-in`}
    >
      <div
        className={`max-w-[78%] px-3.5 py-2.5 rounded-2xl text-[15px] leading-snug shadow-sm ${
          isPlayer
            ? 'bg-accent text-white rounded-br-md'
            : 'bg-bubble-mom text-gray-100 rounded-bl-md'
        }`}
      >
        {speaker && (
          <div className={`text-[11px] font-semibold mb-0.5 ${speakerColor[speaker] ?? 'text-accent-light'}`}>
            {speaker}
          </div>
        )}
        <div className="whitespace-pre-wrap break-words">{body}</div>
        <div
          className={`text-[10px] mt-1 text-right ${
            isPlayer ? 'text-white/60' : 'text-gray-500'
          }`}
        >
          {formatTime(message.timestamp)}
        </div>
      </div>
    </div>
  );
}
