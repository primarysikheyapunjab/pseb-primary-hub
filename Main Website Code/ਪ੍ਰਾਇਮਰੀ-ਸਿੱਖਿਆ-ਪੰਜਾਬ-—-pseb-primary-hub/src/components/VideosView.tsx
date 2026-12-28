import { useMemo, useState } from 'react';
import { ExternalLink, MessageCircle, Play, QrCode, Search, X } from 'lucide-react';
import { CLASS_LABELS, DICT, SUBJECT_LABELS } from '../config/i18n';
import { resolveFallbackThumbnail } from '../data/sampleFallback';
import { DropdownLists, Lang, VideoItem } from '../types/app';
import { buildWhatsappShareUrl, filterVideos } from '../utils/filters';
import { getAllowedSubjectsForClass, isSubjectAllowedForClass } from '../utils/classSubjects';
import { normalizeClass, normalizeSubject } from '../utils/sheetApi';
import { YOUTUBE_CHANNEL_URL, formatPublishedDate } from '../utils/youtubeFeed';
import { MediaThumb } from './MediaThumb';

interface VideosViewProps {
  lang: Lang;
  videos: VideoItem[];
  dropdownLists?: DropdownLists;
  onOpenQr: (video: VideoItem) => void;
}

export function VideosView({ lang, videos, dropdownLists, onOpenQr }: VideosViewProps) {
  const t = DICT[lang];
  const [search, setSearch] = useState('');
  const [classFilter, setClassFilter] = useState('all');
  const [subjectFilter, setSubjectFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [formatFilter, setFormatFilter] = useState<'all' | 'long' | 'short'>('all');

  const classOptions = useMemo(() => {
    const raw = dropdownLists?.classes || [];
    if (raw.length === 0) {
      return [
        ...[1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: CLASS_LABELS[n][lang] })),
        { value: 'teachers', label: t.videos.teachers },
        { value: 'general', label: t.videos.general },
      ];
    }
    const seen = new Set<string>();
    const opts: { value: string; label: string }[] = [];
    raw.forEach((item) => {
      const norm = normalizeClass(item);
      const value = norm === 'all' ? 'general' : String(norm);
      if (seen.has(value)) return;
      seen.add(value);
      const label =
        typeof norm === 'number'
          ? CLASS_LABELS[norm][lang]
          : norm === 'teachers'
            ? t.videos.teachers
            : t.videos.general;
      opts.push({ value, label });
    });
    return opts;
  }, [dropdownLists?.classes, lang, t.videos.general, t.videos.teachers]);

  const subjectOptions = useMemo(() => {
    const allowedPrimary = getAllowedSubjectsForClass(classFilter);
    const raw = dropdownLists?.subjects || [];
    return raw.length === 0
      ? ([...allowedPrimary, 'general'] as const).map((s) => ({
          value: s,
          label: SUBJECT_LABELS[s][lang],
        }))
      : (() => {
          const seen = new Set<string>();
          const opts: { value: string; label: string }[] = [];
          raw.forEach((item) => {
            const norm = normalizeSubject(item);
            if (seen.has(norm)) return;
            if (norm !== 'general' && !allowedPrimary.includes(norm)) return;
            seen.add(norm);
            opts.push({ value: norm, label: SUBJECT_LABELS[norm]?.[lang] || item });
          });
          return opts;
        })();
  }, [dropdownLists?.subjects, classFilter, lang]);

  const handleClassFilterChange = (nextClass: string) => {
    setClassFilter(nextClass);
    if (!isSubjectAllowedForClass(nextClass, subjectFilter)) {
      setSubjectFilter('all');
    }
  };

  const categories = useMemo(() => {
    const set = new Set<string>();
    (dropdownLists?.videoCategories || []).forEach((c) => {
      if (c) set.add(c);
    });
    videos.forEach((v) => {
      if (v.category) set.add(v.category);
    });
    return Array.from(set);
  }, [dropdownLists?.videoCategories, videos]);

  const filtered = useMemo(
    () =>
      filterVideos(videos, {
        search,
        classFilter,
        subjectFilter,
        categoryFilter,
        formatFilter,
      }),
    [videos, search, classFilter, subjectFilter, categoryFilter, formatFilter]
  );

  const longVideos = filtered.filter((v) => v.format === 'long');
  const shortVideos = filtered.filter((v) => v.format === 'short');

  const hasActiveFilters =
    search !== '' ||
    classFilter !== 'all' ||
    subjectFilter !== 'all' ||
    categoryFilter !== 'all' ||
    formatFilter !== 'all';

  const clearAll = () => {
    setSearch('');
    setClassFilter('all');
    setSubjectFilter('all');
    setCategoryFilter('all');
    setFormatFilter('all');
  };

  return (
    <div className="space-y-6 sm:space-y-8 view-enter">
      <header className="flex flex-wrap items-end justify-between gap-2">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text)' }}>
            {t.videos.title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.videos.subtitle}
          </p>
        </div>
        <span
          className="text-xs font-semibold tabular-nums px-2.5 py-1 rounded-full border"
          style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--text-muted)' }}
        >
          {t.videos.totalShown}: {filtered.length}
        </span>
      </header>

      {/* Filter Bar */}
      <div className="theme-surface p-3.5 sm:p-4 space-y-3">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-2.5">
          <div className="relative lg:col-span-5">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--text-subtle)' }}
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t.home.searchPlaceholder}
              aria-label={t.home.searchPlaceholder}
              className="ui-input w-full h-[42px] pl-10 pr-9 text-sm"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={t.common.clear}
                className="absolute right-1 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-[var(--surface-muted)]"
                style={{ color: 'var(--text-subtle)' }}
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-2 lg:col-span-5">
            <select
              aria-label={t.videos.filterClass}
              value={classFilter}
              onChange={(e) => handleClassFilterChange(e.target.value)}
              className="ui-input h-[42px] px-2.5 text-xs font-medium"
            >
              <option value="all">{t.videos.filterClass}: {t.common.all}</option>
              {classOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label={t.videos.filterSubject}
              value={subjectFilter}
              onChange={(e) => setSubjectFilter(e.target.value)}
              className="ui-input h-[42px] px-2.5 text-xs font-medium"
            >
              <option value="all">{t.videos.filterSubject}: {t.common.all}</option>
              {subjectOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>

            <select
              aria-label={t.videos.filterCategory}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="ui-input h-[42px] px-2.5 text-xs font-medium"
            >
              <option value="all">{t.videos.filterCategory}: {t.common.all}</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>

          <div
            role="group"
            aria-label={t.videos.filterFormat}
            className="grid grid-cols-3 p-1 theme-surface-muted lg:col-span-2"
          >
            {(
              [
                { id: 'all', label: t.videos.formatAll },
                { id: 'long', label: '16:9' },
                { id: 'short', label: '9:16' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setFormatFilter(opt.id)}
                aria-pressed={formatFilter === opt.id}
                className="min-h-[34px] text-xs font-semibold rounded-[8px] whitespace-nowrap cursor-pointer transition-all"
                style={{
                  backgroundColor: formatFilter === opt.id ? 'var(--surface)' : 'transparent',
                  color: formatFilter === opt.id ? 'var(--text)' : 'var(--text-subtle)',
                  boxShadow: formatFilter === opt.id ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                }}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={clearAll}
              className="text-xs font-semibold cursor-pointer px-2.5 py-1 rounded-lg hover:bg-[var(--surface-muted)]"
              style={{ color: 'var(--accent-brand, var(--accent))' }}
            >
              {t.common.clear}
            </button>
          </div>
        )}
      </div>

      {/* Empty State */}
      {filtered.length === 0 && (
        <div className="theme-surface p-12 text-center space-y-3">
          <p className="text-base font-bold" style={{ color: 'var(--text)' }}>
            {videos.length === 0 ? t.home.noLiveVideos : t.common.noResults}
          </p>
          {videos.length > 0 && (
            <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
              {t.common.tryDifferentFilter}
            </p>
          )}
          {videos.length === 0 && (
            <a
              href={YOUTUBE_CHANNEL_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="theme-btn-primary inline-flex h-[42px] px-5 text-xs font-semibold items-center gap-2"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>{t.home.openChannel}</span>
            </a>
          )}
        </div>
      )}

      {/* Long 16:9 Videos */}
      {longVideos.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-base sm:text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
            <span>{t.videos.longSectionTitle}</span>
            <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--text-muted)' }}>
              {longVideos.length}
            </span>
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {longVideos.map((video) => (
              <article
                key={video.codeId + video.lessonTitle}
                className="theme-surface theme-surface-interactive overflow-hidden flex flex-col justify-between group"
              >
                <div>
                  <div className="aspect-video w-full overflow-hidden border-b relative" style={{ borderColor: 'var(--border)' }}>
                    <MediaThumb
                      src={resolveFallbackThumbnail(video)}
                      alt={video.lessonTitle}
                      codeLabel={video.subjectRaw}
                      className="group-hover:scale-[1.03]"
                    />
                  </div>
                  <div className="p-4 space-y-2">
                    <p className="text-[11px] font-medium tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                      {video.publishedAt
                        ? `${formatPublishedDate(video.publishedAt, lang)} · ${video.classLabel}`
                        : `${video.classLabel} · ${video.subjectRaw} · ${video.category}`}
                    </p>
                    <h3 className="text-sm sm:text-[15px] font-bold leading-snug line-clamp-2" style={{ color: 'var(--text)' }}>
                      {video.lessonTitle}
                    </h3>
                    {video.ytDescription && (
                      <p className="text-xs leading-relaxed line-clamp-2" style={{ color: 'var(--text-muted)' }}>
                        {video.ytDescription}
                      </p>
                    )}
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
                  {video.youtubeUrl ? (
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-btn-primary flex-1 h-[38px] px-3 text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.common.watchYoutube}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenQr(video)}
                      className="theme-btn-primary flex-1 h-[38px] px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{t.videos.previewLabel}</span>
                    </button>
                  )}

                  <a
                    href={buildWhatsappShareUrl(video)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.common.shareWhatsapp} ${video.lessonTitle}`}
                    title={t.common.shareWhatsapp}
                    className="theme-btn-secondary w-[38px] h-[38px] flex items-center justify-center shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => onOpenQr(video)}
                    aria-label={`${t.common.qrPrint} ${video.lessonTitle}`}
                    title={t.common.qrPrint}
                    className="theme-btn-secondary w-[38px] h-[38px] flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {/* Shorts 9:16 */}
      {shortVideos.length > 0 && (
        <section className="space-y-4">
          <div className="space-y-0.5">
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
              <span>{t.videos.shortSectionTitle}</span>
              <span className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full" style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--text-muted)' }}>
                {shortVideos.length}
              </span>
            </h2>
            <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
              {t.videos.shortNote}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {shortVideos.map((video) => (
              <article
                key={video.codeId + video.lessonTitle}
                className="theme-surface theme-surface-interactive p-5 min-h-[260px] flex flex-col justify-between gap-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full"
                    style={{ backgroundColor: 'var(--accent-soft)', color: 'var(--accent-brand, var(--accent))' }}
                  >
                    Short 9:16
                  </span>
                  <span className="text-[11px] font-medium" style={{ color: 'var(--text-subtle)' }}>
                    {video.classLabel}
                  </span>
                </div>

                <div className="space-y-2">
                  <p className="text-[11px] font-medium" style={{ color: 'var(--text-subtle)' }}>
                    {video.subjectRaw} · {video.category}
                  </p>
                  <h3 className="text-lg font-bold leading-snug" style={{ color: 'var(--text)' }}>
                    {video.lessonTitle}
                  </h3>
                  {video.ytDescription && (
                    <p className="text-xs leading-relaxed line-clamp-3" style={{ color: 'var(--text-muted)' }}>
                      {video.ytDescription}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  {video.youtubeUrl ? (
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="theme-btn-primary flex-1 h-[38px] px-3 text-xs font-semibold flex items-center justify-center gap-1.5"
                    >
                      <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.videos.playLabel}</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onOpenQr(video)}
                      className="theme-btn-primary flex-1 h-[38px] px-3 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <QrCode className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.common.qrPrint}</span>
                    </button>
                  )}
                  <a
                    href={buildWhatsappShareUrl(video)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${t.common.shareWhatsapp} ${video.lessonTitle}`}
                    className="theme-btn-secondary w-[38px] h-[38px] flex items-center justify-center shrink-0"
                  >
                    <MessageCircle className="w-4 h-4" aria-hidden="true" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
