interface HowToPlayScreenProps {
  onBack: () => void;
}

const rules = [
  {
    icon: '❤️',
    title: '3 Hearts',
    body: 'You start each level with 3 hearts. Lose them all and Mom catches you — game over.',
  },
  {
    icon: '💬',
    title: 'Real Conversation',
    body: "Type your own responses. There's no multiple choice — talk your way out of it however you want: truth, excuses, lies, negotiation, distraction.",
  },
  {
    icon: '🧠',
    title: 'Mom Remembers',
    body: 'Mom remembers what you say. If you contradict yourself later, she will notice — and suspicion rises.',
  },
  {
    icon: '📈',
    title: 'Suspicion',
    body: 'A hidden meter tracks how much Mom believes you. High suspicion triggers Investigation Mode — sharper, more connected questions.',
  },
  {
    icon: '⚠️',
    title: 'Heart Loss',
    body: "Hearts are only lost for real reasons — a major contradiction, an impossible excuse, or getting caught lying. You'll always get a warning first.",
  },
  {
    icon: '⏳',
    title: 'Regeneration',
    body: 'Lost a heart? It regenerates after 30 real-world minutes, up to a max of 3.',
  },
  {
    icon: '🏆',
    title: 'Scoring',
    body: "Score rewards consistency and low suspicion — not just lying well. A clever, truthful explanation can score higher than a lie.",
  },
];

export default function HowToPlayScreen({ onBack }: HowToPlayScreenProps) {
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
        <h2 className="text-lg font-bold text-white">How To Play</h2>
      </div>

      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        <p className="text-gray-400 text-sm mb-1">
          It looks like a chat app. It's actually an interrogation. Survive it.
        </p>
        {rules.map((r) => (
          <div key={r.title} className="bg-bg-800 border border-bg-700 rounded-2xl p-4 flex gap-3">
            <span className="text-2xl shrink-0">{r.icon}</span>
            <div>
              <h3 className="text-white font-semibold text-sm mb-0.5">{r.title}</h3>
              <p className="text-gray-400 text-[13px] leading-relaxed">{r.body}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
