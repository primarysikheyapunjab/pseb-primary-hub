import {
  AiInstructionItem,
  ApiTestResult,
  ClassNumber,
  DashboardMetric,
  DropdownLists,
  LessonIndexRow,
  ReminderItem,
  SheetBundle,
  SubjectId,
  VideoItem,
} from '../types/app';
import {
  SAMPLE_AI_INSTRUCTIONS,
  SAMPLE_RAW_VIDEOS,
  SAMPLE_REMINDERS,
} from '../data/sampleFallback';
import {
  YOUTUBE_RSS_URL,
  mergePublicLiveVideos,
  parseRss2JsonPayload,
} from './youtubeFeed';

export const APP_MATCH_FILTER = 'ਨਵਾਂ ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ';

export const DEFAULT_API_BASE =
  'https://script.google.com/macros/s/AKfycbzsIubb45OZRF5w1tMUAhWz-AWNXRLabW6GyqN4GfaTSNwiCre5RzNO8G3Wtdx7EF50/exec';

export function isValidHttpsUrl(url: string): boolean {
  if (!url || typeof url !== 'string') return false;
  try {
    const parsed = new URL(url.trim());
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function extractYouTubeId(rawUrl: string): string {
  if (!rawUrl || typeof rawUrl !== 'string') return '';
  const trimmed = rawUrl.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
    /^([A-Za-z0-9_-]{11})$/,
  ];
  for (const regex of patterns) {
    const match = trimmed.match(regex);
    if (match?.[1]) return match[1];
  }
  return '';
}

function asString(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

export function normalizeClass(raw: string): ClassNumber | 'teachers' | 'all' {
  const lower = raw.toLowerCase();
  if (lower.includes('teacher') || lower.includes('ਅਧਿਆਪਕ') || lower.includes('udise')) {
    return 'teachers';
  }
  if (lower.includes('all') || lower.includes('general') || lower.includes('ਸਭ')) {
    return 'all';
  }
  const digit = lower.match(/[1-5]/);
  if (digit) {
    return Number(digit[0]) as ClassNumber;
  }
  return 'all';
}

export function normalizeSubject(raw: string): SubjectId | 'general' {
  const lower = raw.toLowerCase();
  if (lower.includes('punjab') || raw.includes('ਪੰਜਾਬੀ') || raw.includes('पंजाबी')) return 'punjabi';
  if (lower.includes('math') || raw.includes('ਗਣਿਤ') || raw.includes('गणित')) return 'maths';
  if (lower.includes('eng') || raw.includes('ਅੰਗਰੇ') || raw.includes('अंग्रे')) return 'english';
  if (lower.includes('evs') || lower.includes('env') || raw.includes('ਵਾਤਾਵਰ') || raw.includes('पर्या')) {
    return 'evs';
  }
  if (lower.includes('hindi') || raw.includes('ਹਿੰਦੀ') || raw.includes('हिन्द') || raw.includes('हिंद')) {
    return 'hindi';
  }
  return 'general';
}

export function parseVideos(rows: Record<string, unknown>[]): VideoItem[] {
  return rows
    .map((row) => {
      const codeId = asString(row.Code_ID || row.code_id || row.id);
      const classLabel = asString(row.Class || row.class);
      const subjectRaw = asString(row.Subject || row.subject);
      const category = asString(row.Category || row.category);
      const formatLabel = asString(row.Format || row.format);
      const youtubeUrlRaw = asString(row.YouTube_URL || row.youtube_url);
      const youtubeUrl = isValidHttpsUrl(youtubeUrlRaw) ? youtubeUrlRaw : '';
      const rawId = asString(row.Auto_Video_ID) || extractYouTubeId(youtubeUrl);
      const autoThumb = asString(row.Auto_Thumbnail_URL);
      const thumbnailUrl = isValidHttpsUrl(autoThumb)
        ? autoThumb
        : rawId
          ? `https://img.youtube.com/vi/${rawId}/hqdefault.jpg`
          : '';
      const autoEmbed = asString(row.Auto_Embed_URL);
      const embedUrl = isValidHttpsUrl(autoEmbed)
        ? autoEmbed
        : rawId
          ? `https://www.youtube.com/embed/${rawId}`
          : '';

      const isShort =
        formatLabel.toLowerCase().includes('short') ||
        formatLabel.includes('9:16') ||
        category.toLowerCase().includes('short');

      return {
        codeId: codeId || 'ITEM',
        classLabel: classLabel || 'All/General',
        classNumber: normalizeClass(classLabel),
        subjectRaw: subjectRaw || 'General',
        subjectId: normalizeSubject(subjectRaw),
        category: category || 'General',
        lessonTitle: asString(row.Lesson_No_Title || row.YT_Title || codeId),
        format: isShort ? ('short' as const) : ('long' as const),
        formatLabel: formatLabel || (isShort ? 'Short 9:16' : 'Long Video 16:9'),
        youtubeUrl,
        videoId: rawId,
        thumbnailUrl,
        embedUrl,
        thumbnailStatus: asString(row.Thumbnail_Status),
        ytTitle: asString(row.YT_Title || row.Lesson_No_Title),
        ytDescription: asString(row.YT_Description),
        hashtags: asString(row.Hashtags),
        whatsappMsg: asString(row.Short_WhatsApp_Msg || row.YT_Title || row.Lesson_No_Title),
        websiteStatus: asString(row.Website_Status || 'PENDING_LINK').toUpperCase(),
        sourceType: asString(row.Source_Type),
      };
    })
    .filter((item) => item.lessonTitle.length > 0);
}

export function parseReminders(rows: Record<string, unknown>[]): ReminderItem[] {
  return rows
    .map((row) => ({
      remId: asString(row.Rem_ID || row.id),
      categoryBranch: asString(row.Category_Branch || row.category),
      priority: asString(row.Priority || 'PENDING').toUpperCase(),
      taskTitle: asString(row.Task_Title || row.title),
      currentStatus: asString(row.Current_Status || row.status),
      nextAction: asString(row.Next_Action || row.action),
      linkedRef: asString(row.Linked_Ref || row.ref),
    }))
    .filter((item) => item.taskTitle.length > 0);
}

export function parseAiInstructions(rows: Record<string, unknown>[]): AiInstructionItem[] {
  return rows
    .map((row) => ({
      date: asString(row.Date || row.date),
      appName: asString(row.App_Name || row.app_name),
      version: asString(row.Version || row.version || 'V1'),
      instructionPrompt: asString(row.Instruction_Prompt || row.prompt),
      status: asString(row.Status || row.status || 'PENDING').toUpperCase(),
    }))
    .filter((item) => item.instructionPrompt.length > 0);
}

export const DEFAULT_DROPDOWN_LISTS: DropdownLists = {
  classes: [
    'Class 1',
    'Class 2',
    'Class 3',
    'Class 4',
    'Class 5',
    'All/General',
    'Teachers',
  ],
  subjects: [
    'ਪੰਜਾਬੀ',
    'ਗਣਿਤ',
    'ਅੰਗਰੇਜ਼ੀ',
    'ਵਾਤਾਵਰਨ (EVS)',
    'ਹਿੰਦੀ',
    'ਸਵਾਗਤ ਜ਼ਿੰਦਗੀ',
    'ਜਨਰਲ',
  ],
  videoCategories: [
    'ਪਾਠ',
    'ਅਭਿਆਸ',
    'YouTube Short',
    'ਹੋਰ ਗਤੀਵਿਧੀਆਂ',
    'UDISE+',
    'ਕਹਾਣੀ',
    'ਲੇਖ/ਅਰਜ਼ੀ',
    'ਖਾਸ ਦਿਨ / ਸਵੇਰ ਦੀ ਸਭਾ',
  ],
  formats: ['Long Video 16:9', 'Short 9:16'],
  websiteStatus: ['LIVE', 'DRAFT', 'PENDING_LINK'],
  sourceTypes: ['New AI Production', 'Old Channel Video'],
  reminderCategories: [
    'Print Hub',
    'YouTube & Shorts',
    'ਮੈਟਰ / ਪਾਠ ਤਿਆਰੀ',
    'ਦਫਤਰੀ / UDISE+',
    'ਵਿੱਤੀ / ਖਾਤਾ ਬੁੱਕ & ਨੋਟਬੁੱਕ',
    'ਹੋਰ / HTML ਆਰਗੇਨਾਈਜ਼ੇਸ਼ਨ',
  ],
  priorities: ['HIGHLY IMPORTANT', 'HIGHLY PENDING', 'PENDING', 'FUTURE'],
};

function uniqueColumnValues(
  rows: Record<string, unknown>[],
  columnKey: string,
  fallback: string[]
): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const row of rows) {
    const val = asString(row[columnKey]);
    if (val && !seen.has(val)) {
      seen.add(val);
      out.push(val);
    }
  }
  return out.length > 0 ? out : [...fallback];
}

