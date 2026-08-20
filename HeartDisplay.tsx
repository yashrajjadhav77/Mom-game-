interface HeartDisplayProps {
  hearts: number;
  max?: number;
  size?: 'sm' | 'md' | 'lg';
}

export default function HeartDisplay({ hearts, max = 3, size = 'md' }: HeartDisplayProps) {
  const sizeClass = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-3xl' : 'text-xl';
  return (
    <div className={`flex items-center gap-0.5 ${sizeClass}`} aria-label={`${hearts} of ${max} hearts`}>
      {Array.from({ length: max }).map((_, i) => (
        <span key={i} className="select-none" aria-hidden>
          {i < hearts ? (
            <span className="text-heart drop-shadow-[0_0_6px_rgba(255,77,109,0.5)]">❤️</span>
          ) : (
            <span className="opacity-25 grayscale">🤍</span>
          )}
        </span>
      ))}
    </div>
  );
}
