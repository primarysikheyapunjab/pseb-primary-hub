import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  CheckSquare,
  ChevronDown,
  Columns2,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  X,
} from 'lucide-react';
import { CLASS_LABELS, DICT, SUBJECT_LABELS } from '../config/i18n';
import {
  ClassNumber,
  DropdownLists,
  Lang,
  LessonIndexRow,
  SubjectId,
} from '../types/app';
import { formatTimer } from '../utils/filters';
import {
  ActivePanelRequest,
  PANEL_TYPE_LABELS,
  PanelCatalog,
  PanelTypeCode,
  formatClassFitBadge,
} from '../utils/htmlPanel';
import {
  getAllowedSubjectsForClass,
  isSubjectAllowedForClass,
} from '../utils/classSubjects';
import { formatPlainTextNumber, isValidHttpsUrl } from '../utils/sheetApi';
import {
  MultiClassSplitBoard,
  MultiSubjectSplitBoard,
} from './ClassroomSplitBoards';

interface ClassroomViewProps {
  lang: Lang;
  dropdownLists: DropdownLists;
  lessonIndex: LessonIndexRow[];
  panelCatalog: PanelCatalog;
  onOpenPanel: (panel: ActivePanelRequest) => void;
}

export type ClassroomTabId =
  | 'chapter'
  | 'exercise'
  | 'mcq'
  | 'extra'
  | 'multiClass'
  | 'multiSubject';

const CLASSROOM_TABS: {
  id: ClassroomTabId;
  label: string;
  activeBg: string;
  Icon: typeof BookOpen;
}[] = [
  { id: 'chapter', label: 'ਪਾਠ', activeBg: '#2563eb', Icon: BookOpen },
  { id: 'exercise', label: 'ਅਭਿਆਸ', activeBg: '#059669', Icon: BookOpen },
  { id: 'mcq', label: 'MCQ', activeBg: '#7c3aed', Icon: CheckSquare },
  { id: 'extra', label: 'ਵਾਧੂ ਗਤੀਵਿਧੀਆਂ', activeBg: '#0d9488', Icon: Sparkles },
  { id: 'multiClass', label: 'ਸਾਂਝੀਆਂ ਜਮਾਤਾਂ', activeBg: '#ea580c', Icon: Columns2 },
  { id: 'multiSubject', label: 'ਸਾਂਝੇ ਵਿਸ਼ੇ', activeBg: '#4f46e5', Icon: LayoutGrid },
];

function panelTone(code: PanelTypeCode): { bg: string; Icon: typeof BookOpen } {
  if (code === 'C') return { bg: '#2563eb', Icon: BookOpen };
  if (code === 'E') return { bg: '#059669', Icon: BookOpen };
  if (code === 'M') return { bg: '#7c3aed', Icon: CheckSquare };
  return { bg: '#d97706', Icon: Sparkles };
}

function tabToTypeCode(tab: ClassroomTabId): PanelTypeCode | null {
  if (tab === 'chapter') return 'C';
  if (tab === 'exercise') return 'E';
  if (tab === 'mcq') return 'M';
  return null;
}

