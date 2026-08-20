interface SuspicionMeterProps {
  suspicion: number; // 0-100
}

function getColor(suspicion: number): string {
  if (suspicion >= 70) return '#ff4757';
  if (suspicion >= 40) return '#ffb020';
  return '#2ed573';
}

function getLabel(suspicion: number): string {
  if (suspicion >= 80) return 'Investigation Mode';
  if (suspicion >= 60) return 'Highly Suspicious';
  if (suspicion >= 35) return 'Suspicious';
  if (suspicion >= 15) return 'Slightly Unsure';
  return 'Calm';
}

export default function SuspicionMeter({ suspicion }: SuspicionMeterProps) {
  const clamped = Math.max(0, Math.min(100, suspicion));
  const color = getColor(clamped);

  return (
    <div className="flex flex-col gap-1 w-full">
      <div className="flex items-center justify-between text-[10px] uppercase tracking-wide text-gray-400">
        <span>Suspicion</span>
        <span style={{ color }} className="font-semibold">
          {getLabel(clamped)}
        </span>
      </div>
      <div className="h-1.5 w-full rounded-full bg-bg-800 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{ width: `${clamped}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
