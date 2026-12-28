import { useEffect } from 'react';
import { MessageCircle, Sparkles, X } from 'lucide-react';
import { COMING_SOON_MESSAGE } from '../utils/adminAuth';

export type ComingSoonKind = 'chatbot' | 'feedback' | null;

interface ComingSoonModalProps {
  kind: ComingSoonKind;
  onClose: () => void;
}

export function ComingSoonModal({ kind, onClose }: ComingSoonModalProps) {
  useEffect(() => {
    if (!kind) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kind, onClose]);

  if (!kind) return null;

  const isChat = kind === 'chatbot';
  const title = isChat ? 'ਮਾਸਟਰ ਜੀ AI' : 'ਵਿਚਾਰ / ਫੀਡਬੈਕ';
  const Icon = isChat ? Sparkles : MessageCircle;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/55 backdrop-blur-sm view-enter"
      onClick={onClose}
    >
      <div
        className="theme-surface w-full max-w-md p-6 text-center space-y-5 shadow-2xl"
        style={{ backgroundColor: 'var(--surface)', color: 'var(--text)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end -mt-2 -mr-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="ਬੰਦ ਕਰੋ"
            className="w-9 h-9 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
            style={{ color: 'var(--text-subtle)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div
          className="w-12 h-12 mx-auto -mt-5 rounded-2xl flex items-center justify-center border"
          style={{
            backgroundColor: isChat ? 'var(--accent-soft)' : 'var(--success-soft)',
            borderColor: 'var(--border)',
            color: isChat ? 'var(--accent-brand, var(--accent))' : 'var(--success)',
          }}
        >
          <Icon className="w-6 h-6" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h2 id="coming-soon-title" className="text-xl font-bold tracking-tight" style={{ color: 'var(--text)' }}>
            {title}
          </h2>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
            {COMING_SOON_MESSAGE}
          </p>
        </div>

        <div className="pt-1">
          <button
            type="button"
            onClick={onClose}
            className="theme-btn-primary h-[42px] px-7 text-sm font-semibold cursor-pointer"
          >
            ਠੀਕ ਹੈ
          </button>
        </div>
      </div>
    </div>
  );
}
