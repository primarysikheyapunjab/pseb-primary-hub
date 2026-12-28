import { useEffect } from 'react';
import { Sparkles, X } from 'lucide-react';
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

  const title = kind === 'chatbot' ? '🤖 ਮਾਸਟਰ ਜੀ AI' : '💬 ਵਿਚਾਰ / ਫੀਡਬੈਕ';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="coming-soon-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm view-enter"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl p-6 text-center space-y-4 shadow-2xl border-2"
        style={{
          backgroundColor: '#ffffff',
          borderColor: kind === 'chatbot' ? '#93c5fd' : '#6ee7b7',
          color: '#0f172a',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-end -mt-2 -mr-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="ਬੰਦ ਕਰੋ"
            className="w-9 h-9 rounded-xl flex items-center justify-center text-slate-500 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div
          className="w-14 h-14 mx-auto -mt-4 rounded-2xl flex items-center justify-center shadow-md"
          style={{
            background:
              kind === 'chatbot'
                ? 'linear-gradient(135deg, #2563eb 0%, #0891b2 100%)'
                : 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
            color: '#ffffff',
          }}
        >
          <Sparkles className="w-7 h-7" aria-hidden="true" />
        </div>

        <h2
          id="coming-soon-title"
          className="text-xl font-extrabold tracking-tight text-slate-900"
        >
          {title}
        </h2>

        <p className="text-sm sm:text-[15px] font-semibold leading-relaxed text-slate-700">
          {COMING_SOON_MESSAGE}
        </p>

        <div className="pt-2">
          <button
            type="button"
            onClick={onClose}
            className="theme-btn-primary min-h-[44px] px-7 text-sm font-extrabold cursor-pointer"
          >
            ਠੀਕ ਹੈ
          </button>
        </div>
      </div>
    </div>
  );
}
