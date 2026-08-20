interface WarningBannerProps {
  text: string;
}

export default function WarningBanner({ text }: WarningBannerProps) {
  return (
    <div className="flex justify-center my-2">
      <div className="bg-danger/15 border border-danger/40 text-danger text-sm font-medium px-4 py-2 rounded-xl animate-warning-pulse animate-shake">
        {text}
      </div>
    </div>
  );
}