export function parseDropdownLists(rows: Record<string, unknown>[]): DropdownLists {
  return {
    classes: uniqueColumnValues(rows, 'Classes', DEFAULT_DROPDOWN_LISTS.classes),
    subjects: uniqueColumnValues(rows, 'Subjects', DEFAULT_DROPDOWN_LISTS.subjects),
    videoCategories: uniqueColumnValues(
      rows,
      'Video_Categories',
      DEFAULT_DROPDOWN_LISTS.videoCategories
    ),
    formats: uniqueColumnValues(rows, 'Formats', DEFAULT_DROPDOWN_LISTS.formats),
    websiteStatus: uniqueColumnValues(
      rows,
      'Website_Status',
      DEFAULT_DROPDOWN_LISTS.websiteStatus
    ),
    sourceTypes: uniqueColumnValues(rows, 'Source_Types', DEFAULT_DROPDOWN_LISTS.sourceTypes),
    reminderCategories: uniqueColumnValues(
      rows,
      'Reminder_Categories',
      DEFAULT_DROPDOWN_LISTS.reminderCategories
    ),
    priorities: uniqueColumnValues(rows, 'Priorities', DEFAULT_DROPDOWN_LISTS.priorities),
  };
}

function cleanHttpsOrEmpty(value: unknown): string {
  const s = asString(value);
  return isValidHttpsUrl(s) ? s : '';
}

