import { CurriculumLesson, Lang, ReminderItem, SubjectId, VideoItem } from '../types/app';

export interface VideoFilterState {
  search: string;
  classFilter: string; // 'all' | '1' | '2' | '3' | '4' | '5' | 'teachers' | 'general'
  subjectFilter: string; // 'all' | SubjectId | 'general'
  categoryFilter: string; // 'all' | category string
  formatFilter: 'all' | 'long' | 'short';
}

const SUBJECT_SYNONYMS: Record<SubjectId | 'general', string[]> = {
  punjabi: ['punjabi', 'ਪੰਜਾਬੀ', 'पंजाबी', 'poem', 'ਕਵਿਤਾ', 'कविता'],
  maths: ['math', 'maths', 'ਗਣਿਤ', 'गणित', 'counting', 'ਗਿਣਤੀ', 'गिनती', 'number'],
  english: ['english', 'ਅੰਗਰੇਜ਼ੀ', 'अंग्रेज़ी', 'verb', 'family'],
  evs: ['evs', 'environment', 'ਵਾਤਾਵਰਨ', 'पर्यावरण', 'tree', 'ਰੁੱਖ', 'crop', 'ਖੇਤੀ'],
  hindi: ['hindi', 'ਹਿੰਦੀ', 'हिन्दी', 'हिंदी', 'honesty', 'ਈਮਾਨਦਾਰੀ'],
  general: ['general', 'ਜਨਰਲ', 'सामान्य', 'udise', 'assembly', 'ਸਵੇਰ ਦੀ ਸਭਾ'],
};

const CLASS_SYNONYMS: Record<number, string[]> = {
  1: ['1', 'class 1', 'ਪਹਿਲੀ', 'ਜਮਾਤ 1', 'पहली', 'कक्षा 1'],
  2: ['2', 'class 2', 'ਦੂਜੀ', 'ਜਮਾਤ 2', 'दूसरी', 'कक्षा 2'],
  3: ['3', 'class 3', 'ਤੀਜੀ', 'ਜਮਾਤ 3', 'तीसरी', 'कक्षा 3'],
  4: ['4', 'class 4', 'ਚੌਥੀ', 'ਜਮਾਤ 4', 'चौथी', 'कक्षा 4'],
  5: ['5', 'class 5', 'ਪੰਜਵੀਂ', 'ਜਮਾਤ 5', 'पाँचवीं', 'पांचवीं', 'कक्षा 5'],
};

function expandMultilingualTerms(query: string): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const terms = new Set<string>([q]);

  for (const [sub, words] of Object.entries(SUBJECT_SYNONYMS)) {
    if (words.some((w) => q.includes(w.toLowerCase()) || w.toLowerCase().includes(q))) {
      terms.add(sub);
      words.forEach((w) => terms.add(w.toLowerCase()));
    }
  }

  for (const [cls, words] of Object.entries(CLASS_SYNONYMS)) {
    if (words.some((w) => w.length > 1 && q.includes(w.toLowerCase()))) {
      terms.add(`class ${cls}`);
      words.forEach((w) => terms.add(w.toLowerCase()));
    }
  }

  return Array.from(terms);
}

export function filterVideos(videos: VideoItem[], filters: VideoFilterState): VideoItem[] {
  const queryTerms = expandMultilingualTerms(filters.search);

  return videos.filter((video) => {
    if (filters.formatFilter !== 'all' && video.format !== filters.formatFilter) {
      return false;
    }

    if (filters.classFilter !== 'all') {
      if (filters.classFilter === 'general') {
        if (video.classNumber !== 'all') return false;
      } else if (filters.classFilter === 'teachers') {
        if (video.classNumber !== 'teachers') return false;
      } else if (String(video.classNumber) !== filters.classFilter) {
        return false;
      }
    }

    if (filters.subjectFilter !== 'all' && video.subjectId !== filters.subjectFilter) {
      return false;
    }

    if (filters.categoryFilter !== 'all' && video.category !== filters.categoryFilter) {
      return false;
    }

    if (queryTerms.length > 0) {
      const classSyn =
        typeof video.classNumber === 'number' ? CLASS_SYNONYMS[video.classNumber].join(' ') : '';
      const subSyn = SUBJECT_SYNONYMS[video.subjectId]?.join(' ') || '';
      const haystack = [
        video.classLabel,
        video.subjectRaw,
        video.category,
        video.lessonTitle,
        video.ytTitle,
        video.ytDescription,
        video.hashtags,
        classSyn,
        subSyn,
      ]
        .join(' ')
        .toLowerCase();

      if (!queryTerms.some((term) => haystack.includes(term))) {
        return false;
      }
    }

    return true;
  });
}

export function filterLessons(
  lessons: CurriculumLesson[],
  query: string,
  classFilter: number | 'all' = 'all',
  subjectFilter: SubjectId | 'all' = 'all'
): CurriculumLesson[] {
  const queryTerms = expandMultilingualTerms(query);
  return lessons.filter((lesson) => {
    if (classFilter !== 'all' && lesson.classNumber !== classFilter) return false;
    if (subjectFilter !== 'all' && lesson.subjectId !== subjectFilter) return false;
    if (queryTerms.length > 0) {
      const haystack = [
        lesson.subjectId,
        CLASS_SYNONYMS[lesson.classNumber].join(' '),
        SUBJECT_SYNONYMS[lesson.subjectId].join(' '),
        lesson.title.pa,
        lesson.title.hi,
        lesson.title.en,
        lesson.summary.pa,
        lesson.summary.hi,
        lesson.summary.en,
      ]
        .join(' ')
        .toLowerCase();
      if (!queryTerms.some((term) => haystack.includes(term))) return false;
    }
    return true;
  });
}

export function filterReminders(reminders: ReminderItem[], priority: string): ReminderItem[] {
  if (priority === 'all') return reminders;
  return reminders.filter((r) => r.priority === priority);
}

export function buildWhatsappShareUrl(video: VideoItem): string {
  const lines = [
    'ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ',
    video.whatsappMsg || video.lessonTitle,
    video.youtubeUrl ? video.youtubeUrl : `(${video.classLabel} · ${video.subjectRaw})`,
  ].filter(Boolean);
  return `https://wa.me/?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildQrPayload(video: VideoItem, lang: Lang): string {
  if (video.youtubeUrl) return video.youtubeUrl;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://psebprimaryhub.in';
  return `${origin}/?lang=${lang}&item=${encodeURIComponent(video.lessonTitle)}`;
}

export function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
