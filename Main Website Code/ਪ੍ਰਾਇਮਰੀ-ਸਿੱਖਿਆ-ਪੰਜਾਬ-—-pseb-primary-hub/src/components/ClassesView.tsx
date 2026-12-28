import { useMemo, useState } from 'react';
import { BookOpen, CheckSquare, ChevronDown, Play, Sparkles } from 'lucide-react';
import { CLASS_LABELS, DICT, SUBJECT_LABELS } from '../config/i18n';
import { ClassNumber, DropdownLists, Lang, LessonIndexRow, SubjectId } from '../types/app';
import { ActivePanelRequest, CommonActivityItem, formatClassFitBadge } from '../utils/htmlPanel';
import {
  getAllowedSubjectsForClass,
  getMatchingCommonActivities,
} from '../utils/classSubjects';
import { formatPlainTextNumber, isValidHttpsUrl } from '../utils/sheetApi';

interface ClassesViewProps {
  lang: Lang;
  selectedClass: ClassNumber | 'all';
  selectedSubject: SubjectId | null;
  dropdownLists: DropdownLists;
  lessonIndex: LessonIndexRow[];
  commonActivities: CommonActivityItem[];
  loading: boolean;
  onSelectClass: (cls: ClassNumber | 'all') => void;
  onSelectSubject: (sub: SubjectId | null) => void;
  onOpenPanel: (panel: ActivePanelRequest) => void;
}

function YouTubePill({ href, label }: { href: string; label: string }) {
  if (!isValidHttpsUrl(href)) {
    return (
      <span
        className="inline-flex items-center justify-center min-w-[42px] h-[28px] text-xs select-none"
        style={{ color: 'var(--text-subtle)', opacity: 0.55 }}
      >
        —
      </span>
    );
  }
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center justify-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap bg-red-600/10 text-red-600 dark:text-red-400 border border-red-600/20 hover:bg-red-600 hover:text-white transition-colors"
    >
      <Play className="w-2.5 h-2.5 fill-current shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </a>
  );
}

