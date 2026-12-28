import {
  ArrowRight,
  ArrowUpRight,
  Globe,
  Instagram,
  MessageCircle,
  Play,
  QrCode,
  RefreshCw,
  Search,
  Share2,
  Users,
  X,
  Youtube,
} from 'lucide-react';
import { CLASS_LABELS, DICT } from '../config/i18n';
import { HERO_BANNER_IMAGE, resolveFallbackThumbnail } from '../data/sampleFallback';
import {
  ClassNumber,
  Lang,
  SectionVisibility,
  SocialLinkItem,
  SocialPlatform,
  TabId,
  VideoItem,
} from '../types/app';
import { buildWhatsappShareUrl, filterVideos } from '../utils/filters';
import { isValidHttpsUrl } from '../utils/sheetApi';
import { YOUTUBE_CHANNEL_URL, formatPublishedDate } from '../utils/youtubeFeed';
import { MediaThumb } from './MediaThumb';

interface HomeViewProps {
  lang: Lang;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  sections: SectionVisibility;
  videos: VideoItem[];
  socialLinks: SocialLinkItem[];
  source: 'live' | 'fallback';
  loading: boolean;
  showHeroImage: boolean;
  heroTitleOverride?: string;
  showFeedbackBtn?: boolean;
  onOpenFeedback?: () => void;
  onRefresh: () => void;
  onJumpToClass: (cls: ClassNumber) => void;
  onOpenQr: (video: VideoItem) => void;
  onOpenSocialQr: (item: SocialLinkItem) => void;
  onNavigateTab: (tab: TabId) => void;
  onPendingSocialClick: (item: SocialLinkItem) => void;
}

const CLASS_ACCENT: Record<ClassNumber, string> = {
  1: '#e11d48',
  2: '#0284c7',
  3: '#d97706',
  4: '#059669',
  5: '#7c3aed',
};

function getSocialVisual(platform: SocialPlatform): {
  accent: string;
  Icon: typeof Globe;
} {
  switch (platform) {
    case 'website':
      return { accent: '#2563eb', Icon: Globe };
    case 'youtube':
      return { accent: '#dc2626', Icon: Youtube };
    case 'whatsapp-channel':
      return { accent: '#059669', Icon: MessageCircle };
    case 'whatsapp-group-1':
      return { accent: '#10b981', Icon: Users };
    case 'whatsapp-group-2':
      return { accent: '#0d9488', Icon: Users };
    case 'facebook':
      return { accent: '#1d4ed8', Icon: Share2 };
    case 'instagram':
      return { accent: '#db2777', Icon: Instagram };
  }
}

