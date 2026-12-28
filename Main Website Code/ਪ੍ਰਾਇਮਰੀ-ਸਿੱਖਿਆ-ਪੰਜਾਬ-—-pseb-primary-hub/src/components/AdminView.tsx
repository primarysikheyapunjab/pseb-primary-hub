import { useEffect, useState } from 'react';
import {
  Bell,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Copy,
  Eye,
  EyeOff,
  Link2,
  LogOut,
  Palette,
  RefreshCw,
  RotateCcw,
  Share2,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import { AdminLessonsEditor } from './AdminLessonsEditor';
import { AdminSecurityPanel } from './AdminSecurityPanel';
import { DICT } from '../config/i18n';
import { THEMES } from '../config/themes';
import { READY_CLASSROOM_TOOLS } from '../data/classroomTools';
import {
  APP_BUILD_STATUS,
  APP_BUILD_SUMMARY,
  APP_BUILD_VERSION,
  BUILD_CHANGELOG,
  CURRENT_APP_VERSION,
  formatChangelogReport,
} from '../data/changelog';
import {
  AiInstructionItem,
  ApiTestResult,
  DashboardMetric,
  DropdownLists,
  Lang,
  LessonIndexRow,
  ReminderItem,
  SectionVisibility,
  SocialLinkItem,
  ThemeId,
  VideoItem,
} from '../types/app';
import type { LessonMetaOverride } from '../utils/storage';
import {
  AdminRole,
  DEFAULT_HERO_TITLE,
  DEFAULT_TICKER_TEXT,
  FooterLinksVisibility,
  VISIBILITY_LIMITS,
  VisibilityConfig,
  toggleIdInList,
} from '../utils/adminAuth';
import { filterReminders } from '../utils/filters';
import type { PanelCatalog } from '../utils/htmlPanel';
import {
  APP_MATCH_FILTER,
  DEFAULT_API_BASE,
  buildBuildLogPayload,
  isValidHttpsUrl,
  partitionAiInstructions,
  postBuildLogToSheet,
  testApiEndpoint,
} from '../utils/sheetApi';

export type AdminSubTab =
  | 'aiSync'
  | 'lessons'
  | 'security'
  | 'visibility'
  | 'socialLinks'
  | 'reminders'
  | 'themes'
  | 'api';

const METRIC_LABELS: Record<DashboardMetric['key'], Record<Lang, string>> = {
  total: { pa: 'ਕੁੱਲ ਵੀਡੀਓਜ਼', hi: 'कुल वीडियो', en: 'Total Videos' },
  long: { pa: 'ਲੌਂਗ 16:9', hi: 'लॉन्ग 16:9', en: 'Long 16:9' },
  shorts: { pa: 'ਸ਼ਾਰਟਸ 9:16', hi: 'शॉर्ट्स 9:16', en: 'Shorts 9:16' },
  live: { pa: 'LIVE ਵੀਡੀਓਜ਼', hi: 'LIVE वीडियो', en: 'LIVE Videos' },
  pendingLinks: { pa: 'ਲਿੰਕ ਪੈਂਡਿੰਗ', hi: 'लिंक पेंडिंग', en: 'Pending Links' },
  pendingThumbs: { pa: 'ਥੰਬਨੇਲ ਪੈਂਡਿੰਗ', hi: 'थंबनेल पेंडिंग', en: 'Thumbs Pending' },
  reminders: { pa: 'ਰਿਮਾਈਂਡਰ', hi: 'रिमाइंडर', en: 'Reminders' },
  highPriority: { pa: 'ਮੁੱਖ ਪ੍ਰਾਇਓਰਿਟੀ', hi: 'उच्च प्राथमिकता', en: 'High Priority' },
  custom: { pa: 'ਅੰਕੜੇ', hi: 'आँकड़े', en: 'Metric' },
};

const METRIC_ACCENT: Record<DashboardMetric['key'], string> = {
  total: '#2563eb',
  long: '#7c3aed',
  shorts: '#e11d48',
  live: '#059669',
  pendingLinks: '#d97706',
  pendingThumbs: '#0284c7',
  reminders: '#4f46e5',
  highPriority: '#dc2626',
  custom: '#334155',
};

interface AdminViewProps {
  lang: Lang;
  initialSubTab?: AdminSubTab;
  themeId: ThemeId;
  onSelectTheme: (id: ThemeId) => void;
  apiBaseUrl: string;
  onSaveApiUrl: (url: string) => void;
  sections: SectionVisibility;
  onToggleSection: (key: keyof SectionVisibility) => void;
  metrics: DashboardMetric[];
  reminders: ReminderItem[];
  aiInstructions: AiInstructionItem[];
  dropdownLists: DropdownLists;
  socialLinks: SocialLinkItem[];
  onSaveSocialLinks: (links: SocialLinkItem[]) => void;
  adminUid: string;
  adminIdentifier: string;
  adminRole: AdminRole;
  hasPasswordProvider: boolean;
  onSavePassword: (newPassword: string) => Promise<{
    ok: boolean;
    mode?: 'linked' | 'updated';
    errorCode?: string;
  }>;
  onSignOut: () => void;
  videos: VideoItem[];
  visibilityConfig: VisibilityConfig;
  visibilitySaveState: 'idle' | 'saving' | 'saved' | 'error';
  onUpdateVisibilityConfig: (next: VisibilityConfig) => void;
  source: 'live' | 'fallback';
  updatedAt: string;
  onRefreshData: () => void;
  onRefreshAiInstructions: () => Promise<{ ok: boolean; count: number; error?: string }>;
  panelCatalog: PanelCatalog;
  onRefreshPanels: () => Promise<PanelCatalog>;
  lessonIndex: LessonIndexRow[];
  lessonIndexSource: '08_Lesson_Index' | '02_Master_Video_Hub' | 'empty';
  sheetsError?: string;
  lessonMetaOverrides: Record<string, LessonMetaOverride>;
  onSaveLessonMeta: (
    row: LessonIndexRow,
    pageNo: string,
    author: string
  ) => Promise<{ synced: boolean; error?: string }>;
}

export function AdminView({
  lang,
  initialSubTab = 'aiSync',
  themeId,
  onSelectTheme,
  apiBaseUrl,
  onSaveApiUrl,
  sections,
  onToggleSection,
  metrics,
  reminders,
  aiInstructions,
  dropdownLists,
  socialLinks,
  onSaveSocialLinks,
  adminUid,
  adminIdentifier,
  adminRole,
  hasPasswordProvider,
  onSavePassword,
  onSignOut,
  videos,
  visibilityConfig,
  visibilitySaveState,
  onUpdateVisibilityConfig,
  source,
  updatedAt,
  onRefreshData,
  onRefreshAiInstructions,
  panelCatalog,
  onRefreshPanels,
  lessonIndex,
  lessonIndexSource,
  sheetsError,
  lessonMetaOverrides,
  onSaveLessonMeta,
}: AdminViewProps) {
  const t = DICT[lang];
  const [subTab, setSubTab] = useState<AdminSubTab>(initialSubTab);
  const [draftUrl, setDraftUrl] = useState(apiBaseUrl);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<ApiTestResult | null>(null);
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [remCategoryFilter, setRemCategoryFilter] = useState('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [changelogExpanded, setChangelogExpanded] = useState(true);
  const [reportCopied, setReportCopied] = useState(false);
  const [refreshingAi, setRefreshingAi] = useState(false);
  const [refreshMsg, setRefreshMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [refreshingPanels, setRefreshingPanels] = useState(false);
  const [panelRefreshMsg, setPanelRefreshMsg] = useState<{ ok: boolean; text: string } | null>(
    null
  );
  const [syncingLog, setSyncingLog] = useState(false);
  const [syncLogMsg, setSyncLogMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [draftSocials, setDraftSocials] = useState<SocialLinkItem[]>(socialLinks);
  const [socialSaved, setSocialSaved] = useState(false);
  const [draftHeroTitle, setDraftHeroTitle] = useState(visibilityConfig.heroTitle);
  const [draftTickerText, setDraftTickerText] = useState(visibilityConfig.tickerText);
  const [textSavedMsg, setTextSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraftHeroTitle(visibilityConfig.heroTitle);
    setDraftTickerText(visibilityConfig.tickerText);
  }, [visibilityConfig.heroTitle, visibilityConfig.tickerText]);

  const { completed: completedSheetRows, pending: pendingSheetRows } = partitionAiInstructions(
    aiInstructions,
    APP_MATCH_FILTER
  );
  const unlinkedSocials = socialLinks.filter((item) => !isValidHttpsUrl(item.url));

  const pendingReportItems = [
    ...pendingSheetRows.map((row) => ({
      label: `${row.version} (${row.status})`,
      detail: row.instructionPrompt,
    })),
    ...unlinkedSocials.map((item) => ({
      label: `${t.admin.aiSync.pendingSocialTag}: ${item.label[lang]}`,
      detail: `URL Pending (${item.handle})`,
    })),
  ];

  const handleCopyPendingItem = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  const handleCopyReport = async () => {
    const fullText = formatChangelogReport({
      sheetCompleted: completedSheetRows.map((r) => ({
        version: r.version,
        status: r.status,
        prompt: r.instructionPrompt,
        date: r.date,
      })),
      pendingItems: pendingReportItems,
    });
    try {
      await navigator.clipboard.writeText(fullText);
      setReportCopied(true);
      window.setTimeout(() => setReportCopied(false), 2200);
    } catch {
      setReportCopied(false);
    }
  };

  const handleRefreshAi = async () => {
    setRefreshingAi(true);
    setRefreshMsg(null);
    const res = await onRefreshAiInstructions();
    setRefreshingAi(false);
    if (res.ok) {
      setRefreshMsg({ ok: true, text: `${t.admin.aiSync.refreshedOk} (${res.count})` });
    } else {
      setRefreshMsg({ ok: false, text: t.admin.aiSync.refreshedFallback });
    }
  };

  const handleRefreshPanelsClick = async () => {
    setRefreshingPanels(true);
    setPanelRefreshMsg(null);
    const res = await onRefreshPanels();
    setRefreshingPanels(false);
    if (res.supported) {
      const text =
        lang === 'pa'
          ? `ਪੈਨਲ ਰੀਫ਼੍ਰੈਸ਼ ਹੋ ਗਏ — ਪਾਠ ਪੈਨਲ: ${res.lessons.length} · ਵਾਧੂ ਗਤੀਵਿਧੀਆਂ: ${res.commonActivities.length}`
          : lang === 'hi'
            ? `पैनल रिफ्रेश हुए — पाठ पैनल: ${res.lessons.length} · अतिरिक्त गतिविधियाँ: ${res.commonActivities.length}`
            : `Panels refreshed — Lesson Panels: ${res.lessons.length} · Extra Activities: ${res.commonActivities.length}`;
      setPanelRefreshMsg({ ok: true, text });
    } else {
      const text =
        lang === 'pa'
          ? 'ਲਾਈਵ API_BASE ਤੋਂ listPanels ਡਾਟਾ ਨਹੀਂ ਮਿਲਿਆ (Apps Script ਨੂੰ New version ਵਜੋਂ re-deploy ਕਰੋ)।'
          : lang === 'hi'
            ? 'लाइव API_BASE से listPanels डेटा नहीं मिला (Apps Script को New version के रूप में re-deploy करें)।'
            : 'Live API_BASE did not return listPanels data yet (re-deploy Apps Script as a New version).';
      setPanelRefreshMsg({ ok: false, text });
    }
  };

  const handleSyncLogToSheet = async () => {
    setSyncingLog(true);
    setSyncLogMsg(null);
    const payload = buildBuildLogPayload({
      date: new Date().toISOString(),
      version: APP_BUILD_VERSION,
      status: APP_BUILD_STATUS,
      summary: APP_BUILD_SUMMARY,
    });
    const res = await postBuildLogToSheet(apiBaseUrl, payload);
    setSyncingLog(false);
    if (res.ok) {
      try {
        window.localStorage.setItem('last_logged_build_version', APP_BUILD_VERSION);
      } catch {
        // Ignore storage quota errors
      }
      setSyncLogMsg({ ok: true, text: t.admin.aiSync.syncLogSent });
    } else {
      setSyncLogMsg({ ok: false, text: t.admin.aiSync.syncLogFailed });
    }
  };

  const priorities = Array.from(
    new Set([...(dropdownLists.priorities || []), ...reminders.map((r) => r.priority)].filter(Boolean))
  );
  const reminderCategories = Array.from(
    new Set(
      [...(dropdownLists.reminderCategories || []), ...reminders.map((r) => r.categoryBranch)].filter(
        Boolean
      )
    )
  );
  const visibleReminders = filterReminders(reminders, priorityFilter).filter(
    (r) => remCategoryFilter === 'all' || r.categoryBranch === remCategoryFilter
  );

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testApiEndpoint(draftUrl);
    setTestResult(result);
    setTesting(false);
  };

  const handleSave = () => {
    if (!isValidHttpsUrl(draftUrl)) {
      setTestResult({ ok: false, latencyMs: 0, error: t.admin.invalidUrl });
      return;
    }
    onSaveApiUrl(draftUrl.trim());
  };

  const handleSocialChange = (id: SocialLinkItem['id'], field: 'url' | 'handle', value: string) => {
    setSocialSaved(false);
    setDraftSocials((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleSaveSocials = () => {
    const cleaned = draftSocials.map((item) => {
      const trimmed = item.url.trim();
      return {
        ...item,
        url: trimmed && isValidHttpsUrl(trimmed) ? trimmed : '',
        handle: item.handle.trim() || item.label.en,
      };
    });
    setDraftSocials(cleaned);
    onSaveSocialLinks(cleaned);
    setSocialSaved(true);
    window.setTimeout(() => setSocialSaved(false), 2200);
  };

  // Auto-log once per APP_BUILD_VERSION to 06_Build_Log using localStorage: last_logged_build_version
  useEffect(() => {
    try {
      if (window.localStorage.getItem('last_logged_build_version') === APP_BUILD_VERSION) {
        return;
      }
    } catch {
      return;
    }
    if (!isValidHttpsUrl(apiBaseUrl)) return;
    const payload = buildBuildLogPayload({
      date: new Date().toISOString(),
      version: APP_BUILD_VERSION,
      status: APP_BUILD_STATUS,
      summary: APP_BUILD_SUMMARY,
    });
    void postBuildLogToSheet(apiBaseUrl, payload).then((res) => {
      if (res.ok) {
        try {
          window.localStorage.setItem('last_logged_build_version', APP_BUILD_VERSION);
        } catch {
          // Ignore storage quota errors
        }
      }
    });
  }, [apiBaseUrl]);

  const subTabs: { id: AdminSubTab; label: string; Icon: typeof Palette }[] = [
    { id: 'aiSync', label: t.admin.tabs.aiSync, Icon: Sparkles },
    {
      id: 'lessons',
      label: lang === 'pa' ? 'ਪਾਠ / ਲੇਖਕ / ਪੰਨਾ' : lang === 'hi' ? 'पाठ / लेखक / पृष्ठ' : 'Lessons Editor',
      Icon: BookOpen,
    },
    { id: 'security', label: t.admin.tabs.security, Icon: ShieldCheck },
    { id: 'visibility', label: t.admin.tabs.visibility, Icon: Eye },
    { id: 'socialLinks', label: t.admin.tabs.socialLinks, Icon: Share2 },
    { id: 'reminders', label: t.admin.tabs.reminders, Icon: Bell },
    { id: 'themes', label: t.admin.tabs.themes, Icon: Palette },
    { id: 'api', label: t.admin.tabs.api, Icon: Link2 },
  ];

  const sectionEntries: { key: keyof SectionVisibility; label: string }[] = [
    { key: 'heroBanner', label: t.admin.sections.heroBanner },
    { key: 'quickClasses', label: t.admin.sections.quickClasses },
    { key: 'latestVideos', label: t.admin.sections.latestVideos },
  ];

  return (
    <div className="space-y-6 sm:space-y-8 view-enter">
      <header className="space-y-4">
        {/* Logged-In Admin Identity Banner (strictly visible only after login) */}
        <div
          className="theme-surface p-3.5 sm:px-5 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          style={{
            borderColor: 'var(--border-strong)',
            backgroundColor: 'var(--surface)',
          }}
        >
          <div className="flex items-start sm:items-center gap-2.5 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--success-soft)',
                color: 'var(--success)',
              }}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
            </div>
            <p
              className="text-xs sm:text-sm font-bold leading-snug break-all sm:break-normal"
              style={{ color: 'var(--text)' }}
            >
              <span>{t.admin.security.loggedInAccountLabel}: </span>
              <span style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}>
                {adminIdentifier || adminUid}
              </span>
              <span className="mx-2 opacity-50" aria-hidden="true">|</span>
              <span>{t.admin.security.roleLabel}: </span>
              <span style={{ color: 'var(--success)' }}>
                {adminRole === 'super_admin'
                  ? t.admin.security.roleSuperAdmin
                  : t.admin.security.roleAdmin}
              </span>
            </p>
          </div>
          <button
            type="button"
            onClick={onSignOut}
            className="theme-btn-secondary self-start sm:self-auto min-h-[40px] px-4 text-xs font-extrabold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{t.admin.auth.signOutBtn}</span>
          </button>
        </div>

        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight" style={{ color: 'var(--text)' }}>
            {t.admin.title}
          </h1>
          <p className="text-sm" style={{ color: 'var(--text-muted)' }}>
            {t.admin.subtitle}
          </p>
        </div>
      </header>

      {/* Sub-Tabs */}
      <div
        role="tablist"
        aria-label={t.admin.title}
        className="flex items-center gap-1 p-1.5 theme-surface overflow-x-auto no-scrollbar"
      >
        {subTabs.map(({ id, label, Icon }) => {
          const active = subTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(id)}
              className={`min-h-[38px] px-3.5 text-xs sm:text-[13px] font-semibold rounded-[9px] flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer transition-all ${
                active ? 'theme-btn-primary' : 'hover:bg-[var(--surface-muted)]'
              }`}
              style={active ? undefined : { color: 'var(--text-muted)' }}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{label}</span>
            </button>
          );
        })}
      </div>

      {/* 0. Two-Way AI Sync Tab (05_AI_Instructions + 06_Build_Log) */}
      {subTab === 'aiSync' && (
        <section className="space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-lg sm:text-xl font-extrabold" style={{ color: 'var(--text)' }}>
                {t.admin.aiSync.heading}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.admin.aiSync.sub}
              </p>
            </div>

            <div
              className="self-start lg:self-auto px-3.5 py-2 rounded-xl text-xs font-bold flex flex-wrap items-center gap-2 shrink-0"
              style={{
                backgroundColor: 'var(--accent-soft)',
                color: 'var(--accent)',
                border: '1px solid var(--border-strong)',
              }}
            >
              <span className="tabular-nums">
                {t.admin.aiSync.currentVersion}: {CURRENT_APP_VERSION}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {t.admin.aiSync.lastSync}: {new Date(updatedAt).toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* Action Toolbar */}
          <div className="theme-surface p-4 sm:p-5 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleRefreshAi()}
              disabled={refreshingAi}
              className="theme-btn-primary min-h-[46px] px-5 text-sm font-extrabold flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${refreshingAi ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {refreshingAi
                  ? t.admin.aiSync.refreshing
                  : t.admin.aiSync.refreshInstructions}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleRefreshPanelsClick()}
              disabled={refreshingPanels}
              className="theme-btn-secondary min-h-[46px] px-4 text-sm font-bold flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw
                className={`w-4 h-4 shrink-0 ${refreshingPanels ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
              <span>
                {refreshingPanels
                  ? lang === 'pa'
                    ? 'ਪੈਨਲ ਲੋਡ ਹੋ ਰਹੇ...'
                    : 'Refreshing...'
                  : 'ਪੈਨਲ ਰੀਫ਼੍ਰੈਸ਼ ਕਰੋ (Refresh Panels)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleCopyReport()}
              className="theme-btn-secondary min-h-[46px] px-4 text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              {reportCopied ? (
                <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4 shrink-0" aria-hidden="true" />
              )}
              <span>
                {reportCopied ? t.admin.aiSync.copiedReport : t.admin.aiSync.copyFullReport}
              </span>
            </button>

            <button
              type="button"
              onClick={() => void handleSyncLogToSheet()}
              disabled={syncingLog}
              className="min-h-[46px] px-4 text-sm font-bold theme-control flex items-center gap-2 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--success-soft)',
                color: 'var(--success)',
                border: '1px solid var(--success)',
              }}
            >
              <Upload className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>
                {syncingLog ? t.admin.aiSync.syncingLog : t.admin.aiSync.syncLogBtn}
              </span>
            </button>
          </div>

          {/* Feedback Notices */}
          {(refreshMsg || panelRefreshMsg || syncLogMsg || sheetsError || !panelCatalog.supported) && (
            <div className="space-y-2">
              {sheetsError && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: 'var(--warning-soft)',
                    color: 'var(--warning)',
                    border: '1px solid var(--border)',
                  }}
                >
                  Google Sheets ਇਜਾਜ਼ਤ ਲੋੜੀਂਦੀ ਹੈ ({sheetsError.slice(0, 120)}) — Apps Script ਵਿੱਚ ਇੱਕ ਵਾਰ Run → Allow ਕਰੋ।
                </div>
              )}
              {refreshMsg && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: refreshMsg.ok ? 'var(--success-soft)' : 'var(--warning-soft)',
                    color: refreshMsg.ok ? 'var(--success)' : 'var(--warning)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {refreshMsg.text}
                </div>
              )}
              {panelRefreshMsg && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: panelRefreshMsg.ok
                      ? 'var(--success-soft)'
                      : 'var(--warning-soft)',
                    color: panelRefreshMsg.ok ? 'var(--success)' : 'var(--warning)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {panelRefreshMsg.text}
                </div>
              )}
              {!panelRefreshMsg && !panelCatalog.supported && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: 'var(--warning-soft)',
                    color: 'var(--warning)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {lang === 'pa'
                    ? 'ਸੂਚਨਾ: ਲਾਈਵ API_BASE ਹਾਲੇ listPanels / getHtml ਜਵਾਬ ਨਹੀਂ ਦੇ ਰਿਹਾ — ਕਿਰਪਾ ਕਰਕੇ Apps Script ਵਿੱਚ New version ਵਜੋਂ Deploy ਕਰੋ।'
                    : lang === 'hi'
                      ? 'सूचना: लाइव API_BASE अभी listPanels / getHtml जवाब नहीं दे रहा — कृपया Apps Script में New version के रूप में Deploy करें।'
                      : 'Note: Live API_BASE does not return listPanels / getHtml yet — please deploy a New version in Apps Script.'}
                </div>
              )}
              {syncLogMsg && (
                <div
                  role="status"
                  className="px-4 py-3 rounded-xl text-xs sm:text-sm font-semibold"
                  style={{
                    backgroundColor: syncLogMsg.ok ? 'var(--success-soft)' : 'var(--danger-soft)',
                    color: syncLogMsg.ok ? 'var(--success)' : 'var(--danger)',
                    border: '1px solid var(--border)',
                  }}
                >
                  {syncLogMsg.text}
                </div>
              )}
            </div>
          )}

          {/* Two Clean Lists: Pending Instructions & Completed Updates */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
            {/* List 1: Pending Instructions */}
            <div className="theme-surface p-5 space-y-4">
              <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border)]">
                <div className="flex items-start gap-2.5">
                  <Clock
                    className="w-5 h-5 mt-0.5 shrink-0"
                    style={{ color: 'var(--warning)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-base font-extrabold" style={{ color: 'var(--text)' }}>
                      {t.admin.aiSync.pendingTitle}
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-subtle)' }}>
                      {t.admin.aiSync.pendingSub}
                    </p>
                  </div>
                </div>
                <span
                  className="text-xs font-extrabold tabular-nums px-2.5 py-1 rounded-lg shrink-0"
                  style={{ backgroundColor: 'var(--warning-soft)', color: 'var(--warning)' }}
                >
                  {pendingSheetRows.length + unlinkedSocials.length}
                </span>
              </div>

              {pendingSheetRows.length === 0 && unlinkedSocials.length === 0 ? (
                <div
                  className="p-6 rounded-xl text-center text-sm font-semibold"
                  style={{
                    backgroundColor: 'var(--success-soft)',
                    color: 'var(--success)',
                  }}
                >
                  {t.admin.aiSync.noPendingItems}
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingSheetRows.map((row, idx) => {
                    const rowId = `sheet-pending-${idx}-${row.version}`;
                    const isCopied = copiedId === rowId;
                    return (
                      <article
                        key={rowId}
                        className="p-4 rounded-xl space-y-3"
                        style={{
                          backgroundColor: 'var(--surface-muted)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold" style={{ color: 'var(--warning)' }}>
                            {row.version} · {row.status}
                          </span>
                          <span
                            className="tabular-nums"
                            style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
                          >
                            {row.date ? row.date.slice(0, 10) : 'Sheet'}
                          </span>
                        </div>
                        <p
                          className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap"
                          style={{ color: 'var(--text)' }}
                        >
                          {row.instructionPrompt}
                        </p>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => void handleCopyPendingItem(rowId, row.instructionPrompt)}
                            className="theme-btn-primary min-h-[40px] px-4 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {isCopied
                                ? t.admin.aiSync.copiedPrompt
                                : t.admin.aiSync.copyPendingPrompt}
                            </span>
                          </button>
                        </div>
                      </article>
                    );
                  })}

                  {unlinkedSocials.map((item) => {
                    const itemId = `social-pending-${item.id}`;
                    const isCopied = copiedId === itemId;
                    const promptText = `Add official ${item.label.en} (${item.label.pa}) URL inside Admin → Social Links.`;
                    return (
                      <article
                        key={itemId}
                        className="p-4 rounded-xl space-y-2.5"
                        style={{
                          backgroundColor: 'var(--surface-muted)',
                          border: '1px solid var(--border)',
                        }}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <span className="font-bold" style={{ color: 'var(--warning)' }}>
                            {t.admin.aiSync.pendingSocialTag}
                          </span>
                          <span style={{ color: 'var(--text-subtle)' }}>{item.handle}</span>
                        </div>
                        <p className="text-sm font-bold" style={{ color: 'var(--text)' }}>
                          {item.label[lang]}
                        </p>
                        <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => setSubTab('socialLinks')}
                            className="theme-btn-secondary min-h-[38px] px-3 text-xs font-semibold cursor-pointer"
                          >
                            {t.admin.aiSync.openSocialLinks}
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyPendingItem(itemId, promptText)}
                            className="theme-btn-primary min-h-[38px] px-3.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                          >
                            {isCopied ? (
                              <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            ) : (
                              <Copy className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            )}
                            <span>
                              {isCopied
                                ? t.admin.aiSync.copiedPrompt
                                : t.admin.aiSync.copyPendingPrompt}
                            </span>
                          </button>
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>

            {/* List 2: Completed Updates (including Direct Updates & Sheet DONE rows) */}
            <div className="theme-surface overflow-hidden">
              <button
                type="button"
                onClick={() => setChangelogExpanded((v) => !v)}
                aria-expanded={changelogExpanded}
                className="w-full p-5 flex items-center justify-between gap-3 text-left cursor-pointer hover:bg-[var(--surface-hover)]"
              >
                <div className="flex items-start gap-2.5">
                  <CheckCircle2
                    className="w-5 h-5 mt-0.5 shrink-0"
                    style={{ color: 'var(--success)' }}
                    aria-hidden="true"
                  />
                  <div>
                    <h3 className="text-base font-extrabold" style={{ color: 'var(--text)' }}>
                      {t.admin.aiSync.completedTitle}
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-subtle)' }}>
                      {t.admin.aiSync.completedSub}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className="text-xs font-extrabold tabular-nums px-2.5 py-1 rounded-lg"
                    style={{ backgroundColor: 'var(--success-soft)', color: 'var(--success)' }}
                  >
                    {BUILD_CHANGELOG.length + completedSheetRows.length}
                  </span>
                  {changelogExpanded ? (
                    <ChevronUp className="w-5 h-5" style={{ color: 'var(--text-subtle)' }} aria-hidden="true" />
                  ) : (
                    <ChevronDown className="w-5 h-5" style={{ color: 'var(--text-subtle)' }} aria-hidden="true" />
                  )}
                </div>
              </button>

              {changelogExpanded && (
                <div className="px-5 pb-5 pt-3 border-t border-[var(--border)] space-y-3">
                  {completedSheetRows.map((row, idx) => (
                    <div
                      key={`sheet-done-${idx}-${row.version}`}
                      className="p-4 rounded-xl space-y-1.5"
                      style={{
                        backgroundColor: 'var(--success-soft)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-bold" style={{ color: 'var(--success)' }}>
                          {row.version} · {t.admin.aiSync.sheetDoneTag} ({row.status})
                        </span>
                        <span
                          className="tabular-nums"
                          style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
                        >
                          {row.date ? row.date.slice(0, 10) : ''}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                        {row.instructionPrompt}
                      </p>
                    </div>
                  ))}

                  {[...BUILD_CHANGELOG].reverse().map((entry) => (
                    <div
                      key={entry.version}
                      className="p-4 rounded-xl space-y-2"
                      style={{
                        backgroundColor: 'var(--surface-muted)',
                        border: '1px solid var(--border)',
                      }}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-sm font-extrabold" style={{ color: 'var(--text)' }}>
                          {entry.version} — {entry.title}
                        </p>
                        <span
                          className="text-[11px] font-semibold tabular-nums"
                          style={{ color: 'var(--success)', fontFamily: 'var(--font-mono)' }}
                        >
                          {t.admin.aiSync.directUpdateTag} · {entry.timestamp.slice(0, 10)}
                        </span>
                      </div>
                      <ul className="space-y-1.5 text-xs sm:text-sm">
                        {entry.items.map((it, idx) => (
                          <li
                            key={idx}
                            className="flex items-start gap-2"
                            style={{ color: 'var(--text-muted)' }}
                          >
                            <Check
                              className="w-3.5 h-3.5 mt-0.5 shrink-0"
                              style={{ color: 'var(--success)' }}
                              aria-hidden="true"
                            />
                            <span>{it.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* 0b. Lesson Page_No & Author Editor (Admin Auth Only) */}
      {subTab === 'lessons' && (
        <AdminLessonsEditor
          lang={lang}
          lessons={lessonIndex}
          lessonIndexSource={lessonIndexSource}
          sheetsError={sheetsError}
          overrides={lessonMetaOverrides}
          onSaveLessonMeta={onSaveLessonMeta}
        />
      )}

      {/* 1. Social Links Editor (All 7 URLs editable) */}
      {subTab === 'socialLinks' && (
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
                {t.admin.socialAdmin.heading}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.admin.socialAdmin.sub}
              </p>
            </div>
            <button
              type="button"
              onClick={handleSaveSocials}
              className="theme-btn-primary self-start sm:self-auto min-h-[44px] px-6 text-sm font-bold flex items-center gap-2 cursor-pointer shrink-0"
            >
              {socialSaved && <Check className="w-4 h-4" aria-hidden="true" />}
              <span>{socialSaved ? t.admin.socialAdmin.savedMsg : t.admin.socialAdmin.saveBtn}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {draftSocials.map((item, idx) => (
              <div
                key={item.id}
                className={`theme-surface p-4 sm:p-5 space-y-3 ${idx === 0 ? 'lg:col-span-2' : ''}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label
                    htmlFor={`social-url-${item.id}`}
                    className="block text-sm font-bold"
                    style={{ color: 'var(--text)' }}
                  >
                    {item.label[lang]}
                  </label>
                  <input
                    type="text"
                    aria-label={`${item.label[lang]} ${t.admin.socialAdmin.handleLabel}`}
                    value={item.handle}
                    onChange={(e) => handleSocialChange(item.id, 'handle', e.target.value)}
                    className="h-[34px] w-44 sm:w-48 px-2.5 text-xs theme-surface-muted outline-none"
                    style={{ color: 'var(--text-muted)' }}
                  />
                </div>
                <input
                  id={`social-url-${item.id}`}
                  type="url"
                  value={item.url}
                  onChange={(e) => handleSocialChange(item.id, 'url', e.target.value)}
                  placeholder={t.admin.socialAdmin.urlPlaceholder}
                  className="w-full min-h-[44px] px-3.5 text-xs sm:text-sm theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 2. Live 7-Theme Switcher */}
      {subTab === 'themes' && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
              {t.admin.themesHeading}
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.admin.themesSub}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {THEMES.map((theme) => {
              const active = themeId === theme.id;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => onSelectTheme(theme.id)}
                  aria-pressed={active}
                  className="theme-surface p-5 text-left flex flex-col justify-between gap-5 cursor-pointer hover:bg-[var(--surface-hover)]"
                  style={{
                    borderColor: active ? 'var(--accent)' : 'var(--border)',
                    borderWidth: active ? '2px' : '1px',
                  }}
                >
                  <div className="space-y-3">
                    <div className="grid grid-cols-4 h-10 rounded-lg overflow-hidden border border-[var(--border)]">
                      {theme.swatches.map((color, idx) => (
                        <div key={idx} style={{ backgroundColor: color }} />
                      ))}
                    </div>

                    <div>
                      <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text)' }}>
                        {theme.name[lang]}
                      </h3>
                      <p className="text-xs leading-relaxed mt-1" style={{ color: 'var(--text-muted)' }}>
                        {theme.description[lang]}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-[var(--border)]">
                    <span
                      className="text-xs font-semibold flex items-center gap-1.5"
                      style={{ color: active ? 'var(--accent)' : 'var(--text-subtle)' }}
                    >
                      {active && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
                      {active ? t.admin.activeTheme : t.admin.applyTheme}
                    </span>
                    <span
                      className="text-[11px]"
                      style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
                    >
                      {theme.isDark ? 'DARK' : 'LIGHT'}
                    </span>
                  </div>
                </button>
              );
            })}

            <div className="theme-surface-muted p-5 sm:col-span-2 lg:col-span-2 flex flex-col justify-between gap-4 border border-dashed border-[var(--border-strong)]">
              <div className="space-y-1.5">
                <p
                  className="text-xs font-semibold"
                  style={{ color: 'var(--accent)', fontFamily: 'var(--font-mono)' }}
                >
                  CSS Variables Engine
                </p>
                <h3 className="text-base font-bold leading-snug" style={{ color: 'var(--text)' }}>
                  {lang === 'pa'
                    ? 'ਨਵਾਂ ਥੀਮ ਜੋੜਨਾ ਬਹੁਤ ਆਸਾਨ'
                    : lang === 'hi'
                      ? 'नई थीम जोड़ना बहुत आसान'
                      : 'Built for Easy Theme Expansion'}
                </h3>
                <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                  {t.admin.extensibleHint}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3 text-xs tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                <span>7 {lang === 'pa' ? 'ਥੀਮ ਤਿਆਰ' : lang === 'hi' ? 'थीम तैयार' : 'themes active'}</span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'pa' ? '1-ਕਲਿੱਕ ਲਾਈਵ ਬਦਲਾਅ' : lang === 'hi' ? '1-क्लिक लाइव बदलाव' : '1-click live switching'}</span>
                <span aria-hidden="true">·</span>
                <span>localStorage</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 3. API URL Editor & Connection Tester */}
      {subTab === 'api' && (
        <section className="theme-surface p-5 sm:p-6 space-y-5 max-w-3xl">
          <div className="space-y-1">
            <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
              {t.admin.apiHeading}
            </h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
              {t.admin.apiSub}
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="api-base-input"
              className="block text-xs font-semibold"
              style={{ color: 'var(--text-subtle)' }}
            >
              {t.admin.apiUrlLabel}
            </label>
            <input
              id="api-base-input"
              type="url"
              value={draftUrl}
              onChange={(e) => setDraftUrl(e.target.value)}
              className="w-full min-h-[46px] px-3.5 text-xs sm:text-sm theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
              style={{ color: 'var(--text)', fontFamily: 'var(--font-mono)' }}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={handleTest}
              disabled={testing}
              className="theme-btn-secondary min-h-[44px] px-4 text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <RefreshCw className={`w-4 h-4 ${testing ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{testing ? t.admin.testing : t.admin.testConnection}</span>
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="theme-btn-primary min-h-[44px] px-4 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {t.admin.saveAndSync}
            </button>

            <button
              type="button"
              onClick={() => {
                setDraftUrl(DEFAULT_API_BASE);
                onSaveApiUrl(DEFAULT_API_BASE);
                setTestResult(null);
              }}
              className="theme-btn-secondary min-h-[44px] px-4 text-xs sm:text-sm font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{t.admin.resetDefaultUrl}</span>
            </button>
          </div>

          {testResult && (
            <div
              className="p-4 theme-control text-xs sm:text-sm space-y-1"
              style={{
                backgroundColor: testResult.ok ? 'var(--success-soft)' : 'var(--danger-soft)',
                color: testResult.ok ? 'var(--success)' : 'var(--danger)',
              }}
            >
              <p className="font-semibold">
                {testResult.ok ? t.admin.connectionSuccess : t.admin.connectionFailed}
                {testResult.latencyMs > 0 ? ` · ${t.admin.latency}: ${testResult.latencyMs}ms` : ''}
              </p>
              {testResult.ok && testResult.counts && (
                <p className="tabular-nums">
                  Dashboard: {testResult.counts.dashboard} · Videos: {testResult.counts.videos} ·
                  Reminders: {testResult.counts.reminders} · Dropdowns:{' '}
                  {testResult.counts.dropdownLists} · Lessons: {testResult.counts.lessonIndex} · AI
                  Sync: {testResult.counts.aiInstructions} {t.admin.recordsFound}
                </p>
              )}
              {!testResult.ok && testResult.error && <p>{testResult.error}</p>}
            </div>
          )}

          <div
            className="pt-4 border-t border-[var(--border)] flex flex-wrap items-center justify-between gap-3 text-xs"
            style={{ color: 'var(--text-subtle)' }}
          >
            <span>
              {source === 'live' ? t.common.liveSynced : t.common.offlineFallback} ·{' '}
              {t.common.updatedAt}: {new Date(updatedAt).toLocaleTimeString()}
            </span>
            <button
              type="button"
              onClick={onRefreshData}
              className="font-semibold cursor-pointer"
              style={{ color: 'var(--accent)' }}
            >
              {t.common.refresh}
            </button>
          </div>
        </section>
      )}

      {/* 4. Admin LIVE / HIDDEN Visibility Controls (Synced via Firestore) */}
      {subTab === 'visibility' && (
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <h2 className="text-lg font-extrabold" style={{ color: 'var(--text)' }}>
                {t.admin.visibility.sectionsHeading}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.admin.visibilitySub}
              </p>
            </div>
            {visibilitySaveState !== 'idle' && (
              <span
                role="status"
                className="self-start sm:self-auto px-3 py-1.5 rounded-xl text-xs font-bold"
                style={{
                  backgroundColor:
                    visibilitySaveState === 'error'
                      ? 'var(--danger-soft)'
                      : visibilitySaveState === 'saved'
                        ? 'var(--success-soft)'
                        : 'var(--accent-soft)',
                  color:
                    visibilitySaveState === 'error'
                      ? 'var(--danger)'
                      : visibilitySaveState === 'saved'
                        ? 'var(--success)'
                        : 'var(--accent)',
                }}
              >
                {visibilitySaveState === 'saving'
                  ? t.admin.visibility.savingCloud
                  : visibilitySaveState === 'saved'
                    ? t.admin.visibility.savedCloud
                    : t.admin.visibility.saveFailed}
              </span>
            )}
          </div>

          {/* Tick / Untick Controls: Hero Photo, Ticker, AI/Feedback Buttons & Footer Links */}
          <div className="theme-surface p-4 sm:p-6 space-y-5">
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-extrabold" style={{ color: 'var(--text)' }}>
                ਹੋਮ, ਟਿਕਰ ਅਤੇ ਫੂਟਰ ਕੰਟਰੋਲ (Tick / Untick)
              </h3>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                ਕਿਸੇ ਵੀ ਚੀਜ਼ ਨੂੰ ਡਿਲੀਟ ਕੀਤੇ ਬਿਨਾਂ ਟਿੱਕ / ਅਣਟਿੱਕ ਕਰਕੇ ਤੁਰੰਤ ਦਿਖਾਓ ਜਾਂ ਛੁਪਾਓ।
              </p>
            </div>

            {/* Feature Checkboxes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  {
                    key: 'showHeroImage' as const,
                    label: 'ਹੀਰੋ ਬੈਨਰ ਫੋਟੋ (ਲੱਕੜ ਦੇ ਡੈਸਕ ਵਾਲੀ ਤਸਵੀਰ)',
                  },
                  {
                    key: 'showTicker' as const,
                    label: 'ਉੱਪਰਲੀ ਚੱਲਦੀ ਪੱਟੀ (Scrolling Notice Strip)',
                  },
                  {
                    key: 'showChatbotBtn' as const,
                    label: 'ਚੈਟਬੋਟ ਬਟਨ ("🤖 ਮਾਸਟਰ ਜੀ AI")',
                  },
                  {
                    key: 'showFeedbackBtn' as const,
                    label: 'ਫੀਡਬੈਕ ਬਟਨ ("💬 ਵਿਚਾਰ / ਫੀਡਬੈਕ")',
                  },
                ] as const
              ).map(({ key, label }) => {
                const checked = visibilityConfig[key];
                return (
                  <label
                    key={key}
                    className="flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer select-none transition-colors"
                    style={{
                      backgroundColor: checked ? 'var(--accent-soft)' : 'var(--surface-muted)',
                      borderColor: checked ? 'var(--accent-brand, var(--accent))' : 'var(--border)',
                    }}
                  >
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        onUpdateVisibilityConfig({
                          ...visibilityConfig,
                          [key]: !checked,
                        })
                      }
                      className="w-5 h-5 accent-blue-600 shrink-0 cursor-pointer"
                    />
                    <span className="text-sm font-bold leading-snug" style={{ color: 'var(--text)' }}>
                      {label}
                    </span>
                  </label>
                );
              })}
            </div>

            {/* Individual Footer Links Checkboxes */}
            <div className="pt-4 border-t border-[var(--border)] space-y-3">
              <p className="text-sm font-extrabold" style={{ color: 'var(--text)' }}>
                ਫੂਟਰ ਲਿੰਕ ਦਿਖਾਓ / ਛੁਪਾਓ
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                {(
                  [
                    { key: 'dashboard' as keyof FooterLinksVisibility, label: 'ਡੈਸ਼ਬੋਰਡ' },
                    { key: 'youtube' as keyof FooterLinksVisibility, label: 'YouTube' },
                    { key: 'whatsappChannel' as keyof FooterLinksVisibility, label: 'WhatsApp ਚੈਨਲ' },
                    { key: 'facebook' as keyof FooterLinksVisibility, label: 'Facebook' },
                    { key: 'feedback' as keyof FooterLinksVisibility, label: 'ਫੀਡਬੈਕ' },
                    { key: 'admin' as keyof FooterLinksVisibility, label: 'ਐਡਮਿਨ' },
                  ] as const
                ).map(({ key, label }) => {
                  const checked = visibilityConfig.footerLinks[key];
                  return (
                    <label
                      key={key}
                      className="flex items-center gap-2 p-2.5 rounded-xl border cursor-pointer select-none"
                      style={{
                        backgroundColor: checked ? 'var(--success-soft)' : 'var(--surface-muted)',
                        borderColor: checked ? 'var(--success)' : 'var(--border)',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() =>
                          onUpdateVisibilityConfig({
                            ...visibilityConfig,
                            footerLinks: {
                              ...visibilityConfig.footerLinks,
                              [key]: !checked,
                            },
                          })
                        }
                        className="w-4 h-4 accent-emerald-600 shrink-0 cursor-pointer"
                      />
                      <span className="text-xs font-bold truncate" style={{ color: 'var(--text)' }}>
                        {label}
                      </span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Editable Hero Heading & Ticker Announcement Text */}
            <div className="pt-4 border-t border-[var(--border)] grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label
                  htmlFor="admin-hero-title-input"
                  className="block text-sm font-extrabold"
                  style={{ color: 'var(--text)' }}
                >
                  ਹੀਰੋ ਹੈਡਿੰਗ ਟੈਕਸਟ (Home Title)
                </label>
                <input
                  id="admin-hero-title-input"
                  type="text"
                  maxLength={VISIBILITY_LIMITS.maxHeroTitleLength}
                  value={draftHeroTitle}
                  onChange={(e) => setDraftHeroTitle(e.target.value)}
                  placeholder={DEFAULT_HERO_TITLE}
                  className="w-full min-h-[44px] px-3.5 text-sm font-semibold theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
                  style={{ color: 'var(--text)' }}
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="admin-ticker-text-input"
                  className="block text-sm font-extrabold"
                  style={{ color: 'var(--text)' }}
                >
                  ਚੱਲਦੀ ਪੱਟੀ ਦਾ ਸੁਨੇਹਾ (Ticker Text)
                </label>
                <textarea
                  id="admin-ticker-text-input"
                  rows={2}
                  maxLength={VISIBILITY_LIMITS.maxTickerLength}
                  value={draftTickerText}
                  onChange={(e) => setDraftTickerText(e.target.value)}
                  placeholder={DEFAULT_TICKER_TEXT}
                  className="w-full p-3 text-sm font-semibold theme-surface-muted outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent)] resize-y"
                  style={{ color: 'var(--text)' }}
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  const nextHero = draftHeroTitle.trim() || DEFAULT_HERO_TITLE;
                  const nextTicker = draftTickerText.trim() || DEFAULT_TICKER_TEXT;
                  onUpdateVisibilityConfig({
                    ...visibilityConfig,
                    heroTitle: nextHero,
                    tickerText: nextTicker,
                  });
                  setTextSavedMsg('ਹੈਡਿੰਗ ਤੇ ਟਿਕਰ ਟੈਕਸਟ ਸੇਵ ਹੋ ਗਿਆ!');
                  window.setTimeout(() => setTextSavedMsg(null), 2400);
                }}
                className="theme-btn-primary min-h-[42px] px-5 text-xs sm:text-sm font-extrabold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                <span>ਟੈਕਸਟ ਸੇਵ ਕਰੋ</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setDraftHeroTitle(DEFAULT_HERO_TITLE);
                  setDraftTickerText(DEFAULT_TICKER_TEXT);
                  onUpdateVisibilityConfig({
                    ...visibilityConfig,
                    heroTitle: DEFAULT_HERO_TITLE,
                    tickerText: DEFAULT_TICKER_TEXT,
                  });
                  setTextSavedMsg('ਡਿਫੌਲਟ ਟੈਕਸਟ ਵਾਪਸ ਲਾਗੂ ਹੋ ਗਿਆ।');
                  window.setTimeout(() => setTextSavedMsg(null), 2400);
                }}
                className="theme-btn-secondary min-h-[42px] px-4 text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>ਡਿਫੌਲਟ ਟੈਕਸਟ</span>
              </button>

              {textSavedMsg && (
                <span className="text-xs font-bold" style={{ color: 'var(--success)' }}>
                  {textSavedMsg}
                </span>
              )}
            </div>
          </div>

          {/* Master Section LIVE / HIDDEN Switches (Firestore-backed) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(
              [
                {
                  key: 'videosMode' as const,
                  label: t.admin.visibility.masterVideosLabel,
                },
                {
                  key: 'classroomToolsMode' as const,
                  label: t.admin.visibility.masterToolsLabel,
                },
                {
                  key: 'socialLinksMode' as const,
                  label: t.admin.visibility.masterSocialsLabel,
                },
              ]
            ).map(({ key, label }) => {
              const isLive = visibilityConfig[key] === 'LIVE';
              return (
                <div
                  key={key}
                  className="theme-surface p-5 flex items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-bold leading-snug" style={{ color: 'var(--text)' }}>
                      {label}
                    </p>
                    <p
                      className="text-xs font-bold"
                      style={{
                        color: isLive ? 'var(--success)' : 'var(--warning)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {isLive ? t.common.live : t.common.hidden}
                    </p>
                  </div>
                  <button
                    type="button"
                    aria-pressed={isLive}
                    onClick={() =>
                      onUpdateVisibilityConfig({
                        ...visibilityConfig,
                        [key]: isLive ? 'HIDDEN' : 'LIVE',
                      })
                    }
                    className={`min-h-[42px] min-w-[96px] px-3 text-xs font-bold theme-control flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                      isLive ? 'theme-btn-primary' : 'theme-btn-secondary'
                    }`}
                  >
                    {isLive ? (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isLive ? t.common.live : t.common.hidden}</span>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5 items-start">
            {/* Classroom Templates LIVE / HIDDEN */}
            <div className="theme-surface overflow-hidden">
              <div className="p-4 sm:px-5 border-b border-[var(--border)]">
                <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text)' }}>
                  {t.admin.visibility.toolsItemsHeading}
                </h3>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {READY_CLASSROOM_TOOLS.map((tool) => {
                  const isHidden = visibilityConfig.hiddenToolIds.includes(tool.id);
                  const isLive = !isHidden && visibilityConfig.classroomToolsMode === 'LIVE';
                  return (
                    <div
                      key={tool.id}
                      className="p-4 sm:px-5 flex items-center justify-between gap-3"
                    >
                      <span className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                        {tool.title[lang]}
                      </span>
                      <button
                        type="button"
                        aria-pressed={!isHidden}
                        onClick={() =>
                          onUpdateVisibilityConfig({
                            ...visibilityConfig,
                            hiddenToolIds: toggleIdInList(
                              visibilityConfig.hiddenToolIds,
                              tool.id,
                              VISIBILITY_LIMITS.maxHiddenTools
                            ),
                          })
                        }
                        className={`min-h-[38px] min-w-[92px] px-3 text-xs font-bold theme-control flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                          isLive ? 'theme-btn-primary' : 'theme-btn-secondary'
                        }`}
                      >
                        {!isHidden ? (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{!isHidden ? t.common.live : t.common.hidden}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Social Links LIVE / HIDDEN */}
            <div className="theme-surface overflow-hidden">
              <div className="p-4 sm:px-5 border-b border-[var(--border)]">
                <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text)' }}>
                  {t.admin.visibility.socialItemsHeading}
                </h3>
              </div>
              <div className="divide-y divide-[var(--border)]">
                {socialLinks.map((item) => {
                  const isHidden = visibilityConfig.hiddenSocialIds.includes(item.id);
                  const isLive = !isHidden && visibilityConfig.socialLinksMode === 'LIVE';
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:px-5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>
                          {item.label[lang]}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--text-subtle)' }}>
                          {item.handle}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={!isHidden}
                        onClick={() =>
                          onUpdateVisibilityConfig({
                            ...visibilityConfig,
                            hiddenSocialIds: toggleIdInList(
                              visibilityConfig.hiddenSocialIds,
                              item.id,
                              VISIBILITY_LIMITS.maxHiddenSocials
                            ),
                          })
                        }
                        className={`min-h-[38px] min-w-[92px] px-3 text-xs font-bold theme-control flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                          isLive ? 'theme-btn-primary' : 'theme-btn-secondary'
                        }`}
                      >
                        {!isHidden ? (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{!isHidden ? t.common.live : t.common.hidden}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Individual Videos LIVE / HIDDEN */}
          {videos.length > 0 && (
            <div className="theme-surface overflow-hidden">
              <div className="p-4 sm:px-5 border-b border-[var(--border)] flex items-center justify-between gap-2">
                <h3 className="text-sm sm:text-base font-extrabold" style={{ color: 'var(--text)' }}>
                  {t.admin.visibility.videosItemsHeading}
                </h3>
                <span className="text-xs font-bold tabular-nums" style={{ color: 'var(--text-subtle)' }}>
                  {videos.length}
                </span>
              </div>
              <div className="divide-y divide-[var(--border)] max-h-96 overflow-y-auto">
                {videos.map((video) => {
                  const key = video.videoId || video.codeId;
                  const isHidden = visibilityConfig.hiddenVideoIds.includes(key);
                  const isLive = !isHidden && visibilityConfig.videosMode === 'LIVE';
                  return (
                    <div
                      key={key}
                      className="p-4 sm:px-5 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate" style={{ color: 'var(--text)' }}>
                          {video.lessonTitle}
                        </p>
                        <p className="text-xs truncate" style={{ color: 'var(--text-subtle)' }}>
                          {video.classLabel} · {video.subjectRaw}
                        </p>
                      </div>
                      <button
                        type="button"
                        aria-pressed={!isHidden}
                        onClick={() =>
                          onUpdateVisibilityConfig({
                            ...visibilityConfig,
                            hiddenVideoIds: toggleIdInList(
                              visibilityConfig.hiddenVideoIds,
                              key,
                              VISIBILITY_LIMITS.maxHiddenVideos
                            ),
                          })
                        }
                        className={`min-h-[38px] min-w-[92px] px-3 text-xs font-bold theme-control flex items-center justify-center gap-1.5 cursor-pointer shrink-0 ${
                          isLive ? 'theme-btn-primary' : 'theme-btn-secondary'
                        }`}
                      >
                        {!isHidden ? (
                          <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>{!isHidden ? t.common.live : t.common.hidden}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Local Home Layout Toggles */}
          <div className="theme-surface divide-y divide-[var(--border)] overflow-hidden">
            {sectionEntries.map(({ key, label }) => {
              const isVisible = sections[key];
              return (
                <div
                  key={key}
                  className="p-4 sm:px-5 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-semibold" style={{ color: 'var(--text)' }}>
                      {label}
                    </p>
                    <p
                      className="text-xs mt-0.5 font-medium"
                      style={{
                        color: isVisible ? 'var(--success)' : 'var(--text-subtle)',
                        fontFamily: 'var(--font-mono)',
                      }}
                    >
                      {isVisible ? t.common.live : t.common.hidden}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onToggleSection(key)}
                    aria-pressed={isVisible}
                    className={`min-h-[42px] min-w-[96px] px-3 text-xs font-bold theme-control flex items-center justify-center gap-1.5 cursor-pointer ${
                      isVisible ? 'theme-btn-primary' : 'theme-btn-secondary'
                    }`}
                  >
                    {isVisible ? (
                      <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    <span>{isVisible ? t.common.live : t.common.hidden}</span>
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 5. Admin-Only Live Dashboard & Reminders Center */}
      {subTab === 'reminders' && (
        <section className="space-y-6">
          {/* Moved Live Dashboard Metrics — STRICTLY Admin Only */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-1">
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
                  {t.home.metricsTitle}
                </h2>
                <p className="text-xs mt-0.5" style={{ color: 'var(--text-subtle)' }}>
                  {t.home.metricsSubtitle}
                </p>
              </div>
              <span
                className="text-xs tabular-nums font-medium"
                style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
              >
                {source === 'live' ? t.common.liveSynced : t.common.offlineFallback}
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-3">
              {metrics.map((metric) => {
                const accent = METRIC_ACCENT[metric.key];
                return (
                  <div
                    key={metric.id}
                    className="theme-surface p-3.5 flex flex-col justify-between gap-2.5"
                  >
                    <div
                      className="h-1 w-8 rounded-full"
                      style={{ backgroundColor: accent }}
                      aria-hidden="true"
                    />
                    <span className="text-[11px] font-semibold leading-snug" style={{ color: 'var(--text-muted)' }}>
                      {METRIC_LABELS[metric.key][lang]}
                    </span>
                    <span
                      className="text-2xl font-extrabold tabular-nums leading-none"
                      style={{ color: accent }}
                    >
                      {metric.value}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pt-2 border-t border-[var(--border)]">
            <div className="space-y-1">
              <h2 className="text-lg font-bold" style={{ color: 'var(--text)' }}>
                {t.admin.remindersHeading}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--text-muted)' }}>
                {t.admin.remindersSub}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                aria-label="Reminder category filter"
                value={remCategoryFilter}
                onChange={(e) => setRemCategoryFilter(e.target.value)}
                className="h-[38px] px-2.5 text-xs font-semibold theme-surface-muted outline-none max-w-[200px]"
                style={{ color: 'var(--text)' }}
              >
                <option value="all">{t.common.all}</option>
                {reminderCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                <button
                  type="button"
                  onClick={() => setPriorityFilter('all')}
                  className={`min-h-[38px] px-3 text-xs font-semibold theme-control whitespace-nowrap shrink-0 cursor-pointer ${
                    priorityFilter === 'all' ? 'theme-btn-primary' : 'theme-btn-secondary'
                  }`}
                >
                  {t.admin.allPriorities}
                </button>
                {priorities.map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriorityFilter(p)}
                    className={`min-h-[38px] px-3 text-xs font-semibold theme-control whitespace-nowrap shrink-0 cursor-pointer ${
                      priorityFilter === p ? 'theme-btn-primary' : 'theme-btn-secondary'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {visibleReminders.length === 0 ? (
            <div className="theme-surface p-8 text-center text-sm" style={{ color: 'var(--text-subtle)' }}>
              {t.admin.noReminders}
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {visibleReminders.map((rem) => {
                const high = rem.priority.includes('HIGHLY');
                return (
                  <article key={rem.remId + rem.taskTitle} className="theme-surface p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span
                        className="font-medium tabular-nums"
                        style={{ color: 'var(--text-subtle)', fontFamily: 'var(--font-mono)' }}
                      >
                        {rem.remId} · {rem.categoryBranch}
                      </span>
                      <span
                        className="font-semibold"
                        style={{ color: high ? 'var(--warning)' : 'var(--text-muted)' }}
                      >
                        {rem.priority}
                      </span>
                    </div>

                    <h3 className="text-sm sm:text-base font-bold leading-snug" style={{ color: 'var(--text)' }}>
                      {rem.taskTitle}
                    </h3>

                    <div className="pt-3 border-t border-[var(--border)] space-y-1 text-xs">
                      <p style={{ color: 'var(--text-muted)' }}>
                        <span className="font-semibold">{t.admin.nextActionLabel}:</span>{' '}
                        {rem.nextAction}
                      </p>
                      <p style={{ color: 'var(--text-subtle)' }}>
                        {rem.currentStatus}
                        {rem.linkedRef ? ` · ${rem.linkedRef}` : ''}
                      </p>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}
      {/* 6. Admin Security & Team Panel */}
      {subTab === 'security' && (
        <AdminSecurityPanel
          lang={lang}
          adminUid={adminUid}
          isSuperAdmin={adminRole === 'super_admin'}
          hasPasswordProvider={hasPasswordProvider}
          visibilityConfig={visibilityConfig}
          visibilitySaveState={visibilitySaveState}
          onUpdateVisibilityConfig={onUpdateVisibilityConfig}
          onSavePassword={onSavePassword}
        />
      )}
    </div>
  );
}
