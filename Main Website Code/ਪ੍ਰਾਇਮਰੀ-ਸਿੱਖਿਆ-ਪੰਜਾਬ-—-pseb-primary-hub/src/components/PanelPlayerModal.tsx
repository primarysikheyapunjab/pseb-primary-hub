import { useCallback, useEffect, useRef, useState } from 'react';
import { Loader2, Maximize2, Minimize2, RotateCcw, Upload, X } from 'lucide-react';
import { ActivePanelRequest, fetchPanelHtml, getCachedPanelHtml } from '../utils/htmlPanel';
import { isValidHttpsUrl } from '../utils/sheetApi';

interface PanelPlayerModalProps {
  panel: ActivePanelRequest | null;
  apiBaseUrl: string;
  isAdmin: boolean;
  onClose: () => void;
}

export function PanelPlayerModal({
  panel,
  apiBaseUrl,
  isAdmin,
  onClose,
}: PanelPlayerModalProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const requestSeqRef = useRef(0);

  const [htmlContent, setHtmlContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const loadPanel = useCallback(
    async (target: ActivePanelRequest) => {
      if (target.srcDoc) {
        setHtmlContent(target.srcDoc);
        setLoading(false);
        setErrorMsg(null);
        return;
      }
      if (!target.fileId) {
        if (target.directUrl && isValidHttpsUrl(target.directUrl)) {
          setHtmlContent(null);
          setLoading(false);
          setErrorMsg(null);
          return;
        }
        setHtmlContent(null);
        setLoading(false);
        setErrorMsg('ਇਹ ਪੈਨਲ ਅਜੇ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।');
        return;
      }

      const cached = getCachedPanelHtml(target.fileId);
      if (cached) {
        setHtmlContent(cached);
        setLoading(false);
        setErrorMsg(null);
        return;
      }

      const seq = ++requestSeqRef.current;
      setHtmlContent(null);
      setErrorMsg(null);
      setLoading(true);
      const res = await fetchPanelHtml(apiBaseUrl, target.fileId);
      if (seq !== requestSeqRef.current) return;
      setLoading(false);
      if (res.ok) {
        setHtmlContent(res.html);
        setErrorMsg(null);
      } else {
        setHtmlContent(null);
        setErrorMsg(res.error);
      }
    },
    [apiBaseUrl]
  );

  useEffect(() => {
    if (!panel) {
      requestSeqRef.current += 1;
      setHtmlContent(null);
      setLoading(false);
      setErrorMsg(null);
      setIsFullscreen(false);
      return;
    }
    void loadPanel(panel);
  }, [panel, loadPanel]);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    try {
      if (containerRef.current && typeof containerRef.current.requestFullscreen === 'function') {
        await containerRef.current.requestFullscreen();
      }
    } catch {
      // Keep CSS full-viewport overlay active
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen exit errors
    }
  }, []);

  const toggleFullscreen = useCallback(() => {
    if (isFullscreen) {
      void exitFullscreen();
    } else {
      void enterFullscreen();
    }
  }, [isFullscreen, enterFullscreen, exitFullscreen]);

  useEffect(() => {
    if (!panel) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isFullscreen && document.fullscreenElement) {
          void exitFullscreen();
        } else {
          onClose();
        }
      }
    };
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [panel, isFullscreen, exitFullscreen, onClose]);

  const handleAdminLocalFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      if (!text.trim()) return;
      setHtmlContent(text);
      setErrorMsg(null);
      setLoading(false);
    };
    reader.readAsText(file, 'utf-8');
    e.target.value = '';
  };

  if (!panel) return null;

  const canUseDirectSrc = !panel.fileId && !htmlContent && Boolean(panel.directUrl && isValidHttpsUrl(panel.directUrl));

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label={panel.title}
      className="fixed inset-0 z-[70] flex flex-col bg-slate-950 text-white"
    >
      {isAdmin && (
        <input
          ref={fileInputRef}
          type="file"
          accept=".html,.htm,text/html"
          onChange={handleAdminLocalFile}
          className="hidden"
          aria-label="Admin local preview"
        />
      )}

      {/* Slim Top Control Bar — Zero Technical Jargon */}
      <header className="shrink-0 h-[52px] px-3 sm:px-4 bg-zinc-950/95 border-b border-white/10 backdrop-blur-md flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0 flex-1">
          {panel.badgeLabel && (
            <span className="shrink-0 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-white/10 text-zinc-100 border border-white/15">
              {panel.badgeLabel}
            </span>
          )}
          <h2 className="text-xs sm:text-sm font-semibold text-white truncate">
            {panel.title}
          </h2>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={toggleFullscreen}
            aria-label={isFullscreen ? 'ਫੁੱਲ ਸਕ੍ਰੀਨ ਬੰਦ ਕਰੋ' : 'ਫੁੱਲ ਸਕ੍ਰੀਨ'}
            className="min-h-[34px] px-3 rounded-lg bg-white/10 hover:bg-white/15 border border-white/15 text-zinc-100 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isFullscreen ? 'ਛੋਟੀ ਸਕ੍ਰੀਨ' : 'Fullscreen'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="ਬੰਦ ਕਰੋ"
            className="min-h-[34px] px-3 rounded-lg bg-white text-zinc-950 hover:bg-zinc-200 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap transition-colors"
          >
            <X className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>ਬੰਦ ਕਰੋ</span>
          </button>
        </div>
      </header>

      {/* Main Live Interactive Stage */}
      <div className="flex-1 min-h-0 relative bg-slate-900">
        {loading ? (
          <div className="w-full h-full flex flex-col items-center justify-center gap-3 p-6 text-center">
            <Loader2 className="w-9 h-9 text-blue-400 animate-spin" aria-hidden="true" />
            <p className="text-base sm:text-lg font-extrabold text-white">
              ਪੈਨਲ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...
            </p>
          </div>
        ) : htmlContent ? (
          <iframe
            key={panel.id + htmlContent.length}
            title={panel.title}
            srcDoc={htmlContent}
            sandbox="allow-scripts allow-forms allow-modals allow-popups"
            className="w-full h-full border-0 bg-white"
          />
        ) : canUseDirectSrc ? (
          <iframe
            key={panel.directUrl}
            title={panel.title}
            src={panel.directUrl}
            sandbox="allow-scripts allow-forms allow-modals allow-popups"
            className="w-full h-full border-0 bg-white"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center p-4 sm:p-8">
            <div className="w-full max-w-md rounded-2xl bg-slate-800/95 border border-slate-600/80 p-6 sm:p-7 shadow-2xl space-y-4 text-center">
              <p className="text-base sm:text-lg font-extrabold text-white leading-relaxed">
                {errorMsg || 'ਪੈਨਲ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।'}
              </p>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-2.5 pt-1">
                {panel.fileId && (
                  <button
                    type="button"
                    onClick={() => void loadPanel(panel)}
                    className="min-h-[42px] px-5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ</span>
                  </button>
                )}

                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="min-h-[42px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>Admin Preview</span>
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="text-xs font-bold text-slate-300 hover:text-white underline underline-offset-4 cursor-pointer"
              >
                ਵਾਪਸ ਜਾਓ
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
