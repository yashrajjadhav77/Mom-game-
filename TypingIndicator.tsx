export default function TypingIndicator() {
  return (
    <div className="flex justify-start mb-2 animate-fade-up">
      <div className="bg-bubble-mom rounded-2xl rounded-bl-md px-4 py-3 flex items-center gap-1">
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-typing-dot-1" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-typing-dot-2" />
        <span className="w-1.5 h-1.5 rounded-full bg-gray-400 animate-typing-dot-3" />
      </div>
    </div>
  );
}
