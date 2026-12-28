import type { CurriculumLesson, SocialLinkItem, VideoItem } from '../types/app';

const SUPER_ADMIN_EMAIL_HASH_ALLOWLIST = [
  '11e051ba6519293e18afbf9693e6a35fb7d42921964433f9999ee2c462c3b443',
  '4aa2a7ea4bc8ee9d54fa3ed1286d733ce2201492a7a102d94e0d0992c9aa228e',
] as const;

export const ADMIN_DENIED_MESSAGE =
  'ਤੁਹਾਡੇ ਕੋਲ ਐਡਮਿਨ ਦੀ ਇਜਾਜ਼ਤ (Power) ਨਹੀਂ ਹੈ।';

export const NEUTRAL_LOGIN_FAILED_MESSAGE =
  'ਲੌਗਇਨ ਸਫਲ ਨਹੀਂ ਹੋਇਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।';

export const VISIBILITY_LIMITS = {
  maxHiddenVideos: 100,
  maxHiddenSocials: 10,
  maxHiddenTools: 20,
  maxIdLength: 128,
  maxTickerLength: 400,
  maxHeroTitleLength: 140,
} as const;

export const DEFAULT_TICKER_TEXT =
  '📢 ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ — ਇਹ ਵਿਦਿਅਕ ਪਲੇਟਫਾਰਮ ਹਾਲੇ ਨਿਰਮਾਣ ਅਧੀਨ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਸਾਡਾ ਸਹਿਯੋਗ ਦਿਓ ਅਤੇ ਆਪਣੇ ਕੀਮਤੀ ਵਿਚਾਰ (Feedback) ਸਾਂਝੇ ਕਰੋ।';

export const DEFAULT_HERO_TITLE = 'ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ — ਸਮਾਰਟ ਹੱਬ';

export const COMING_SOON_MESSAGE =
  '✨ ਇਹ ਸੁਵਿਧਾ ਜਲਦੀ ਹੀ ਤੁਹਾਡੇ ਲਈ ਐਕਟਿਵ ਹੋ ਜਾਵੇਗੀ! ਤੁਹਾਡੇ ਸਹਿਯੋਗ ਅਤੇ ਕੀਮਤੀ ਸੁਝਾਵਾਂ ਲਈ ਧੰਨਵਾਦ।';

export interface FooterLinksVisibility {
  dashboard: boolean;
  youtube: boolean;
  whatsappChannel: boolean;
  facebook: boolean;
  feedback: boolean;
  admin: boolean;
}

export const DEFAULT_FOOTER_LINKS: FooterLinksVisibility = {
  dashboard: true,
  youtube: true,
  whatsappChannel: true,
  facebook: true,
  feedback: true,
  admin: true,
};

export type VisibilityMode = 'LIVE' | 'HIDDEN';
export type AdminAccessType = 'email' | 'phone';
export type AdminRole = 'super_admin' | 'admin';
export type AdminAccessStatus = 'APPROVED' | 'PENDING' | 'BLOCKED';

export interface AdminAccessEntry {
  id: string;
  identifier: string;
  type: AdminAccessType;
  role: AdminRole;
  status: AdminAccessStatus;
  addedBy: string;
  createdAt: string;
}

export interface VisibilityConfig {
  videosMode: VisibilityMode;
  classroomToolsMode: VisibilityMode;
  socialLinksMode: VisibilityMode;
  hiddenVideoIds: string[];
  hiddenSocialIds: string[];
  hiddenToolIds: string[];
  showGoogleSignIn: boolean;
  showEmailSignIn: boolean;
  showPhoneSignIn: boolean;
  showHeroImage: boolean;
  heroTitle: string;
  showTicker: boolean;
  tickerText: string;
  showChatbotBtn: boolean;
  showFeedbackBtn: boolean;
  footerLinks: FooterLinksVisibility;
}

