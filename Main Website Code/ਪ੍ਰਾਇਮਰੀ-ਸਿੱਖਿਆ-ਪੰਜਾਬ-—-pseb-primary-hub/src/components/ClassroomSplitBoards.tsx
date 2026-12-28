import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  Maximize2,
  Minimize2,
  Play,
  Sparkles,
} from 'lucide-react';
import { CLASS_LABELS, SUBJECT_LABELS } from '../config/i18n';
import {
  ClassNumber,
  Lang,
  LessonIndexRow,
  SubjectId,
} from '../types/app';
import {
  ActivePanelRequest,
  PANEL_TYPE_LABELS,
  PanelCatalog,
  PanelTypeCode,
  formatClassFitBadge,
} from '../utils/htmlPanel';
import {
  getAllowedSubjectsForClass,
  getMatchingCommonActivities,
  isSubjectAllowedForClass,
} from '../utils/classSubjects';
import { formatPlainTextNumber, isValidHttpsUrl } from '../utils/sheetApi';

interface SplitBoardProps {
  lang: Lang;
  lessonIndex: LessonIndexRow[];
  panelCatalog: PanelCatalog;
  onOpenPanel: (panel: ActivePanelRequest) => void;
}

interface PaneContentProps {
  paneTitle: string;
  selectedClass: ClassNumber;
  selectedSubject: SubjectId;
  allowedSubjects: SubjectId[];
  showClassPicker: boolean;
  isGreen: boolean;
  fontScale: 'normal' | 'large' | 'xlarge';
  lang: Lang;
  lessonIndex: LessonIndexRow[];
  panelCatalog: PanelCatalog;
  onChangeClass?: (cls: ClassNumber) => void;
  onChangeSubject: (sub: SubjectId) => void;
  onOpenPanel: (panel: ActivePanelRequest) => void;
}

function panelBg(code: PanelTypeCode): string {
  if (code === 'C') return '#2563eb';
  if (code === 'E') return '#059669';
  if (code === 'M') return '#7c3aed';
  return '#d97706';
}

