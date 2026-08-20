import { useEffect, useRef } from 'react';
import type { ActiveRunState } from '../types/game';
import { LEVELS } from '../game/levels';
import ChatHeader from './ChatHeader';
import ChatInput from './ChatInput';
import MessageBubble from './MessageBubble';
import TypingIndicator from './TypingIndicator';
import WarningBanner from './WarningBanner';

interface ChatScreenProps {
  run: ActiveRunState;
  aiThinking: boolean;
  aiError: string | null;
  lastWarning: string | null;
  onSend: (text: string) => void;
  onBack: () => void;
  onDismissError: () => void;
}

export default function ChatScreen({
  run,
  aiThinking,
  aiError,
  lastWarning,
  onSend,
  onBack,
  onDismissError,
}: ChatScreenProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
  }, [run.messages.length, aiThinking, lastWarning]);

  return (
    <div className="flex flex-col h-full bg-bg-900">
      <ChatHeader
        levelId={run.level.id}
        totalLevels={LEVELS.length}
        title={run.level.title}
        emotion={run.emotion}
        isTyping={aiThinking}
        hearts={run.hearts}
        suspicion={run.suspicion}
        onBack={onBack}
      />

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-3 py-3">
        {run.stats.turns === 0 && (
          <div className="mb-3 px-3 py-2.5 rounded-xl bg-bg-800/70 border border-bg-700 text-[13px] text-gray-400 animate-fade-up">
            {run.level.briefing}
          </div>
        )}

        {run.messages.map((m) => (
          <MessageBubble key={m.id} message={m} />
        ))}

        {lastWarning && <WarningBanner text={lastWarning} />}

        {aiThinking && !lastWarning && <TypingIndicator />}

        {aiError && (
          <div className="flex justify-center my-2 animate-fade-up">
            <div className="bg-danger/10 border border-danger/30 text-danger text-xs px-3 py-2 rounded-lg max-w-[85%] text-center">
              {aiError}
              <button onClick={onDismissError} className="block mx-auto mt-1 underline text-gray-400">
                dismiss
              </button>
            </div>
          </div>
        )}
      </div>

      <ChatInput onSend={onSend} disabled={aiThinking || run.ended !== null} />
    </div>
  );
}
