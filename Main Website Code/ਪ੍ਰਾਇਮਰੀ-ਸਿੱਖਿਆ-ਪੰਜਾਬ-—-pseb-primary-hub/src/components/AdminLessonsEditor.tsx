import { useMemo, useState } from 'react';
import { AlertTriangle, Check, ChevronDown, Copy, Search, Save } from 'lucide-react';
import { CLASS_LABELS, SUBJECT_LABELS } from '../config/i18n';
import { ClassNumber, Lang, LessonIndexRow, SubjectId } from '../types/app';
import { formatPlainTextNumber } from '../utils/sheetApi';
import { getAllowedSubjectsForClass } from '../utils/classSubjects';
import type { LessonMetaOverride } from '../utils/storage';

interface AdminLessonsEditorProps {
  lang: Lang;
  lessons: LessonIndexRow[];
  lessonIndexSource: '08_Lesson_Index' | '02_Master_Video_Hub' | 'empty';
  sheetsError?: string;
  overrides: Record<string, LessonMetaOverride>;
  onSaveLessonMeta: (
    row: LessonIndexRow,
    pageNo: string,
    author: string
  ) => Promise<{ synced: boolean; error?: string }>;
}



export function getLessonOverrideKey(row: LessonIndexRow): string {
  const cls = typeof row.classNumber === 'number' ? String(row.classNumber) : row.classLabel;
  const sub = row.subjectCode || row.subjectId;
  const num = row.lessonNo ?? row.srNo;
  return `${cls}|${sub}|${num}`;
}