export const DEFAULT_VISIBILITY_CONFIG: VisibilityConfig = {
  videosMode: 'LIVE',
  classroomToolsMode: 'LIVE',
  socialLinksMode: 'LIVE',
  hiddenVideoIds: [],
  hiddenSocialIds: [],
  hiddenToolIds: [],
  showGoogleSignIn: true,
  showEmailSignIn: true,
  showPhoneSignIn: true,
  showHeroImage: false,
  heroTitle: DEFAULT_HERO_TITLE,
  showTicker: true,
  tickerText: DEFAULT_TICKER_TEXT,
  showChatbotBtn: true,
  showFeedbackBtn: true,
  footerLinks: { ...DEFAULT_FOOTER_LINKS },
};

async function sha256Hex(input: string): Promise<string | null> {
  try {
    const encoder = new TextEncoder();
    const buffer = await globalThis.crypto.subtle.digest('SHA-256', encoder.encode(input));
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  } catch {
    return null;
  }
}

export async function isCoreSuperAdminEmail(
  email: string | null | undefined,
  emailVerified?: boolean
): Promise<boolean> {
  if (!email || typeof email !== 'string') return false;
  if (emailVerified !== true) return false;
  const normalized = email.trim().toLowerCase();
  if (!normalized) return false;
  const digest = await sha256Hex(normalized);
  if (!digest) return false;
  return (SUPER_ADMIN_EMAIL_HASH_ALLOWLIST as readonly string[]).includes(digest);
}

export const isAllowlistedAdminEmail = isCoreSuperAdminEmail;

export function normalizePhoneE164(raw: string): string | null {
  const digitsOnly = raw.replace(/[^\d]/g, '');
  if (digitsOnly.length === 10) {
    return `+91${digitsOnly}`;
  }
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return `+${digitsOnly}`;
  }
  return null;
}

export function normalizeEmailIdentifier(raw: string): string | null {
  const clean = raw.trim().toLowerCase();
  if (!clean || clean.length > VISIBILITY_LIMITS.maxIdLength) return null;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean)) return null;
  return clean;
}

export function identifierToAccessDocId(
  identifier: string,
  type: AdminAccessType
): string {
  if (type === 'phone') {
    const normalizedPhone = normalizePhoneE164(identifier);
    const digits = (normalizedPhone || identifier).replace(/[^0-9]/g, '');
    return `phone_${digits}`;
  }
  return `email_${identifier.trim().toLowerCase().replace(/[^a-z0-9]/g, '_')}`;
}

export function normalizeAccessEntryIdentifier(
  raw: string,
  type: AdminAccessType
): string | null {
  return type === 'phone' ? normalizePhoneE164(raw) : normalizeEmailIdentifier(raw);
}

export function shouldSendSecurityAlert(attempts: number): boolean {
  return attempts > 0 && attempts % 3 === 0;
}

function normalizeMode(value: unknown): VisibilityMode {
  return value === 'HIDDEN' ? 'HIDDEN' : 'LIVE';
}

function normalizeIdList(raw: unknown, maxLen: number): string[] {
  if (!Array.isArray(raw)) return [];
  const unique = new Set<string>();
  for (const item of raw) {
    if (typeof item !== 'string') continue;
    const trimmed = item.trim();
    if (!trimmed || trimmed.length > VISIBILITY_LIMITS.maxIdLength) continue;
    unique.add(trimmed);
    if (unique.size >= maxLen) break;
  }
  return Array.from(unique);
}

function sanitizeFooterLinks(raw: unknown): FooterLinksVisibility {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_FOOTER_LINKS };
  const data = raw as Record<string, unknown>;
  return {
    dashboard: data.dashboard !== false,
    youtube: data.youtube !== false,
    whatsappChannel: data.whatsappChannel !== false,
    facebook: data.facebook !== false,
    feedback: data.feedback !== false,
    admin: data.admin !== false,
  };
}

