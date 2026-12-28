import { ClassNumber, Lang, LessonIndexRow, SubjectId } from '../types/app';
import { isValidHttpsUrl, normalizeSubject } from './sheetApi';

export type PanelTypeCode = 'C' | 'E' | 'M' | 'A';

export interface ListPanelsLessonItem {
  code: string;
  classNum: ClassNumber;
  classLabel: string;
  subjectCode: string;
  subject: string;
  subjectId: SubjectId | 'general';
  lessonNo: number;
  typeCode: PanelTypeCode;
  typeLabel: string;
  fileId: string;
  name: string;
  updatedAt: string;
}

export interface CommonActivityItem {
  fileId: string;
  name: string;
  title: string;
  classes: number[];
  updatedAt: string;
}

export interface PanelCatalog {
  lessons: ListPanelsLessonItem[];
  commonActivities: CommonActivityItem[];
  updatedAt: string;
  supported: boolean;
  error?: string;
}

export interface ActivePanelRequest {
  id: string;
  title: string;
  fileId?: string;
  directUrl?: string;
  badgeLabel?: string;
  category: 'syllabus' | 'extra';
  srcDoc?: string;
}

export const PANEL_TYPE_LABELS: Record<PanelTypeCode, string> = {
  C: 'ਪਾਠ',
  E: 'ਅਭਿਆਸ',
  M: 'MCQ',
  A: 'ਗਤੀਵਿਧੀ',
};

const panelHtmlCache = new Map<string, string>();

export function clearPanelHtmlCache(): void {
  panelHtmlCache.clear();
}

export function getCachedPanelHtml(fileId: string): string | undefined {
  return panelHtmlCache.get(fileId.trim());
}

export function isGoogleDriveViewUrl(rawUrl: string): boolean {
  if (!isValidHttpsUrl(rawUrl)) return false;
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host !== 'drive.google.com' && host !== 'docs.google.com') return false;
    const path = parsed.pathname.toLowerCase();
    return (
      path.includes('/file/d/') ||
      path.includes('/view') ||
      path.includes('/preview') ||
      parsed.searchParams.has('id')
    );
  } catch {
    return false;
  }
}

export function extractDriveFileId(rawUrl?: string): string {
  if (!rawUrl || !isValidHttpsUrl(rawUrl)) return '';
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.toLowerCase();
    if (host !== 'drive.google.com' && host !== 'docs.google.com') return '';
    const match = parsed.pathname.match(/\/file\/d\/([A-Za-z0-9_-]{10,})/);
    if (match?.[1]) return match[1];
    const qId = parsed.searchParams.get('id');
    if (qId && /^[A-Za-z0-9_-]{10,}$/.test(qId)) return qId;
    return '';
  } catch {
    return '';
  }
}

export function extractLessonNumber(title: string, codeId?: string): number | null {
  const titleMatch =
    title.match(/ਪਾਠ\s*(\d+)/) ||
    title.match(/(?:lesson|chapter|ch)\s*[-.:]?\s*(\d+)/i);
  if (titleMatch?.[1]) {
    const num = Number(titleMatch[1]);
    if (Number.isFinite(num) && num > 0) return Math.floor(num);
  }
  if (codeId) {
    const codeMatch = codeId.toUpperCase().match(/^[1-5][A-Z]+(\d+)[CEMA]?$/);
    if (codeMatch?.[1]) {
      const num = Number(codeMatch[1]);
      if (Number.isFinite(num) && num > 0) return Math.floor(num);
    }
  }
  return null;
}

