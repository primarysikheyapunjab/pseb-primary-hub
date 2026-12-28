import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, Settings2, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DICT } from '../config/i18n';
import { Lang, SocialLinkItem } from '../types/app';
import { isValidHttpsUrl } from '../utils/sheetApi';

interface SocialQrModalProps {
  item: SocialLinkItem | null;
  lang: Lang;
  onClose: () => void;
  onOpenAdminSocial: () => void;
}

export function SocialQrModal({
  item,
  lang,
  onClose,
  onOpenAdminSocial,
}: SocialQrModalProps) {
  const [copied, setCopied] = useState(false);
  const t = DICT[lang];

  useEffect(() => {
    if (!item) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [item, onClose]);

  if (!item) return null;

  const hasValidUrl = isValidHttpsUrl(item.url);

  const handleCopy = async () => {
    if (!hasValidUrl) return;
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="social-qr-title"
      className="modal-backdrop fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-zinc-950/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="theme-surface w-full sm:max-w-sm rounded-b-none sm:rounded-[var(--radius-card)] p-5 sm:p-6 shadow-2xl view-enter"
        style={{ backgroundColor: 'var(--surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 pb-3.5 border-b" style={{ borderColor: 'var(--border)' }}>
          <div>
            <h2 id="social-qr-title" className="text-base font-bold" style={{ color: 'var(--text)' }}>
              {item.label[lang]}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: 'var(--text-subtle)' }}>
              {item.handle}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="w-9 h-9 -mr-1.5 -mt-1.5 rounded-full flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
            style={{ color: 'var(--text-subtle)' }}
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="py-6 flex flex-col items-center text-center gap-4">
          {hasValidUrl ? (
            <>
              <div className="p-4 bg-white rounded-2xl border border-zinc-200 shadow-sm">
                <QRCodeSVG value={item.url} size={172} level="M" includeMargin={false} />
              </div>
              <p
                className="text-[11px] break-all px-2"
                style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
              >
                {item.url}
              </p>
            </>
          ) : (
            <div
              className="w-full p-4 rounded-xl text-center space-y-1.5 border"
              style={{
                backgroundColor: 'var(--warning-soft)',
                borderColor: 'var(--border)',
              }}
            >
              <p className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--warning)' }}>
                {t.home.pendingBadge}
              </p>
              <p className="text-sm font-medium leading-relaxed" style={{ color: 'var(--text)' }}>
                {t.home.linkNotSet}
              </p>
            </div>
          )}
        </div>

        {hasValidUrl ? (
          <div className="grid grid-cols-2 gap-2">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="theme-btn-primary h-[42px] px-4 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{t.home.openLink}</span>
            </a>
            <button
              type="button"
              onClick={() => void handleCopy()}
              className="theme-btn-secondary h-[42px] px-4 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              {copied ? <Check className="w-4 h-4 shrink-0" aria-hidden="true" /> : <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />}
              <span>{copied ? t.common.copied : t.common.copyLink}</span>
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenAdminSocial();
              }}
              className="theme-btn-primary h-[42px] px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Settings2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{t.home.editInAdmin}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="theme-btn-secondary h-[42px] px-4 text-xs font-semibold flex items-center justify-center cursor-pointer"
            >
              {t.common.close}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