function PanelPill({
  fileId,
  directUrl,
  label,
  tone,
  onClick,
}: {
  fileId?: string;
  directUrl?: string;
  label: string;
  tone: 'chapter' | 'exercise' | 'mcq' | 'activity';
  onClick: () => void;
}) {
  const hasRealTarget = Boolean(fileId || (directUrl && isValidHttpsUrl(directUrl)));
  if (!hasRealTarget) {
    return (
      <span
        className="inline-flex items-center justify-center min-w-[42px] h-[28px] text-xs select-none"
        style={{ color: 'var(--text-subtle)', opacity: 0.55 }}
      >
        —
      </span>
    );
  }

  const toneMap = {
    chapter: { fg: '#2563eb', bg: 'rgba(37, 99, 235, 0.09)', border: 'rgba(37, 99, 235, 0.22)', Icon: BookOpen },
    exercise: { fg: '#059669', bg: 'rgba(5, 150, 105, 0.09)', border: 'rgba(5, 150, 105, 0.22)', Icon: BookOpen },
    mcq: { fg: '#7c3aed', bg: 'rgba(124, 58, 237, 0.09)', border: 'rgba(124, 58, 237, 0.22)', Icon: CheckSquare },
    activity: { fg: '#d97706', bg: 'rgba(217, 119, 6, 0.1)', border: 'rgba(217, 119, 6, 0.24)', Icon: Sparkles },
  }[tone];

  const { Icon } = toneMap;
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex items-center justify-center gap-1 min-h-[28px] px-2.5 rounded-full text-[11px] font-semibold whitespace-nowrap border transition-all cursor-pointer hover:opacity-85 active:scale-[0.97]"
      style={{ color: toneMap.fg, backgroundColor: toneMap.bg, borderColor: toneMap.border }}
    >
      <Icon className="w-3 h-3 shrink-0" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

export function ClassesView({
  lang,
  selectedClass,
  selectedSubject,
  lessonIndex,
  commonActivities,
  loading,
  onSelectClass,
  onSelectSubject,
  onOpenPanel,
}: ClassesViewProps) {
  const t = DICT[lang];
  const [otherMode, setOtherMode] = useState(false);

  const activeClass: ClassNumber | null =
    otherMode || selectedClass === 'all' ? null : selectedClass;

  const subjectOptions = useMemo(() => {
    if (!activeClass) return [];
    return getAllowedSubjectsForClass(activeClass).map((id) => ({
      id,
      label: SUBJECT_LABELS[id][lang],
    }));
  }, [activeClass, lang]);

  const handleClassSelectChange = (value: string) => {
    if (!value) {
      setOtherMode(true);
      onSelectClass('all');
      onSelectSubject(null);
      return;
    }
    const nextCls = Number(value) as ClassNumber;
    if (nextCls >= 1 && nextCls <= 5) {
      setOtherMode(false);
      onSelectClass(nextCls);
      onSelectSubject(null);
    }
  };

  const handleOtherActivitiesClick = () => {
    setOtherMode(true);
    onSelectClass('all');
    onSelectSubject(null);
  };

  const isLessonViewReady = !otherMode && activeClass !== null && selectedSubject !== null;

  const filtered = useMemo(() => {
    if (!isLessonViewReady) return [];
    return lessonIndex.filter(
      (row) => row.classNumber === activeClass && row.subjectId === selectedSubject
    );
  }, [lessonIndex, isLessonViewReady, activeClass, selectedSubject]);

  const matchingCommon = useMemo(
    () =>
      otherMode
        ? commonActivities
        : isLessonViewReady
          ? getMatchingCommonActivities(commonActivities, activeClass, selectedSubject)
          : [],
    [commonActivities, otherMode, isLessonViewReady, activeClass, selectedSubject]
  );

  const countLabel = otherMode
    ? commonActivities.length
    : isLessonViewReady
      ? filtered.length
      : 0;

  return (
    <div className="space-y-6 view-enter">
      {/* Page Header */}
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div className="space-y-1">
          <h1
            className="text-2xl sm:text-3xl font-extrabold tracking-tight"
            style={{ color: 'var(--text)' }}
          >
            {otherMode ? 'ਹੋਰ ਗਤੀਵਿਧੀਆਂ' : t.classes.title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {otherMode
              ? 'ਪਾਠ ਪੁਸਤਕ ਤੋਂ ਵੱਖਰੀਆਂ ਰੋਚਕ ਗਤੀਵਿਧੀਆਂ — 1-ਕਲਿੱਕ \'ਤੇ ਲਾਈਵ ਚਲਾਓ।'
              : t.classes.subtitle}
          </p>
        </div>
        <span
          className="text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full border"
          style={{
            backgroundColor: 'var(--surface)',
            color: 'var(--text-muted)',
            borderColor: 'var(--border)',
            fontFamily: 'var(--font-mono)',
          }}
        >
          {countLabel}
        </span>
      </header>

      {/* Clean 2-Control Selector Bar */}
      <div className="theme-surface p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <div className="relative">
            <select
              aria-label="ਜਮਾਤ ਚੁਣੋ"
              value={activeClass ? String(activeClass) : ''}
              onChange={(e) => handleClassSelectChange(e.target.value)}
              className={`w-full min-h-[44px] pl-3.5 pr-10 text-sm font-semibold theme-control appearance-none cursor-pointer outline-none ${
                activeClass ? 'theme-btn-primary' : 'ui-input'
              }`}
            >
              <option value="" disabled={!otherMode}>
                ਜਮਾਤ ਚੁਣੋ
              </option>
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
              className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: activeClass ? 'var(--accent-contrast)' : 'var(--text-subtle)' }}
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            onClick={handleOtherActivitiesClick}
            aria-pressed={otherMode}
            className={`w-full min-h-[44px] px-4 text-sm font-semibold theme-control flex items-center justify-center gap-2 cursor-pointer transition-all whitespace-nowrap ${
              otherMode ? 'theme-btn-primary' : 'theme-btn-secondary'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: otherMode ? undefined : 'var(--success)' }} aria-hidden="true" />
            <span>ਹੋਰ ਗਤੀਵਿਧੀਆਂ</span>
          </button>
        </div>

        {/* Strict Class-only Subject Buttons — NO "ਸਾਰੇ ਵਿਸ਼ੇ" button */}
        {!otherMode && activeClass && (
          <div className="flex flex-wrap items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
            {subjectOptions.map((sub) => {
              const active = selectedSubject === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => onSelectSubject(sub.id)}
                  aria-pressed={active}
                  className={`min-h-[36px] px-4 text-xs sm:text-[13px] font-semibold rounded-full whitespace-nowrap shrink-0 cursor-pointer transition-all border ${
                    active ? 'theme-btn-primary' : 'hover:bg-[var(--surface-hover)]'
                  }`}
                  style={
                    active
                      ? undefined
                      : {
                          backgroundColor: 'var(--surface-muted)',
                          color: 'var(--text)',
                          borderColor: 'var(--border)',
                        }
                  }
                >
                  {sub.label}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Lesson Table (strict Class -> Subject gate) */}
      {!otherMode && (
        <section className="theme-surface overflow-hidden">
          {!activeClass ? (
            <div className="p-12 sm:p-16 text-center space-y-2">
              <div
                className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center border mb-3"
                style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-subtle)' }}
              >
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-base font-bold" style={{ color: 'var(--text)' }}>
                ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਜਮਾਤ ਚੁਣੋ
              </p>
              <p className="text-xs sm:text-sm max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>
                ਉੱਪਰੋਂ ਜਮਾਤ ਚੁਣਨ 'ਤੇ ਉਸ ਜਮਾਤ ਦੇ ਵਿਸ਼ੇ ਦਿਖਾਈ ਦੇਣਗੇ।
              </p>
            </div>
          ) : !selectedSubject ? (
            <div className="p-12 sm:p-16 text-center space-y-2">
              <div
                className="w-11 h-11 mx-auto rounded-2xl flex items-center justify-center border mb-3"
                style={{ backgroundColor: 'var(--surface-muted)', borderColor: 'var(--border)', color: 'var(--text-subtle)' }}
              >
                <BookOpen className="w-5 h-5" aria-hidden="true" />
              </div>
              <p className="text-base font-bold" style={{ color: 'var(--text)' }}>
                ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਵਿਸ਼ਾ ਚੁਣੋ
              </p>
              <p className="text-xs sm:text-sm max-w-sm mx-auto" style={{ color: 'var(--text-muted)' }}>
                {CLASS_LABELS[activeClass][lang]} ਦੇ ਪਾਠ ਦੇਖਣ ਲਈ ਉੱਪਰੋਂ ਕੋਈ ਇੱਕ ਵਿਸ਼ਾ ਚੁਣੋ।
              </p>
            </div>
          ) : loading && filtered.length === 0 ? (
            <div className="p-12 text-center text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
              {t.common.loading}
            </div>
          ) : filtered.length === 0 ? (
            <div className="p-12 text-center space-y-1.5">
              <p className="text-sm sm:text-base font-bold" style={{ color: 'var(--text)' }}>
                ਇਸ ਵਿਸ਼ੇ ਦੇ ਪਾਠ ਜਲਦੀ ਅਪਡੇਟ ਕੀਤੇ ਜਾਣਗੇ।
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[880px] border-collapse text-left">
                <thead>
                  <tr
                    className="border-b text-[11px] font-semibold uppercase tracking-wide"
                    style={{
                      backgroundColor: 'var(--surface-muted)',
                      borderColor: 'var(--border)',
                      color: 'var(--text-muted)',
                    }}
                  >
                    <th scope="col" className="py-3 px-4 w-[68px] whitespace-nowrap">
                      ਲੜੀ ਨੰ.
                    </th>
                    <th scope="col" className="py-3 px-4 whitespace-nowrap">
                      ਪਾਠ ਦਾ ਨਾਮ
                    </th>
                    <th scope="col" className="py-3 px-4 whitespace-nowrap">
                      ਲੇਖਕ
                    </th>
                    <th scope="col" className="py-3 px-4 w-[82px] whitespace-nowrap text-center">
                      ਪੰਨਾ ਨੰ.
                    </th>
                    <th scope="col" className="py-3 px-4 whitespace-nowrap text-center">
                      YouTube (ਪਾਠ / ਅਭਿਆਸ)
                    </th>
                    <th scope="col" className="py-3 px-4 whitespace-nowrap text-center">
                      ਇੰਟਰਐਕਟਿਵ ਪੈਨਲ (ਪਾਠ / ਅਭਿਆਸ / MCQ / ਗਤੀਵਿਧੀ)
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y" style={{ borderColor: 'var(--border)' }}>
                  {filtered.map((row, idx) => (
                    <tr
                      key={`${row.classLabel}-${row.subjectRaw}-${row.lessonTitle}-${idx}`}
                      className="hover:bg-[var(--surface-hover)] transition-colors"
                      style={{ borderColor: 'var(--border)' }}
                    >
                      <td
                        className="py-3.5 px-4 text-xs font-semibold tabular-nums whitespace-nowrap"
                        style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </td>
                      <td className="py-3.5 px-4 text-sm font-semibold" style={{ color: 'var(--text)' }}>
                        <div>
                          <span>
                            {row.lessonNo && !row.lessonTitle.startsWith(`ਪਾਠ ${row.lessonNo}`)
                              ? `ਪਾਠ ${formatPlainTextNumber(row.lessonNo)}: `
                              : ''}
                            {row.lessonTitle}
                          </span>
                        </div>
                        {row.subjectId === 'punjabi' && row.author && (
                          <p className="text-[11px] font-medium mt-0.5" style={{ color: 'var(--text-subtle)' }}>
                            ਲੇਖਕ: {row.author}
                          </p>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-xs sm:text-sm whitespace-nowrap" style={{ color: 'var(--text-muted)' }}>
                        {row.author || '—'}
                      </td>
                      <td
                        className="py-3.5 px-4 text-xs sm:text-sm tabular-nums text-center whitespace-nowrap"
                        style={{ color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}
                      >
                        {formatPlainTextNumber(row.pageNo) || '—'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <YouTubePill href={row.ytChapterUrl} label="ਪਾਠ" />
                          <YouTubePill href={row.ytExerciseUrl} label="ਅਭਿਆਸ" />
                        </div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <PanelPill
                            fileId={row.panelChapterFileId}
                            directUrl={row.htmlChapterUrl}
                            label="ਪਾਠ"
                            tone="chapter"
                            onClick={() =>
                              onOpenPanel({
                                id: `${row.classLabel}-${row.subjectRaw}-${idx}-c`,
                                title: `${row.lessonTitle} — ਪਾਠ`,
                                fileId: row.panelChapterFileId,
                                directUrl: row.htmlChapterUrl,
                                badgeLabel: 'ਪਾਠ',
                                category: 'syllabus',
                              })
                            }
                          />
                          <PanelPill
                            fileId={row.panelExerciseFileId}
                            directUrl={row.htmlExerciseUrl}
                            label="ਅਭਿਆਸ"
                            tone="exercise"
                            onClick={() =>
                              onOpenPanel({
                                id: `${row.classLabel}-${row.subjectRaw}-${idx}-e`,
                                title: `${row.lessonTitle} — ਅਭਿਆਸ`,
                                fileId: row.panelExerciseFileId,
                                directUrl: row.htmlExerciseUrl,
                                badgeLabel: 'ਅਭਿਆਸ',
                                category: 'syllabus',
                              })
                            }
                          />
                          <PanelPill
                            fileId={row.panelMcqFileId}
                            directUrl={row.htmlMcqUrl}
                            label="MCQ"
                            tone="mcq"
                            onClick={() =>
                              onOpenPanel({
                                id: `${row.classLabel}-${row.subjectRaw}-${idx}-m`,
                                title: `${row.lessonTitle} — MCQ`,
                                fileId: row.panelMcqFileId,
                                directUrl: row.htmlMcqUrl,
                                badgeLabel: 'MCQ',
                                category: 'syllabus',
                              })
                            }
                          />
                          <PanelPill
                            fileId={row.panelActivityFileId}
                            directUrl={row.htmlActivityUrl}
                            label="ਗਤੀਵਿਧੀ"
                            tone="activity"
                            onClick={() =>
                              onOpenPanel({
                                id: `${row.classLabel}-${row.subjectRaw}-${idx}-a`,
                                title: `${row.lessonTitle} — ਗਤੀਵਿਧੀ`,
                                fileId: row.panelActivityFileId,
                                directUrl: row.htmlActivityUrl,
                                badgeLabel: 'ਗਤੀਵਿਧੀ',
                                category: 'extra',
                              })
                            }
                          />
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {/* ਹੋਰ ਗਤੀਵਿਧੀਆਂ Section */}
      {(otherMode || matchingCommon.length > 0) && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="space-y-0.5">
              <h2 className="text-base sm:text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
                <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--success)' }} aria-hidden="true" />
                <span>ਹੋਰ ਗਤੀਵਿਧੀਆਂ</span>
              </h2>
              <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                {otherMode
                  ? 'ਸਾਰੀਆਂ ਸਾਂਝੀਆਂ ਅਤੇ ਵਾਧੂ ਗਤੀਵਿਧੀਆਂ — 1-ਕਲਿੱਕ \'ਤੇ ਲਾਈਵ ਚਲਾਓ।'
                  : 'ਇਸ ਜਮਾਤ ਅਤੇ ਵਿਸ਼ੇ ਲਈ 1-ਕਲਿੱਕ \'ਤੇ ਲਾਈਵ ਚੱਲਣ ਵਾਲੀਆਂ ਗਤੀਵਿਧੀਆਂ।'}
              </p>
            </div>
            <span
              className="text-xs font-semibold tabular-nums px-2.5 py-0.5 rounded-full"
              style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--text-muted)' }}
            >
              {matchingCommon.length}
            </span>
          </div>

          {matchingCommon.length === 0 ? (
            <div className="theme-surface p-10 text-center space-y-1.5">
              <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                ਇਸ ਸਮੇਂ ਕੋਈ ਹੋਰ ਗਤੀਵਿਧੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।
              </p>
              <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                ਨਵੀਆਂ ਗਤੀਵਿਧੀਆਂ ਜਲਦੀ ਇੱਥੇ ਦਿਖਾਈ ਦੇਣਗੀਆਂ।
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {matchingCommon.map((act) => {
                const classBadge = formatClassFitBadge(act.classes, lang);
                return (
                  <article
                    key={act.fileId}
                    className="theme-surface theme-surface-interactive p-4 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <span
                        className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-semibold"
                        style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
                      >
                        {classBadge}
                      </span>
                      <h3 className="text-sm font-bold leading-snug truncate" style={{ color: 'var(--text)' }}>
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
                      className="theme-btn-primary h-[36px] px-3.5 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    >
                      <Play className="w-3 h-3 fill-current shrink-0" aria-hidden="true" />
                      <span>ਲਾਈਵ ਚਲਾਓ</span>
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