function subjectFromCodeOrLabel(rawSubject: string, rawCode: string): {
  subject: string;
  subjectId: SubjectId | 'general';
} {
  const code = rawCode.trim().toUpperCase();
  const codeLabels: Record<string, { subject: string; subjectId: SubjectId }> = {
    P: { subject: 'ਪੰਜਾਬੀ', subjectId: 'punjabi' },
    M: { subject: 'ਗਣਿਤ', subjectId: 'maths' },
    E: { subject: 'ਅੰਗਰੇਜ਼ੀ', subjectId: 'english' },
    V: { subject: 'ਵਾਤਾਵਰਣ', subjectId: 'evs' },
    H: { subject: 'ਹਿੰਦੀ', subjectId: 'hindi' },
  };
  if (rawSubject.trim()) {
    const id = normalizeSubject(rawSubject);
    return {
      subject: rawSubject.trim(),
      subjectId: id !== 'general' ? id : codeLabels[code]?.subjectId || 'general',
    };
  }
  if (codeLabels[code]) return codeLabels[code];
  return { subject: 'General', subjectId: 'general' };
}

function deriveClassesFromFilename(name: string): number[] {
  const match = name.trim().match(/^C([1-5]+)_/i);
  if (!match?.[1]) return [];
  return Array.from(new Set(match[1].split('').map((d) => Number(d)))).sort((a, b) => a - b);
}

