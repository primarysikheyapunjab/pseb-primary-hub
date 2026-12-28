import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink, MessageCircle, Printer, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import { DICT } from '../config/i18n';
import { Lang, VideoItem } from '../types/app';
import { buildQrPayload, buildWhatsappShareUrl } from '../utils/filters';

interface QrPrintModalProps {
  video: VideoItem | null;
  lang: Lang;
  onClose: () => void;
}

export function QrPrintModal({ video, lang, onClose }: QrPrintModalProps) {
  const [copied, setCopied] = useState(false);
  const t = DICT[lang];

  useEffect(() => {
    if (!video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [video, onClose]);

  if (!video) return null;

  const qrValue = buildQrPayload(video, lang);
  const whatsappUrl = buildWhatsappShareUrl(video);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(qrValue);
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
      aria-labelledby="qr-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-black/50 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="theme-surface w-full sm:max-w-md rounded-b-none sm:rounded-[var(--radius-card)] p-5 sm:p-6 max-h-[92svh] overflow-y-auto view-enter"
        style={{ backgroundColor: 'var(--surface)' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <h2
              id="qr-modal-title"
              className="text-base font-bold leading-snug"
              style={{ color: 'var(--text)' }}
            >
              {t.videos.qrModalTitle}
            </h2>
            <p className="text-xs mt-1" style={{ color: 'var(--text-subtle)' }}>
              {video.classLabel} · {video.subjectRaw}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.common.close}
            className="min-w-[44px] min-h-[44px] -mr-2 -mt-2 flex items-center justify-center theme-control cursor-pointer hover:bg-[var(--surface-hover)]"
            style={{ color: 'var(--text-subtle)' }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="py-5 flex flex-col items-center text-center gap-4">
          <div className="p-4 bg-white rounded-xl border border-[#e2e8f0]">
            <QRCodeSVG value={qrValue} size={172} level="M" includeMargin={false} />
          </div>

          <div className="space-y-1.5">
            <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text)' }}>
              {video.lessonTitle}
            </h3>
            {video.ytDescription && (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                {video.ytDescription}
              </p>
            )}
            <p className="text-xs pt-1" style={{ color: 'var(--text-subtle)' }}>
              {video.youtubeUrl ? t.videos.qrScanNote : t.videos.qrPendingNote}
            </p>
          </div>

          {video.hashtags && (
            <p
              className="text-[11px] font-medium"
              style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
            >
              {video.hashtags}
            </p>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-2 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="theme-btn-primary min-h-[44px] px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.common.printCard}</span>
          </button>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="theme-btn-secondary min-h-[44px] px-4 text-xs font-semibold flex items-center justify-center gap-2"
          >
            <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="whitespace-nowrap">{t.common.shareWhatsapp}</span>
          </a>
          <button
            type="button"
            onClick={handleCopy}
            className="theme-btn-secondary min-h-[44px] px-4 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            {copied ? (
              <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
            )}
            <span className="whitespace-nowrap">
              {copied ? t.common.copied : t.common.copyLink}
            </span>
          </button>
          {video.youtubeUrl ? (
            <a
              href={video.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="theme-btn-secondary min-h-[44px] px-4 text-xs font-semibold flex items-center justify-center gap-2"
            >
              <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="whitespace-nowrap">{t.common.watchYoutube}</span>
            </a>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="theme-btn-secondary min-h-[44px] px-4 text-xs font-semibold flex items-center justify-center cursor-pointer"
            >
              {t.common.close}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
