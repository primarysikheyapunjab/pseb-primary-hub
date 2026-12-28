import { DEFAULT_THEME_ID } from '../config/themes';
import { AppSettings, SectionVisibility, SocialLinkItem } from '../types/app';
import { DEFAULT_API_BASE, isValidHttpsUrl } from './sheetApi';

const STORAGE_KEY = 'pseb_primary_hub_settings_v5';

export const DEFAULT_SOCIAL_LINKS: SocialLinkItem[] = [
  {
    id: 'youtube',
    label: { pa: 'YouTube ਚੈਨਲ', hi: 'YouTube चैनल', en: 'YouTube Channel' },
    url: 'https://youtube.com/channel/UCCbLyqJY4n1Gd5T5jnoXPUg?si=skD0aCn_gtjrGn0S',
    handle: 'ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ, ਪੰਜਾਬ',
  },
  {
    id: 'whatsapp-channel',
    label: { pa: 'WhatsApp ਚੈਨਲ', hi: 'WhatsApp चैनल', en: 'WhatsApp Channel' },
    url: 'https://whatsapp.com/channel/0029Vb7XOBbCMY0LV9WFTE2X',
    handle: 'Official Channel',
  },
  {
    id: 'whatsapp-group-1',
    label: {
      pa: 'WhatsApp ਗਰੁੱਪ 1',
      hi: 'WhatsApp ग्रुप 1',
      en: 'WhatsApp Group 1',
    },
    url: 'https://chat.whatsapp.com/CONadkK5ndY8moPgiy7tNP?s=cl&p=a&iam=2',
    handle: 'ਪ੍ਰਾਇਮਰੀ ਜਮਾਤਾਂ 1ਵੀਂ–5ਵੀਂ',
  },
  {
    id: 'whatsapp-group-2',
    label: {
      pa: 'WhatsApp ਗਰੁੱਪ 2',
      hi: 'WhatsApp ग्रुप 2',
      en: 'WhatsApp Group 2',
    },
    url: 'https://chat.whatsapp.com/K7kKsvmuwngB3SOvOOLFDL?s=cl&p=a&iam=2',
    handle: 'ਪ੍ਰੀ-ਪ੍ਰਾਇਮਰੀ ਜਮਾਤਾਂ',
  },
  {
    id: 'facebook',
    label: { pa: 'Facebook', hi: 'Facebook', en: 'Facebook' },
    url: 'https://www.facebook.com/share/p/1ENJeAnrgW/',
    handle: 'Facebook Post / Page',
  },
  {
    id: 'website',
    label: { pa: 'ਵੈੱਬਸਾਈਟ ਲਿੰਕ', hi: 'वेबसाइट लिंक', en: 'Website Link' },
    url: '',
    handle: 'New Website (Pending)',
  },
  {
    id: 'instagram',
    label: { pa: 'Instagram', hi: 'Instagram', en: 'Instagram' },
    url: '',
    handle: 'Instagram Profile',
  },
];

export const DEFAULT_SECTION_VISIBILITY: SectionVisibility = {
  heroBanner: true,
  quickClasses: true,
  dashboardMetrics: true,
  latestVideos: true,
  remindersPreview: true,
};

export const DEFAULT_SETTINGS: AppSettings = {
  apiBaseUrl: DEFAULT_API_BASE,
  themeId: DEFAULT_THEME_ID,
  lang: 'pa',
  sections: DEFAULT_SECTION_VISIBILITY,
  socialLinks: DEFAULT_SOCIAL_LINKS,
};

function mergeSocialLinks(saved?: Partial<SocialLinkItem>[]): SocialLinkItem[] {
  if (!Array.isArray(saved) || saved.length === 0) return DEFAULT_SOCIAL_LINKS;
  return DEFAULT_SOCIAL_LINKS.map((def) => {
    const match = saved.find((item) => item.id === def.id);
    if (!match) return def;
    const rawUrl = typeof match.url === 'string' ? match.url.trim() : '';
    return {
      ...def,
      url: rawUrl && isValidHttpsUrl(rawUrl) ? rawUrl : rawUrl === '' ? '' : def.url,
      handle: typeof match.handle === 'string' && match.handle.trim() ? match.handle.trim() : def.handle,
    };
  });
}

function resolveActiveApiBase(raw?: string): string {
  if (!raw || !isValidHttpsUrl(raw)) return DEFAULT_API_BASE;
  if (
    raw.includes('AKfycbzs6mzSfwvA') ||
    raw.includes('AKfycbwQk6j9AfXO') ||
    raw.includes('AKfycbxqtkYCnoPT')
  ) {
    return DEFAULT_API_BASE;
  }
  return raw;
}

export interface LessonMetaOverride {
  pageNo: string;
  author: string;
  updatedAt: string;
  synced: boolean;
}

const LESSON_META_OVERRIDES_KEY = 'pseb_lesson_meta_overrides_v1';

export function loadLessonMetaOverrides(): Record<string, LessonMetaOverride> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LESSON_META_OVERRIDES_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, LessonMetaOverride>) : {};
  } catch {
    return {};
  }
}

export function saveLessonMetaOverrides(map: Record<string, LessonMetaOverride>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LESSON_META_OVERRIDES_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Storage adapter interface kept Firestore-ready so settings can later be
 * swapped to a cloud document without touching UI components.
 */
export function loadSettings(): AppSettings {
  if (typeof window === 'undefined') return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<AppSettings>;
    return {
      apiBaseUrl: resolveActiveApiBase(parsed.apiBaseUrl),
      themeId: parsed.themeId || DEFAULT_THEME_ID,
      lang: parsed.lang === 'hi' || parsed.lang === 'en' ? parsed.lang : 'pa',
      sections: {
        ...DEFAULT_SECTION_VISIBILITY,
        ...(parsed.sections || {}),
      },
      socialLinks: mergeSocialLinks(parsed.socialLinks),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export function saveSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