export function AdminLessonsEditor({
  lang,
  lessons,
  lessonIndexSource,
  sheetsError,
  overrides,
  onSaveLessonMeta,
}: AdminLessonsEditorProps) {
  const [classFilter, setClassFilter] = useState<ClassNumber | 'all'>('all');
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | null>(null);
  const [query, setQuery] = useState('');
  const [drafts, setDrafts] = useState<Record<string, { pageNo: string; author: string }>>({});
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [rowStatus, setRowStatus] = useState<
    Record<string, { synced: boolean; text: string }>
  >({});
  const [copiedPending, setCopiedPending] = useState(false);

  const allowedSubjects = useMemo(
    () => getAllowedSubjectsForClass(classFilter),
    [classFilter]
  );

  const handleClassChange = (nextClass: ClassNumber | 'all') => {
    setClassFilter(nextClass);
    setSubjectFilter(null);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q && classFilter !== 'all' && !subjectFilter) return [];
    return lessons.filter((row) => {
      if (classFilter !== 'all' && row.classNumber !== classFilter) return false;
      if (subjectFilter && row.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        row.lessonTitle.toLowerCase().includes(q) ||
        row.author.toLowerCase().includes(q) ||
        row.pageNo.toLowerCase().includes(q) ||
        String(row.lessonNo ?? '').includes(q)
      );
    });
  }, [lessons, classFilter, subjectFilter, query]);

  const pendingEntries = useMemo(
    () => Object.entries(overrides).filter(([, v]) => !v.synced),
    [overrides]
  );

  const getDraft = (row: LessonIndexRow, key: string) => {
    if (drafts[key]) return drafts[key];
    const ov = overrides[key];
    return {
      pageNo: ov ? ov.pageNo : row.pageNo,
      author: ov ? ov.author : row.author,
    };
  };

  const handleFieldChange = (
    row: LessonIndexRow,
    key: string,
    field: 'pageNo' | 'author',
    value: string
  ) => {
    const current = getDraft(row, key);
    setDrafts((prev) => ({
      ...prev,
      [key]: { ...current, [field]: value },
    }));
  };

  const handleSave = async (row: LessonIndexRow) => {
    const key = getLessonOverrideKey(row);
    const current = getDraft(row, key);
    const cleanPageNo = formatPlainTextNumber(current.pageNo);
    const cleanAuthor = current.author.trim();

    setDrafts((prev) => ({
      ...prev,
      [key]: { pageNo: cleanPageNo, author: cleanAuthor },
    }));

    setSavingKey(key);
    const res = await onSaveLessonMeta(row, cleanPageNo, cleanAuthor);
    setSavingKey(null);
    setRowStatus((prev) => ({
      ...prev,
      [key]: res.synced
        ? { synced: true, text: 'ਸ਼ੀਟ ਵਿੱਚ ਸੇਵ ਹੋਇਆ' }
        : {
            synced: false,
            text: 'ਲੋਕਲ ਸੇਵ · ਪੈਂਡਿੰਗ ਸਿੰਕ',
          },
    }));
  };

  const handleCopyPending = async () => {
    const payload = pendingEntries.map(([key, val]) => ({
      key,
      pageNo: val.pageNo,
      author: val.author,
      updatedAt: val.updatedAt,
    }));
    try {
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedPending(true);
      window.setTimeout(() => setCopiedPending(false), 2200);
    } catch {
      setCopiedPending(false);
    }
  };

  const displayed = filtered.slice(0, 120);

  return (
    <section className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <h2 className="text-lg font-extrabold" style={{ color: 'var(--text)' }}>
            {lang === 'pa'
              ? 'ਪਾਠ ਪੰਨਾ ਨੰ. ਅਤੇ ਲੇਖਕ ਐਡੀਟਰ'
              : lang === 'hi'
                ? 'पाठ पृष्ठ संख्या और लेखक एडिटर'
                : 'Lesson Page & Author Editor'}
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
            ਸਰੋਤ: {lessonIndexSource} · ਕੁੱਲ ਪਾਠ: {lessons.length} (ਦਿਖ ਰਹੇ: {filtered.length})
          </p>
        </div>

        {pendingEntries.length > 0 && (
          <button
            type="button"
            onClick={() => void handleCopyPending()}
            className="theme-btn-secondary min-h-[40px] px-4 text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            {copiedPending ? (
              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            ) : (
              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            )}
            <span>
              {copiedPending
                ? 'ਕਾਪੀ ਹੋ ਗਿਆ!'
                : `ਪੈਂਡਿੰਗ ਸਿੰਕ ਕਾਪੀ ਕਰੋ (${pendingEntries.length})`}
            </span>
          </button>
        )}
      </div>

      {sheetsError && (
        <div
          role="status"
          className="p-3.5 rounded-xl flex items-start gap-2.5 text-xs sm:text-sm font-semibold"
          style={{
            backgroundColor: 'var(--warning-soft)',
            color: 'var(--warning)',
            border: '1px solid var(--border)',
          }}
        >
          <AlertTriangle className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
          <span>
            ਨਵੇਂ Apps Script URL ਨੂੰ ਹਾਲੇ Google Sheets (`SpreadsheetApp.openById`) ਦੀ ਇਜਾਜ਼ਤ ਨਹੀਂ ਮਿਲੀ।
            ਤਬਦੀਲੀਆਂ ਹੁਣ ਲੋਕਲ ਸੇਵ ਹੋਣਗੀਆਂ (`ਪੈਂਡਿੰਗ ਸਿੰਕ`)। Apps Script ਵਿੱਚ ਇੱਕ ਵਾਰ Run → Allow ਕਰੋ।
          </span>
        </div>
      )}

      {/* Filters */}
      <div className="theme-surface p-3.5 space-y-3">
        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ਪਾਠ ਦਾ ਨਾਮ, ਲੇਖਕ ਜਾਂ ਪੰਨਾ ਨੰ. ਖੋਜੋ..."
            className="w-full min-h-[40px] pl-9 pr-3 text-xs sm:text-sm theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ color: 'var(--text)' }}
          />
        </div>

        <div className="relative max-w-xs">
          <select
            aria-label="ਜਮਾਤ ਚੁਣੋ"
            value={classFilter === 'all' ? 'all' : String(classFilter)}
            onChange={(e) =>
              handleClassChange(
                e.target.value === 'all' ? 'all' : (Number(e.target.value) as ClassNumber)
              )
            }
            className="w-full min-h-[40px] pl-3 pr-9 text-xs sm:text-sm font-bold theme-surface-muted theme-control appearance-none cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ color: 'var(--text)' }}
          >
            <option value="all">ਜਮਾਤ ਚੁਣੋ (ਸਭ)</option>
            {([1, 2, 3, 4, 5] as ClassNumber[]).map((cls) => (
              <option key={cls} value={String(cls)}>
                {CLASS_LABELS[cls][lang]}
              </option>
            ))}
          </select>
          <ChevronDown
            className="w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-[var(--border)]">
          {allowedSubjects.map((sub) => {
            const active = subjectFilter === sub;
            return (
              <button
                key={sub}
                type="button"
                onClick={() => setSubjectFilter(sub)}
                className="min-h-[34px] px-3.5 text-xs font-bold rounded-full whitespace-nowrap shrink-0 cursor-pointer"
                style={{
                  backgroundColor: active ? 'var(--accent-soft)' : 'var(--surface-muted)',
                  color: active ? 'var(--accent)' : 'var(--text-muted)',
                  border: `1.5px solid ${active ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {SUBJECT_LABELS[sub][lang]}
              </button>
            );
          })}
        </div>
      </div>

      {/* Editor Table */}
      <div className="theme-surface overflow-hidden">
        {displayed.length === 0 ? (
          <div className="p-8 text-center text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
            {!query.trim() && classFilter !== 'all' && !subjectFilter
              ? 'ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਵਿਸ਼ਾ ਚੁਣੋ'
              : 'ਕੋਈ ਪਾਠ ਨਹੀਂ ਮਿਲਿਆ।'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] border-collapse text-left">
              <thead>
                <tr
                  className="border-b border-[var(--border-strong)] text-xs font-extrabold"
                  style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--text)' }}
                >
                  <th className="py-2.5 px-3 whitespace-nowrap">ਪਾਠ</th>
                  <th className="py-2.5 px-3 w-[130px] whitespace-nowrap">ਪੰਨਾ ਨੰ. (Start–End)</th>
                  <th className="py-2.5 px-3 w-[230px] whitespace-nowrap">ਲੇਖਕ (Author)</th>
                  <th className="py-2.5 px-3 w-[160px] whitespace-nowrap text-right">ਕਾਰਵਾਈ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {displayed.map((row) => {
                  const key = getLessonOverrideKey(row);
                  const draft = getDraft(row, key);
                  const ov = overrides[key];
                  const st = rowStatus[key];
                  const isSaving = savingKey === key;

                  return (
                    <tr key={key} className="hover:bg-[var(--surface-hover)]">
                      <td className="py-2.5 px-3">
                        <p className="text-xs sm:text-sm font-bold" style={{ color: 'var(--text)' }}>
                          {row.lessonNo ? `ਪਾਠ ${row.lessonNo}: ` : ''}
                          {row.lessonTitle}
                        </p>
                        <p className="text-[11px] mt-0.5" style={{ color: 'var(--text-subtle)' }}>
                          {typeof row.classNumber === 'number'
                            ? CLASS_LABELS[row.classNumber][lang]
                            : row.classLabel}
                          {' · '}
                          {row.subjectId !== 'general'
                            ? SUBJECT_LABELS[row.subjectId][lang]
                            : row.subjectRaw}
                        </p>
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={draft.pageNo}
                          onChange={(e) => handleFieldChange(row, key, 'pageNo', e.target.value)}
                          placeholder="1–6"
                          aria-label={`${row.lessonTitle} Page_No`}
                          className="w-full min-h-[36px] px-2.5 text-xs tabular-nums theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                          style={{ color: 'var(--text)' }}
                        />
                      </td>
                      <td className="py-2.5 px-3">
                        <input
                          type="text"
                          value={draft.author}
                          onChange={(e) => handleFieldChange(row, key, 'author', e.target.value)}
                          placeholder="ਲੇਖਕ ਦਾ ਨਾਮ"
                          aria-label={`${row.lessonTitle} Author`}
                          className="w-full min-h-[36px] px-2.5 text-xs theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                          style={{ color: 'var(--text)' }}
                        />
                      </td>
                      <td className="py-2.5 px-3 text-right whitespace-nowrap">
                        <div className="inline-flex flex-col items-end gap-1">
                          <button
                            type="button"
                            disabled={isSaving}
                            onClick={() => void handleSave(row)}
                            className="theme-btn-primary min-h-[34px] px-3 text-xs font-bold inline-flex items-center gap-1 cursor-pointer disabled:opacity-60"
                          >
                            <Save className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{isSaving ? 'ਸੇਵ ਹੋ ਰਿਹਾ...' : 'ਸੇਵ'}</span>
                          </button>
                          {(st || ov) && (
                            <span
                              className="text-[10px] font-bold"
                              style={{
                                color: (st ? st.synced : ov?.synced)
                                  ? 'var(--success)'
                                  : 'var(--warning)',
                              }}
                            >
                              {st
                                ? st.text
                                : ov?.synced
                                  ? 'ਸ਼ੀਟ ਵਿੱਚ ਸੇਵ ਹੋਇਆ'
                                  : 'ਪੈਂਡਿੰਗ ਸਿੰਕ'}
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        {filtered.length > displayed.length && (
          <p
            className="px-4 py-2.5 text-xs border-t border-[var(--border)]"
            style={{ color: 'var(--text-subtle)' }}
          >
            ਪਹਿਲੇ {displayed.length} / {filtered.length} ਪਾਠ ਦਿਖ ਰਹੇ ਹਨ — ਬਾਕੀ ਦੇਖਣ ਲਈ ਜਮਾਤ ਜਾਂ ਵਿਸ਼ਾ ਚੁਣੋ।
          </p>
        )}
      </div>
    </section>
  );
}
