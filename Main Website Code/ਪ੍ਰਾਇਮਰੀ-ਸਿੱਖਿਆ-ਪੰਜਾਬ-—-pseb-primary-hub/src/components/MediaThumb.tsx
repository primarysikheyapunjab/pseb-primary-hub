import { useState } from 'react';
import { BookOpen } from 'lucide-react';

interface MediaThumbProps {
  src: string;
  alt: string;
  codeLabel?: string;
  className?: string;
}

export function MediaThumb({ src, alt, codeLabel, className = '' }: MediaThumbProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`w-full h-full flex flex-col items-center justify-center gap-2 text-center px-4 ${className}`}
        style={{
          backgroundColor: 'var(--surface-muted)',
          color: 'var(--text-subtle)',
        }}
      >
        <div
          className="w-9 h-9 rounded-xl flex items-center justify-center border"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)' }}
        >
          <BookOpen className="w-4 h-4 opacity-80" aria-hidden="true" />
        </div>
        <span className="text-[11px] font-medium tracking-wide truncate max-w-full">
          {codeLabel || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={`w-full h-full object-cover transition-transform duration-300 ease-out ${className}`}
    />
  );
}
