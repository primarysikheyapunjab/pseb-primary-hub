import { GraduationCap, Palette } from 'lucide-react';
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
    <header className="theme-header sticky top-0 z-40 h-[56px] lg:h-[64px] w-full shrink-0 no-print">
      <div className="max-w-7xl mx-auto h-full px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand Mark */}
        <button
          type="button"
          onClick={() => onSelectTab('home')}
          className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--accent-brand)] group"
          style={{ color: 'var(--header-text)' }}
        >
          <span
            className="w-8 h-8 rounded-[10px] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105"
            style={{
              backgroundColor: 'var(--header-active-bg)',
              color: 'var(--header-active-text)',
              boxShadow: '0 2px 6px rgba(15, 23, 42, 0.14)',
            }}
          >
            <GraduationCap className="w-[18px] h-[18px]" strokeWidth={2.1} aria-hidden="true" />
          </span>
          <span className="text-[15px] sm:text-[16px] font-bold tracking-tight">
            {t.appShort}
          </span>
        </button>

        {/* Centered Desktop Segmented Nav */}
        <nav
          aria-label="Primary navigation"
          className="hidden lg:flex items-center gap-0.5 p-1 rounded-full"
          style={{
            backgroundColor: 'var(--header-pill-bg)',
            border: '1px solid var(--header-border)',
          }}
        >
          {navItems.map((item) => {
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                aria-current={active ? 'page' : undefined}
                className="px-4 h-[34px] rounded-full text-[13px] whitespace-nowrap shrink-0 cursor-pointer transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-brand)]"
                style={{
                  backgroundColor: active ? 'var(--header-active-bg)' : 'transparent',
                  color: active ? 'var(--header-active-text)' : 'var(--header-text-muted)',
                  fontWeight: active ? 600 : 500,
                  boxShadow: active ? '0 1px 3px rgba(15, 23, 42, 0.14)' : 'none',
                }}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Right Controls: Language Switcher + Admin Theme Shortcut */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <div
            role="group"
            aria-label="Language switcher"
            className="flex items-center p-0.5 rounded-full shrink-0"
            style={{
              backgroundColor: 'var(--header-pill-bg)',
              border: '1px solid var(--header-border)',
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
                  className="min-w-[32px] sm:min-w-[36px] h-[28px] px-2 text-[11px] font-semibold leading-none rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-all flex items-center justify-center"
                  style={{
                    fontFamily,
                    backgroundColor: active ? 'var(--surface)' : 'transparent',
                    color: active ? 'var(--text)' : 'var(--header-text-muted)',
                    boxShadow: active ? '0 1px 3px rgba(15, 23, 42, 0.12)' : 'none',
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
              className="w-9 h-9 flex items-center justify-center rounded-full cursor-pointer transition-colors shrink-0 border"
              style={{
                backgroundColor: 'var(--header-pill-bg)',
                borderColor: 'var(--header-border)',
                color: 'var(--header-text)',
              }}
            >
              <Palette className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
