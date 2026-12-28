import { AiInstructionItem, ReminderItem, VideoItem } from '../types/app';

const BASE_PREFIX =
  (typeof import.meta !== 'undefined' &&
    (import.meta as { env?: { BASE_URL?: string } }).env?.BASE_URL) ||
  '/';
const assetUrl = (file: string): string =>
  `${BASE_PREFIX.endsWith('/') ? BASE_PREFIX : `${BASE_PREFIX}/`}src/assets/images/${file}`;

export const HERO_BANNER_IMAGE = assetUrl('hero_punjab_classroom_1798441148479.jpg');

export const LOCAL_THUMBNAIL_BY_CODE: Record<string, string> = {
  '5P1C': assetUrl('thumb_punjabi_poetry_1798441148694.jpg'),
  '5P1E': assetUrl('thumb_punjabi_exercise_1798442491180.jpg'),
  '5P4C': assetUrl('thumb_shaheed_udham_1798441147745.jpg'),
  '1M1S': assetUrl('thumb_maths_counting_1798442491624.jpg'),
  '1P1C': assetUrl('hero_punjab_classroom_1798441148479.jpg'),
  'UDISE-01': assetUrl('thumb_udise_guide_1798441145356.jpg'),
  'ASM-01': assetUrl('thumb_school_assembly_1798441147182.jpg'),
};

export function resolveFallbackThumbnail(video: VideoItem): string {
  if (video.thumbnailUrl) return video.thumbnailUrl;
  const code = video.codeId.toUpperCase();
  if (LOCAL_THUMBNAIL_BY_CODE[code]) return LOCAL_THUMBNAIL_BY_CODE[code];
  if (video.category.includes('UDISE') || video.classNumber === 'teachers') {
    return assetUrl('thumb_udise_guide_1798441145356.jpg');
  }
  if (video.category.includes('ਸਭਾ') || video.classNumber === 'all') {
    return assetUrl('thumb_school_assembly_1798441147182.jpg');
  }
  if (video.subjectId === 'maths') {
    return assetUrl('thumb_maths_counting_1798442491624.jpg');
  }
  if (video.category.includes('ਅਭਿਆਸ')) {
    return assetUrl('thumb_punjabi_exercise_1798442491180.jpg');
  }
  if (video.subjectId === 'punjabi') {
    return assetUrl('thumb_punjabi_poetry_1798441148694.jpg');
  }
  return HERO_BANNER_IMAGE;
}

/**
 * Sample/placeholder fallback records removed in V2.6 (Tree Method cleanup).
 * All public & admin data comes exclusively from live API_BASE sheets.
 */
export const SAMPLE_RAW_VIDEOS: Record<string, unknown>[] = [];

export const SAMPLE_REMINDERS: ReminderItem[] = [];

export const SAMPLE_AI_INSTRUCTIONS: AiInstructionItem[] = [];
