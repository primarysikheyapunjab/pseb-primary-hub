import { BookOpen, GraduationCap, Home, PlaySquare, SlidersHorizontal } from 'lucide-react';
import { DICT } from '../config/i18n';
import { Lang, TabId } from '../types/app';

interface BottomNavProps {
  activeTab: TabId;
  onSelectTab: (tab: TabId) => void;
  lang: Lang;
}

export function BottomNav({ activeTab, onSelectTab, lang }: BottomNavProps) {
  const t = DICT[lang];
  const items: { id: TabId; label: string; Icon: typeof Home }[] = [
    { id: 'home', label: t.nav.home, Icon: Home },
    { id: 'classes', label: t.nav.classes, Icon: BookOpen },
    { id: 'classroom', label: t.nav.classroom, Icon: GraduationCap },
    { id: 'videos', label: t.nav.videos, Icon: PlaySquare },
    { id: 'admin', label: t.nav.admin, Icon: SlidersHorizontal },
  ];

  return (
    <nav
      aria-label="Mobile navigation"
      className="lg:hidden theme-bottom-nav fixed bottom-0 left-0 right-0 z-40 h-[62px] no-print"
    >
      <div className="grid grid-cols-5 h-full max-w-xl mx-auto px-1">
        {items.map(({ id, label, Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onSelectTab(id)}
              aria-current={active ? 'page' : undefined}
              className="flex flex-col items-center justify-center gap-0.5 min-h-[48px] my-1 mx-0.5 rounded-2xl px-1 cursor-pointer transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-[var(--bottom-nav-active)]"
              style={{
                color: active ? 'var(--bottom-nav-active, #60a5fa)' : 'var(--bottom-nav-text, #94a3b8)',
                backgroundColor: active ? 'var(--bottom-nav-active-bg, rgba(59,130,246,0.22))' : 'transparent',
              }}
            >
              <Icon
                className="w-[20px] h-[20px] shrink-0"
                strokeWidth={active ? 2.4 : 1.9}
                aria-hidden="true"
              />
              <span
                className="text-[11px] leading-tight whitespace-nowrap truncate max-w-full"
                style={{
                  fontWeight: active ? 700 : 500,
                  color: active ? '#ffffff' : 'var(--bottom-nav-text, #94a3b8)',
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