export function sanitizeVisibilityConfig(raw: unknown): VisibilityConfig {
  if (!raw || typeof raw !== 'object') return DEFAULT_VISIBILITY_CONFIG;
  const data = raw as Record<string, unknown>;
  const rawGoogle = data.showGoogleSignIn !== false;
  const rawEmail = data.showEmailSignIn !== false;
  const rawPhone = data.showPhoneSignIn !== false;
  // Safety lock: at least one login method must stay active
  const anyActive = rawGoogle || rawEmail || rawPhone;
  const rawHeroTitle =
    typeof data.heroTitle === 'string'
      ? data.heroTitle.trim().slice(0, VISIBILITY_LIMITS.maxHeroTitleLength)
      : '';
  const rawTickerText =
    typeof data.tickerText === 'string'
      ? data.tickerText.trim().slice(0, VISIBILITY_LIMITS.maxTickerLength)
      : '';
  return {
    videosMode: normalizeMode(data.videosMode),
    classroomToolsMode: normalizeMode(data.classroomToolsMode),
    socialLinksMode: normalizeMode(data.socialLinksMode),
    hiddenVideoIds: normalizeIdList(data.hiddenVideoIds, VISIBILITY_LIMITS.maxHiddenVideos),
    hiddenSocialIds: normalizeIdList(data.hiddenSocialIds, VISIBILITY_LIMITS.maxHiddenSocials),
    hiddenToolIds: normalizeIdList(data.hiddenToolIds, VISIBILITY_LIMITS.maxHiddenTools),
    showGoogleSignIn: anyActive ? rawGoogle : true,
    showEmailSignIn: anyActive ? rawEmail : true,
    showPhoneSignIn: anyActive ? rawPhone : true,
    showHeroImage: data.showHeroImage === true,
    heroTitle: rawHeroTitle || DEFAULT_HERO_TITLE,
    showTicker: data.showTicker !== false,
    tickerText: rawTickerText || DEFAULT_TICKER_TEXT,
    showChatbotBtn: data.showChatbotBtn !== false,
    showFeedbackBtn: data.showFeedbackBtn !== false,
    footerLinks: sanitizeFooterLinks(data.footerLinks),
  };
}

export function setLoginMethodVisibility(
  config: VisibilityConfig,
  method: 'google' | 'email' | 'phone',
  enabled: boolean
): { next: VisibilityConfig; blockedBySafetyLock: boolean } {
  const candidate = {
    showGoogleSignIn: method === 'google' ? enabled : config.showGoogleSignIn,
    showEmailSignIn: method === 'email' ? enabled : config.showEmailSignIn,
    showPhoneSignIn: method === 'phone' ? enabled : config.showPhoneSignIn,
  };
  if (
    !candidate.showGoogleSignIn &&
    !candidate.showEmailSignIn &&
    !candidate.showPhoneSignIn
  ) {
    return { next: config, blockedBySafetyLock: true };
  }
  return {
    next: { ...config, ...candidate },
    blockedBySafetyLock: false,
  };
}

export function toggleIdInList(list: string[], id: string, maxLen: number): string[] {
  const cleanId = id.trim();
  if (!cleanId || cleanId.length > VISIBILITY_LIMITS.maxIdLength) return list;
  if (list.includes(cleanId)) {
    return list.filter((item) => item !== cleanId);
  }
  if (list.length >= maxLen) return list;
  return [...list, cleanId];
}

export function getPublicVideos(videos: VideoItem[], config: VisibilityConfig): VideoItem[] {
  if (config.videosMode === 'HIDDEN') return [];
  const hidden = new Set(config.hiddenVideoIds);
  return videos.filter((video) => {
    const key = video.videoId || video.codeId;
    return !hidden.has(key) && !hidden.has(video.codeId);
  });
}

export function getPublicSocialLinks(
  links: SocialLinkItem[],
  config: VisibilityConfig
): SocialLinkItem[] {
  if (config.socialLinksMode === 'HIDDEN') return [];
  const hidden = new Set(config.hiddenSocialIds);
  return links.filter((item) => !hidden.has(item.id));
}

export function getPublicLessons(
  lessons: CurriculumLesson[],
  config: VisibilityConfig
): CurriculumLesson[] {
  const hiddenTools = new Set(config.hiddenToolIds);
  return lessons.filter((lesson) => {
    if (!lesson.isTool) return true;
    if (config.classroomToolsMode === 'HIDDEN') return false;
    return !hiddenTools.has(lesson.id);
  });
}
