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
        className={`flex flex-col items-center justify-center gap-2 text-center px-4 ${className}`}
        style={{
          background:
            'linear-gradient(135deg, var(--surface-muted) 0%, var(--accent-soft) 100%)',
          color: 'var(--text-muted)',
        }}
      >
        <BookOpen className="w-6 h-6 opacity-70" aria-hidden="true" />
        <span className="text-xs font-medium tracking-wide">{codeLabel || alt}</span>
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
      className={`w-full h-full object-cover ${className}`}
    />
  );
}