export function ClassroomView({
  lang,
  lessonIndex,
  panelCatalog,
  onOpenPanel,
}: ClassroomViewProps) {
  const t = DICT[lang];
  const stageRef = useRef<HTMLDivElement | null>(null);
  const lastTapRef = useRef<number>(0);

  const [selectedClass, setSelectedClass] = useState<ClassNumber>(5);
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>('punjabi');
  const [activeTab, setActiveTab] = useState<ClassroomTabId>('exercise');
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('large');
  const [boardStyle, setBoardStyle] = useState<'green' | 'paper'>('green');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showRotateHint, setShowRotateHint] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);

  const isGreen = boardStyle === 'green';
  const activeTypeCode = tabToTypeCode(activeTab);
  const isSingleClassTab = activeTypeCode !== null;

  const subjectOptions = useMemo(() => {
    return getAllowedSubjectsForClass(selectedClass).map((id) => ({
      id,
      label: SUBJECT_LABELS[id][lang],
    }));
  }, [selectedClass, lang]);

  const handleSelectClass = (nextCls: ClassNumber) => {
    setSelectedClass(nextCls);
    if (!isSubjectAllowedForClass(nextCls, selectedSubject)) {
      setSelectedSubject('punjabi');
    }
  };

  const livePanelsForTab = useMemo(() => {
    if (!activeTypeCode) return [];
    return panelCatalog.lessons.filter(
      (item) =>
        item.classNum === selectedClass &&
        item.subjectId === selectedSubject &&
        item.typeCode === activeTypeCode
    );
  }, [panelCatalog.lessons, selectedClass, selectedSubject, activeTypeCode]);

  const matchingRows = useMemo(
    () =>
      lessonIndex.filter(
        (row) => row.classNumber === selectedClass && row.subjectId === selectedSubject
      ),
    [lessonIndex, selectedClass, selectedSubject]
  );

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [timerRunning]);

  const enterFullscreen = useCallback(async () => {
    setIsFullscreen(true);
    setShowRotateHint(false);
    try {
      if (stageRef.current && typeof stageRef.current.requestFullscreen === 'function') {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      // Fallback CSS fullscreen overlay still active
    }
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        lock?: (mode: string) => Promise<void>;
      };
      if (orientation && typeof orientation.lock === 'function') {
        await orientation.lock('landscape');
      } else if (window.innerWidth < window.innerHeight) {
        setShowRotateHint(true);
      }
    } catch {
      if (window.innerWidth < window.innerHeight) {
        setShowRotateHint(true);
      }
    }
  }, []);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    setShowRotateHint(false);
    try {
      const orientation = screen.orientation as ScreenOrientation & {
        unlock?: () => void;
      };
      if (orientation && typeof orientation.unlock === 'function') {
        orientation.unlock();
      }
    } catch {
      // Ignore unsupported orientation unlock
    }
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore exit fullscreen error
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
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) {
        void exitFullscreen();
      }
    };
    const onFsChange = () => {
      if (!document.fullscreenElement && isFullscreen) {
        setIsFullscreen(false);
        setShowRotateHint(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, [isFullscreen, exitFullscreen]);

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, select, input')) return;
    const now = Date.now();
    if (now - lastTapRef.current < 320) {
      e.preventDefault();
      toggleFullscreen();
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
    }
  };

  const handleDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button, a, select, input')) return;
    toggleFullscreen();
  };

  const rowTitleClass =
    fontScale === 'xlarge'
      ? 'text-xl sm:text-3xl font-extrabold'
      : fontScale === 'large'
        ? 'text-lg sm:text-2xl font-bold'
        : 'text-base sm:text-lg font-bold';

  const activeTabMeta = CLASSROOM_TABS.find((item) => item.id === activeTab)!;

  return (
    <div className="space-y-4 sm:space-y-5 view-enter">
      {/* Header + Single-Board Fullscreen / Tools Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-bold" style={{ color: 'var(--accent)' }}>
            {t.classroom.title}
          </p>
          <h1
            className="text-xl sm:text-3xl font-extrabold tracking-tight mt-0.5"
            style={{ color: 'var(--text)' }}
          >
            {isSingleClassTab
              ? `${CLASS_LABELS[selectedClass][lang]} · ${SUBJECT_LABELS[selectedSubject][lang]}`
              : activeTabMeta.label}
          </h1>
        </div>

        {isSingleClassTab && (
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={isFullscreen ? t.classroom.exitFullscreen : t.classroom.fullscreen}
              className="theme-btn-primary min-h-[42px] px-3.5 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              {isFullscreen ? (
                <Minimize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Maximize2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">
                {isFullscreen ? t.classroom.exitFullscreen : t.classroom.fullscreen}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setDrawerOpen((v) => !v)}
              aria-expanded={drawerOpen}
              aria-label={t.classroom.toolsDrawer}
              className="theme-btn-secondary min-h-[42px] min-w-[42px] px-3 text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <SlidersHorizontal className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">{t.classroom.toolsDrawer}</span>
            </button>
          </div>
        )}
      </div>

      {/* 6 Clean Separate Punjabi Tabs */}
      <nav
        role="tablist"
        aria-label="ਕਲਾਸਰੂਮ ਮੋਡ ਟੈਬ"
        className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2"
      >
        {CLASSROOM_TABS.map((tab) => {
          const active = activeTab === tab.id;
          const Icon = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[44px] px-3 py-2 rounded-2xl text-xs sm:text-[13px] font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap border-2 ${
                active ? 'text-white border-transparent shadow-md' : 'theme-surface border-[var(--border)]'
              }`}
              style={active ? { backgroundColor: tab.activeBg } : undefined}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="truncate">{tab.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Class Dropdown + Strict Subject Pills (Tabs 1, 2, 3 ONLY) */}
      {isSingleClassTab && (
        <div className="theme-surface p-3 sm:p-4 space-y-2.5">
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
            <div className="relative sm:col-span-4 lg:col-span-3">
              <select
                aria-label="ਜਮਾਤ ਚੁਣੋ"
                value={String(selectedClass)}
                onChange={(e) => {
                  const nextCls = Number(e.target.value) as ClassNumber;
                  if (nextCls >= 1 && nextCls <= 5) handleSelectClass(nextCls);
                }}
                className="theme-btn-primary w-full min-h-[42px] pl-3.5 pr-9 text-sm font-extrabold theme-control appearance-none cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              >
                {([1, 2, 3, 4, 5] as ClassNumber[]).map((cls) => (
                  <option
                    key={cls}
                    value={String(cls)}
                    style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                  >
                    {CLASS_LABELS[cls][lang]}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="w-4 h-4 text-white absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar sm:col-span-8 lg:col-span-9">
              {subjectOptions.map((sub) => {
                const active = selectedSubject === sub.id;
                return (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setSelectedSubject(sub.id)}
                    aria-pressed={active}
                    className="min-h-[36px] px-3.5 text-xs font-bold rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface-muted)',
                      color: active ? 'var(--accent)' : 'var(--text-muted)',
                      border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                    }}
                  >
                    {sub.label}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TABS 1–3: Single-Type Live Panels (ਪਾਠ / ਅਭਿਆਸ / MCQ) */}
      {isSingleClassTab && activeTypeCode && (
        <section className="theme-surface p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text)' }}>
                {activeTabMeta.label} ਪੈਨਲ
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {CLASS_LABELS[selectedClass][lang]} · {SUBJECT_LABELS[selectedSubject][lang]} ਲਈ ਤਿਆਰ {activeTabMeta.label}।
              </p>
            </div>
            <span
              className="text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg"
              style={{
                backgroundColor: 'var(--surface-muted)',
                color: 'var(--text-subtle)',
              }}
            >
              {livePanelsForTab.length}
            </span>
          </div>

          {livePanelsForTab.length === 0 ? (
            <div
              className="p-8 rounded-2xl text-center space-y-1.5"
              style={{ backgroundColor: 'var(--surface-muted)' }}
            >
              <p className="text-sm sm:text-base font-bold" style={{ color: 'var(--text)' }}>
                ਇਸ ਵਿਸ਼ੇ ਲਈ {activeTabMeta.label} ਜਲਦੀ ਅਪਡੇਟ ਕੀਤੇ ਜਾਣਗੇ।
              </p>
              <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                ਉੱਪਰੋਂ ਹੋਰ ਜਮਾਤ, ਵਿਸ਼ਾ ਜਾਂ ਟੈਬ ਚੁਣੋ।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {livePanelsForTab.map((item) => {
                const { bg, Icon } = panelTone(item.typeCode);
                const label = item.typeLabel || PANEL_TYPE_LABELS[item.typeCode];
                return (
                  <button
                    key={item.fileId}
                    type="button"
                    onClick={() =>
                      onOpenPanel({
                        id: item.fileId,
                        title: `${CLASS_LABELS[item.classNum][lang]} · ${item.subject} · ਪਾਠ ${item.lessonNo} — ${label}`,
                        fileId: item.fileId,
                        badgeLabel: label,
                        category: 'syllabus',
                      })
                    }
                    className="p-4 rounded-2xl text-left flex flex-col justify-between gap-3 cursor-pointer hover:-translate-y-0.5 transition-all shadow-sm border-2"
                    style={{
                      backgroundColor: 'var(--surface-muted)',
                      borderColor: bg,
                    }}
                  >
                    <div className="space-y-1.5">
                      <span
                        className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-white"
                        style={{ backgroundColor: bg }}
                      >
                        <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{label}</span>
                      </span>
                      <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text)' }}>
                        ਪਾਠ {item.lessonNo}
                      </h3>
                    </div>

                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-extrabold"
                      style={{ color: bg }}
                    >
                      <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                      <span>ਲਾਈਵ ਚਲਾਓ</span>
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 4: ਵਾਧੂ ਗਤੀਵਿਧੀਆਂ (Extra / Common Activities ONLY) */}
      {activeTab === 'extra' && (
        <section className="theme-surface p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text)' }}>
                ਵਾਧੂ ਗਤੀਵਿਧੀਆਂ
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                ਪਾਠ ਪੁਸਤਕ ਤੋਂ ਵੱਖਰੀਆਂ ਰੋਚਕ ਗਤੀਵਿਧੀਆਂ — 1-ਕਲਿੱਕ 'ਤੇ ਲਾਈਵ ਚਲਾਓ।
              </p>
            </div>
            <span
              className="text-xs font-bold tabular-nums px-2.5 py-1 rounded-lg"
              style={{
                backgroundColor: 'var(--surface-muted)',
                color: 'var(--text-subtle)',
              }}
            >
              {panelCatalog.commonActivities.length}
            </span>
          </div>

          {panelCatalog.commonActivities.length === 0 ? (
            <div
              className="p-8 rounded-2xl text-center space-y-1.5"
              style={{ backgroundColor: 'var(--surface-muted)' }}
            >
              <p className="text-sm sm:text-base font-bold" style={{ color: 'var(--text)' }}>
                ਇਸ ਸਮੇਂ ਕੋਈ ਵਾਧੂ ਗਤੀਵਿਧੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।
              </p>
              <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                ਨਵੀਆਂ ਗਤੀਵਿਧੀਆਂ ਜਲਦੀ ਇੱਥੇ ਦਿਖਾਈ ਦੇਣਗੀਆਂ।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {panelCatalog.commonActivities.map((act) => {
                const classBadge = formatClassFitBadge(act.classes, lang);
                return (
                  <article
                    key={act.fileId}
                    className="p-4 sm:p-5 rounded-2xl flex flex-col justify-between gap-3 border-2"
                    style={{
                      backgroundColor: 'var(--surface-muted)',
                      borderColor: '#6ee7b7',
                    }}
                  >
                    <div className="space-y-1.5">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-600 text-white">
                        <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                        <span>{classBadge}</span>
                      </span>
                      <h3
                        className="text-base sm:text-lg font-extrabold leading-snug"
                        style={{ color: 'var(--text)' }}
                      >
                        {act.title}
                      </h3>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onOpenPanel({
                          id: act.fileId,
                          title: act.title,
                          fileId: act.fileId,
                          badgeLabel: classBadge,
                          category: 'extra',
                        })
                      }
                      className="self-start min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" aria-hidden="true" />
                      <span>ਲਾਈਵ ਚਲਾਓ</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* TAB 5: ਸਾਂਝੀਆਂ ਜਮਾਤਾਂ (Multi-Class 2-Pane Split Board) */}
      {activeTab === 'multiClass' && (
        <MultiClassSplitBoard
          lang={lang}
          lessonIndex={lessonIndex}
          panelCatalog={panelCatalog}
          onOpenPanel={onOpenPanel}
        />
      )}

      {/* TAB 6: ਸਾਂਝੇ ਵਿਸ਼ੇ (Multi-Subject 2 or 3-Pane Split Board) */}
      {activeTab === 'multiSubject' && (
        <MultiSubjectSplitBoard
          lang={lang}
          lessonIndex={lessonIndex}
          panelCatalog={panelCatalog}
          onOpenPanel={onOpenPanel}
        />
      )}

      {/* Collapsible Smartboard Settings Drawer (Tabs 1–3) */}
      {isSingleClassTab && drawerOpen && (
        <section
          aria-label={t.classroom.toolsDrawer}
          className="theme-surface p-4 sm:p-5 space-y-4 view-enter"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold" style={{ color: 'var(--text)' }}>
              {t.classroom.toolsDrawer}
            </h2>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label={t.common.close}
              className="min-w-[40px] min-h-[40px] flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--text-subtle)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
                {t.classroom.boardThemeLabel}
              </p>
              <div className="grid grid-cols-2 gap-1 p-1 theme-surface-muted">
                {(['green', 'paper'] as const).map((style) => (
                  <button
                    key={style}
                    type="button"
                    onClick={() => setBoardStyle(style)}
                    aria-pressed={boardStyle === style}
                    className="min-h-[38px] text-xs font-bold theme-control cursor-pointer"
                    style={{
                      backgroundColor:
                        boardStyle === style
                          ? style === 'green'
                            ? '#15402f'
                            : 'var(--surface)'
                          : 'transparent',
                      color:
                        boardStyle === style
                          ? style === 'green'
                            ? '#fef08a'
                            : 'var(--text)'
                          : 'var(--text-subtle)',
                    }}
                  >
                    {style === 'green' ? t.classroom.greenBoard : t.classroom.cleanPaper}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
                {t.classroom.smartboardSize}
              </p>
              <div className="grid grid-cols-3 gap-1 p-1 theme-surface-muted">
                {(['normal', 'large', 'xlarge'] as const).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setFontScale(sz)}
                    aria-pressed={fontScale === sz}
                    className="min-h-[38px] text-xs font-bold theme-control cursor-pointer"
                    style={{
                      backgroundColor: fontScale === sz ? 'var(--surface)' : 'transparent',
                      color: fontScale === sz ? 'var(--text)' : 'var(--text-subtle)',
                    }}
                  >
                    {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold" style={{ color: 'var(--text-subtle)' }}>
                {t.classroom.lessonTimer}
              </p>
              <div className="flex items-center gap-2">
                <span
                  className="text-lg font-bold tabular-nums min-w-[60px]"
                  style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                >
                  {formatTimer(seconds)}
                </span>
                <button
                  type="button"
                  onClick={() => setTimerRunning((r) => !r)}
                  aria-label={timerRunning ? t.classroom.pauseTimer : t.classroom.startTimer}
                  className="theme-btn-secondary min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                >
                  {timerRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerRunning(false);
                    setSeconds(0);
                  }}
                  aria-label={t.classroom.resetTimer}
                  className="theme-btn-secondary min-h-[38px] min-w-[38px] flex items-center justify-center cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Authentic Green Chalkboard / Clean Paper Stage (Tabs 1–3) */}
      {isSingleClassTab && (
        <div
          ref={stageRef}
          data-board-style={boardStyle}
          data-fullscreen={isFullscreen ? 'true' : 'false'}
          onTouchEnd={handleTouchEnd}
          onDoubleClick={handleDoubleClick}
          className={`${isGreen ? 'green-chalkboard rounded-[22px]' : 'theme-surface'} ${
            isFullscreen
              ? 'fixed inset-0 z-50 rounded-none overflow-y-auto p-5 sm:p-8 lg:p-12 flex flex-col gap-6'
              : 'p-5 sm:p-8 lg:p-10 space-y-5 min-h-[220px]'
          }`}
        >
          <div
            className={`flex flex-wrap items-center justify-between gap-3 pb-4 border-b ${
              isGreen ? 'chalk-divider' : 'border-[var(--border)]'
            }`}
          >
            <div className="space-y-1 min-w-0">
              <p
                className="text-xs sm:text-sm font-bold tracking-wide"
                style={{ color: isGreen ? '#fde68a' : 'var(--accent)' }}
              >
                {isGreen ? t.classroom.greenBoard : t.classroom.cleanPaper} · {t.classroom.doubleTapHint}
              </p>
              <h2
                className="text-2xl sm:text-3xl font-extrabold leading-tight"
                style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}
              >
                {CLASS_LABELS[selectedClass][lang]} — {SUBJECT_LABELS[selectedSubject][lang]}
              </h2>
            </div>

            {isFullscreen && (
              <button
                type="button"
                onClick={() => void exitFullscreen()}
                className="min-h-[42px] px-4 rounded-xl bg-white/15 hover:bg-white/25 text-white border border-white/30 text-sm font-bold flex items-center gap-2 cursor-pointer shrink-0"
              >
                <Minimize2 className="w-4 h-4" aria-hidden="true" />
                <span>{t.classroom.exitFullscreen}</span>
              </button>
            )}
          </div>

          {isFullscreen && showRotateHint && (
            <div
              role="status"
              className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-300/20 border border-amber-200/40 text-amber-100 text-xs sm:text-sm font-bold"
            >
              <Smartphone className="w-4 h-4 shrink-0 rotate-90" aria-hidden="true" />
              <span>{t.classroom.rotateHint}</span>
            </div>
          )}

          {matchingRows.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-6 text-center space-y-2">
              <p
                className="text-lg sm:text-2xl font-extrabold"
                style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}
              >
                ਇਸ ਵਿਸ਼ੇ ਦੇ ਪਾਠ ਜਲਦੀ ਅਪਡੇਟ ਕੀਤੇ ਜਾਣਗੇ।
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {matchingRows.map((row, idx) => {
                const actions = [
                  {
                    key: 'c',
                    fileId: row.panelChapterFileId,
                    url: row.htmlChapterUrl,
                    label: 'ਪਾਠ',
                    bg: '#2563eb',
                  },
                  {
                    key: 'e',
                    fileId: row.panelExerciseFileId,
                    url: row.htmlExerciseUrl,
                    label: 'ਅਭਿਆਸ',
                    bg: '#059669',
                  },
                  {
                    key: 'm',
                    fileId: row.panelMcqFileId,
                    url: row.htmlMcqUrl,
                    label: 'MCQ',
                    bg: '#7c3aed',
                  },
                  {
                    key: 'a',
                    fileId: row.panelActivityFileId,
                    url: row.htmlActivityUrl,
                    label: 'ਗਤੀਵਿਧੀ',
                    bg: '#d97706',
                  },
                ].filter((a) => Boolean(a.fileId || (a.url && isValidHttpsUrl(a.url))));

                return (
                  <div
                    key={`${row.lessonTitle}-${idx}`}
                    className={`p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      isGreen ? 'chalk-card' : 'theme-surface-muted'
                    }`}
                  >
                    <div className="space-y-1 min-w-0">
                      <p className={rowTitleClass} style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}>
                        {idx + 1}. {row.lessonTitle}
                      </p>
                      {(row.author || formatPlainTextNumber(row.pageNo)) && (
                        <p
                          className="text-xs sm:text-sm font-semibold"
                          style={{ color: isGreen ? '#fde68a' : 'var(--text-muted)' }}
                        >
                          {[
                            row.author,
                            formatPlainTextNumber(row.pageNo)
                              ? `ਪੰਨਾ ${formatPlainTextNumber(row.pageNo)}`
                              : '',
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </p>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {isValidHttpsUrl(row.ytChapterUrl) && (
                        <a
                          href={row.ytChapterUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] px-3 rounded-xl bg-red-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>YT ਪਾਠ</span>
                        </a>
                      )}
                      {isValidHttpsUrl(row.ytExerciseUrl) && (
                        <a
                          href={row.ytExerciseUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="min-h-[36px] px-3 rounded-xl bg-rose-600 text-white text-xs font-bold inline-flex items-center gap-1.5"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>YT ਅਭਿਆਸ</span>
                        </a>
                      )}
                      {actions.map((act) => (
                        <button
                          key={act.key}
                          type="button"
                          onClick={() =>
                            onOpenPanel({
                              id: `board-${idx}-${act.key}`,
                              title: `${row.lessonTitle} — ${act.label}`,
                              fileId: act.fileId,
                              directUrl: act.url,
                              badgeLabel: act.label,
                              category: act.key === 'a' ? 'extra' : 'syllabus',
                            })
                          }
                          className="min-h-[36px] px-3.5 rounded-xl text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                          style={{ backgroundColor: act.bg }}
                        >
                          <Play className="w-3 h-3 fill-current" aria-hidden="true" />
                          <span>{act.label}</span>
                        </button>
                      ))}
                      {actions.length === 0 &&
                        !isValidHttpsUrl(row.ytChapterUrl) &&
                        !isValidHttpsUrl(row.ytExerciseUrl) && (
                          <span
                            className="text-xs sm:text-sm font-bold"
                            style={{ color: isGreen ? '#fde68a' : 'var(--text-subtle)' }}
                          >
                            ਜਲਦੀ ਆ ਰਿਹਾ ਹੈ
                          </span>
                        )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
