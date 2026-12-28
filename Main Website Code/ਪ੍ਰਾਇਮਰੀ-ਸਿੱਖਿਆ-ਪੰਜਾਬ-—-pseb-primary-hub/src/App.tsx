import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type ConfirmationResult,
  type User,
} from 'firebase/auth';
import { GraduationCap, Shield, Sparkles } from 'lucide-react';
import { AdminAuthGate } from './components/AdminAuthGate';
import { BottomNav } from './components/BottomNav';
import { ClassesView } from './components/ClassesView';
import { ClassroomView } from './components/ClassroomView';
import { ComingSoonKind, ComingSoonModal } from './components/ComingSoonModal';
import { HomeView } from './components/HomeView';
import { NoticeTicker } from './components/NoticeTicker';
import { PanelPlayerModal } from './components/PanelPlayerModal';
import { QrPrintModal } from './components/QrPrintModal';
import { SocialQrModal } from './components/SocialQrModal';
import { TopBar } from './components/TopBar';
import { VideosView } from './components/VideosView';
import {
  attachPanelsToLessonRows,
  fetchPanelsCatalog,
  type ActivePanelRequest,
  type PanelCatalog,
} from './utils/htmlPanel';
import type { AdminSubTab } from './components/AdminView';
const LazyAdminView = lazy(() =>
  import('./components/AdminView').then((mod) => ({ default: mod.AdminView }))
);
import { DICT } from './config/i18n';
import { applyThemeToDocument } from './config/themes';
import {
  applyAuthPersistence,
  auth,
  googleProvider,
  loadVisibilityConfigFromFirestore,
  resolveUserAdminAccess,
  saveAdminPasswordCredential,
  saveVisibilityConfigToFirestore,
  sendAdminPasswordReset,
  userHasPasswordProvider,
} from './lib/firebase';
import {
  AppSettings,
  ClassNumber,
  Lang,
  LessonIndexRow,
  SectionVisibility,
  SheetBundle,
  SocialLinkItem,
  SubjectId,
  TabId,
  ThemeId,
  VideoItem,
} from './types/app';
import {
  ADMIN_DENIED_MESSAGE,
  AdminRole,
  DEFAULT_VISIBILITY_CONFIG,
  NEUTRAL_LOGIN_FAILED_MESSAGE,
  VisibilityConfig,
  getPublicSocialLinks,
  getPublicVideos,
  sanitizeVisibilityConfig,
  shouldSendSecurityAlert,
} from './utils/adminAuth';
import {
  fetchAiInstructionsSheet,
  fetchAllSheetData,
  getFallbackBundle,
  isValidHttpsUrl,
  postLessonMetaUpdate,
  postSecurityAlertToSheet,
} from './utils/sheetApi';
import {
  loadLessonMetaOverrides,
  loadSettings,
  saveLessonMetaOverrides,
  saveSettings,
  type LessonMetaOverride,
} from './utils/storage';
import { getLessonOverrideKey } from './components/AdminLessonsEditor';

const VISIBILITY_STORAGE_KEY = 'pseb_visibility_config_v1';
const FAILED_ATTEMPTS_SESSION_KEY = 'pseb_admin_failed_attempts_v1';

function loadSessionFailedAttempts(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const val = Number(window.sessionStorage.getItem(FAILED_ATTEMPTS_SESSION_KEY) || '0');
    return Number.isFinite(val) && val >= 0 ? val : 0;
  } catch {
    return 0;
  }
}

function saveSessionFailedAttempts(count: number): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(FAILED_ATTEMPTS_SESSION_KEY, String(count));
  } catch {
    // Ignore storage errors
  }
}

function loadCachedVisibility(): VisibilityConfig {
  if (typeof window === 'undefined') return DEFAULT_VISIBILITY_CONFIG;
  try {
    const raw = window.localStorage.getItem(VISIBILITY_STORAGE_KEY);
    if (!raw) return DEFAULT_VISIBILITY_CONFIG;
    return sanitizeVisibilityConfig(JSON.parse(raw));
  } catch {
    return DEFAULT_VISIBILITY_CONFIG;
  }
}

