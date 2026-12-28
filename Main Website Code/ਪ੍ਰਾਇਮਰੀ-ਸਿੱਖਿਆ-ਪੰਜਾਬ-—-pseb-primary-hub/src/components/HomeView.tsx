import {
  ArrowRight,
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

const CLASS_BADGE_STYLES: Record<
  ClassNumber,
  { border: string; badgeBg: string; labelColor: string; subColor: string; shadow: string }
> = {
  1: {
    border: '#fda4af',
    badgeBg: '#e11d48',
    labelColor: '#9f1239',
    subColor: '#be123c',
    shadow: '0 8px 20px -10px rgba(225, 29, 72, 0.32)',
  },
  2: {
    border: '#7dd3fc',
    badgeBg: '#0284c7',
    labelColor: '#075985',
    subColor: '#0369a1',
    shadow: '0 8px 20px -10px rgba(2, 132, 199, 0.32)',
  },
  3: {
    border: '#fcd34d',
    badgeBg: '#f59e0b',
    labelColor: '#92400e',
    subColor: '#b45309',
    shadow: '0 8px 20px -10px rgba(245, 158, 11, 0.32)',
  },
  4: {
    border: '#6ee7b7',
    badgeBg: '#059669',
    labelColor: '#065f46',
    subColor: '#047857',
    shadow: '0 8px 20px -10px rgba(5, 150, 105, 0.32)',
  },
  5: {
    border: '#d8b4fe',
    badgeBg: '#9333ea',
    labelColor: '#6b21a8',
    subColor: '#7e22ce',
    shadow: '0 8px 20px -10px rgba(147, 51, 234, 0.32)',
  },
};

function getSocialVisual(platform: SocialPlatform): {
  bg: string;
  color: string;
  border: string;
  Icon: typeof Globe;
} {
  switch (platform) {
    case 'website':
      return { bg: '#2563eb', color: '#ffffff', border: '#93c5fd', Icon: Globe };
    case 'youtube':
      return { bg: '#dc2626', color: '#ffffff', border: '#fca5a5', Icon: Youtube };
    case 'whatsapp-channel':
      return { bg: '#059669', color: '#ffffff', border: '#6ee7b7', Icon: MessageCircle };
    case 'whatsapp-group-1':
      return { bg: '#10b981', color: '#ffffff', border: '#86efac', Icon: Users };
    case 'whatsapp-group-2':
      return { bg: '#0d9488', color: '#ffffff', border: '#5eead4', Icon: Users };
    case 'facebook':
      return { bg: '#1d4ed8', color: '#ffffff', border: '#93c5fd', Icon: Share2 };
    case 'instagram':
      return { bg: 'linear-gradient(135deg, #f43f5e 0%, #a855f7 100%)', color: '#ffffff', border: '#f9a8d4', Icon: Instagram };
  }
}

function getVideoCategoryVisual(video: VideoItem): {
  bg: string;
  color: string;
  border: string;
  label: string;
} {
  if (video.format === 'short') {
    return { bg: '#e11d48', color: '#ffffff', border: '#fda4af', label: 'YouTube Short' };
  }
  if (video.category.includes('ਅਭਿਆਸ')) {
    return { bg: '#059669', color: '#ffffff', border: '#6ee7b7', label: video.category };
  }
  if (video.codeId.toUpperCase() === '5P4C') {
    return { bg: '#b45309', color: '#ffffff', border: '#fcd34d', label: 'ਇਤਿਹਾਸ · ਪਾਠ' };
  }
  if (video.category.includes('UDISE')) {
    return { bg: '#0f172a', color: '#ffffff', border: '#94a3b8', label: 'Teacher Guide' };
  }
  return { bg: '#2563eb', color: '#ffffff', border: '#fda4af', label: video.category || 'ਪਾਠ' };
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
    <div className="space-y-4 sm:space-y-5 view-enter">
      {/* Instant Multilingual Search Bar */}
      <div className="flex items-center gap-2">
        <div className="relative flex-1 min-w-0">
          <Search
            className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--text-subtle)' }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t.home.searchPlaceholder}
            aria-label={t.home.searchPlaceholder}
            className="w-full h-[42px] pl-9 pr-9 text-sm theme-surface outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
            style={{ color: 'var(--text)', borderRadius: 'var(--radius-control)' }}
          />
          {hasSearch && (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label={t.home.clearSearch}
              className="absolute right-1 top-1/2 -translate-y-1/2 w-[34px] h-[34px] flex items-center justify-center cursor-pointer"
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
          className="theme-btn-secondary min-w-[42px] h-[42px] px-3 flex items-center justify-center gap-1.5 shrink-0 cursor-pointer disabled:opacity-60"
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

      {/* Live Search Results — Zero Internal Codes */}
      {hasSearch && (
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
              {t.home.searchResultsTitle}
              <span
                className="ml-2 text-sm font-normal tabular-nums"
                style={{ color: 'var(--text-subtle)' }}
              >
                {matchedVideos.length}
              </span>
            </h2>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-xs font-semibold cursor-pointer min-h-[36px] px-2"
              style={{ color: 'var(--accent)' }}
            >
              {t.home.clearSearch}
            </button>
          </div>

          {matchedVideos.length === 0 ? (
            <div className="theme-surface p-8 text-center">
              <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                {t.common.noResults}
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-subtle)' }}>
                {t.common.tryDifferentFilter}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

              {matchedVideos.map((video) => (
                <div
                  key={video.codeId + video.lessonTitle}
                  className="theme-surface p-4 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
                      {t.home.videosLabel} · {video.classLabel} · {video.subjectRaw}
                    </p>
                    <h3
                      className="text-sm sm:text-base font-bold mt-1 truncate"
                      style={{ color: 'var(--text)' }}
                    >
                      {video.lessonTitle}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQr(video)}
                    aria-label={`${t.common.qrPrint} ${video.lessonTitle}`}
                    className="theme-btn-secondary min-h-[44px] min-w-[44px] px-3 flex items-center justify-center shrink-0 cursor-pointer"
                  >
                    <QrCode className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Compact Hero Bento Card */}
      {sections.heroBanner && (
        <section className="theme-surface overflow-hidden">
          <div className={`grid grid-cols-1 ${showHeroImage ? 'lg:grid-cols-12' : ''} items-stretch`}>
            <div
              className={`${
                showHeroImage ? 'lg:col-span-7' : ''
              } p-4 sm:p-5 lg:p-6 flex flex-col justify-between gap-3 sm:gap-3.5`}
            >
              <div className="space-y-1.5">
                <p
                  className="text-[11px] sm:text-xs font-bold tracking-wide"
                  style={{ color: 'var(--accent)' }}
                >
                  {t.home.heroKicker}
                  {source === 'live' ? '' : ` · ${t.common.offlineFallback}`}
                </p>
                <h1
                  className="text-[22px] sm:text-[28px] lg:text-[32px] font-extrabold leading-[1.2] tracking-tight"
                  style={{ color: 'var(--text)' }}
                >
                  {heroHeading}
                </h1>
                <p
                  className="text-xs sm:text-sm leading-relaxed max-w-2xl"
                  style={{ color: 'var(--text-muted)' }}
                >
                  {t.home.heroSubtitle}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onNavigateTab('classes')}
                  className="theme-btn-primary min-h-[40px] px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <span>{t.home.browseClasses}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigateTab('videos')}
                  className="theme-btn-secondary min-h-[40px] px-4 text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.home.openVideos}</span>
                </button>
                {showFeedbackBtn && onOpenFeedback && (
                  <button
                    type="button"
                    onClick={onOpenFeedback}
                    className="min-h-[40px] px-4 rounded-[10px] text-xs sm:text-sm font-bold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 shadow-sm hover:opacity-95 active:scale-[0.98] transition-all"
                    style={{
                      background: 'linear-gradient(135deg, #059669 0%, #0d9488 100%)',
                    }}
                  >
                    <span>💬 ਵਿਚਾਰ / ਫੀਡਬੈਕ</span>
                  </button>
                )}
              </div>
            </div>

            {showHeroImage && (
              <div className="lg:col-span-5 relative h-[120px] sm:h-[160px] lg:h-auto lg:min-h-[185px] overflow-hidden">
                <MediaThumb
                  src={HERO_BANNER_IMAGE}
                  alt={heroHeading}
                  className="lg:absolute lg:inset-0 w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* Compact Colorful Class 1–5 Selectors */}
      {sections.quickClasses && (
        <section className="space-y-2">
          <h2 className="text-xs sm:text-sm font-extrabold" style={{ color: 'var(--text)' }}>
            {t.home.quickClassesTitle}
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            {([1, 2, 3, 4, 5] as ClassNumber[]).map((cls) => {
              const style = CLASS_BADGE_STYLES[cls];
              return (
                <button
                  key={cls}
                  type="button"
                  onClick={() => onJumpToClass(cls)}
                  className={`tactile-class-btn min-h-[60px] sm:min-h-[66px] p-2.5 sm:p-3 rounded-2xl flex items-center gap-2.5 text-left cursor-pointer backdrop-blur-sm border-2 ${
                    cls === 5 ? 'col-span-2 sm:col-span-1' : ''
                  }`}
                  style={{
                    backgroundColor: 'var(--surface)',
                    borderColor: style.border,
                    boxShadow: style.shadow,
                  }}
                >
                  <span
                    className="w-10 h-10 rounded-xl flex items-center justify-center text-white text-base font-extrabold tabular-nums shrink-0 shadow-sm"
                    style={{ backgroundColor: style.badgeBg }}
                  >
                    {cls}
                  </span>
                  <div className="min-w-0">
                    <span
                      className="block text-[13px] sm:text-sm font-extrabold leading-tight"
                      style={{ color: 'var(--text)' }}
                    >
                      {CLASS_LABELS[cls][lang]}
                    </span>
                    <span
                      className="block text-[10px] sm:text-[11px] font-semibold mt-0.5 truncate"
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

      {/* Compact Latest 3 REAL YouTube Videos — Entire Card Directly Tappable */}
      {sections.latestVideos && (
        <section className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text)' }}>
              {t.home.latestVideosTitle}
            </h2>
            <button
              type="button"
              onClick={() => onNavigateTab('videos')}
              className="min-h-[34px] px-2 text-xs sm:text-sm font-bold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 hover:opacity-80 transition-opacity"
              style={{ color: 'var(--accent)' }}
            >
              <span>{t.home.viewAllVideos}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {loading && latestVideos.length === 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {[0, 1, 2].map((idx) => (
                <div key={idx} className="theme-surface overflow-hidden flex flex-row sm:flex-col animate-pulse">
                  <div
                    className="w-[132px] sm:w-full aspect-video shrink-0"
                    style={{ backgroundColor: 'var(--surface-muted)' }}
                  />
                  <div className="p-3 flex-1 space-y-2">
                    <div className="h-3 w-20 rounded" style={{ backgroundColor: 'var(--surface-muted)' }} />
                    <div className="h-3.5 w-full rounded" style={{ backgroundColor: 'var(--surface-muted)' }} />
                  </div>
                </div>
              ))}
            </div>
          ) : latestVideos.length === 0 ? (
            <div className="theme-surface p-5 text-center space-y-2.5">
              <p className="text-xs sm:text-sm font-semibold" style={{ color: 'var(--text)' }}>
                {loading ? t.home.loadingVideos : t.home.noLiveVideos}
              </p>
              <a
                href={YOUTUBE_CHANNEL_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="theme-btn-primary inline-flex min-h-[38px] px-4 text-xs font-bold items-center gap-1.5"
              >
                <Youtube className="w-4 h-4" aria-hidden="true" />
                <span>{t.home.openChannel}</span>
              </a>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
              {latestVideos.map((video) => {
                const isShort = video.format === 'short';
                const visual = getVideoCategoryVisual(video);
                const dateLabel = video.publishedAt ? formatPublishedDate(video.publishedAt, lang) : '';
                return (
                  <article
                    key={video.videoId || video.codeId}
                    className="theme-surface rounded-2xl overflow-hidden flex flex-row sm:flex-col group hover:-translate-y-0.5 transition-transform"
                    style={{ borderColor: visual.border }}
                  >
                    <a
                      href={video.youtubeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-[136px] sm:w-full aspect-video shrink-0 overflow-hidden relative block cursor-pointer"
                    >
                      <MediaThumb
                        src={video.thumbnailUrl || resolveFallbackThumbnail(video)}
                        alt={video.lessonTitle}
                        codeLabel={video.subjectRaw}
                      />
                      {isShort && (
                        <span
                          className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded text-[10px] font-bold shadow-sm"
                          style={{ backgroundColor: visual.bg, color: visual.color }}
                        >
                          Short
                        </span>
                      )}
                      <span
                        className="absolute inset-0 bg-black/10 group-hover:bg-black/25 transition-colors flex items-center justify-center"
                        aria-hidden="true"
                      >
                        <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-black/65 text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform">
                          <Play className="w-4 h-4 fill-current ml-0.5" />
                        </span>
                      </span>
                    </a>

                    <div className="p-2.5 sm:p-3 flex-1 flex items-center sm:items-start justify-between gap-2 min-w-0">
                      <a
                        href={video.youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 min-w-0 flex flex-col gap-1 cursor-pointer"
                      >
                        <p className="text-[11px] font-semibold tabular-nums truncate" style={{ color: 'var(--text-subtle)' }}>
                          {dateLabel || `${video.classLabel} · ${video.subjectRaw}`}
                        </p>
                        <h3
                          className="text-[13px] sm:text-sm font-bold leading-snug line-clamp-2"
                          style={{ color: 'var(--text)' }}
                        >
                          {video.lessonTitle}
                        </h3>
                      </a>

                      <a
                        href={buildWhatsappShareUrl(video)}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`${t.common.shareWhatsapp} ${video.lessonTitle}`}
                        title={t.common.shareWhatsapp}
                        className="shrink-0 w-8 h-8 rounded-full flex items-center justify-center transition-colors hover:bg-[var(--surface-muted)]"
                        style={{
                          color: 'var(--text-subtle)',
                          backgroundColor: 'rgba(241, 245, 249, 0.85)',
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

      {/* Sleek Compact Social & QR Hub — Whole Card Clickable, Small QR Icon Only */}
      {socialLinks.length > 0 && (
        <section className="space-y-2.5">
          <div className="flex items-baseline justify-between gap-2">
            <h2 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text)' }}>
              {t.home.socialHubTitle}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2 sm:gap-2.5">
            {socialLinks.map((item) => {
              const { bg, color, border, Icon } = getSocialVisual(item.id);
              const hasUrl = isValidHttpsUrl(item.url);

              if (!hasUrl) {
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onPendingSocialClick(item)}
                    className="theme-surface rounded-2xl p-2.5 sm:p-3 flex items-center gap-3 text-left cursor-pointer hover:bg-[var(--surface-hover)] active:scale-[0.99] transition-all min-w-0 opacity-95"
                    style={{ borderColor: border }}
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                      style={{ background: bg, color, opacity: 0.72 }}
                      aria-hidden="true"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13px] font-bold leading-tight truncate" style={{ color: 'var(--text)' }}>
                        {item.label[lang]}
                      </h3>
                      <p className="text-[11px] font-semibold mt-0.5 truncate" style={{ color: 'var(--warning)' }}>
                        {t.home.pendingBadge}
                      </p>
                    </div>
                  </button>
                );
              }

              return (
                <div
                  key={item.id}
                  className="theme-surface rounded-2xl relative flex items-center min-w-0 hover:-translate-y-0.5 hover:bg-[var(--surface-hover)] transition-all"
                  style={{ borderColor: border }}
                >
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 min-w-0 p-2.5 sm:p-3 pr-11 flex items-center gap-3 cursor-pointer"
                  >
                    <span
                      className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
                      style={{ background: bg, color }}
                      aria-hidden="true"
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="text-[13px] font-bold leading-tight truncate" style={{ color: 'var(--text)' }}>
                        {item.label[lang]}
                      </h3>
                      <p className="text-[11px] font-medium mt-0.5 truncate" style={{ color: 'var(--text-subtle)' }}>
                        {item.handle}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onOpenSocialQr(item);
                    }}
                    aria-label={`${item.label[lang]} QR`}
                    title={`${item.label[lang]} QR`}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 z-10 w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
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
