interface NoticeTickerProps {
  text: string;
  visible: boolean;
}

export function NoticeTicker({ text, visible }: NoticeTickerProps) {
  const cleanText = text.trim();
  if (!visible || !cleanText) return null;

  return (
    <div
      role="region"
      aria-label="Site announcement"
      className="notice-ticker w-full overflow-hidden border-b border-amber-300/60 no-print shrink-0"
      style={{
        background: 'linear-gradient(90deg, #fef3c7 0%, #fde68a 50%, #fef3c7 100%)',
        color: '#78350f',
      }}
    >
      <div className="notice-ticker-track py-1.5 sm:py-2 text-xs sm:text-[13px] font-bold tracking-tight whitespace-nowrap flex items-center">
        <span className="inline-block pr-16">{cleanText}</span>
        <span className="inline-block pr-16" aria-hidden="true">
          {cleanText}
        </span>
      </div>
    </div>
  );
}
