import { useState } from 'react';
import { Megaphone, Pause, Play } from 'lucide-react';

interface NoticeTickerProps {
  text: string;
  visible: boolean;
}

export function NoticeTicker({ text, visible }: NoticeTickerProps) {
  const [paused, setPaused] = useState(false);
  const cleanText = text.trim();
  if (!visible || !cleanText) return null;

  return (
    <div
      role="region"
      aria-label="Site announcement"
      className="notice-ticker w-full border-b no-print shrink-0"
      style={{
        backgroundColor: 'var(--surface)',
        borderColor: 'var(--border)',
        color: 'var(--text-muted)',
      }}
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-9 flex items-center gap-2.5">
        <span
          className="inline-flex items-center justify-center w-5 h-5 rounded-full shrink-0"
          style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-brand, var(--accent))' }}
          aria-hidden="true"
        >
          <Megaphone className="w-3 h-3" />
        </span>

        <div className="flex-1 min-w-0 overflow-hidden">
          <div
            data-paused={paused ? 'true' : 'false'}
            className="notice-ticker-track text-xs font-medium tracking-tight whitespace-nowrap flex items-center"
          >
            <span className="inline-block pr-16">{cleanText}</span>
            <span className="inline-block pr-16" aria-hidden="true">
              {cleanText}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setPaused((p) => !p)}
          aria-label={paused ? 'Resume announcement' : 'Pause announcement'}
          title={paused ? 'Play' : 'Pause'}
          className="w-6 h-6 rounded-full flex items-center justify-center shrink-0 cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
          style={{ color: 'var(--text-subtle)' }}
        >
          {paused ? (
            <Play className="w-3 h-3 fill-current" aria-hidden="true" />
          ) : (
            <Pause className="w-3 h-3 fill-current" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