export default function App() {
  const [settings, setSettings] = useState<AppSettings>(() => loadSettings());
  const [activeTab, setActiveTab] = useState<TabId>('home');
  const [adminSubTab, setAdminSubTab] = useState<AdminSubTab>('aiSync');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState<ClassNumber | 'all'>('all');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId | null>(null);
  const [qrVideo, setQrVideo] = useState<VideoItem | null>(null);
  const [qrSocial, setQrSocial] = useState<SocialLinkItem | null>(null);
  const [activePanel, setActivePanel] = useState<ActivePanelRequest | null>(null);
  const [panelCatalog, setPanelCatalog] = useState<PanelCatalog>({
    lessons: [],
    commonActivities: [],
    updatedAt: '',
    supported: false,
  });
  const [comingSoonKind, setComingSoonKind] = useState<ComingSoonKind>(null);
  const [pendingToast, setPendingToast] = useState<string | null>(null);
  const [sheetData, setSheetData] = useState<SheetBundle>(() => getFallbackBundle());
  const [lessonMetaOverrides, setLessonMetaOverrides] = useState<
    Record<string, LessonMetaOverride>
  >(() => loadLessonMetaOverrides());
  const [loading, setLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);
  const [adminUser, setAdminUser] = useState<User | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole>('admin');
  const [hasPasswordLinked, setHasPasswordLinked] = useState(false);
  const [authSigningIn, setAuthSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [failedAttempts, setFailedAttempts] = useState<number>(() =>
    loadSessionFailedAttempts()
  );
  const [visibilityConfig, setVisibilityConfig] = useState<VisibilityConfig>(() =>
    loadCachedVisibility()
  );
  const [visibilitySaveState, setVisibilitySaveState] = useState<
    'idle' | 'saving' | 'saved' | 'error'
  >('idle');
  const authCheckSeqRef = useRef(0);
  const manualSignInActiveRef = useRef(false);

  const t = DICT[settings.lang];

  useEffect(() => {
    applyThemeToDocument(settings.themeId);
    document.documentElement.lang = settings.lang;
    saveSettings(settings);
  }, [settings]);

  const recordFailedAttempt = useCallback(
    (attempted: string, reason: string) => {
      const nextCount = failedAttempts + 1;
      setFailedAttempts(nextCount);
      saveSessionFailedAttempts(nextCount);
      if (shouldSendSecurityAlert(nextCount)) {
        void postSecurityAlertToSheet(settings.apiBaseUrl, {
          action: 'security_alert',
          attempted: attempted || 'unknown',
          attempts: nextCount,
          reason,
          userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown',
          timestamp: new Date().toISOString(),
        });
      }
    },
    [failedAttempts, settings.apiBaseUrl]
  );

  const resetFailedAttempts = useCallback(() => {
    setFailedAttempts(0);
    saveSessionFailedAttempts(0);
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      if (!user) {
        authCheckSeqRef.current += 1;
        if (!active) return;
        setAdminUser(null);
        setHasPasswordLinked(false);
        setAuthReady(true);
        return;
      }
      if (manualSignInActiveRef.current) {
        return;
      }
      const seq = ++authCheckSeqRef.current;
      void resolveUserAdminAccess(user).then(({ allowed, role }) => {
        if (!active || seq !== authCheckSeqRef.current) return;
        if (!allowed || !role) {
          setAdminUser(null);
          setHasPasswordLinked(false);
          setAuthError(ADMIN_DENIED_MESSAGE);
          setAuthReady(true);
          void signOut(auth);
          return;
        }
        resetFailedAttempts();
        setAdminUser(user);
        setAdminRole(role);
        setHasPasswordLinked(userHasPasswordProvider(user));
        setAuthError(null);
        setAuthReady(true);
      });
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [resetFailedAttempts]);

  useEffect(() => {
    void loadVisibilityConfigFromFirestore()
      .then((cloudConfig) => {
        if (!cloudConfig) return;
        setVisibilityConfig(cloudConfig);
        try {
          window.localStorage.setItem(VISIBILITY_STORAGE_KEY, JSON.stringify(cloudConfig));
        } catch {
          // Ignore storage quota errors
        }
      })
      .catch(() => {
        // Keep cached visibility config cleanly when offline
      });
  }, []);

  const verifyAuthorizedAdmin = useCallback(
    async (user: User, attemptedFallback: string) => {
      const seq = ++authCheckSeqRef.current;
      const { allowed, role } = await resolveUserAdminAccess(user);
      if (seq !== authCheckSeqRef.current) return;
      if (!allowed || !role) {
        setAdminUser(null);
        setHasPasswordLinked(false);
        setAuthError(ADMIN_DENIED_MESSAGE);
        recordFailedAttempt(
          user.email || user.phoneNumber || attemptedFallback,
          'unauthorized_account'
        );
        await signOut(auth);
        return;
      }
      resetFailedAttempts();
      setAdminUser(user);
      setAdminRole(role);
      setHasPasswordLinked(userHasPasswordProvider(user));
      setAuthError(null);
    },
    [recordFailedAttempt, resetFailedAttempts]
  );

  const handleAdminEmailSignIn = useCallback(
    async (email: string, password: string, rememberDevice: boolean) => {
      const cleanEmail = email.trim().toLowerCase();
      setAuthSigningIn(true);
      setAuthError(null);
      manualSignInActiveRef.current = true;
      try {
        await applyAuthPersistence(rememberDevice);
        const cred = await signInWithEmailAndPassword(auth, cleanEmail, password);
        await verifyAuthorizedAdmin(cred.user, cleanEmail);
      } catch (err) {
        const code =
          err && typeof err === 'object' && 'code' in err ? String(err.code) : 'auth_error';
        recordFailedAttempt(cleanEmail, code);
        setAuthError(NEUTRAL_LOGIN_FAILED_MESSAGE);
      } finally {
        manualSignInActiveRef.current = false;
        setAuthSigningIn(false);
        setAuthReady(true);
      }
    },
    [recordFailedAttempt, verifyAuthorizedAdmin]
  );

  const handleAdminGoogleSignIn = useCallback(
    async (rememberDevice: boolean) => {
      setAuthSigningIn(true);
      setAuthError(null);
      manualSignInActiveRef.current = true;
      try {
        await applyAuthPersistence(rememberDevice);
        const cred = await signInWithPopup(auth, googleProvider);
        await verifyAuthorizedAdmin(cred.user, 'google_sign_in');
      } catch (err) {
        const code =
          err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
        if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
          setAuthError(null);
        } else {
          recordFailedAttempt('google_sign_in', code || 'google_error');
          setAuthError(NEUTRAL_LOGIN_FAILED_MESSAGE);
        }
      } finally {
        manualSignInActiveRef.current = false;
        setAuthSigningIn(false);
        setAuthReady(true);
      }
    },
    [recordFailedAttempt, verifyAuthorizedAdmin]
  );

  const handlePhoneVerified = useCallback(
    async (confirmation: ConfirmationResult, otp: string, phoneE164: string) => {
      setAuthSigningIn(true);
      setAuthError(null);
      manualSignInActiveRef.current = true;
      try {
        const cred = await confirmation.confirm(otp);
        await verifyAuthorizedAdmin(cred.user, phoneE164);
      } catch (err) {
        const code =
          err && typeof err === 'object' && 'code' in err ? String(err.code) : 'invalid_otp';
        recordFailedAttempt(phoneE164, code);
        setAuthError(NEUTRAL_LOGIN_FAILED_MESSAGE);
      } finally {
        manualSignInActiveRef.current = false;
        setAuthSigningIn(false);
        setAuthReady(true);
      }
    },
    [recordFailedAttempt, verifyAuthorizedAdmin]
  );

  const handlePhoneSendFailed = useCallback(
    (phoneE164: string, reason: string) => {
      recordFailedAttempt(phoneE164, reason);
      setAuthError(NEUTRAL_LOGIN_FAILED_MESSAGE);
    },
    [recordFailedAttempt]
  );

  const handlePasswordReset = useCallback(async (email: string) => {
    try {
      await sendAdminPasswordReset(email);
    } catch {
      // Intentionally swallow errors to avoid revealing which emails exist or are allowed
    }
  }, []);

  const handleSaveAdminPassword = useCallback(
    async (newPassword: string) => {
      if (!adminUser) return { ok: false, errorCode: 'auth/unauthenticated' };
      try {
        const mode = await saveAdminPasswordCredential(adminUser, newPassword);
        setHasPasswordLinked(true);
        return { ok: true, mode };
      } catch (err) {
        const code =
          err && typeof err === 'object' && 'code' in err ? String(err.code) : '';
        return { ok: false, errorCode: code };
      }
    },
    [adminUser]
  );

  const handleAdminSignOut = useCallback(async () => {
    try {
      await signOut(auth);
    } finally {
      setAdminUser(null);
      setAdminRole('admin');
      setHasPasswordLinked(false);
      setAuthError(null);
      setAdminSubTab('aiSync');
    }
  }, []);

  const handleUpdateVisibilityConfig = useCallback(
    (next: VisibilityConfig) => {
      if (!adminUser) return;
      const clean = sanitizeVisibilityConfig(next);
      setVisibilityConfig(clean);
      try {
        window.localStorage.setItem(VISIBILITY_STORAGE_KEY, JSON.stringify(clean));
      } catch {
        // Ignore storage quota errors
      }
      setVisibilitySaveState('saving');
      void saveVisibilityConfigToFirestore(clean, adminUser.uid)
        .then(() => {
          setVisibilitySaveState('saved');
          window.setTimeout(() => setVisibilitySaveState('idle'), 2200);
        })
        .catch(() => {
          setVisibilitySaveState('error');
        });
    },
    [adminUser]
  );

  const visiblePublicVideos = getPublicVideos(sheetData.publicVideos, visibilityConfig);
  const visiblePublicSocials = getPublicSocialLinks(settings.socialLinks, visibilityConfig);

  const syncData = useCallback(async (baseUrl: string, forceRefresh = false) => {
    setLoading(true);
    const [result, panels] = await Promise.all([
      fetchAllSheetData(baseUrl, forceRefresh),
      fetchPanelsCatalog(baseUrl, forceRefresh),
    ]);
    setSheetData({
      ...result,
      panelsSupported: panels.supported,
    });
    setPanelCatalog(panels);
    setLoading(false);
  }, []);

  useEffect(() => {
    void syncData(settings.apiBaseUrl, false);
  }, [settings.apiBaseUrl, syncData]);

  const handleRefreshPanels = useCallback(async () => {
    const panels = await fetchPanelsCatalog(settings.apiBaseUrl, true);
    setPanelCatalog(panels);
    setSheetData((prev) => ({
      ...prev,
      panelsSupported: panels.supported,
    }));
    return panels;
  }, [settings.apiBaseUrl]);

  const enrichedLessonIndex = useMemo(() => {
    const attached = attachPanelsToLessonRows(sheetData.lessonIndex, panelCatalog.lessons);
    return attached.map((row) => {
      const ov = lessonMetaOverrides[getLessonOverrideKey(row)];
      if (!ov) return row;
      return {
        ...row,
        pageNo: ov.pageNo || row.pageNo,
        author: ov.author || row.author,
      };
    });
  }, [sheetData.lessonIndex, panelCatalog.lessons, lessonMetaOverrides]);

  const handleSaveLessonMeta = useCallback(
    async (row: LessonIndexRow, pageNo: string, author: string) => {
      const updatedAt = new Date().toISOString();
      const key = getLessonOverrideKey(row);
      const res = await postLessonMetaUpdate(settings.apiBaseUrl, {
        action: 'updateLessonMeta',
        sheet: '08_Lesson_Index',
        srNo: row.srNo,
        className: row.classLabel,
        classLabel: row.classLabel,
        subjectCode: row.subjectCode,
        lessonNo: row.lessonNo,
        lessonTitle: row.lessonTitle,
        pageNo,
        author,
        updatedAt,
      });
      setLessonMetaOverrides((prev) => {
        const next: Record<string, LessonMetaOverride> = {
          ...prev,
          [key]: { pageNo, author, updatedAt, synced: res.synced },
        };
        saveLessonMetaOverrides(next);
        return next;
      });
      return res;
    },
    [settings.apiBaseUrl]
  );

  const handleRefreshAiInstructions = useCallback(async () => {
    const res = await fetchAiInstructionsSheet(settings.apiBaseUrl);
    if (res.ok && res.items.length > 0) {
      setSheetData((prev) => ({
        ...prev,
        aiInstructions: res.items,
        updatedAt: res.updatedAt,
        source: 'live',
      }));
    }
    return { ok: res.ok, count: res.items.length, error: res.error };
  }, [settings.apiBaseUrl]);

  const handlePendingSocialClick = useCallback(
    (_item: SocialLinkItem) => {
      setPendingToast(t.home.linkNotSet);
    },
    [t.home.linkNotSet]
  );

  useEffect(() => {
    if (!pendingToast) return;
    const id = window.setTimeout(() => setPendingToast(null), 5000);
    return () => window.clearTimeout(id);
  }, [pendingToast]);

  const handleSelectLang = (lang: Lang) => {
    setSettings((prev) => ({ ...prev, lang }));
  };

  const handleSelectTheme = (themeId: ThemeId) => {
    setSettings((prev) => ({ ...prev, themeId }));
  };

  const handleSaveApiUrl = (apiBaseUrl: string) => {
    setSettings((prev) => ({ ...prev, apiBaseUrl }));
  };

  const handleSaveSocialLinks = (socialLinks: SocialLinkItem[]) => {
    setSettings((prev) => ({ ...prev, socialLinks }));
  };

  const handleToggleSection = (key: keyof SectionVisibility) => {
    setSettings((prev) => ({
      ...prev,
      sections: {
        ...prev.sections,
        [key]: !prev.sections[key],
      },
    }));
  };

  const handleOpenThemes = () => {
    setAdminSubTab('themes');
    setActiveTab('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenAdminSocial = () => {
    setAdminSubTab('socialLinks');
    setActiveTab('admin');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigateTab = (tab: TabId) => {
    if (tab === 'admin') {
      setAdminSubTab('aiSync');
    }
    setActiveTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleJumpToClass = (cls: ClassNumber) => {
    setSelectedClass(cls);
    setSelectedSubject(null);
    setActiveTab('classes');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-[100svh] flex flex-col">
      <TopBar
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        lang={settings.lang}
        onSelectLang={handleSelectLang}
        onOpenThemes={handleOpenThemes}
        showThemeBtn={Boolean(adminUser)}
      />

      <NoticeTicker
        text={visibilityConfig.tickerText}
        visible={visibilityConfig.showTicker}
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 pt-6 pb-24 lg:pt-8 lg:pb-16 scroll-mt-20">
        {activeTab === 'home' && (
          <HomeView
            lang={settings.lang}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            sections={{
              ...settings.sections,
              latestVideos:
                settings.sections.latestVideos && visibilityConfig.videosMode === 'LIVE',
            }}
            videos={visiblePublicVideos}
            socialLinks={visiblePublicSocials}
            source={sheetData.source}
            loading={loading}
            showHeroImage={visibilityConfig.showHeroImage}
            heroTitleOverride={
              settings.lang === 'pa' ? visibilityConfig.heroTitle : undefined
            }
            showFeedbackBtn={visibilityConfig.showFeedbackBtn}
            onOpenFeedback={() => setComingSoonKind('feedback')}
            onRefresh={() => void syncData(settings.apiBaseUrl, true)}
            onJumpToClass={handleJumpToClass}
            onOpenQr={setQrVideo}
            onOpenSocialQr={setQrSocial}
            onNavigateTab={handleNavigateTab}
            onPendingSocialClick={handlePendingSocialClick}
          />
        )}

        {activeTab === 'classes' && (
          <ClassesView
            lang={settings.lang}
            selectedClass={selectedClass}
            selectedSubject={selectedSubject}
            dropdownLists={sheetData.dropdownLists}
            lessonIndex={enrichedLessonIndex}
            commonActivities={panelCatalog.commonActivities}
            loading={loading}
            onSelectClass={setSelectedClass}
            onSelectSubject={setSelectedSubject}
            onOpenPanel={setActivePanel}
          />
        )}

        {activeTab === 'classroom' && (
          <ClassroomView
            lang={settings.lang}
            dropdownLists={sheetData.dropdownLists}
            lessonIndex={enrichedLessonIndex}
            panelCatalog={panelCatalog}
            onOpenPanel={setActivePanel}
          />
        )}

        {activeTab === 'videos' && (
          <VideosView
            lang={settings.lang}
            videos={visiblePublicVideos}
            dropdownLists={sheetData.dropdownLists}
            onOpenQr={setQrVideo}
          />
        )}

        {activeTab === 'admin' &&
          (adminUser ? (
            <Suspense
              fallback={
                <div className="py-16 text-center text-sm font-semibold" style={{ color: 'var(--text-muted)' }}>
                  {t.common.loading}
                </div>
              }
            >
              <LazyAdminView
                key={adminSubTab}
                lang={settings.lang}
                initialSubTab={adminSubTab}
                themeId={settings.themeId}
                onSelectTheme={handleSelectTheme}
                apiBaseUrl={settings.apiBaseUrl}
                onSaveApiUrl={handleSaveApiUrl}
                sections={settings.sections}
                onToggleSection={handleToggleSection}
                metrics={sheetData.dashboard}
                reminders={sheetData.reminders}
                aiInstructions={sheetData.aiInstructions}
                dropdownLists={sheetData.dropdownLists}
                socialLinks={settings.socialLinks}
                onSaveSocialLinks={handleSaveSocialLinks}
                adminUid={adminUser.uid}
                adminIdentifier={adminUser.email || adminUser.phoneNumber || ''}
                adminRole={adminRole}
                hasPasswordProvider={hasPasswordLinked}
                onSavePassword={handleSaveAdminPassword}
                onSignOut={() => void handleAdminSignOut()}
                videos={sheetData.publicVideos}
                visibilityConfig={visibilityConfig}
                visibilitySaveState={visibilitySaveState}
                onUpdateVisibilityConfig={handleUpdateVisibilityConfig}
                source={sheetData.source}
                updatedAt={sheetData.updatedAt}
                onRefreshData={() => void syncData(settings.apiBaseUrl)}
                onRefreshAiInstructions={handleRefreshAiInstructions}
                panelCatalog={panelCatalog}
                onRefreshPanels={handleRefreshPanels}
                lessonIndex={enrichedLessonIndex}
                lessonIndexSource={sheetData.lessonIndexSource}
                sheetsError={sheetData.sheetsError}
                lessonMetaOverrides={lessonMetaOverrides}
                onSaveLessonMeta={handleSaveLessonMeta}
              />
            </Suspense>
          ) : (
            <AdminAuthGate
              lang={settings.lang}
              loading={!authReady}
              signingIn={authSigningIn}
              errorMsg={authError}
              showGoogleSignIn={visibilityConfig.showGoogleSignIn}
              showEmailSignIn={visibilityConfig.showEmailSignIn}
              showPhoneSignIn={visibilityConfig.showPhoneSignIn}
              onEmailSignIn={(email, password, rememberDevice) =>
                void handleAdminEmailSignIn(email, password, rememberDevice)
              }
              onGoogleSignIn={(rememberDevice) =>
                void handleAdminGoogleSignIn(rememberDevice)
              }
              onPhoneVerified={handlePhoneVerified}
              onPhoneSendFailed={handlePhoneSendFailed}
              onPasswordReset={handlePasswordReset}
            />
          ))}
      </main>

      <footer
        className="w-full border-t pt-12 pb-28 sm:pt-14 lg:pb-12 no-print"
        style={{
          backgroundColor: 'var(--surface)',
          borderColor: 'var(--border)',
          color: 'var(--text)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-8 pb-8 border-b" style={{ borderColor: 'var(--border)' }}>
            <div className="space-y-2.5 max-w-lg">
              <div className="inline-flex items-center gap-2.5">
                <span
                  className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                  style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-contrast)' }}
                >
                  <GraduationCap className="w-4 h-4" aria-hidden="true" />
                </span>
                <p className="text-base sm:text-lg font-bold tracking-tight" style={{ color: 'var(--text)' }}>
                  ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ
                </p>
              </div>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--text-muted)' }}>
                ਤਿਆਰ ਕਰਤਾ: ਗੁਰਮਿੰਦਰ ਸਿੰਘ, ਸ.ਪ.ਸ ਜਵੱਦੀ, ਬਲਾਕ ਲੁਧਿਆਣਾ-1 (ਜ਼ਿਲ੍ਹਾ ਲੁਧਿਆਣਾ)
              </p>
              <p className="text-xs font-medium" style={{ color: 'var(--text-subtle)' }}>
                ਇਹ ਡਿਜੀਟਲ ਪਲੇਟਫਾਰਮ ਨਿਰਮਾਣ ਅਧੀਨ ਹੈ — ਤੁਹਾਡੇ ਸਹਿਯੋਗ ਲਈ ਧੰਨਵਾਦ।
              </p>
            </div>

            <nav
              aria-label="Footer quick links"
              className="flex flex-wrap items-center gap-x-1 gap-y-1.5 text-[13px] font-medium"
            >
              {visibilityConfig.footerLinks.dashboard && (
                <button
                  type="button"
                  onClick={() => handleNavigateTab('home')}
                  className="min-h-[36px] px-3 rounded-lg inline-flex items-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
                  style={{ color: 'var(--text-muted)' }}
                >
                  ਡੈਸ਼ਬੋਰਡ
                </button>
              )}

              {(
                [
                  { id: 'youtube' as const, flag: 'youtube' as const, label: 'YouTube' },
                  {
                    id: 'whatsapp-channel' as const,
                    flag: 'whatsappChannel' as const,
                    label: 'WhatsApp ਚੈਨਲ',
                  },
                  { id: 'facebook' as const, flag: 'facebook' as const, label: 'Facebook' },
                ] as const
              )
                .filter(({ flag }) => visibilityConfig.footerLinks[flag])
                .map(({ id, label }) => {
                  const item = settings.socialLinks.find((s) => s.id === id);
                  const hasLiveUrl = Boolean(item && isValidHttpsUrl(item.url));
                  return hasLiveUrl && item ? (
                    <a
                      key={id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="min-h-[36px] px-3 rounded-lg inline-flex items-center transition-colors hover:bg-[var(--surface-muted)]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {label}
                    </a>
                  ) : (
                    <button
                      key={id}
                      type="button"
                      onClick={() => item && handlePendingSocialClick(item)}
                      className="min-h-[36px] px-3 rounded-lg inline-flex items-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
                      style={{ color: 'var(--text-muted)' }}
                    >
                      {label}
                    </button>
                  );
                })}

              {visibilityConfig.footerLinks.feedback && (
                <button
                  type="button"
                  onClick={() => setComingSoonKind('feedback')}
                  className="min-h-[36px] px-3 rounded-lg inline-flex items-center cursor-pointer transition-colors hover:bg-[var(--surface-muted)]"
                  style={{ color: 'var(--success)' }}
                >
                  ਫੀਡਬੈਕ
                </button>
              )}

              {visibilityConfig.footerLinks.admin && (
                <button
                  type="button"
                  onClick={() => handleNavigateTab('admin')}
                  className="min-h-[36px] px-3 rounded-lg inline-flex items-center gap-1.5 font-semibold cursor-pointer border transition-colors hover:bg-[var(--surface-muted)]"
                  style={{
                    color: 'var(--text)',
                    borderColor: 'var(--border-strong)',
                  }}
                >
                  <Shield className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>ਐਡਮਿਨ</span>
                </button>
              )}
            </nav>
          </div>

          <div className="pt-5 flex flex-wrap items-center justify-between gap-2 text-xs" style={{ color: 'var(--text-subtle)' }}>
            <span>© {new Date().getFullYear()} PSEB Primary Hub</span>
            <span style={{ fontFamily: 'var(--font-mono)' }}>Classes 1–5 · PA / HI / EN</span>
          </div>
        </div>
      </footer>

      {/* Refined Floating AI Trigger Pill */}
      {visibilityConfig.showChatbotBtn && (
        <button
          type="button"
          onClick={() => setComingSoonKind('chatbot')}
          className="fixed bottom-[76px] lg:bottom-6 right-4 sm:right-6 z-30 h-[42px] px-4 rounded-full text-xs sm:text-[13px] font-semibold inline-flex items-center gap-2 shadow-lg border cursor-pointer transition-all duration-150 hover:-translate-y-0.5 active:scale-95 whitespace-nowrap no-print"
          style={{
            backgroundColor: 'var(--accent)',
            color: 'var(--accent-contrast)',
            borderColor: 'rgba(255, 255, 255, 0.14)',
          }}
        >
          <Sparkles className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>ਮਾਸਟਰ ਜੀ AI</span>
        </button>
      )}

      <BottomNav
        activeTab={activeTab}
        onSelectTab={handleNavigateTab}
        lang={settings.lang}
      />

      <ComingSoonModal
        kind={comingSoonKind}
        onClose={() => setComingSoonKind(null)}
      />

      <PanelPlayerModal
        panel={activePanel}
        apiBaseUrl={settings.apiBaseUrl}
        isAdmin={Boolean(adminUser)}
        onClose={() => setActivePanel(null)}
      />

      <QrPrintModal
        video={qrVideo}
        lang={settings.lang}
        onClose={() => setQrVideo(null)}
      />

      <SocialQrModal
        item={qrSocial}
        lang={settings.lang}
        onClose={() => setQrSocial(null)}
        onOpenAdminSocial={handleOpenAdminSocial}
      />

      {/* Refined Pending Social Link Toast */}
      {pendingToast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-4 right-4 sm:left-auto sm:right-6 sm:max-w-md z-50 rounded-2xl p-4 shadow-2xl view-enter flex flex-col gap-3 border"
          style={{
            backgroundColor: '#0f172a',
            color: '#f8fafc',
            borderColor: 'rgba(255, 255, 255, 0.12)',
          }}
        >
          <p className="text-sm font-medium leading-relaxed text-zinc-100">
            {pendingToast}
          </p>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => {
                setPendingToast(null);
                handleOpenAdminSocial();
              }}
              className="h-[36px] px-3.5 rounded-lg bg-white text-zinc-950 text-xs font-semibold cursor-pointer hover:bg-zinc-200 transition-colors"
            >
              {t.home.editInAdmin}
            </button>
            <button
              type="button"
              onClick={() => setPendingToast(null)}
              className="h-[36px] px-3 rounded-lg bg-white/10 text-zinc-100 text-xs font-medium cursor-pointer hover:bg-white/20 transition-colors"
            >
              {t.common.close}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