function cleanLessonBaseTitle(raw: string): string {
  return raw
    .replace(/\s*\((?:ਪੂਰਾ\s*)?(?:ਅਭਿਆਸ|ਕਵਿਤਾ|V2\s*Short|Golden\s*Bokeh.*)\)\s*$/i, '')
    .trim();
}

/**
 * Formats Lesson_No and Page_No as clean plain text/number (never currency like "$9.00").
 */
export function formatPlainTextNumber(value: unknown): string {
  const raw = asString(value);
  if (!raw) return '';
  return raw
    .replace(/[$₹€£]/g, '')
    .replace(/\b(\d+)\.00\b/g, '$1')
    .replace(/\s*[-–—]\s*/g, '–')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function parseLessonNo(value: unknown): number | null {
  const cleaned = formatPlainTextNumber(value);
  if (!cleaned) return null;
  const num = Number(cleaned);
  if (Number.isFinite(num) && num > 0) return Math.floor(num);
  const match = cleaned.match(/(\d+)/);
  if (match?.[1]) {
    const parsed = Number(match[1]);
    if (Number.isFinite(parsed) && parsed > 0) return Math.floor(parsed);
  }
  return null;
}

export function parseLessonIndex(rows: Record<string, unknown>[]): LessonIndexRow[] {
  return rows
    .map((row, idx) => {
      const classLabel = asString(row.Class || row.class);
      const subjectRaw = asString(row.Subject || row.subject);
      const subjectCode = asString(row.Subject_Code || row.subject_code).toUpperCase();
      const lessonTitle = asString(row.Lesson_Title || row.lesson_title);
      const rawSr = Number(formatPlainTextNumber(row.Sr_No || row.sr_no));
      const lessonNo = parseLessonNo(row.Lesson_No ?? row.lesson_no);
      return {
        srNo: Number.isFinite(rawSr) && rawSr > 0 ? Math.floor(rawSr) : idx + 1,
        classLabel: classLabel || 'All/General',
        classNumber: normalizeClass(classLabel),
        subjectRaw: subjectRaw || 'General',
        subjectCode: subjectCode || undefined,
        subjectId: normalizeSubject(subjectRaw || subjectCode),
        lessonNo,
        lessonTitle,
        author: asString(row.Author || row.author),
        pageNo: formatPlainTextNumber(row.Page_No ?? row.page_no),
        ytChapterUrl: cleanHttpsOrEmpty(row.YT_Chapter_URL || row.yt_chapter_url),
        ytExerciseUrl: cleanHttpsOrEmpty(row.YT_Exercise_URL || row.yt_exercise_url),
        htmlChapterUrl: cleanHttpsOrEmpty(row.HTML_Chapter_URL || row.html_chapter_url),
        htmlExerciseUrl: cleanHttpsOrEmpty(row.HTML_Exercise_URL || row.html_exercise_url),
        htmlMcqUrl: cleanHttpsOrEmpty(row.HTML_MCQ_URL || row.html_mcq_url),
        htmlActivityUrl: cleanHttpsOrEmpty(row.HTML_Activity_URL || row.html_activity_url),
        status: asString(row.Status || row.status || 'PENDING').toUpperCase(),
        source: 'lesson_index' as const,
      };
    })
    .filter((row) => row.lessonTitle.length > 0);
}

/**
 * Groups matching real rows from 02_Master_Video_Hub into single-row LessonIndexRow entries
 * whenever 08_Lesson_Index does not exist yet or returns empty.
 */
export function deriveLessonIndexFromVideos(videos: VideoItem[]): LessonIndexRow[] {
  const grouped = new Map<string, LessonIndexRow>();

  for (const video of videos) {
    if (video.classNumber === 'teachers' || video.classNumber === 'all') continue;
    const baseTitle = cleanLessonBaseTitle(video.lessonTitle);
    if (!baseTitle) continue;

    const codePrefix = video.codeId.toUpperCase().replace(/[CE]$/, '');
    const key =
      /^[1-5][A-Z]+\d+$/.test(codePrefix)
        ? `${video.classNumber}|${video.subjectId}|${codePrefix}`
        : `${video.classNumber}|${video.subjectId}|${baseTitle.toLowerCase()}`;

    const isExercise =
      video.category.includes('ਅਭਿਆਸ') ||
      video.codeId.toUpperCase().endsWith('E') ||
      video.lessonTitle.includes('ਅਭਿਆਸ');
    const validYt = cleanHttpsOrEmpty(video.youtubeUrl);

    const existing = grouped.get(key);
    if (existing) {
      if (isExercise) {
        if (!existing.ytExerciseUrl && validYt) existing.ytExerciseUrl = validYt;
      } else {
        if (!existing.ytChapterUrl && validYt) existing.ytChapterUrl = validYt;
      }
      if (existing.status !== 'LIVE' && video.websiteStatus === 'LIVE') {
        existing.status = 'LIVE';
      }
      continue;
    }

    grouped.set(key, {
      srNo: grouped.size + 1,
      classLabel: video.classLabel,
      classNumber: video.classNumber,
      subjectRaw: video.subjectRaw,
      subjectId: video.subjectId,
      lessonTitle: baseTitle,
      author: '',
      pageNo: '',
      ytChapterUrl: isExercise ? '' : validYt,
      ytExerciseUrl: isExercise ? validYt : '',
      htmlChapterUrl: '',
      htmlExerciseUrl: '',
      htmlMcqUrl: '',
      htmlActivityUrl: '',
      status: video.websiteStatus || 'PENDING',
      source: 'video_hub',
    });
  }

  return Array.from(grouped.values()).map((row, idx) => ({
    ...row,
    srNo: idx + 1,
  }));
}

export function getAppAiInstructions(
  items: AiInstructionItem[],
  appNeedle = APP_MATCH_FILTER
): AiInstructionItem[] {
  return items.filter((item) => item.appName.includes(appNeedle));
}

export function getLatestPendingInstruction(
  items: AiInstructionItem[],
  appNeedle = APP_MATCH_FILTER
): AiInstructionItem | null {
  const { pending } = partitionAiInstructions(items, appNeedle);
  return pending[0] || null;
}

export function partitionAiInstructions(
  items: AiInstructionItem[],
  appNeedle = APP_MATCH_FILTER
): { completed: AiInstructionItem[]; pending: AiInstructionItem[] } {
  const matched = getAppAiInstructions(items, appNeedle);
  const sortNewest = (arr: AiInstructionItem[]) =>
    [...arr].sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0));

  const pending = sortNewest(
    matched.filter((item) => item.status.toUpperCase().includes('PENDING'))
  );
  const completed = sortNewest(
    matched.filter((item) => !item.status.toUpperCase().includes('PENDING'))
  );
  return { completed, pending };
}

