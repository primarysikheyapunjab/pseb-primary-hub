export type Lang = 'pa' | 'hi' | 'en';

export type TabId = 'home' | 'classes' | 'classroom' | 'videos' | 'admin';

export type ThemeId =
  | 'bento-minimal'
  | 'aurora-glass'
  | 'tactile-learning'
  | 'notion-doc'
  | 'neo-swiss'
  | 'dark-carbon'
  | 'warm-sand';

export type SubjectId = 'punjabi' | 'maths' | 'english' | 'evs' | 'hindi';

export type ClassNumber = 1 | 2 | 3 | 4 | 5;

export interface LocalizedText {
  pa: string;
  hi: string;
  en: string;
}

export interface ThemeDefinition {
  id: ThemeId;
  isDark: boolean;
  name: LocalizedText;
  description: LocalizedText;
  swatches: [string, string, string, string];
  vars: Record<string, string>;
}

export interface DashboardMetric {
  id: string;
  key: 'total' | 'long' | 'shorts' | 'live' | 'pendingLinks' | 'pendingThumbs' | 'reminders' | 'highPriority' | 'custom';
  label: string;
  value: number;
  note: string;
}

export interface VideoItem {
  codeId: string;
  classLabel: string;
  classNumber: ClassNumber | 'teachers' | 'all';
  subjectRaw: string;
  subjectId: SubjectId | 'general';
  category: string;
  lessonTitle: string;
  format: 'long' | 'short';
  formatLabel: string;
  youtubeUrl: string;
  videoId: string;
  thumbnailUrl: string;
  embedUrl: string;
  thumbnailStatus: string;
  ytTitle: string;
  ytDescription: string;
  hashtags: string;
  whatsappMsg: string;
  websiteStatus: string;
  sourceType: string;
  publishedAt?: string;
}

export interface ReminderItem {
  remId: string;
  categoryBranch: string;
  priority: 'HIGHLY IMPORTANT' | 'HIGHLY PENDING' | 'PENDING' | 'FUTURE' | string;
  taskTitle: string;
  currentStatus: string;
  nextAction: string;
  linkedRef: string;
}

export interface AiInstructionItem {
  date: string;
  appName: string;
  version: string;
  instructionPrompt: string;
  status: string;
}

export interface DropdownLists {
  classes: string[];
  subjects: string[];
  videoCategories: string[];
  formats: string[];
  websiteStatus: string[];
  sourceTypes: string[];
  reminderCategories: string[];
  priorities: string[];
}

export interface LessonIndexRow {
  srNo: number;
  classLabel: string;
  classNumber: ClassNumber | 'teachers' | 'all';
  subjectRaw: string;
  subjectCode?: string;
  subjectId: SubjectId | 'general';
  lessonNo?: number | null;
  lessonTitle: string;
  author: string;
  pageNo: string;
  ytChapterUrl: string;
  ytExerciseUrl: string;
  htmlChapterUrl: string;
  htmlExerciseUrl: string;
  htmlMcqUrl?: string;
  htmlActivityUrl: string;
  panelChapterFileId?: string;
  panelExerciseFileId?: string;
  panelMcqFileId?: string;
  panelActivityFileId?: string;
  status: string;
  source: 'lesson_index' | 'video_hub' | 'panels';
}

export interface LessonQA {
  id: string;
  question: LocalizedText;
  answer: LocalizedText;
  hint?: LocalizedText;
}

export interface CurriculumLesson {
  id: string;
  codeId: string;
  classNumber: ClassNumber;
  subjectId: SubjectId;
  chapterNumber: number;
  title: LocalizedText;
  summary: LocalizedText;
  readingPassage: LocalizedText;
  keyPoints: LocalizedText[];
  qaList: LessonQA[];
  linkedVideoCode?: string;
  isTool?: boolean;
  boardCards?: { primary: LocalizedText; secondary?: LocalizedText; badge?: string }[];
}

export interface SectionVisibility {
  heroBanner: boolean;
  quickClasses: boolean;
  dashboardMetrics: boolean;
  latestVideos: boolean;
  remindersPreview: boolean;
}

export type SocialPlatform =
  | 'website'
  | 'youtube'
  | 'whatsapp-channel'
  | 'whatsapp-group-1'
  | 'whatsapp-group-2'
  | 'facebook'
  | 'instagram';

export interface SocialLinkItem {
  id: SocialPlatform;
  label: LocalizedText;
  url: string;
  handle: string;
}

export interface AppSettings {
  apiBaseUrl: string;
  themeId: ThemeId;
  lang: Lang;
  sections: SectionVisibility;
  socialLinks: SocialLinkItem[];
}

export interface SheetBundle {
  dashboard: DashboardMetric[];
  videos: VideoItem[];
  publicVideos: VideoItem[];
  reminders: ReminderItem[];
  aiInstructions: AiInstructionItem[];
  dropdownLists: DropdownLists;
  lessonIndex: LessonIndexRow[];
  lessonIndexSource: '08_Lesson_Index' | '02_Master_Video_Hub' | 'empty';
  panelsSupported?: boolean;
  sheetsError?: string;
  updatedAt: string;
  source: 'live' | 'fallback';
  youtubeFeedSource?: 'youtube-rss' | 'rss2json' | 'empty';
  error?: string;
}

export interface ApiTestResult {
  ok: boolean;
  latencyMs: number;
  counts?: {
    dashboard: number;
    videos: number;
    reminders: number;
    dropdownLists: number;
    lessonIndex: number;
    aiInstructions: number;
  };
  error?: string;
}