export function cleanDisplayActivityTitle(rawTitle: string, rawName?: string): string {
  const base = (rawTitle || rawName || '').trim();
  return base
    .replace(/\.html?$/i, '')
    .replace(/^C[1-5]+_[PMEVH]_/i, '')
    .replace(/_Interactive_Panel.*$/i, '')
    .replace(/_/g, ' ')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function formatClassFitBadge(classes: number[], lang: Lang): string {
  const valid = Array.from(
    new Set(classes.filter((n) => Number.isInteger(n) && n >= 1 && n <= 5))
  ).sort((a, b) => a - b);
  if (valid.length === 0) {
    return lang === 'pa' ? 'ਸਭ ਜਮਾਤਾਂ' : lang === 'hi' ? 'सभी कक्षाएँ' : 'All Classes';
  }
  const prefix = lang === 'pa' ? 'ਜਮਾਤ' : lang === 'hi' ? 'कक्षा' : 'Class';
  if (valid.length === 1) {
    return `${prefix} ${valid[0]}`;
  }
  const isContiguous = valid[valid.length - 1] - valid[0] === valid.length - 1;
  if (isContiguous) {
    return `${prefix} ${valid[0]}–${valid[valid.length - 1]}`;
  }
  return `${prefix} ${valid.join(', ')}`;
}

function asTrimmed(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function normalizePanelTypeCode(value: unknown): PanelTypeCode | null {
  const upper = asTrimmed(value).toUpperCase();
  if (upper === 'C' || upper === 'E' || upper === 'M' || upper === 'A') return upper;
  return null;
}

export function parseListPanelsResponse(json: unknown): PanelCatalog {
  const now = new Date().toISOString();
  if (!json || typeof json !== 'object') {
    return { lessons: [], commonActivities: [], updatedAt: now, supported: false };
  }
  const obj = json as Record<string, unknown>;
  const rawLessonsArr = Array.isArray(obj.lessons)
    ? (obj.lessons as Record<string, unknown>[])
    : Array.isArray(obj.lessonPanels)
      ? (obj.lessonPanels as Record<string, unknown>[])
      : null;
  const hasActivitiesArr = Array.isArray(obj.commonActivities);

  // Apps Script fallback returns { sheet: '02_Master_Video_Hub', rows: [...] } when action=listPanels isn't deployed yet
  if (!rawLessonsArr && !hasActivitiesArr) {
    return {
      lessons: [],
      commonActivities: [],
      updatedAt: asTrimmed(obj.updatedAt) || asTrimmed(obj.scannedAt) || now,
      supported: false,
      error: 'LIST_PANELS_ENDPOINT_PENDING',
    };
  }

  const lessons: ListPanelsLessonItem[] = [];
  if (rawLessonsArr) {
    for (const raw of rawLessonsArr) {
      const fileId = asTrimmed(raw?.fileId);
      const typeCode = normalizePanelTypeCode(raw?.typeCode ?? raw?.panelType);
      const classNumRaw = Number(raw?.classNum);
      const lessonNoRaw = Number(raw?.lessonNo);
      if (
        !fileId ||
        !typeCode ||
        !Number.isInteger(classNumRaw) ||
        classNumRaw < 1 ||
        classNumRaw > 5 ||
        !Number.isInteger(lessonNoRaw) ||
        lessonNoRaw < 1
      ) {
        continue;
      }
      const subjectCode = asTrimmed(raw?.subjectCode).toUpperCase();
      const { subject, subjectId } = subjectFromCodeOrLabel(asTrimmed(raw?.subject), subjectCode);
      const classNum = classNumRaw as ClassNumber;
      lessons.push({
        code: asTrimmed(raw?.code) || `${classNum}${subjectCode}${lessonNoRaw}${typeCode}`,
        classNum,
        classLabel: asTrimmed(raw?.classLabel) || asTrimmed(raw?.className) || `Class ${classNum}`,
        subjectCode,
        subject,
        subjectId,
        lessonNo: lessonNoRaw,
        typeCode,
        typeLabel: asTrimmed(raw?.typeLabel) || PANEL_TYPE_LABELS[typeCode],
        fileId,
        name: asTrimmed(raw?.name),
        updatedAt: asTrimmed(raw?.updatedAt),
      });
    }
  }

  const commonActivities: CommonActivityItem[] = [];
  if (hasActivitiesArr) {
    for (const raw of obj.commonActivities as Record<string, unknown>[]) {
      const fileId = asTrimmed(raw?.fileId);
      if (!fileId) continue;
      const name = asTrimmed(raw?.name);
      const rawClasses = Array.isArray(raw?.classes)
        ? raw.classes.map((c) => Number(c)).filter((n) => Number.isInteger(n) && n >= 1 && n <= 5)
        : deriveClassesFromFilename(name);
      const title = cleanDisplayActivityTitle(asTrimmed(raw?.title), name);
      commonActivities.push({
        fileId,
        name,
        title: title || 'ਗਤੀਵਿਧੀ ਪੈਨਲ',
        classes: rawClasses,
        updatedAt: asTrimmed(raw?.updatedAt),
      });
    }
  }

  return {
    lessons,
    commonActivities,
    updatedAt: asTrimmed(obj.updatedAt) || asTrimmed(obj.scannedAt) || now,
    supported: true,
  };
}

/**
 * Automatically maps verified live ?action=listPanels lesson items onto existing
 * lesson rows strictly by classNum + subjectId + lessonNo (C/E/M/A -> 4 buttons),
 * and appends any live panel lessons not yet present in rows.
 */
export function attachPanelsToLessonRows(
  rows: LessonIndexRow[],
  panelLessons: ListPanelsLessonItem[]
): LessonIndexRow[] {
  const enriched: LessonIndexRow[] = rows.map((row) => ({
    ...row,
    lessonNo: row.lessonNo ?? extractLessonNumber(row.lessonTitle),
    panelChapterFileId: row.panelChapterFileId || extractDriveFileId(row.htmlChapterUrl) || undefined,
    panelExerciseFileId: row.panelExerciseFileId || extractDriveFileId(row.htmlExerciseUrl) || undefined,
    panelMcqFileId: row.panelMcqFileId || extractDriveFileId(row.htmlMcqUrl) || undefined,
    panelActivityFileId: row.panelActivityFileId || extractDriveFileId(row.htmlActivityUrl) || undefined,
  }));

  if (panelLessons.length === 0) return enriched;

  const byKey = new Map<string, LessonIndexRow>();
  for (const row of enriched) {
    if (typeof row.classNumber === 'number' && row.lessonNo) {
      const key = `${row.classNumber}|${row.subjectId}|${row.lessonNo}`;
      if (!byKey.has(key)) byKey.set(key, row);
    }
  }

  for (const item of panelLessons) {
    const key = `${item.classNum}|${item.subjectId}|${item.lessonNo}`;
    let target = byKey.get(key);
    if (!target) {
      target = {
        srNo: enriched.length + 1,
        classLabel: item.classLabel,
        classNumber: item.classNum,
        subjectRaw: item.subject,
        subjectId: item.subjectId,
        lessonNo: item.lessonNo,
        lessonTitle: `ਪਾਠ ${item.lessonNo}`,
        author: '',
        pageNo: '',
        ytChapterUrl: '',
        ytExerciseUrl: '',
        htmlChapterUrl: '',
        htmlExerciseUrl: '',
        htmlActivityUrl: '',
        status: 'LIVE',
        source: 'panels',
      };
      enriched.push(target);
      byKey.set(key, target);
    }
    if (item.typeCode === 'C') target.panelChapterFileId = item.fileId;
    if (item.typeCode === 'E') target.panelExerciseFileId = item.fileId;
    if (item.typeCode === 'M') target.panelMcqFileId = item.fileId;
    if (item.typeCode === 'A') target.panelActivityFileId = item.fileId;
  }

  return enriched.map((row, idx) => ({ ...row, srNo: idx + 1 }));
}

export async function fetchPanelsCatalog(
  baseUrl: string,
  forceRefresh = false,
  timeoutMs = 10000
): Promise<PanelCatalog> {
  const now = new Date().toISOString();
  if (!isValidHttpsUrl(baseUrl)) {
    return { lessons: [], commonActivities: [], updatedAt: now, supported: false, error: 'INVALID_URL' };
  }
  const clean = baseUrl.trim();
  const sep = clean.includes('?') ? '&' : '?';
  const url = `${clean}${sep}action=listPanels${forceRefresh ? '&refresh=1' : ''}`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    if (!res.ok) {
      return { lessons: [], commonActivities: [], updatedAt: now, supported: false, error: `HTTP_${res.status}` };
    }
    const json: unknown = await res.json();
    return parseListPanelsResponse(json);
  } catch (err) {
    return {
      lessons: [],
      commonActivities: [],
      updatedAt: now,
      supported: false,
      error: err instanceof Error ? err.message : 'NETWORK_ERROR',
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export async function fetchPanelHtml(
  baseUrl: string,
  fileId: string,
  timeoutMs = 15000
): Promise<{ ok: true; html: string; name?: string } | { ok: false; error: string }> {
  const id = fileId.trim();
  if (!id) {
    return { ok: false, error: 'ਪੈਨਲ ਆਈਡੀ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।' };
  }
  const cached = panelHtmlCache.get(id);
  if (cached) {
    return { ok: true, html: cached };
  }
  if (!isValidHttpsUrl(baseUrl)) {
    return { ok: false, error: 'ਸਰਵਰ ਲਿੰਕ ਸਹੀ ਨਹੀਂ ਹੈ।' };
  }
  const clean = baseUrl.trim();
  const sep = clean.includes('?') ? '&' : '?';
  const url = `${clean}${sep}action=getHtml&fileId=${encodeURIComponent(id)}`;
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { method: 'GET', signal: controller.signal });
    if (!res.ok) {
      return { ok: false, error: 'ਪੈਨਲ ਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।' };
    }
    const json = (await res.json()) as { ok?: boolean; html?: unknown; name?: unknown };
    if (json?.ok === true && typeof json.html === 'string' && json.html.trim().length > 0) {
      panelHtmlCache.set(id, json.html);
      return {
        ok: true,
        html: json.html,
        name: asTrimmed(json.name) || undefined,
      };
    }
    return {
      ok: false,
      error: 'ਇਹ ਪੈਨਲ ਅਜੇ ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ ਕੁਝ ਦੇਰ ਬਾਅਦ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    };
  } catch {
    return {
      ok: false,
      error: 'ਇੰਟਰਨੈੱਟ ਕਨੈਕਸ਼ਨ ਜਾਂਚ ਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
    };
  } finally {
    window.clearTimeout(timer);
  }
}