export interface BuildLogPayload {
  date: string;
  sheet: '06_Build_Log';
  version: string;
  status: string;
  summary: string;
  source: 'New Hybrid Hub';
}

export function buildBuildLogPayload(input: {
  date?: string;
  version: string;
  status: string;
  summary: string;
}): BuildLogPayload {
  const version = input.version.trim();
  const status = input.status.trim();
  const summary = input.summary.trim();
  if (!version || version.toUpperCase() === 'N/A') {
    throw new Error('Build log version cannot be empty or N/A');
  }
  if (!summary || summary.toUpperCase() === 'N/A') {
    throw new Error('Build log summary cannot be empty or N/A');
  }
  return {
    date: input.date && input.date.trim() ? input.date.trim() : new Date().toISOString(),
    sheet: '06_Build_Log',
    version,
    status: status || 'PARTIAL',
    summary,
    source: 'New Hybrid Hub',
  };
}

/**
 * Computes accurate metrics from 02_Master_Video_Hub & 03_Reminder_Center
 * while keeping notes/labels returned by 01_Dashboard when available.
 */
export function buildDashboardMetrics(
  dashboardRows: Record<string, unknown>[],
  videos: VideoItem[],
  reminders: ReminderItem[]
): DashboardMetric[] {
  const total = videos.length;
  const longCount = videos.filter((v) => v.format === 'long').length;
  const shortCount = videos.filter((v) => v.format === 'short').length;
  const liveCount = videos.filter(
    (v) => v.websiteStatus === 'LIVE' || Boolean(v.youtubeUrl)
  ).length;
  const pendingLinks = videos.filter((v) => !v.youtubeUrl).length;
  const pendingThumbs = videos.filter(
    (v) => v.format === 'long' && !v.thumbnailUrl
  ).length;
  const totalReminders = reminders.length;
  const highPriority = reminders.filter((r) =>
    r.priority.includes('HIGHLY')
  ).length;

  const findRowNote = (needle: string, fallback: string): string => {
    for (const row of dashboardRows) {
      const vals = Object.values(row).map(asString);
      const joined = vals.join(' ').toLowerCase();
      if (joined.includes(needle.toLowerCase())) {
        return vals[vals.length - 1] || fallback;
      }
    }
    return fallback;
  };

  return [
    {
      id: 'm-total',
      key: 'total',
      label: 'Total Videos',
      value: total,
      note: findRowNote('total videos', 'Master Video Hub'),
    },
    {
      id: 'm-long',
      key: 'long',
      label: 'Long 16:9',
      value: longCount,
      note: findRowNote('16:9', 'Thumbnail required'),
    },
    {
      id: 'm-shorts',
      key: 'shorts',
      label: 'Shorts 9:16',
      value: shortCount,
      note: findRowNote('9:16', 'Vertical format'),
    },
    {
      id: 'm-live',
      key: 'live',
      label: 'Website LIVE',
      value: liveCount,
      note: findRowNote('live ਵੀਡੀਓ', 'Published with link'),
    },
    {
      id: 'm-pending-links',
      key: 'pendingLinks',
      label: 'Pending Links',
      value: pendingLinks,
      note: findRowNote('pending_link', 'Awaiting YouTube URL'),
    },
    {
      id: 'm-reminders',
      key: 'reminders',
      label: 'Reminders',
      value: totalReminders,
      note: findRowNote('reminder center', 'Active tasks'),
    },
    {
      id: 'm-high',
      key: 'highPriority',
      label: 'High Priority',
      value: highPriority,
      note: findRowNote('highly important', 'Immediate focus'),
    },
    {
      id: 'm-pending-thumbs',
      key: 'pendingThumbs',
      label: 'Thumbs Pending',
      value: pendingThumbs,
      note: findRowNote('ਥੰਬਨੇਲ ਪੈਂਡਿੰਗ', '16:9 custom artwork'),
    },
  ];
}

