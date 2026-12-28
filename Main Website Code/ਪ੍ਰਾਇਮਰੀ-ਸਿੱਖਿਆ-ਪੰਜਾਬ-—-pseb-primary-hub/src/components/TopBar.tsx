import { Palette } from 'lucide-react';
import { DICT } from '../config/i18n';
import { Lang, TabId } from '../types/app';

interface TopBarProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  lang: Lang;
  onSelectLang: (lang: Lang) => void;
  onOpenThemes: () => void;
  showThemeBtn: boolean;
}

const LANG_OPTIONS: { id: Lang; label: string; ariaLabel: string }[] = [
  { id: 'pa', label: 'PA', ariaLabel: 'ਪੰਜਾਬੀ ਭਾਸ਼ਾ ਚੁਣੋ' },
  { id: 'hi', label: 'हि', ariaLabel: 'हिन्दी भाषा चुनें' },
  { id: 'en', label: 'EN', ariaLabel: 'Switch to English' },
];

export function TopBar({
  activeTab,
  onSelectTab,
  lang,
  onSelectLang,
  onOpenThemes,
  showThemeBtn,
}: TopBarProps) {
  const t = DICT[lang];
  const navItems: { id: TabId; label: string }[] = [
    { id: 'home', label: t.nav.home },
    { id: 'classes', label: t.nav.classes },
    { id: 'classroom', label: t.nav.classroom },
    { id: 'videos', label: t.nav.videos },
    { id: 'admin', label: t.nav.admin },
  ];

  return (
    <header className="theme-header sticky top-0 z-40 h-[52px] lg:h-[60px] w-full shrink-0 no-print">
      <div className="max-w-7xl mx-auto h-full px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-3 lg:gap-8">
        {/* Zone 1: Single-line Brand Title */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="text-[15px] sm:text-base lg:text-[18px] font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white min-h-[44px] flex items-center drop-shadow-sm"
          style={{ color: 'var(--header-text, #ffffff)' }}
        >
          {t.appShort}
        </button>

        {/* Zone 2: Desktop Single-Line Typography Navigation */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-7"
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className="relative py-2 text-sm whitespace-nowrap shrink-0 cursor-pointer transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                style={{
                  color: active
                    ? 'var(--header-text, #ffffff)'
                    : 'var(--header-text-muted, rgba(255,255,255,0.82))',
                  fontWeight: active ? 700 : 500,
                }}
              >
                {item.label}
                {active && (
                  <span
                    className="absolute left-0 right-0 bottom-0 h-[3px] rounded-full"
                    style={{ backgroundColor: '#fde68a' }}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Compact Language Toggle + Theme/Admin Trigger */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center p-0.5 rounded-xl shrink-0"
            style={{
              backgroundColor: 'rgba(255, 255, 255, 0.18)',
              border: '1px solid rgba(255, 255, 255, 0.28)',
            }}
          >
            {LANG_OPTIONS.map((opt) => {
              const active = lang === opt.id;
              const fontFamily =
                opt.id === 'hi'
                  ? '"Noto Sans Devanagari", sans-serif'
                  : opt.id === 'pa'
                    ? '"Noto Sans Gurmukhi", sans-serif'
                    : '"Plus Jakarta Sans", sans-serif';
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => onSelectLang(opt.id)}
                  aria-label={opt.ariaLabel}
                  aria-pressed={active}
                  className="min-w-[34px] sm:min-w-[38px] h-[32px] px-2 text-[12px] font-bold leading-none rounded-[9px] whitespace-nowrap shrink-0 cursor-pointer transition-colors flex items-center justify-center"
                  style={{
                    fontFamily,
                    backgroundColor: active ? '#ffffff' : 'transparent',
                    color: active ? '#0f172a' : 'rgba(255, 255, 255, 0.92)',
                    boxShadow: active ? '0 2px 6px rgba(15, 23, 42, 0.18)' : 'none',
                  }}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {showThemeBtn && (
            <button
              type="button"
              onClick={onOpenThemes}
              aria-label={t.common.themeBtn}
              title={t.common.themeBtn}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl cursor-pointer transition-colors hover:bg-white/20 shrink-0"
              style={{ color: '#ffffff' }}
            >
              <Palette className="w-[18px] h-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