function SplitPaneCard({
  paneTitle,
  selectedClass,
  selectedSubject,
  allowedSubjects,
  showClassPicker,
  isGreen,
  fontScale,
  lang,
  lessonIndex,
  panelCatalog,
  onChangeClass,
  onChangeSubject,
  onOpenPanel,
}: PaneContentProps) {
  const [focusLessonIdx, setFocusLessonIdx] = useState<string>('all');

  const livePanels = useMemo(
    () =>
      panelCatalog.lessons.filter(
        (item) => item.classNum === selectedClass && item.subjectId === selectedSubject
      ),
    [panelCatalog.lessons, selectedClass, selectedSubject]
  );

  const matchingLessons = useMemo(
    () =>
      lessonIndex.filter(
        (row) => row.classNumber === selectedClass && row.subjectId === selectedSubject
      ),
    [lessonIndex, selectedClass, selectedSubject]
  );

  const matchingCommon = useMemo(
    () =>
      getMatchingCommonActivities(
        panelCatalog.commonActivities,
        selectedClass,
        selectedSubject
      ),
    [panelCatalog.commonActivities, selectedClass, selectedSubject]
  );

  const displayedLessons = useMemo(() => {
    if (focusLessonIdx === 'all') return matchingLessons;
    const idx = Number(focusLessonIdx);
    return Number.isFinite(idx) && matchingLessons[idx] ? [matchingLessons[idx]] : matchingLessons;
  }, [matchingLessons, focusLessonIdx]);

  const titleClass =
    fontScale === 'xlarge'
      ? 'text-xl sm:text-2xl font-extrabold'
      : fontScale === 'large'
        ? 'text-base sm:text-lg font-extrabold'
        : 'text-sm sm:text-base font-bold';

  return (
    <article
      className={`rounded-2xl p-4 sm:p-5 flex flex-col gap-3.5 min-w-0 ${
        isGreen ? 'chalk-card' : 'theme-surface-muted border border-[var(--border)]'
      }`}
    >
      {/* Pane Header & Independent Selectors */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <span
            className="text-xs font-extrabold tracking-wide"
            style={{ color: isGreen ? '#fde68a' : 'var(--accent)' }}
          >
            {paneTitle}
          </span>
          <span
            className="text-[11px] font-bold"
            style={{ color: isGreen ? '#e2f5ec' : 'var(--text-subtle)' }}
          >
            {CLASS_LABELS[selectedClass][lang]} · {SUBJECT_LABELS[selectedSubject][lang]}
          </span>
        </div>

        <div className={`grid gap-2 ${showClassPicker ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {showClassPicker && onChangeClass && (
            <div className="relative">
              <select
                aria-label={`${paneTitle} ਜਮਾਤ ਚੁਣੋ`}
                value={String(selectedClass)}
                onChange={(e) => {
                  const next = Number(e.target.value) as ClassNumber;
                  if (next >= 1 && next <= 5) {
                    setFocusLessonIdx('all');
                    onChangeClass(next);
                  }
                }}
                className="w-full min-h-[38px] pl-3 pr-8 rounded-xl text-xs font-extrabold appearance-none cursor-pointer outline-none"
                style={{
                  backgroundColor: isGreen ? 'rgba(255,255,255,0.14)' : 'var(--surface)',
                  color: isGreen ? '#ffffff' : 'var(--text)',
                  border: isGreen ? '1px solid rgba(255,255,255,0.28)' : '1px solid var(--border-strong)',
                }}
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
                className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                style={{ color: isGreen ? '#fde68a' : 'var(--text-subtle)' }}
                aria-hidden="true"
              />
            </div>
          )}

          <div className="relative">
            <select
              aria-label={`${paneTitle} ਵਿਸ਼ਾ ਚੁਣੋ`}
              value={selectedSubject}
              onChange={(e) => {
                setFocusLessonIdx('all');
                onChangeSubject(e.target.value as SubjectId);
              }}
              className="w-full min-h-[38px] pl-3 pr-8 rounded-xl text-xs font-extrabold appearance-none cursor-pointer outline-none"
              style={{
                backgroundColor: isGreen ? 'rgba(255,255,255,0.14)' : 'var(--surface)',
                color: isGreen ? '#ffffff' : 'var(--text)',
                border: isGreen ? '1px solid rgba(255,255,255,0.28)' : '1px solid var(--border-strong)',
              }}
            >
              {allowedSubjects.map((sub) => (
                <option
                  key={sub}
                  value={sub}
                  style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                >
                  {SUBJECT_LABELS[sub][lang]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: isGreen ? '#fde68a' : 'var(--text-subtle)' }}
              aria-hidden="true"
            />
          </div>
        </div>

        {matchingLessons.length > 1 && (
          <div className="relative">
            <select
              aria-label={`${paneTitle} ਪਾਠ ਚੁਣੋ`}
              value={focusLessonIdx}
              onChange={(e) => setFocusLessonIdx(e.target.value)}
              className="w-full min-h-[34px] pl-3 pr-8 rounded-xl text-xs font-bold appearance-none cursor-pointer outline-none"
              style={{
                backgroundColor: isGreen ? 'rgba(255,255,255,0.08)' : 'var(--surface)',
                color: isGreen ? '#fde68a' : 'var(--text-muted)',
                border: isGreen ? '1px solid rgba(255,255,255,0.18)' : '1px solid var(--border)',
              }}
            >
              <option value="all" style={{ backgroundColor: '#ffffff', color: '#0f172a' }}>
                ਸਾਰੇ ਪਾਠ ({matchingLessons.length})
              </option>
              {matchingLessons.map((row, idx) => (
                <option
                  key={`${row.lessonTitle}-${idx}`}
                  value={String(idx)}
                  style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                >
                  {row.lessonNo ? `ਪਾਠ ${formatPlainTextNumber(row.lessonNo)}: ` : ''}
                  {row.lessonTitle}
                </option>
              ))}
            </select>
            <ChevronDown
              className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: isGreen ? '#fde68a' : 'var(--text-subtle)' }}
              aria-hidden="true"
            />
          </div>
        )}
      </div>

      {/* Live Ready Panels */}
      {livePanels.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {livePanels.map((item) => {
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
                className="min-h-[36px] px-3 rounded-xl text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shadow-sm hover:opacity-90"
                style={{ backgroundColor: panelBg(item.typeCode) }}
              >
                <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                <span>
                  ਪਾਠ {item.lessonNo} · {label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Matching Extra / Multi-Class Activities */}
      {matchingCommon.length > 0 && (
        <div className="space-y-2">
          {matchingCommon.map((act) => {
            const badge = formatClassFitBadge(act.classes, lang);
            return (
              <div
                key={act.fileId}
                className="p-3 rounded-xl flex items-center justify-between gap-2 border"
                style={{
                  backgroundColor: isGreen ? 'rgba(16,185,129,0.18)' : 'var(--surface)',
                  borderColor: isGreen ? 'rgba(110,231,183,0.5)' : '#6ee7b7',
                }}
              >
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-300">
                    <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                    <span style={{ color: isGreen ? '#a7f3d0' : '#059669' }}>{badge}</span>
                  </span>
                  <p
                    className="text-xs sm:text-sm font-extrabold truncate"
                    style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}
                  >
                    {act.title}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onOpenPanel({
                      id: act.fileId,
                      title: act.title,
                      fileId: act.fileId,
                      badgeLabel: badge,
                      category: 'extra',
                    })
                  }
                  className="min-h-[32px] px-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-extrabold inline-flex items-center gap-1 cursor-pointer shrink-0"
                >
                  <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                  <span>ਲਾਈਵ ਚਲਾਓ</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Lessons List */}
      <div className="flex-1 space-y-2 pt-1 border-t" style={{ borderColor: isGreen ? 'rgba(255,255,255,0.15)' : 'var(--border)' }}>
        {displayedLessons.length === 0 ? (
          livePanels.length === 0 && matchingCommon.length === 0 ? (
            <p
              className="py-5 text-center text-xs sm:text-sm font-semibold"
              style={{ color: isGreen ? '#e2f5ec' : 'var(--text-muted)' }}
            >
              ਇਸ ਵਿਸ਼ੇ ਦੇ ਪਾਠ ਜਲਦੀ ਅਪਡੇਟ ਕੀਤੇ ਜਾਣਗੇ।
            </p>
          ) : null
        ) : (
          displayedLessons.slice(0, focusLessonIdx === 'all' ? 8 : 1).map((row, idx) => {
            const pageText = formatPlainTextNumber(row.pageNo);
            const actions = [
              { key: 'c', fileId: row.panelChapterFileId, url: row.htmlChapterUrl, label: 'ਪਾਠ', bg: '#2563eb' },
              { key: 'e', fileId: row.panelExerciseFileId, url: row.htmlExerciseUrl, label: 'ਅਭਿਆਸ', bg: '#059669' },
              { key: 'm', fileId: row.panelMcqFileId, url: row.htmlMcqUrl, label: 'MCQ', bg: '#7c3aed' },
              { key: 'a', fileId: row.panelActivityFileId, url: row.htmlActivityUrl, label: 'ਗਤੀਵਿਧੀ', bg: '#d97706' },
            ].filter((a) => Boolean(a.fileId || (a.url && isValidHttpsUrl(a.url))));

            return (
              <div
                key={`${row.lessonTitle}-${idx}`}
                className="p-2.5 rounded-xl space-y-1.5"
                style={{
                  backgroundColor: isGreen ? 'rgba(0,0,0,0.18)' : 'var(--surface)',
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className={titleClass} style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}>
                    {row.lessonNo ? `${formatPlainTextNumber(row.lessonNo)}. ` : `${idx + 1}. `}
                    {row.lessonTitle}
                  </p>
                  {pageText && (
                    <span
                      className="text-[11px] font-semibold whitespace-nowrap shrink-0"
                      style={{ color: isGreen ? '#fde68a' : 'var(--text-subtle)' }}
                    >
                      ਪੰਨਾ {pageText}
                    </span>
                  )}
                </div>
                {row.author && (
                  <p
                    className="text-[11px] font-semibold"
                    style={{ color: isGreen ? '#d1fae5' : 'var(--text-muted)' }}
                  >
                    ਲੇਖਕ: {row.author}
                  </p>
                )}
                {actions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {actions.map((act) => (
                      <button
                        key={act.key}
                        type="button"
                        onClick={() =>
                          onOpenPanel({
                            id: `split-${selectedClass}-${selectedSubject}-${idx}-${act.key}`,
                            title: `${row.lessonTitle} — ${act.label}`,
                            fileId: act.fileId,
                            directUrl: act.url,
                            badgeLabel: act.label,
                            category: act.key === 'a' ? 'extra' : 'syllabus',
                          })
                        }
                        className="min-h-[28px] px-2.5 rounded-lg text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                        style={{ backgroundColor: act.bg }}
                      >
                        <Play className="w-2.5 h-2.5 fill-current" aria-hidden="true" />
                        <span>{act.label}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </article>
  );
}

function useFullscreenStage() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const exitFullscreen = useCallback(async () => {
    setIsFullscreen(false);
    try {
      if (document.fullscreenElement && typeof document.exitFullscreen === 'function') {
        await document.exitFullscreen();
      }
    } catch {
      // Fallback overlay exit handled above
    }
  }, []);

  const toggleFullscreen = useCallback(async () => {
    if (isFullscreen) {
      await exitFullscreen();
      return;
    }
    setIsFullscreen(true);
    try {
      if (stageRef.current && typeof stageRef.current.requestFullscreen === 'function') {
        await stageRef.current.requestFullscreen();
      }
    } catch {
      // CSS fixed fullscreen overlay still active
    }
  }, [isFullscreen, exitFullscreen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isFullscreen) void exitFullscreen();
    };
    const onChange = () => {
      if (!document.fullscreenElement && isFullscreen) setIsFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    document.addEventListener('fullscreenchange', onChange);
    return () => {
      window.removeEventListener('keydown', onKey);
      document.removeEventListener('fullscreenchange', onChange);
    };
  }, [isFullscreen, exitFullscreen]);

  return { stageRef, isFullscreen, toggleFullscreen, exitFullscreen };
}

export function MultiClassSplitBoard({
  lang,
  lessonIndex,
  panelCatalog,
  onOpenPanel,
}: SplitBoardProps) {
  const [leftClass, setLeftClass] = useState<ClassNumber>(4);
  const [leftSubject, setLeftSubject] = useState<SubjectId>('punjabi');
  const [rightClass, setRightClass] = useState<ClassNumber>(5);
  const [rightSubject, setRightSubject] = useState<SubjectId>('punjabi');
  const [boardStyle, setBoardStyle] = useState<'green' | 'paper'>('green');
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const { stageRef, isFullscreen, toggleFullscreen, exitFullscreen } = useFullscreenStage();

  const isGreen = boardStyle === 'green';

  const handleLeftClass = (nextCls: ClassNumber) => {
    setLeftClass(nextCls);
    if (!isSubjectAllowedForClass(nextCls, leftSubject)) {
      setLeftSubject('punjabi');
    }
  };

  const handleRightClass = (nextCls: ClassNumber) => {
    setRightClass(nextCls);
    if (!isSubjectAllowedForClass(nextCls, rightSubject)) {
      setRightSubject('punjabi');
    }
  };

  return (
    <section
      ref={stageRef}
      className={`${isGreen ? 'green-chalkboard rounded-[22px]' : 'theme-surface'} ${
        isFullscreen
          ? 'fixed inset-0 z-50 rounded-none overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-4'
          : 'p-4 sm:p-6 space-y-4'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b ${
          isGreen ? 'chalk-divider' : 'border-[var(--border)]'
        }`}
      >
        <div className="space-y-0.5 min-w-0">
          <h2
            className="text-lg sm:text-xl font-extrabold"
            style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}
          >
            ਸਾਂਝੀਆਂ ਜਮਾਤਾਂ
          </h2>
          <p className="text-xs" style={{ color: isGreen ? '#fde68a' : 'var(--text-muted)' }}>
            ਇੱਕੋ ਸਕ੍ਰੀਨ 'ਤੇ 2 ਵੱਖ-ਵੱਖ ਜਮਾਤਾਂ ਨਾਲ-ਨਾਲ ਪੜ੍ਹਾਓ।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="inline-flex rounded-xl overflow-hidden border border-white/20">
            {(['green', 'paper'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setBoardStyle(st)}
                className="min-h-[34px] px-2.5 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    boardStyle === st
                      ? st === 'green'
                        ? '#15402f'
                        : '#ffffff'
                      : isGreen
                        ? 'rgba(255,255,255,0.12)'
                        : 'var(--surface-muted)',
                  color:
                    boardStyle === st
                      ? st === 'green'
                        ? '#fef08a'
                        : '#0f172a'
                      : isGreen
                        ? '#ffffff'
                        : 'var(--text-muted)',
                }}
              >
                {st === 'green' ? 'ਹਰਾ ਬੋਰਡ' : 'ਸਾਫ਼ ਕਾਗਜ਼'}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl overflow-hidden border border-white/20">
            {(['normal', 'large', 'xlarge'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                className="min-h-[34px] px-2.5 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    fontScale === sz
                      ? isGreen
                        ? '#fde68a'
                        : 'var(--accent)'
                      : isGreen
                        ? 'rgba(255,255,255,0.12)'
                        : 'var(--surface-muted)',
                  color:
                    fontScale === sz
                      ? isGreen
                        ? '#0f172a'
                        : '#ffffff'
                      : isGreen
                        ? '#ffffff'
                        : 'var(--text-muted)',
                }}
              >
                {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => (isFullscreen ? void exitFullscreen() : void toggleFullscreen())}
            className="min-h-[36px] px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isFullscreen ? 'ਬਾਹਰ ਨਿਕਲੋ' : 'ਫੁੱਲ ਸਕ੍ਰੀਨ'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
        <SplitPaneCard
          paneTitle="ਬੋਰਡ 1"
          selectedClass={leftClass}
          selectedSubject={leftSubject}
          allowedSubjects={getAllowedSubjectsForClass(leftClass)}
          showClassPicker
          isGreen={isGreen}
          fontScale={fontScale}
          lang={lang}
          lessonIndex={lessonIndex}
          panelCatalog={panelCatalog}
          onChangeClass={handleLeftClass}
          onChangeSubject={setLeftSubject}
          onOpenPanel={onOpenPanel}
        />

        <SplitPaneCard
          paneTitle="ਬੋਰਡ 2"
          selectedClass={rightClass}
          selectedSubject={rightSubject}
          allowedSubjects={getAllowedSubjectsForClass(rightClass)}
          showClassPicker
          isGreen={isGreen}
          fontScale={fontScale}
          lang={lang}
          lessonIndex={lessonIndex}
          panelCatalog={panelCatalog}
          onChangeClass={handleRightClass}
          onChangeSubject={setRightSubject}
          onOpenPanel={onOpenPanel}
        />
      </div>
    </section>
  );
}

export function MultiSubjectSplitBoard({
  lang,
  lessonIndex,
  panelCatalog,
  onOpenPanel,
}: SplitBoardProps) {
  const [selectedClass, setSelectedClass] = useState<ClassNumber>(1);
  const [paneCount, setPaneCount] = useState<2 | 3>(3);
  const [paneSubjects, setPaneSubjects] = useState<[SubjectId, SubjectId, SubjectId]>([
    'punjabi',
    'maths',
    'english',
  ]);
  const [boardStyle, setBoardStyle] = useState<'green' | 'paper'>('green');
  const [fontScale, setFontScale] = useState<'normal' | 'large' | 'xlarge'>('normal');
  const { stageRef, isFullscreen, toggleFullscreen, exitFullscreen } = useFullscreenStage();

  const allowedSubjects = useMemo(
    () => getAllowedSubjectsForClass(selectedClass),
    [selectedClass]
  );

  const handleClassChange = (nextCls: ClassNumber) => {
    setSelectedClass(nextCls);
    const allowed = getAllowedSubjectsForClass(nextCls);
    setPaneSubjects((prev) => [
      allowed.includes(prev[0]) ? prev[0] : allowed[0],
      allowed.includes(prev[1]) ? prev[1] : allowed[1] || allowed[0],
      allowed.includes(prev[2]) ? prev[2] : allowed[2] || allowed[0],
    ]);
  };

  const updatePaneSubject = (index: 0 | 1 | 2, sub: SubjectId) => {
    setPaneSubjects((prev) => {
      const next: [SubjectId, SubjectId, SubjectId] = [...prev];
      next[index] = sub;
      return next;
    });
  };

  const isGreen = boardStyle === 'green';

  return (
    <section
      ref={stageRef}
      className={`${isGreen ? 'green-chalkboard rounded-[22px]' : 'theme-surface'} ${
        isFullscreen
          ? 'fixed inset-0 z-50 rounded-none overflow-y-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-4'
          : 'p-4 sm:p-6 space-y-4'
      }`}
    >
      <div
        className={`flex flex-wrap items-center justify-between gap-2.5 pb-3 border-b ${
          isGreen ? 'chalk-divider' : 'border-[var(--border)]'
        }`}
      >
        <div className="space-y-0.5 min-w-0">
          <h2
            className="text-lg sm:text-xl font-extrabold"
            style={{ color: isGreen ? '#ffffff' : 'var(--text)' }}
          >
            ਸਾਂਝੇ ਵਿਸ਼ੇ
          </h2>
          <p className="text-xs" style={{ color: isGreen ? '#fde68a' : 'var(--text-muted)' }}>
            ਇੱਕੋ ਜਮਾਤ ਦੇ 2 ਜਾਂ 3 ਵਿਸ਼ੇ ਇੱਕੋ ਬਲੈਕਬੋਰਡ 'ਤੇ ਨਾਲ-ਨਾਲ ਦੇਖੋ।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
          <div className="relative">
            <select
              aria-label="ਜਮਾਤ ਚੁਣੋ"
              value={String(selectedClass)}
              onChange={(e) => {
                const next = Number(e.target.value) as ClassNumber;
                if (next >= 1 && next <= 5) handleClassChange(next);
              }}
              className="min-h-[36px] pl-3 pr-8 rounded-xl text-xs font-extrabold appearance-none cursor-pointer outline-none"
              style={{
                backgroundColor: isGreen ? 'rgba(255,255,255,0.16)' : 'var(--surface-muted)',
                color: isGreen ? '#ffffff' : 'var(--text)',
                border: isGreen ? '1px solid rgba(255,255,255,0.3)' : '1px solid var(--border-strong)',
              }}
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
              className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: isGreen ? '#fde68a' : 'var(--text-subtle)' }}
              aria-hidden="true"
            />
          </div>

          <div className="inline-flex rounded-xl overflow-hidden border border-white/20">
            {([2, 3] as const).map((cnt) => (
              <button
                key={cnt}
                type="button"
                onClick={() => setPaneCount(cnt)}
                className="min-h-[34px] px-3 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    paneCount === cnt
                      ? isGreen
                        ? '#fde68a'
                        : 'var(--accent)'
                      : isGreen
                        ? 'rgba(255,255,255,0.12)'
                        : 'var(--surface-muted)',
                  color:
                    paneCount === cnt
                      ? isGreen
                        ? '#0f172a'
                        : '#ffffff'
                      : isGreen
                        ? '#ffffff'
                        : 'var(--text-muted)',
                }}
              >
                {cnt} ਵਿਸ਼ੇ
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl overflow-hidden border border-white/20">
            {(['green', 'paper'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setBoardStyle(st)}
                className="min-h-[34px] px-2.5 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    boardStyle === st
                      ? st === 'green'
                        ? '#15402f'
                        : '#ffffff'
                      : isGreen
                        ? 'rgba(255,255,255,0.12)'
                        : 'var(--surface-muted)',
                  color:
                    boardStyle === st
                      ? st === 'green'
                        ? '#fef08a'
                        : '#0f172a'
                      : isGreen
                        ? '#ffffff'
                        : 'var(--text-muted)',
                }}
              >
                {st === 'green' ? 'ਹਰਾ ਬੋਰਡ' : 'ਸਾਫ਼ ਕਾਗਜ਼'}
              </button>
            ))}
          </div>

          <div className="inline-flex rounded-xl overflow-hidden border border-white/20">
            {(['normal', 'large', 'xlarge'] as const).map((sz) => (
              <button
                key={sz}
                type="button"
                onClick={() => setFontScale(sz)}
                className="min-h-[34px] px-2.5 text-xs font-bold cursor-pointer"
                style={{
                  backgroundColor:
                    fontScale === sz
                      ? isGreen
                        ? '#fde68a'
                        : 'var(--accent)'
                      : isGreen
                        ? 'rgba(255,255,255,0.12)'
                        : 'var(--surface-muted)',
                  color:
                    fontScale === sz
                      ? isGreen
                        ? '#0f172a'
                        : '#ffffff'
                      : isGreen
                        ? '#ffffff'
                        : 'var(--text-muted)',
                }}
              >
                {sz === 'normal' ? 'A' : sz === 'large' ? 'A+' : 'A++'}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => (isFullscreen ? void exitFullscreen() : void toggleFullscreen())}
            className="min-h-[36px] px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
          >
            {isFullscreen ? (
              <Minimize2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
            )}
            <span>{isFullscreen ? 'ਬਾਹਰ ਨਿਕਲੋ' : 'ਫੁੱਲ ਸਕ੍ਰੀਨ'}</span>
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-4 flex-1 ${
          paneCount === 3 ? 'md:grid-cols-2 lg:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        {([0, 1, 2] as const).slice(0, paneCount).map((idx) => (
          <SplitPaneCard
            key={idx}
            paneTitle={`ਵਿਸ਼ਾ ${idx + 1}`}
            selectedClass={selectedClass}
            selectedSubject={paneSubjects[idx]}
            allowedSubjects={allowedSubjects}
            showClassPicker={false}
            isGreen={isGreen}
            fontScale={fontScale}
            lang={lang}
            lessonIndex={lessonIndex}
            panelCatalog={panelCatalog}
            onChangeSubject={(sub) => updatePaneSubject(idx, sub)}
            onOpenPanel={onOpenPanel}
          />
        ))}
      </div>
    </section>
  );
}
