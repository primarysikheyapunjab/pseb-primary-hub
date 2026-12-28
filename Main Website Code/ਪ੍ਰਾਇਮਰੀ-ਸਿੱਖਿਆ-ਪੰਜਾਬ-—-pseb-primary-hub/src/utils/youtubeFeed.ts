import type { VideoItem } from '../types/app.ts';

export const YOUTUBE_CHANNEL_ID = 'UCCbLyqJY4n1Gd5T5jnoXPUg';
export const YOUTUBE_CHANNEL_URL = `https://youtube.com/channel/${YOUTUBE_CHANNEL_ID}`;
export const YOUTUBE_RSS_URL = `https://www.youtube.com/feeds/videos.xml?channel_id=${YOUTUBE_CHANNEL_ID}`;

const VIDEO_ID_RE = /^[A-Za-z0-9_-]{11}$/;

function isSafeHttps(raw: string): boolean {
  if (!raw || typeof raw !== 'string') return false;
  try {
    const parsed = new URL(raw.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function isAllowedYouTubeHost(raw: string): boolean {
  if (!isSafeHttps(raw)) return false;
  try {
    const host = new URL(raw.trim()).hostname.toLowerCase();
    return (
      host === 'youtube.com' ||
      host === 'www.youtube.com' ||
      host === 'm.youtube.com' ||
      host === 'youtu.be'
    );
  } catch {
    return false;
  }
}

function isAllowedThumbHost(raw: string): boolean {
  if (!isSafeHttps(raw)) return false;
  try {
    const host = new URL(raw.trim()).hostname.toLowerCase();
    return host === 'ytimg.com' || host.endsWith('.ytimg.com') || host === 'img.youtube.com';
  } catch {
    return false;
  }
}

function decodeXmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'");
}

function extractTag(block: string, tagName: string): string {
  const re = new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, 'i');
  const match = block.match(re);
  return match?.[1] ? decodeXmlEntities(match[1].trim()) : '';
}

function extractAttr(block: string, tagName: string, attrName: string): string {
  const re = new RegExp(`<${tagName}[^>]*\\b${attrName}="([^"]+)"[^>]*>`, 'i');
  const match = block.match(re);
  return match?.[1] ? decodeXmlEntities(match[1].trim()) : '';
}

export function extractSafeVideoId(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (VIDEO_ID_RE.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /yt:video:([A-Za-z0-9_-]{11})/,
  ];
  for (const re of patterns) {
    const match = trimmed.match(re);
    if (match?.[1] && VIDEO_ID_RE.test(match[1])) {
      return match[1];
    }
  }
  return '';
}

export function normalizePublishedDate(raw: string): string {
  if (!raw || typeof raw !== 'string') return '';
  const cleaned = raw.trim().replace(' ', 'T');
  const withZone = /Z|[+-]\d{2}:\d{2}$/i.test(cleaned) ? cleaned : `${cleaned}Z`;
  const ms = Date.parse(withZone);
  if (Number.isNaN(ms)) {
    const fallback = Date.parse(raw.trim());
    return Number.isNaN(fallback) ? '' : new Date(fallback).toISOString();
  }
  return new Date(ms).toISOString();
}

const MONTH_NAMES: Record<'pa' | 'hi' | 'en', readonly string[]> = {
  pa: [
    'ਜਨਵਰੀ',
    'ਫ਼ਰਵਰੀ',
    'ਮਾਰਚ',
    'ਅਪ੍ਰੈਲ',
    'ਮਈ',
    'ਜੂਨ',
    'ਜੁਲਾਈ',
    'ਅਗਸਤ',
    'ਸਤੰਬਰ',
    'ਅਕਤੂਬਰ',
    'ਨਵੰਬਰ',
    'ਦਸੰਬਰ',
  ],
  hi: [
    'जनवरी',
    'फ़रवरी',
    'मार्च',
    'अप्रैल',
    'मई',
    'जून',
    'जुलाई',
    'अगस्त',
    'सितंबर',
    'अक्टूबर',
    'नवंबर',
    'दिसंबर',
  ],
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
};

export function formatPublishedDate(iso: string, lang: 'pa' | 'hi' | 'en'): string {
  if (!iso) return '';
  const ms = Date.parse(iso);
  if (Number.isNaN(ms)) return '';
  const d = new Date(ms);
  const day = String(d.getUTCDate()).padStart(2, '0');
  const month = MONTH_NAMES[lang]?.[d.getUTCMonth()] ?? MONTH_NAMES.en[d.getUTCMonth()];
  const year = d.getUTCFullYear();
  return `${day} ${month} ${year}`;
}

function inferClassAndSubjectFromTitle(title: string): {
  classLabel: string;
  classNumber: VideoItem['classNumber'];
  subjectRaw: string;
  subjectId: VideoItem['subjectId'];
  category: string;
} {
  const lower = title.toLowerCase();
  let classNumber: VideoItem['classNumber'] = 'all';
  let classLabel = 'PSEB Primary';

  if (lower.includes('morning assembly') || title.includes('ਸਵੇਰ ਦੀ ਸਭਾ')) {
    return {
      classLabel: 'ਸਵੇਰ ਦੀ ਸਭਾ',
      classNumber: 'all',
      subjectRaw: 'ਜਨਰਲ',
      subjectId: 'general',
      category: 'ਸਵੇਰ ਦੀ ਸਭਾ',
    };
  }

  const classMatch = title.match(/(?:class|ਜਮਾਤ|कक्षा)\s*([1-5])/i);
  if (classMatch?.[1]) {
    classNumber = Number(classMatch[1]) as 1 | 2 | 3 | 4 | 5;
    classLabel = `Class ${classNumber}`;
  }

  if (lower.includes('punjabi') || title.includes('ਪੰਜਾਬੀ')) {
    return { classLabel, classNumber, subjectRaw: 'ਪੰਜਾਬੀ', subjectId: 'punjabi', category: 'ਪਾਠ' };
  }
  if (lower.includes('math') || title.includes('ਗਣਿਤ')) {
    return { classLabel, classNumber, subjectRaw: 'ਗਣਿਤ', subjectId: 'maths', category: 'ਪਾਠ' };
  }
  if (lower.includes('english')) {
    return { classLabel, classNumber, subjectRaw: 'English', subjectId: 'english', category: 'ਪਾਠ' };
  }
  if (lower.includes('evs') || title.includes('ਵਾਤਾਵਰਨ')) {
    return { classLabel, classNumber, subjectRaw: 'EVS', subjectId: 'evs', category: 'ਪਾਠ' };
  }
  if (lower.includes('hindi') || title.includes('ਹਿੰਦੀ')) {
    return { classLabel, classNumber, subjectRaw: 'ਹਿੰਦੀ', subjectId: 'hindi', category: 'ਪਾਠ' };
  }

  return { classLabel, classNumber, subjectRaw: 'YouTube', subjectId: 'general', category: 'YouTube' };
}

function buildYouTubeVideoItem(input: {
  videoId: string;
  title: string;
  link: string;
  thumbnail: string;
  publishedAt: string;
  description?: string;
}): VideoItem | null {
  const safeId = extractSafeVideoId(input.videoId || input.link);
  if (!safeId) return null;

  const safeLink = isAllowedYouTubeHost(input.link)
    ? input.link.trim()
    : `https://www.youtube.com/watch?v=${safeId}`;
  const isShort =
    safeLink.includes('/shorts/') ||
    input.title.toLowerCase().includes('#shorts') ||
    input.title.toLowerCase().includes('#short');
  const safeThumb = isAllowedThumbHost(input.thumbnail)
    ? input.thumbnail.trim()
    : `https://i.ytimg.com/vi/${safeId}/hqdefault.jpg`;

  const meta = inferClassAndSubjectFromTitle(input.title);

  return {
    codeId: `YT-${safeId}`,
    classLabel: meta.classLabel,
    classNumber: meta.classNumber,
    subjectRaw: meta.subjectRaw,
    subjectId: meta.subjectId,
    category: isShort ? 'YouTube Short' : meta.category,
    lessonTitle: input.title.trim(),
    format: isShort ? 'short' : 'long',
    formatLabel: isShort ? 'Short 9:16' : 'Long Video 16:9',
    youtubeUrl: safeLink,
    videoId: safeId,
    thumbnailUrl: safeThumb,
    embedUrl: `https://www.youtube.com/embed/${safeId}`,
    thumbnailStatus: 'Ready',
    ytTitle: input.title.trim(),
    ytDescription: (input.description || '')
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim(),
    hashtags: '',
    whatsappMsg: input.title.trim(),
    websiteStatus: 'LIVE',
    sourceType: 'youtube-rss',
    publishedAt: normalizePublishedDate(input.publishedAt),
  };
}

export function parseYouTubeAtomXml(xml: string): VideoItem[] {
  if (!xml || typeof xml !== 'string') return [];
  const entries = xml.match(/<entry>[\s\S]*?<\/entry>/gi) || [];
  const result: VideoItem[] = [];

  for (const entry of entries) {
    const videoId = extractTag(entry, 'yt:videoId') || extractTag(entry, 'id');
    const title = extractTag(entry, 'title');
    const link = extractAttr(entry, 'link', 'href');
    const thumb = extractAttr(entry, 'media:thumbnail', 'url');
    const published = extractTag(entry, 'published') || extractTag(entry, 'updated');
    const description = extractTag(entry, 'media:description');
    if (!title) continue;

    const item = buildYouTubeVideoItem({
      videoId,
      title,
      link,
      thumbnail: thumb,
      publishedAt: published,
      description,
    });
    if (item) result.push(item);
  }

  return result;
}

export interface Rss2JsonItem {
  title?: string;
  pubDate?: string;
  link?: string;
  guid?: string;
  thumbnail?: string;
  description?: string;
}

export function parseRss2JsonPayload(payload: { status?: string; items?: Rss2JsonItem[] }): VideoItem[] {
  if (!payload || payload.status !== 'ok' || !Array.isArray(payload.items)) return [];
  const result: VideoItem[] = [];

  for (const raw of payload.items) {
    const title = typeof raw.title === 'string' ? raw.title.trim() : '';
    if (!title) continue;
    const item = buildYouTubeVideoItem({
      videoId: typeof raw.guid === 'string' ? raw.guid : '',
      title,
      link: typeof raw.link === 'string' ? raw.link : '',
      thumbnail: typeof raw.thumbnail === 'string' ? raw.thumbnail : '',
      publishedAt: typeof raw.pubDate === 'string' ? raw.pubDate : '',
      description: typeof raw.description === 'string' ? raw.description : '',
    });
    if (item) result.push(item);
  }

  return result;
}

/**
 * Strictly allows ONLY real uploaded/live YouTube videos on public surfaces.
 * Never returns PENDING_LINK or DRAFT Sheet rows publicly.
 */
export function isRealPublishedVideo(video: VideoItem): boolean {
  const status = (video.websiteStatus || '').toUpperCase();
  if (status.includes('PENDING_LINK') || status.includes('DRAFT')) return false;
  if (!isAllowedYouTubeHost(video.youtubeUrl)) return false;
  const id = extractSafeVideoId(video.videoId || video.youtubeUrl);
  return Boolean(id);
}

export function mergePublicLiveVideos(
  youtubeFeedVideos: VideoItem[],
  sheetVideos: VideoItem[]
): VideoItem[] {
  const seen = new Set<string>();
  const combined: VideoItem[] = [];

  for (const video of [...youtubeFeedVideos, ...sheetVideos]) {
    if (!isRealPublishedVideo(video)) continue;
    const key = extractSafeVideoId(video.videoId || video.youtubeUrl) || video.youtubeUrl;
    if (!key || seen.has(key)) continue;
    seen.add(key);
    combined.push(video);
  }

  combined.sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) || 0 : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) || 0 : 0;
    return tb - ta;
  });

  return combined;
}