export function HomeView({
  lang,
  searchQuery,
  onSearchChange,
  sections,
  videos,
  socialLinks,
  source,
  loading,
  showHeroImage,
  heroTitleOverride,
  showFeedbackBtn,
  onOpenFeedback,
  onRefresh,
  onJumpToClass,
  onOpenQr,
  onOpenSocialQr,
  onNavigateTab,
  onPendingSocialClick,
}: HomeViewProps) {
  const t = DICT[lang];
  const heroHeading =
    heroTitleOverride && heroTitleOverride.trim()
      ? heroTitleOverride.trim()
      : t.home.heroTitle;
  const hasSearch = searchQuery.trim().length > 0;

  const matchedVideos = hasSearch
    ? filterVideos(videos, {
        search: searchQuery,
        classFilter: 'all',
        subjectFilter: 'all',
        categoryFilter: 'all',
        formatFilter: 'all',
      })
    : [];

  const latestVideos = videos.slice(0, 3);

  return (
    <div className="space-y-8 sm:space-y-10 view-enter">
      {/* Unified Search + Refresh Command Bar */}
      <div className="flex items-center gap-2.5 max-w-2xl">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.home.searchPlaceholder}
            aria-label={t.home.searchPlaceholder}
            className="ui-input w-full h-[44px] pl-10 pr-10 text-sm"
          />
          {hasSearch && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t.home.clearSearch}
              className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer hover:bg-[var(--surface-muted)]"
              style={{ color: 'var(--text-subtle)' }}
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={onRefresh}
          aria-label={t.common.refresh}
          title={t.common.refresh}
          disabled={loading}
          className="theme-btn-secondary h-[44px] min-w-[44px] px-3.5 flex items-center justify-center gap-2 shrink-0 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw
            className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span className="hidden sm:inline text-xs font-semibold whitespace-nowrap">
            {t.common.refresh}
          </span>
        </button>
      </div>

      {/* Live Search Results */}
      {hasSearch && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-base sm:text-lg font-bold flex items-center gap-2" style={{ color: 'var(--text)' }}>
              <span>{t.home.searchResultsTitle}</span>
              <span
                className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-full"
                style={{ backgroundColor: 'var(--surface-muted)', color: 'var(--text-muted)' }}
              >
                {matchedVideos.length}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs font-semibold cursor-pointer px-2 py-1 rounded-lg hover:bg-[var(--surface-muted)]"
              style={{ color: 'var(--text-muted)' }}
            >
              {t.home.clearSearch}
            </button>
          </div>

          {matchedVideos.length === 0 ? (
            <div className="theme-surface p-10 text-center space-y-1.5">
              <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                {t.common.noResults}
              </p>
              <p className="text-xs" style={{ color: 'var(--text-subtle)' }}>
                {t.common.tryDifferentFilter}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {matchedVideos.map((video) => (
                <article
                  key={video.codeId + video.lessonTitle}
                  className="theme-surface theme-surface-interactive p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-[11px] font-medium" style={{ color: 'var(--text-subtle)' }}>
                      {t.home.videosLabel} · {video.classLabel} · {video.subjectRaw}
                    </p>
                    <h3 className="text-sm font-bold truncate" style={{ color: 'var(--text)' }}>
                      {video.lessonTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQr(video)}
                    aria-label={`${t.common.qrPrint} ${video.lessonTitle}`}
                    className="theme-btn-secondary w-10 h-10 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Editorial Hero Section */}
      {sections.heroBanner && (
        <section className="theme-surface overflow-hidden relative">
          <div className="hero-subtle-grid absolute inset-0 opacity-45 pointer-events-none" aria-hidden="true" />
          <div className={`relative grid grid-cols-1 ${showHeroImage ? 'lg:grid-cols-12' : ''} items-stretch`}>
            <div
              className={`${
                showHeroImage ? 'lg:col-span-7' : 'max-w-3xl'
              } p-6 sm:p-10 lg:p-12 flex flex-col justify-center gap-5`}
            >
              <div className="flex flex-wrap items-center gap-2">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold border"
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: 'var(--border-strong)',
                    color: 'var(--text-muted)',
                  }}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full"
                    style={{ backgroundColor: source === 'live' ? 'var(--success)' : 'var(--warning)' }}
                    aria-hidden="true"
                  />
                  <span>{t.home.heroKicker}</span>
                  {source !== 'live' && (
                    <span className="opacity-75">· {t.common.offlineFallback}</span>
                  )}
                </span>
              </div>

              <div className="space-y-3">
                <h1
                  className="text-[28px] sm:text-[38px] lg:text-[46px] font-extrabold leading-[1.16] tracking-tight"
                  style={{ color: 'var(--text)' }}
                >
                  {heroHeading}
                </h1>
                <p
                  className="text-sm sm:text-[16px] leading-relaxed max-w-2xl"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.home.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => onNavigateTab('classes')}
                  className="theme-btn-primary h-[44px] px-5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <span>{t.home.browseClasses}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('videos')}
                  className="theme-btn-secondary h-[44px] px-5 text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.home.openVideos}</span>
                </button>
                {showFeedbackBtn && onOpenFeedback && (
                  <button
                    type="button"
                    onClick={onOpenFeedback}
                    className="h-[44px] px-4 rounded-[var(--radius-control)] text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors hover:bg-[var(--surface-muted)]"
                    style={{ color: 'var(--text-muted)' }}
                  >
                    <MessageCircle className="w-4 h-4" style={{ color: 'var(--success)' }} aria-hidden="true" />
                    <span>ਵਿਚਾਰ / ਫੀਡਬੈਕ</span>
                  </button>
                )}
              </div>
            </div>

            {showHeroImage && (
              <div className="lg:col-span-5 p-4 pt-0 lg:p-6 lg:pl-0 flex items-stretch">
                <div
                  className="relative w-full h-[180px] sm:h-[220px] lg:h-auto lg:min-h-[260px] rounded-2xl overflow-hidden border"
                  style={{ borderColor: 'var(--border)' }}
                >
                  <MediaThumb
                    src={HERO_BANNER_IMAGE}
                    alt={heroHeading}
                    className="lg:absolute lg:inset-0 w-full h-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Class 1–5 Editorial Bento Selector */}
      {sections.quickClasses && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              {t.home.quickClassesTitle}
            </h2>
            <span className="text-xs font-medium tabular-nums" style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}>
              01 — 05
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {([1, 2, 3, 4, 5] as ClassNumber[]).map((cls) => {
              const accent = CLASS_ACCENT[cls];
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => onJumpToClass(cls)}
                  className={`theme-surface tactile-class-btn group p-4 sm:p-5 flex flex-col justify-between gap-4 text-left cursor-pointer ${
                    cls === 5 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                >
                  <div className="flex items-center justify-between w-full">
                    <span
                      className="text-xs font-semibold tabular-nums px-2 py-0.5 rounded-md border"
                      style={{
                        color: accent,
                        borderColor: 'var(--border)',
                        backgroundColor: 'var(--surface-muted)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      0{cls}
                    </span>
                    <ArrowUpRight
                      className="w-4 h-4 opacity-40 transition-all duration-200 group-hover:opacity-100 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                      style={{ color: 'var(--text)' }}
                      aria-hidden="true"
                    />
                  </div>
                  <div className="space-y-0.5">
                    <span
                      className="block text-[15px] sm:text-base font-bold leading-snug"
                      style={{ color: 'var(--text)' }}
                    >
                      {CLASS_LABELS[cls][lang]}
                    </span>
                    <span
                      className="block text-xs"
                      style={{ color: 'var(--text-subtle)' }}
                    >
                      {t.home.classCardSub}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Latest 3 YouTube Videos — Editorial Card Grid */}
      {sections.latestVideos && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              {t.home.latestVideosTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('videos')}
              className="text-xs sm:text-sm font-semibold inline-flex items-center gap-1 cursor-pointer transition-opacity hover:opacity-75 whitespace-nowrap"
              style={{ color: 'var(--accent-brand, var(--accent))' }}
            >
              <span>{t.home.viewAllVideos}</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          {loading && latestVideos.length === 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="theme-surface overflow-hidden animate-pulse">
                  <div className="aspect-video w-full" style={{ backgroundColor: 'var(--surface-muted)' }} />
                  <div className="p-4 space-y-2.5">
                    <div className="h-3 w-24 rounded-full" style={{ backgroundColor: 'var(--surface-muted)' }} />
                    <div className="h-4 w-full rounded-full" style={{ backgroundColor: 'var(--surface-muted)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : latestVideos.length === 0 ? (
            <div className="theme-surface p-8 text-center space-y-3">
              <p className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                {loading ? t.home.loadingVideos : t.home.noLiveVideos}
              </p>
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="theme-btn-primary inline-flex h-[40px] px-4 text-xs font-semibold items-center gap-2"
              >
                <Youtube className="w-4 h-4" aria-hidden="true" />
                <span>{t.home.openChannel}</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {latestVideos.map((video) => {
                const isShort = video.format === 'short';
                const dateLabel = video.publishedAt ? formatPublishedDate(video.publishedAt, lang) : '';
                return (
                  <article
                    key={video.videoId || video.codeId}
                    className="theme-surface theme-surface-interactive card-interactive overflow-hidden flex flex-col group"
                  >
                    <div className="relative aspect-video w-full overflow-hidden border-b" style={{ borderColor: 'var(--border)' }}>
                      <MediaThumb
                        src={video.thumbnailUrl || resolveFallbackThumbnail(video)}
                        alt={video.lessonTitle}
                        codeLabel={video.subjectRaw}
                        className="group-hover:scale-[1.03]"
                      />
                      {isShort && (
                        <span
                          className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-zinc-950/80 text-white backdrop-blur-sm"
                        >
                          Short
                        </span>
                      )}
                      <span
                        className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="w-11 h-11 rounded-full bg-white/95 text-zinc-950 flex items-center justify-center shadow-lg transition-transform duration-200 group-hover:scale-105">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </span>
                    </div>

                    <div className="p-4 flex-1 flex items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1.5">
                        <p className="text-[11px] font-medium tabular-nums truncate" style={{ color: 'var(--text-subtle)' }}>
                          {dateLabel || `${video.classLabel} · ${video.subjectRaw}`}
                        </p>
                        <h3 className="text-sm font-bold leading-snug line-clamp-2" style={{ color: 'var(--text)' }}>
                          <a
                            href={video.youtubeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="card-primary-link focus-visible:outline-none"
                          >
                            {video.lessonTitle}
                          </a>
                        </h3>
                      </div>

                      <a
                        href={buildWhatsappShareUrl(video)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.common.shareWhatsapp} ${video.lessonTitle}`}
                        title={t.common.shareWhatsapp}
                        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors border hover:bg-[var(--surface-muted)]"
                        style={{
                          color: 'var(--text-muted)',
                          borderColor: 'var(--border)',
                        }}
                      >
                        <Share2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </a>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* Social & QR Hub — Clean Bento Strip */}
      {socialLinks.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-bold tracking-tight" style={{ color: 'var(--text)' }}>
              {t.home.socialHubTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {socialLinks.map((item) => {
              const { accent, Icon } = getSocialVisual(item.id);
              const hasUrl = isValidHttpsUrl(item.url);

              if (!hasUrl) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPendingSocialClick(item)}
                    className="theme-surface p-3.5 flex items-center gap-3 text-left cursor-pointer hover:bg-[var(--surface-hover)] transition-colors min-w-0 opacity-85"
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: 'var(--text-subtle)',
                      }}
                      aria-hidden="true"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13px] font-semibold leading-tight truncate" style={{ color: 'var(--text)' }}>
                        {item.label[lang]}
                      </h3>
                      <p className="text-[11px] font-medium mt-0.5 truncate" style={{ color: 'var(--warning)' }}>
                        {t.home.pendingBadge}
                      </p>
                    </div>
                  </button>
                );
              }

              return (
                <div
                  key={item.id}
                  className="theme-surface theme-surface-interactive card-interactive p-3.5 flex items-center justify-between gap-2.5 min-w-0 group"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border transition-colors"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        borderColor: 'var(--border)',
                        color: accent,
                      }}
                      aria-hidden="true"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13px] font-semibold leading-tight truncate" style={{ color: 'var(--text)' }}>
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="card-primary-link focus-visible:outline-none"
                        >
                          {item.label[lang]}
                        </a>
                      </h3>
                      <p className="text-[11px] mt-0.5 truncate" style={{ color: 'var(--text-subtle)' }}>
                        {item.handle}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onOpenSocialQr(item)}
                    aria-label={`${item.label[lang]} QR`}
                    title={`${item.label[lang]} QR`}
                    className="w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)] shrink-0"
                    style={{ color: 'var(--text-subtle)' }}
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