export function getFallbackBundle(error?: string): SheetBundle {
  const videos = parseVideos(SAMPLE_RAW_VIDEOS);
  const reminders = SAMPLE_REMINDERS;
  return {
    dashboard: buildDashboardMetrics([], videos, reminders),
    videos,
    publicVideos: mergePublicLiveVideos([], videos),
    reminders,
    aiInstructions: SAMPLE_AI_INSTRUCTIONS,
    dropdownLists: DEFAULT_DROPDOWN_LISTS,
    lessonIndex: [],
    lessonIndexSource: 'empty',
    updatedAt: new Date().toISOString(),
    source: 'fallback',
    youtubeFeedSource: 'empty',
    error,
  };
}

function buildSheetUrl(baseUrl: string, sheetName: string): string {
  const clean = baseUrl.trim();
  const sep = clean.includes('?') ? '&' : '?';
  return `${clean}${sep}sheet=${encodeURIComponent(sheetName)}`;
}

async function fetchSheetRows(
  baseUrl: string,
  sheetName: string,
  timeoutMs = 10000
): Promise<{ rows: Record<string, unknown>[]; updatedAt?: string; error?: string }> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(buildSheetUrl(baseUrl, sheetName), {
      method: 'GET',
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }
    const json = (await res.json()) as {
      ok?: boolean;
      rows?: unknown;
      updatedAt?: string;
      error?: string;
    };
    if (json?.ok === false) {
      return {
        rows: [],
        updatedAt: json?.updatedAt,
        error: asString(json?.error) || `Sheet ${sheetName} returned ok:false`,
      };
    }
    const rows = Array.isArray(json?.rows)
      ? (json.rows as Record<string, unknown>[])
      : [];
    return { rows, updatedAt: json?.updatedAt };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchYouTubeLatest(force = false): Promise<{
  videos: VideoItem[];
  source: 'youtube-rss' | 'rss2json' | 'empty';
}> {
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(`/api/youtube/latest${force ? '?refresh=1' : ''}`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (res.ok) {
      const json = (await res.json()) as {
        ok?: boolean;
        source?: 'youtube-rss' | 'rss2json' | 'empty';
        videos?: VideoItem[];
      };
      if (Array.isArray(json?.videos) && json.videos.length > 0) {
        return {
          videos: json.videos,
          source: json?.source || 'youtube-rss',
        };
      }
    }
  } catch {
    // Fall through to public rss2json fallback (for static hosting like GitHub Pages)
  } finally {
    window.clearTimeout(timer);
  }

  const fbController = new AbortController();
  const fbTimer = window.setTimeout(() => fbController.abort(), 9000);
  try {
    const bridgeUrl = `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(YOUTUBE_RSS_URL)}`;
    const res = await fetch(bridgeUrl, {
      method: 'GET',
      signal: fbController.signal,
    });
    if (!res.ok) {
      return { videos: [], source: 'empty' };
    }
    const json = (await res.json()) as {
      status?: string;
      items?: Array<{
        title?: string;
        pubDate?: string;
        link?: string;
        guid?: string;
        thumbnail?: string;
        description?: string;
      }>;
    };
    const videos = parseRss2JsonPayload(json);
    return {
      videos,
      source: videos.length > 0 ? 'rss2json' : 'empty',
    };
  } catch {
    return { videos: [], source: 'empty' };
  } finally {
    window.clearTimeout(fbTimer);
  }
}

export async function fetchAllSheetData(baseUrl: string, forceRefresh = false): Promise<SheetBundle> {
  const ytPromise = fetchYouTubeLatest(forceRefresh);

  if (!isValidHttpsUrl(baseUrl)) {
    const ytRes = await ytPromise;
    const fallback = getFallbackBundle('Invalid HTTPS API URL');
    return {
      ...fallback,
      publicVideos: mergePublicLiveVideos(ytRes.videos, fallback.videos),
      youtubeFeedSource: ytRes.source,
    };
  }
  try {
    const [dashRes, videoRes, remRes, dropdownRes, aiRes, lessonRes, ytRes] = await Promise.all([
      fetchSheetRows(baseUrl, '01_Dashboard'),
      fetchSheetRows(baseUrl, '02_Master_Video_Hub'),
      fetchSheetRows(baseUrl, '03_Reminder_Center'),
      fetchSheetRows(baseUrl, '04_Dropdown_Lists').catch(() => ({ rows: [], updatedAt: undefined, error: undefined })),
      fetchSheetRows(baseUrl, '05_AI_Instructions').catch(() => ({ rows: [], updatedAt: undefined, error: undefined })),
      fetchSheetRows(baseUrl, '08_Lesson_Index', 12000).catch(() => ({ rows: [], updatedAt: undefined, error: undefined })),
      ytPromise,
    ]);

    const sheetsError =
      lessonRes.error || videoRes.error || dashRes.error || remRes.error || undefined;
    const anyLiveRows =
      videoRes.rows.length > 0 ||
      dashRes.rows.length > 0 ||
      remRes.rows.length > 0 ||
      lessonRes.rows.length > 0;

    const videos = parseVideos(videoRes.rows);
    const reminders = parseReminders(remRes.rows);
    const dropdownLists = parseDropdownLists(dropdownRes.rows);
    const aiInstructions = parseAiInstructions(aiRes.rows);
    const parsedLessons = parseLessonIndex(lessonRes.rows);
    const lessonIndex =
      parsedLessons.length > 0 ? parsedLessons : deriveLessonIndexFromVideos(videos);
    const lessonIndexSource =
      parsedLessons.length > 0
        ? ('08_Lesson_Index' as const)
        : lessonIndex.length > 0
          ? ('02_Master_Video_Hub' as const)
          : ('empty' as const);

    const publicVideos = mergePublicLiveVideos(ytRes.videos, videos);

    return {
      dashboard: buildDashboardMetrics(dashRes.rows, videos, reminders),
      videos,
      publicVideos,
      reminders,
      aiInstructions,
      dropdownLists,
      lessonIndex,
      lessonIndexSource,
      sheetsError,
      updatedAt:
        lessonRes.updatedAt ||
        dropdownRes.updatedAt ||
        aiRes.updatedAt ||
        videoRes.updatedAt ||
        dashRes.updatedAt ||
        new Date().toISOString(),
      source: anyLiveRows ? 'live' : 'fallback',
      youtubeFeedSource: ytRes.source,
      error: sheetsError,
    };
  } catch (err) {
    const ytRes = await ytPromise;
    const msg = err instanceof Error ? err.message : 'Network error';
    const fallback = getFallbackBundle(msg);
    return {
      ...fallback,
      publicVideos: mergePublicLiveVideos(ytRes.videos, fallback.videos),
      youtubeFeedSource: ytRes.source,
    };
  }
}

export async function fetchAiInstructionsSheet(baseUrl: string): Promise<{
  ok: boolean;
  items: AiInstructionItem[];
  updatedAt: string;
  error?: string;
}> {
  if (!isValidHttpsUrl(baseUrl)) {
    return {
      ok: false,
      items: [],
      updatedAt: new Date().toISOString(),
      error: 'URL must start with https://',
    };
  }
  try {
    const res = await fetchSheetRows(baseUrl, '05_AI_Instructions', 9000);
    const items = parseAiInstructions(res.rows);
    return {
      ok: true,
      items,
      updatedAt: res.updatedAt || new Date().toISOString(),
    };
  } catch (err) {
    return {
      ok: false,
      items: [],
      updatedAt: new Date().toISOString(),
      error: err instanceof Error ? err.message : 'Request failed',
    };
  }
}

export async function postBuildLogToSheet(
  baseUrl: string,
  payload: BuildLogPayload
): Promise<{ ok: boolean; error?: string }> {
  if (!isValidHttpsUrl(baseUrl)) {
    return { ok: false, error: 'URL must start with https://' };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);
  try {
    await fetch(baseUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Request failed',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export interface SecurityAlertPayload {
  action: 'security_alert';
  attempted: string;
  attempts: number;
  reason: string;
  userAgent: string;
  timestamp: string;
}

export async function postSecurityAlertToSheet(
  baseUrl: string,
  payload: SecurityAlertPayload
): Promise<void> {
  if (!isValidHttpsUrl(baseUrl)) return;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 7000);
  try {
    await fetch(baseUrl.trim(), {
      method: 'POST',
      mode: 'no-cors',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
  } catch {
    // Never interrupt login flow or expose alert delivery failures
  } finally {
    window.clearTimeout(timer);
  }
}

export interface LessonMetaUpdatePayload {
  action: 'updateLessonMeta';
  sheet: '08_Lesson_Index';
  srNo: number;
  className: string;
  classLabel: string;
  subjectCode?: string;
  lessonNo?: number | null;
  lessonTitle: string;
  pageNo: string;
  author: string;
  updatedAt: string;
}

export async function postLessonMetaUpdate(
  baseUrl: string,
  payload: LessonMetaUpdatePayload
): Promise<{ synced: boolean; error?: string }> {
  if (!isValidHttpsUrl(baseUrl)) {
    return { synced: false, error: 'INVALID_URL' };
  }
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 9000);
  try {
    const res = await fetch(baseUrl.trim(), {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      signal: controller.signal,
    });
    const text = await res.text();
    try {
      const json = JSON.parse(text) as { ok?: boolean; error?: string };
      if (json?.ok === true) {
        return { synced: true };
      }
      return { synced: false, error: asString(json?.error) || 'WRITE_ENDPOINT_PENDING' };
    } catch {
      return { synced: false, error: 'WRITE_ENDPOINT_PENDING' };
    }
  } catch (err) {
    return {
      synced: false,
      error: err instanceof Error ? err.message : 'NETWORK_OR_CORS',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function testApiEndpoint(baseUrl: string): Promise<ApiTestResult> {
  if (!isValidHttpsUrl(baseUrl)) {
    return { ok: false, latencyMs: 0, error: 'URL must start with https://' };
  }
  const started = performance.now();
  try {
    const [dashRes, videoRes, remRes, dropdownRes, lessonRes, aiRes] = await Promise.all([
      fetchSheetRows(baseUrl, '01_Dashboard', 8000),
      fetchSheetRows(baseUrl, '02_Master_Video_Hub', 8000),
      fetchSheetRows(baseUrl, '03_Reminder_Center', 8000),
      fetchSheetRows(baseUrl, '04_Dropdown_Lists', 8000).catch(() => ({ rows: [], error: undefined })),
      fetchSheetRows(baseUrl, '08_Lesson_Index', 12000).catch(() => ({ rows: [], error: undefined })),
      fetchSheetRows(baseUrl, '05_AI_Instructions', 8000).catch(() => ({ rows: [], error: undefined })),
    ]);
    const sheetErr =
      lessonRes.error || videoRes.error || dashRes.error || remRes.error || undefined;
    if (sheetErr) {
      return {
        ok: false,
        latencyMs: Math.round(performance.now() - started),
        error: sheetErr,
      };
    }
    return {
      ok: true,
      latencyMs: Math.round(performance.now() - started),
      counts: {
        dashboard: dashRes.rows.length,
        videos: videoRes.rows.length,
        reminders: remRes.rows.length,
        dropdownLists: dropdownRes.rows.length,
        lessonIndex: lessonRes.rows.length,
        aiInstructions: aiRes.rows.length,
      },
    };
  } catch (err) {
    return {
      ok: false,
      latencyMs: Math.round(performance.now() - started),
      error: err instanceof Error ? err.message : 'Request failed',
    };
  }
}
