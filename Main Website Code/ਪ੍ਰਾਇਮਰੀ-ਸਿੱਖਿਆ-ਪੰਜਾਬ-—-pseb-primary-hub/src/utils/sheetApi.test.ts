import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_API_BASE,
  DEFAULT_DROPDOWN_LISTS,
  buildBuildLogPayload,
  buildDashboardMetrics,
  deriveLessonIndexFromVideos,
  extractYouTubeId,
  formatPlainTextNumber,
  getLatestPendingInstruction,
  isValidHttpsUrl,
  normalizeClass,
  normalizeSubject,
  parseAiInstructions,
  parseDropdownLists,
  parseLessonIndex,
  parseLessonNo,
  parseReminders,
  parseVideos,
  partitionAiInstructions,
} from './sheetApi';
import { buildWhatsappShareUrl, filterLessons, filterVideos, formatTimer } from './filters';
import type { CurriculumLesson } from '../types/app';
import {
  attachPanelsToLessonRows,
  cleanDisplayActivityTitle,
  clearPanelHtmlCache,
  extractDriveFileId,
  extractLessonNumber,
  formatClassFitBadge,
  getCachedPanelHtml,
  isGoogleDriveViewUrl,
  parseListPanelsResponse,
} from './htmlPanel';
import {
  getAllowedSubjectsForClass,
  getMatchingCommonActivities,
  inferCommonActivitySubject,
  isSubjectAllowedForClass,
} from './classSubjects';
import {
  APP_BUILD_STATUS,
  APP_BUILD_SUMMARY,
  APP_BUILD_VERSION,
  formatChangelogReport,
} from '../data/changelog';
import { THEMES, getThemeById } from '../config/themes';
import {
  formatPublishedDate,
  isRealPublishedVideo,
  mergePublicLiveVideos,
  parseRss2JsonPayload,
  parseYouTubeAtomXml,
} from './youtubeFeed';
import {
  ADMIN_DENIED_MESSAGE,
  DEFAULT_VISIBILITY_CONFIG,
  NEUTRAL_LOGIN_FAILED_MESSAGE,
  getPublicSocialLinks,
  getPublicVideos,
  identifierToAccessDocId,
  isAllowlistedAdminEmail,
  normalizeAccessEntryIdentifier,
  normalizeEmailIdentifier,
  normalizePhoneE164,
  sanitizeVisibilityConfig,
  setLoginMethodVisibility,
  shouldSendSecurityAlert,
  toggleIdInList,
} from './adminAuth';
import { DEFAULT_SOCIAL_LINKS } from './storage';

test('isValidHttpsUrl accepts https and rejects unsafe schemes', () => {
  assert.equal(isValidHttpsUrl('https://script.google.com/macros/s/abc/exec'), true);
  assert.equal(isValidHttpsUrl('http://example.com'), false);
  assert.equal(isValidHttpsUrl('javascript:alert(1)'), false);
  assert.equal(isValidHttpsUrl('not-a-url'), false);
});

test('extractYouTubeId handles watch, short, embed, and youtu.be URLs', () => {
  assert.equal(extractYouTubeId('https://www.youtube.com/watch?v=dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtu.be/dQw4w9WgXcQ?t=5'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://youtube.com/shorts/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId('https://www.youtube.com/embed/dQw4w9WgXcQ'), 'dQw4w9WgXcQ');
  assert.equal(extractYouTubeId(''), '');
});

test('normalizeClass and normalizeSubject parse Punjabi and English labels', () => {
  assert.equal(normalizeClass('Class 5'), 5);
  assert.equal(normalizeClass('Class 1'), 1);
  assert.equal(normalizeClass('Teachers'), 'teachers');
  assert.equal(normalizeClass('All/General'), 'all');
  assert.equal(normalizeSubject('ਪੰਜਾਬੀ'), 'punjabi');
  assert.equal(normalizeSubject('ਗਣਿਤ'), 'maths');
  assert.equal(normalizeSubject('EVS'), 'evs');
  assert.equal(normalizeSubject('ਜਨਰਲ'), 'general');
});

test('parseVideos correctly distinguishes Long 16:9 and Short 9:16 rows', () => {
  const rows = [
    {
      Code_ID: '5P1C',
      Class: 'Class 5',
      Subject: 'ਪੰਜਾਬੀ',
      Category: 'ਪਾਠ',
      Lesson_No_Title: 'ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ',
      Format: 'Long Video 16:9',
      YouTube_URL: '',
      Website_Status: 'PENDING_LINK',
    },
    {
      Code_ID: '1M1S',
      Class: 'Class 1',
      Subject: 'ਗਣਿਤ',
      Category: 'YouTube Short',
      Lesson_No_Title: 'ਗਿਣਤੀ 1 ਤੋਂ 20',
      Format: 'Short 9:16',
      YouTube_URL: 'https://youtube.com/shorts/dQw4w9WgXcQ',
      Website_Status: 'LIVE',
    },
  ];
  const videos = parseVideos(rows);
  assert.equal(videos.length, 2);
  assert.equal(videos[0].format, 'long');
  assert.equal(videos[0].youtubeUrl, '');
  assert.equal(videos[1].format, 'short');
  assert.equal(videos[1].videoId, 'dQw4w9WgXcQ');
});

test('buildDashboardMetrics calculates accurate dynamic counts', () => {
  const videos = parseVideos([
    { Code_ID: '1', Class: 'Class 5', Subject: 'ਪੰਜਾਬੀ', Lesson_No_Title: 'A', Format: 'Long Video 16:9' },
    { Code_ID: '2', Class: 'Class 1', Subject: 'ਗਣਿਤ', Lesson_No_Title: 'B', Format: 'Short 9:16', YouTube_URL: 'https://youtu.be/dQw4w9WgXcQ', Website_Status: 'LIVE' },
  ]);
  const reminders = parseReminders([
    { Rem_ID: 'R1', Priority: 'HIGHLY IMPORTANT', Task_Title: 'Task 1' },
    { Rem_ID: 'R2', Priority: 'PENDING', Task_Title: 'Task 2' },
  ]);
  const metrics = buildDashboardMetrics([], videos, reminders);
  assert.equal(metrics.find((m) => m.key === 'total')?.value, 2);
  assert.equal(metrics.find((m) => m.key === 'long')?.value, 1);
  assert.equal(metrics.find((m) => m.key === 'shorts')?.value, 1);
  assert.equal(metrics.find((m) => m.key === 'live')?.value, 1);
  assert.equal(metrics.find((m) => m.key === 'pendingLinks')?.value, 1);
  assert.equal(metrics.find((m) => m.key === 'highPriority')?.value, 1);
});

test('filterVideos and filterLessons support multilingual keyword search', () => {
  const videos = parseVideos([
    { Code_ID: '5P1C', Class: 'Class 5', Subject: 'ਪੰਜਾਬੀ', Category: 'ਪਾਠ', Lesson_No_Title: 'ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ', Format: 'Long Video 16:9' },
    { Code_ID: '1M1S', Class: 'Class 1', Subject: 'ਗਣਿਤ', Category: 'YouTube Short', Lesson_No_Title: 'ਗਿਣਤੀ 1 ਤੋਂ 20', Format: 'Short 9:16' },
  ]);
  const shorts = filterVideos(videos, { search: 'math', classFilter: 'all', subjectFilter: 'all', categoryFilter: 'all', formatFilter: 'all' });
  assert.equal(shorts.length, 1);
  assert.equal(shorts[0].codeId, '1M1S');

  const fixtureLessons: CurriculumLesson[] = [
    {
      id: 't1',
      codeId: '5P1C',
      classNumber: 5,
      subjectId: 'punjabi',
      chapterNumber: 1,
      title: { pa: 'ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ', hi: 'मेरा हिंदुस्तान', en: 'Mera Hindustan' },
      summary: { pa: 'ਕਵਿਤਾ', hi: 'कविता', en: 'Poem' },
      readingPassage: { pa: '', hi: '', en: '' },
      keyPoints: [],
      qaList: [],
    },
    {
      id: 't2',
      codeId: '1M1C',
      classNumber: 1,
      subjectId: 'maths',
      chapterNumber: 1,
      title: { pa: 'ਗਿਣਤੀ', hi: 'गिनती', en: 'Counting' },
      summary: { pa: 'ਗਣਿਤ', hi: 'गणित', en: 'Maths' },
      readingPassage: { pa: '', hi: '', en: '' },
      keyPoints: [],
      qaList: [],
    },
  ];
  const class5 = filterLessons(fixtureLessons, 'ਪੰਜਾਬੀ', 5, 'punjabi');
  assert.equal(class5.length, 1);
  assert.equal(class5[0].classNumber, 5);

  const hindiQuery = filterLessons(fixtureLessons, 'गणित');
  assert.equal(hindiQuery.some((l) => l.subjectId === 'maths'), true);
});

test('buildWhatsappShareUrl, formatTimer, and theme registry behave reliably', () => {
  const video = parseVideos([{ Code_ID: '5P1C', Class: 'Class 5', Subject: 'ਪੰਜਾਬੀ', Lesson_No_Title: 'Test' }])[0];
  assert.match(buildWhatsappShareUrl(video), /^https:\/\/wa\.me\/\?text=/);
  assert.equal(formatTimer(125), '02:05');
  assert.equal(THEMES.length, 7);
  assert.equal(getThemeById('dark-carbon').isDark, true);
  assert.equal(getThemeById('missing-id').id, 'bento-minimal');
});

test('parseAiInstructions and getLatestPendingInstruction filter app name and pick newest PENDING row', () => {
  const rows = [
    {
      Date: '2026-12-27T08:00:00.000Z',
      App_Name: 'ਨਵਾਂ ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ (New Hybrid Hub)',
      Version: 'V1',
      Instruction_Prompt: 'Old prompt',
      Status: 'PENDING',
    },
    {
      Date: '2026-12-28T08:00:00.000Z',
      App_Name: 'ਨਵਾਂ ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ (New Hybrid Hub)',
      Version: 'V2',
      Instruction_Prompt: 'Newest V2 prompt',
      Status: 'PENDING',
    },
    {
      Date: '2026-12-29T08:00:00.000Z',
      App_Name: 'BoliVoice',
      Version: 'FIX-1',
      Instruction_Prompt: 'Other app prompt',
      Status: 'PENDING',
    },
  ];
  const parsed = parseAiInstructions(rows);
  const latest = getLatestPendingInstruction(parsed);
  assert.equal(latest?.version, 'V2');
  assert.equal(latest?.instructionPrompt, 'Newest V2 prompt');
});

test('parseYouTubeAtomXml and parseRss2JsonPayload parse real video entries safely', () => {
  const xml = `
    <feed>
      <entry>
        <yt:videoId>su9akburP3E</yt:videoId>
        <title>ਸਵੇਰ ਦੀ ਸਭਾ 03 ਸਤੰਬਰ 2026 | Morning Assembly</title>
        <link rel="alternate" href="https://www.youtube.com/watch?v=su9akburP3E"/>
        <published>2026-09-02T13:04:52+00:00</published>
        <media:thumbnail url="https://i4.ytimg.com/vi/su9akburP3E/hqdefault.jpg"/>
      </entry>
    </feed>
  `;
  const fromXml = parseYouTubeAtomXml(xml);
  assert.equal(fromXml.length, 1);
  assert.equal(fromXml[0].videoId, 'su9akburP3E');
  assert.equal(fromXml[0].websiteStatus, 'LIVE');

  const fromJson = parseRss2JsonPayload({
    status: 'ok',
    items: [
      {
        title: 'Test Assembly Video',
        pubDate: '2026-09-01 11:19:38',
        link: 'https://www.youtube.com/watch?v=jxz7beSUWWw',
        guid: 'yt:video:jxz7beSUWWw',
        thumbnail: 'https://i3.ytimg.com/vi/jxz7beSUWWw/hqdefault.jpg',
      },
      {
        title: 'Unsafe Link Ignored',
        link: 'javascript:alert(1)',
        guid: 'bad-id',
      },
    ],
  });
  assert.equal(fromJson.length, 1);
  assert.equal(fromJson[0].videoId, 'jxz7beSUWWw');
});

test('isRealPublishedVideo and mergePublicLiveVideos hide PENDING_LINK and DRAFT rows', () => {
  const sheetRows = parseVideos([
    {
      Code_ID: '5P1C',
      Lesson_No_Title: 'Draft Video',
      YouTube_URL: '',
      Website_Status: 'PENDING_LINK',
    },
    {
      Code_ID: '5P2C',
      Lesson_No_Title: 'Draft With Link',
      YouTube_URL: 'https://www.youtube.com/watch?v=abcdefghijk',
      Website_Status: 'DRAFT',
    },
    {
      Code_ID: '5P3C',
      Lesson_No_Title: 'Real Live Sheet Video',
      YouTube_URL: 'https://www.youtube.com/watch?v=jxz7beSUWWw',
      Website_Status: 'LIVE',
    },
  ]);

  assert.equal(isRealPublishedVideo(sheetRows[0]), false);
  assert.equal(isRealPublishedVideo(sheetRows[1]), false);
  assert.equal(isRealPublishedVideo(sheetRows[2]), true);

  const ytRows = parseRss2JsonPayload({
    status: 'ok',
    items: [
      {
        title: 'Latest Upload',
        pubDate: '2026-09-02 13:04:52',
        link: 'https://www.youtube.com/watch?v=su9akburP3E',
        guid: 'yt:video:su9akburP3E',
        thumbnail: 'https://i4.ytimg.com/vi/su9akburP3E/hqdefault.jpg',
      },
    ],
  });

  const merged = mergePublicLiveVideos(ytRows, sheetRows);
  assert.equal(merged.length, 2);
  assert.equal(merged[0].videoId, 'su9akburP3E');
  assert.equal(merged[1].videoId, 'jxz7beSUWWw');
  assert.equal(formatPublishedDate('2026-09-02T13:04:52.000Z', 'pa'), '02 ਸਤੰਬਰ 2026');
  assert.equal(formatPublishedDate('2026-09-02T13:04:52.000Z', 'hi'), '02 सितंबर 2026');
  assert.equal(formatPublishedDate('2026-09-02T13:04:52.000Z', 'en'), '02 Sep 2026');
});

test('partitionAiInstructions, buildBuildLogPayload, and formatChangelogReport handle V1.5 two-way AI Sync', () => {
  const rows = parseAiInstructions([
    {
      Date: '2026-12-27T08:00:00.000Z',
      App_Name: 'ਨਵਾਂ ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ (New Hybrid Hub)',
      Version: 'V1.2',
      Instruction_Prompt: 'Completed prompt',
      Status: 'DONE',
    },
    {
      Date: '2026-12-28T08:00:00.000Z',
      App_Name: 'ਨਵਾਂ ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ (New Hybrid Hub)',
      Version: 'V1.6',
      Instruction_Prompt: 'Upcoming prompt',
      Status: 'PENDING',
    },
    {
      Date: '2026-12-28T09:00:00.000Z',
      App_Name: 'OtherApp',
      Version: 'V9',
      Instruction_Prompt: 'Should be excluded',
      Status: 'PENDING',
    },
  ]);

  const { completed, pending } = partitionAiInstructions(rows);
  assert.equal(completed.length, 1);
  assert.equal(completed[0].version, 'V1.2');
  assert.equal(pending.length, 1);
  assert.equal(pending[0].version, 'V1.6');

  const payload = buildBuildLogPayload({
    version: APP_BUILD_VERSION,
    status: APP_BUILD_STATUS,
    summary: APP_BUILD_SUMMARY,
  });
  assert.equal(payload.sheet, '06_Build_Log');
  assert.equal(payload.source, 'New Hybrid Hub');
  assert.equal(payload.version, 'V2.9.2');
  assert.equal(
    DEFAULT_API_BASE,
    'https://script.google.com/macros/s/AKfycbzsIubb45OZRF5w1tMUAhWz-AWNXRLabW6GyqN4GfaTSNwiCre5RzNO8G3Wtdx7EF50/exec'
  );
  assert.equal(typeof payload.date, 'string');
  assert.equal(payload.date.length > 10, true);
  assert.equal(payload.summary.includes('DONE:'), true);
  assert.equal(payload.summary.includes('FIXED:'), true);
  assert.equal(payload.summary.includes('UNFIXED:'), true);
  assert.equal(payload.summary.includes('PENDING:'), true);
  assert.equal(payload.summary.length <= 240, true);
  assert.equal(payload.summary.toUpperCase() === 'N/A', false);
  assert.throws(() =>
    buildBuildLogPayload({ version: 'V2.9.2', status: 'LIVE', summary: 'N/A' })
  );
  assert.throws(() =>
    buildBuildLogPayload({ version: 'V2.9.2', status: 'LIVE', summary: '   ' })
  );

  const report = formatChangelogReport({
    sheetCompleted: [{ version: 'V1.2', status: 'DONE', prompt: 'Done item', date: '2026-12-27' }],
    pendingItems: [{ label: 'Instagram', detail: 'URL Pending' }],
  });
  assert.match(report, /V2\.9\.2/);
  assert.match(report, /Done item/);
  assert.match(report, /Instagram: URL Pending/);
});

test('strict Class -> Subject mapping and Common Activities matching work cleanly', () => {
  assert.deepEqual(getAllowedSubjectsForClass(1), ['punjabi', 'maths', 'english']);
  assert.deepEqual(getAllowedSubjectsForClass(2), ['punjabi', 'maths', 'english']);
  assert.deepEqual(getAllowedSubjectsForClass(3), ['punjabi', 'maths', 'english', 'evs']);
  assert.deepEqual(getAllowedSubjectsForClass(4), ['punjabi', 'maths', 'english', 'evs', 'hindi']);
  assert.deepEqual(getAllowedSubjectsForClass(5), ['punjabi', 'maths', 'english', 'evs', 'hindi']);
  assert.equal(isSubjectAllowedForClass(1, 'evs'), false);
  assert.equal(isSubjectAllowedForClass(2, 'hindi'), false);
  assert.equal(isSubjectAllowedForClass(3, 'hindi'), false);
  assert.equal(isSubjectAllowedForClass(3, 'evs'), true);
  assert.equal(isSubjectAllowedForClass(4, 'hindi'), true);
  assert.equal(isSubjectAllowedForClass('1', 'evs'), false);
  assert.equal(isSubjectAllowedForClass('all', 'hindi'), true);

  const counting = {
    fileId: '18ie5-EsAMKX9Q0hurri4rtOAkSk8dV2K',
    name: 'C123_M_Counting_1_to_20_Interactive_Panel.html',
    title: 'Counting 1 to 20',
    classes: [1, 2, 3],
    updatedAt: '',
  };
  assert.equal(inferCommonActivitySubject(counting), 'maths');
  assert.equal(getMatchingCommonActivities([counting], 1, 'maths').length, 1);
  assert.equal(getMatchingCommonActivities([counting], 2, 'maths').length, 1);
  assert.equal(getMatchingCommonActivities([counting], 3, 'maths').length, 1);
  assert.equal(getMatchingCommonActivities([counting], 3, 'all').length, 1);
  assert.equal(getMatchingCommonActivities([counting], 1, 'punjabi').length, 0);
  assert.equal(getMatchingCommonActivities([counting], 4, 'maths').length, 0);
  assert.equal(getMatchingCommonActivities([counting], 5, 'maths').length, 0);
});

test('parseListPanelsResponse handles V2.9 owner-bound lessonPanels & panelType schema', () => {
  const catalog = parseListPanelsResponse({
    ok: true,
    lessonPanels: [
      {
        fileId: '1jC5ipPkwA4nE737lflWz_2I7EBr3FO6W',
        name: '5P1E_Mera_Hindustan_Abhyas.html',
        classNum: 5,
        className: 'Class 5',
        subjectCode: 'P',
        lessonNo: 1,
        panelType: 'E',
        updatedAt: '2026-12-28T14:24:06.571Z',
      },
    ],
    commonActivities: [
      {
        fileId: '18ie5-EsAMKX9Q0hurri4rtOAkSk8dV2K',
        name: 'C123_M_Counting_1_to_20_Interactive_Panel.html',
        size: 4620386,
        updatedAt: '2026-12-28T14:23:43.149Z',
      },
    ],
    total: 2,
    scannedAt: '2026-12-28T16:28:02.878Z',
  });

  assert.equal(catalog.supported, true);
  assert.equal(catalog.lessons.length, 1);
  assert.equal(catalog.lessons[0].code, '5P1E');
  assert.equal(catalog.lessons[0].subjectId, 'punjabi');
  assert.equal(catalog.lessons[0].typeCode, 'E');
  assert.equal(catalog.lessons[0].typeLabel, 'ਅਭਿਆਸ');
  assert.equal(catalog.commonActivities.length, 1);
  assert.equal(catalog.commonActivities[0].title, 'Counting 1 to 20');
  assert.deepEqual(catalog.commonActivities[0].classes, [1, 2, 3]);
});

test('parseListPanelsResponse and attachPanelsToLessonRows handle V2.8 Double-Lock panels cleanly', () => {
  assert.equal(
    isGoogleDriveViewUrl('https://drive.google.com/file/d/1bGAjoijBf_O6v8ikdqTzG-B7L2lsG3ts/view'),
    true
  );
  assert.equal(isGoogleDriveViewUrl('https://example.github.io/panel.html'), false);
  assert.equal(isGoogleDriveViewUrl('javascript:alert(1)'), false);
  assert.equal(isGoogleDriveViewUrl(''), false);

  // Apps Script fallback response when action=listPanels isn't deployed yet
  const unsupported = parseListPanelsResponse({
    ok: true,
    sheet: '02_Master_Video_Hub',
    rows: [{ Code_ID: '5P1C' }],
  });
  assert.equal(unsupported.supported, false);
  assert.equal(unsupported.lessons.length, 0);
  assert.equal(unsupported.commonActivities.length, 0);

  // Valid live listPanels response
  const catalog = parseListPanelsResponse({
    ok: true,
    updatedAt: '2026-12-28T06:00:00.000Z',
    lessons: [
      {
        code: '5P1E',
        classNum: 5,
        classLabel: 'Class 5',
        subjectCode: 'P',
        subject: 'ਪੰਜਾਬੀ',
        lessonNo: 1,
        typeCode: 'E',
        typeLabel: 'ਅਭਿਆਸ',
        fileId: 'file-5p1e',
        name: '5P1E_V4_Interactive_Panel.html',
      },
      {
        code: '5P1M',
        classNum: 5,
        classLabel: 'Class 5',
        subjectCode: 'P',
        subject: 'ਪੰਜਾਬੀ',
        lessonNo: 1,
        typeCode: 'M',
        typeLabel: 'MCQ',
        fileId: 'file-5p1m',
        name: '5P1M_Interactive_Panel.html',
      },
      {
        code: '3M2A',
        classNum: 3,
        classLabel: 'Class 3',
        subjectCode: 'M',
        subject: 'ਗਣਿਤ',
        lessonNo: 2,
        typeCode: 'A',
        typeLabel: 'ਗਤੀਵਿਧੀ',
        fileId: 'file-3m2a',
        name: '3M2A_Interactive_Panel.html',
      },
      {
        code: 'BAD',
        classNum: 9,
        subject: 'ਪੰਜਾਬੀ',
        lessonNo: 1,
        typeCode: 'Z',
        fileId: 'bad-file',
      },
    ],
    commonActivities: [
      {
        fileId: 'file-count-20',
        name: 'Counting_1_to_20_Interactive_Panel.html',
        title: 'Counting_1_to_20_Interactive_Panel.html',
        classes: [1, 2, 3],
      },
    ],
  });
  assert.equal(catalog.supported, true);
  assert.equal(catalog.lessons.length, 3);
  assert.equal(catalog.commonActivities.length, 1);
  assert.equal(catalog.commonActivities[0].title, 'Counting 1 to 20');
  assert.equal(cleanDisplayActivityTitle('Shapes_Fun_Interactive_Panel_V2.html'), 'Shapes Fun');
  assert.equal(formatClassFitBadge([1, 2, 3], 'pa'), 'ਜਮਾਤ 1–3');
  assert.equal(formatClassFitBadge([1, 3, 5], 'pa'), 'ਜਮਾਤ 1, 3, 5');
  assert.equal(formatClassFitBadge([4], 'en'), 'Class 4');
  assert.equal(formatClassFitBadge([], 'pa'), 'ਸਭ ਜਮਾਤਾਂ');
  assert.equal(extractLessonNumber('ਪਾਠ 1: ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ'), 1);
  assert.equal(extractLessonNumber('Lesson 4: Fractions'), 4);
  assert.equal(extractLessonNumber('ਸਵੇਰ ਦੀ ਸਭਾ', '5P2E'), 2);

  clearPanelHtmlCache();
  assert.equal(getCachedPanelHtml('file-5p1e'), undefined);

  const derived = deriveLessonIndexFromVideos(
    parseVideos([
      {
        Code_ID: '5P1C',
        Class: 'Class 5',
        Subject: 'ਪੰਜਾਬੀ',
        Category: 'ਪਾਠ',
        Lesson_No_Title: 'ਪਾਠ 1: ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ (ਕਵਿਤਾ)',
        YouTube_URL: '',
      },
    ])
  );
  const attached = attachPanelsToLessonRows(derived, catalog.lessons);
  assert.equal(attached.length, 2);
  assert.equal(attached[0].panelExerciseFileId, 'file-5p1e');
  assert.equal(attached[0].panelMcqFileId, 'file-5p1m');
  assert.equal(attached[0].panelChapterFileId, undefined);
  assert.equal(attached[1].classNumber, 3);
  assert.equal(attached[1].subjectId, 'maths');
  assert.equal(attached[1].panelActivityFileId, 'file-3m2a');
  assert.equal(attached[1].source, 'panels');
});

test('parseLessonIndex and deriveLessonIndexFromVideos map single-row lessons safely', () => {
  assert.equal(formatPlainTextNumber('$9.00'), '9');
  assert.equal(formatPlainTextNumber('$9.00 - $14.00'), '9–14');
  assert.equal(formatPlainTextNumber('27–32'), '27–32');
  assert.equal(parseLessonNo('$1.00'), 1);
  assert.equal(parseLessonNo(5), 5);
  assert.equal(
    extractDriveFileId('https://drive.google.com/file/d/1jC5ipPkwA4nE737lflWz_2I7EBr3FO6W/view?usp=drivesdk'),
    '1jC5ipPkwA4nE737lflWz_2I7EBr3FO6W'
  );

  const fromSheet = parseLessonIndex([
    {
      Sr_No: 213,
      Class: 'Class 5',
      Subject: 'ਪੰਜਾਬੀ',
      Subject_Code: 'P',
      Lesson_No: '$1.00',
      Lesson_Title: 'ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ (ਕਵਿਤਾ)',
      Author: 'ਪ੍ਰੋ. ਜੋਗਾ ਸਿੰਘ',
      Page_No: '$1.00-$6.00',
      YT_Chapter_URL: 'https://www.youtube.com/watch?v=su9akburP3E',
      YT_Exercise_URL: 'javascript:alert(1)',
      HTML_Chapter_URL: 'https://example.com/ch1.html',
      HTML_Exercise_URL: 'https://drive.google.com/file/d/1jC5ipPkwA4nE737lflWz_2I7EBr3FO6W/view',
      HTML_MCQ_URL: 'https://drive.google.com/file/d/1abcdefghijklmnopq/view',
      HTML_Activity_URL: 'https://example.com/act1.html',
      Status: 'ACTIVE',
    },
  ]);
  assert.equal(fromSheet.length, 1);
  assert.equal(fromSheet[0].subjectCode, 'P');
  assert.equal(fromSheet[0].lessonNo, 1);
  assert.equal(fromSheet[0].author, 'ਪ੍ਰੋ. ਜੋਗਾ ਸਿੰਘ');
  assert.equal(fromSheet[0].pageNo, '1–6');
  assert.equal(fromSheet[0].ytChapterUrl, 'https://www.youtube.com/watch?v=su9akburP3E');
  assert.equal(fromSheet[0].ytExerciseUrl, '');
  assert.equal(fromSheet[0].htmlChapterUrl, 'https://example.com/ch1.html');
  assert.equal(
    fromSheet[0].htmlMcqUrl,
    'https://drive.google.com/file/d/1abcdefghijklmnopq/view'
  );
  assert.equal(fromSheet[0].htmlActivityUrl, 'https://example.com/act1.html');
  assert.equal(fromSheet[0].source, 'lesson_index');

  const attached = attachPanelsToLessonRows(fromSheet, []);
  assert.equal(attached[0].panelExerciseFileId, '1jC5ipPkwA4nE737lflWz_2I7EBr3FO6W');
  assert.equal(attached[0].panelMcqFileId, '1abcdefghijklmnopq');

  const videos = parseVideos([
    {
      Code_ID: '5P1C',
      Class: 'Class 5',
      Subject: 'ਪੰਜਾਬੀ',
      Category: 'ਪਾਠ',
      Lesson_No_Title: 'ਪਾਠ 1: ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ (ਕਵਿਤਾ)',
      YouTube_URL: 'https://www.youtube.com/watch?v=su9akburP3E',
      Website_Status: 'LIVE',
    },
    {
      Code_ID: '5P1E',
      Class: 'Class 5',
      Subject: 'ਪੰਜਾਬੀ',
      Category: 'ਅਭਿਆਸ',
      Lesson_No_Title: 'ਪਾਠ 1: ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ (ਪੂਰਾ ਅਭਿਆਸ)',
      YouTube_URL: '',
      Website_Status: 'PENDING_LINK',
    },
    {
      Code_ID: 'UDISE-01',
      Class: 'Teachers',
      Subject: 'ਜਨਰਲ',
      Category: 'UDISE+',
      Lesson_No_Title: 'UDISE Guide',
      YouTube_URL: '',
    },
  ]);
  const derived = deriveLessonIndexFromVideos(videos);
  assert.equal(derived.length, 1);
  assert.equal(derived[0].lessonTitle, 'ਪਾਠ 1: ਮੇਰਾ ਹਿੰਦੁਸਤਾਨ');
  assert.equal(derived[0].ytChapterUrl, 'https://www.youtube.com/watch?v=su9akburP3E');
  assert.equal(derived[0].ytExerciseUrl, '');
  assert.equal(derived[0].source, 'video_hub');
});

test('parseDropdownLists parses all 8 columns from 04_Dropdown_Lists with safe fallbacks', () => {
  const parsed = parseDropdownLists([
    {
      Classes: 'Class 1',
      Subjects: 'ਪੰਜਾਬੀ',
      Video_Categories: 'ਪਾਠ',
      Formats: 'Long Video 16:9',
      Website_Status: 'LIVE',
      Source_Types: 'New AI Production',
      Reminder_Categories: 'Print Hub',
      Priorities: 'HIGHLY IMPORTANT',
    },
    {
      Classes: 'Class 1',
      Subjects: ' ',
      Video_Categories: 'ਅਭਿਆਸ',
      Formats: '',
      Website_Status: 'DRAFT',
      Source_Types: '',
      Reminder_Categories: '',
      Priorities: 'PENDING',
    },
  ]);
  assert.deepEqual(parsed.classes, ['Class 1']);
  assert.deepEqual(parsed.subjects, ['ਪੰਜਾਬੀ']);
  assert.deepEqual(parsed.videoCategories, ['ਪਾਠ', 'ਅਭਿਆਸ']);
  assert.deepEqual(parsed.formats, ['Long Video 16:9']);
  assert.deepEqual(parsed.websiteStatus, ['LIVE', 'DRAFT']);
  assert.deepEqual(parsed.sourceTypes, ['New AI Production']);
  assert.deepEqual(parsed.reminderCategories, ['Print Hub']);
  assert.deepEqual(parsed.priorities, ['HIGHLY IMPORTANT', 'PENDING']);

  const fallback = parseDropdownLists([]);
  assert.deepEqual(fallback, DEFAULT_DROPDOWN_LISTS);
});

test('strict Admin allowlist and LIVE/HIDDEN visibility filtering work cleanly', async () => {
  assert.equal(await isAllowlistedAdminEmail('unauthorized@example.com', true), false);
  assert.equal(await isAllowlistedAdminEmail('unauthorized@example.com', false), false);
  assert.equal(await isAllowlistedAdminEmail('', true), false);
  assert.equal(await isAllowlistedAdminEmail(null, true), false);
  assert.equal(ADMIN_DENIED_MESSAGE, 'ਤੁਹਾਡੇ ਕੋਲ ਐਡਮਿਨ ਦੀ ਇਜਾਜ਼ਤ (Power) ਨਹੀਂ ਹੈ।');

  const safeCfg = sanitizeVisibilityConfig({
    videosMode: 'INVALID',
    classroomToolsMode: 'HIDDEN',
    socialLinksMode: 'LIVE',
    hiddenVideoIds: ['vid1', 999, 'vid1'],
    hiddenSocialIds: ['instagram'],
    hiddenToolIds: ['tool-colors'],
  });
  assert.equal(safeCfg.videosMode, 'LIVE');
  assert.equal(safeCfg.classroomToolsMode, 'HIDDEN');
  assert.deepEqual(safeCfg.hiddenVideoIds, ['vid1']);
  assert.deepEqual(toggleIdInList(safeCfg.hiddenSocialIds, 'instagram', 10), []);

  const vids = parseVideos([
    { Code_ID: 'V1', Lesson_No_Title: 'Keep', YouTube_URL: 'https://www.youtube.com/watch?v=su9akburP3E', Website_Status: 'LIVE' },
    { Code_ID: 'V2', Lesson_No_Title: 'Hide', YouTube_URL: 'https://www.youtube.com/watch?v=jxz7beSUWWw', Website_Status: 'LIVE' },
  ]);
  const filteredVids = getPublicVideos(vids, { ...DEFAULT_VISIBILITY_CONFIG, hiddenVideoIds: ['jxz7beSUWWw'] });
  assert.equal(filteredVids.length, 1);
  assert.equal(filteredVids[0].codeId, 'V1');
  assert.equal(getPublicVideos(vids, { ...DEFAULT_VISIBILITY_CONFIG, videosMode: 'HIDDEN' }).length, 0);

  const visibleSocials = getPublicSocialLinks(DEFAULT_SOCIAL_LINKS, safeCfg);
  assert.equal(visibleSocials.some((s) => s.id === 'instagram'), false);
  assert.equal(getPublicSocialLinks(DEFAULT_SOCIAL_LINKS, { ...DEFAULT_VISIBILITY_CONFIG, socialLinksMode: 'HIDDEN' }).length, 0);

  // Backward-compatible default ON for all login methods
  assert.equal(safeCfg.showGoogleSignIn, true);
  assert.equal(safeCfg.showEmailSignIn, true);
  assert.equal(safeCfg.showPhoneSignIn, true);

  // Safety lock prevents hiding all 3 login methods simultaneously
  const repairedAllOff = sanitizeVisibilityConfig({
    showGoogleSignIn: false,
    showEmailSignIn: false,
    showPhoneSignIn: false,
  });
  assert.equal(
    repairedAllOff.showGoogleSignIn ||
      repairedAllOff.showEmailSignIn ||
      repairedAllOff.showPhoneSignIn,
    true
  );

  const googleOff = setLoginMethodVisibility(DEFAULT_VISIBILITY_CONFIG, 'google', false);
  assert.equal(googleOff.blockedBySafetyLock, false);
  const phoneOff = setLoginMethodVisibility(googleOff.next, 'phone', false);
  assert.equal(phoneOff.blockedBySafetyLock, false);
  const tryAllOff = setLoginMethodVisibility(phoneOff.next, 'email', false);
  assert.equal(tryAllOff.blockedBySafetyLock, true);
  assert.equal(tryAllOff.next.showEmailSignIn, true);

  // Phone/email normalization & deterministic Firestore doc IDs
  assert.equal(normalizePhoneE164('9876543210'), '+919876543210');
  assert.equal(normalizePhoneE164('+91 98765-43210'), '+919876543210');
  assert.equal(normalizePhoneE164('12345'), null);
  assert.equal(normalizeEmailIdentifier('User@Example.COM '), 'user@example.com');
  assert.equal(normalizeEmailIdentifier('bad-email'), null);
  assert.equal(normalizeAccessEntryIdentifier('  Mixed.Case@Example.COM ', 'email'), 'mixed.case@example.com');
  assert.equal(normalizeAccessEntryIdentifier('98765 43210', 'phone'), '+919876543210');
  assert.equal(identifierToAccessDocId('+919876543210', 'phone'), 'phone_919876543210');
  assert.equal(identifierToAccessDocId('9876543210', 'phone'), 'phone_919876543210');
  assert.equal(identifierToAccessDocId('User@Example.com', 'email'), 'email_user_example_com');

  // Failed-attempt alert triggers on every 3rd consecutive failure
  assert.equal(shouldSendSecurityAlert(0), false);
  assert.equal(shouldSendSecurityAlert(1), false);
  assert.equal(shouldSendSecurityAlert(2), false);
  assert.equal(shouldSendSecurityAlert(3), true);
  assert.equal(shouldSendSecurityAlert(6), true);
  assert.equal(NEUTRAL_LOGIN_FAILED_MESSAGE, 'ਲੌਗਇਨ ਸਫਲ ਨਹੀਂ ਹੋਇਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।');

  // New Home/Ticker/Footer visibility defaults and sanitization
  assert.equal(DEFAULT_VISIBILITY_CONFIG.showHeroImage, false);
  assert.equal(DEFAULT_VISIBILITY_CONFIG.showTicker, true);
  assert.equal(DEFAULT_VISIBILITY_CONFIG.showChatbotBtn, true);
  assert.equal(DEFAULT_VISIBILITY_CONFIG.showFeedbackBtn, true);
  assert.equal(DEFAULT_VISIBILITY_CONFIG.footerLinks.youtube, true);
  assert.equal(DEFAULT_VISIBILITY_CONFIG.footerLinks.feedback, true);
  assert.equal(DEFAULT_VISIBILITY_CONFIG.heroTitle, 'ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ — ਸਮਾਰਟ ਹੱਬ');

  const partialNew = sanitizeVisibilityConfig({
    showHeroImage: true,
    heroTitle: '  ਨਵਾਂ ਟਾਈਟਲ  ',
    showTicker: false,
    tickerText: '   ',
    footerLinks: { youtube: false, facebook: false },
  });
  assert.equal(partialNew.showHeroImage, true);
  assert.equal(partialNew.heroTitle, 'ਨਵਾਂ ਟਾਈਟਲ');
  assert.equal(partialNew.showTicker, false);
  assert.equal(partialNew.tickerText, DEFAULT_VISIBILITY_CONFIG.tickerText);
  assert.equal(partialNew.footerLinks.youtube, false);
  assert.equal(partialNew.footerLinks.facebook, false);
  assert.equal(partialNew.footerLinks.dashboard, true);
  assert.equal(partialNew.footerLinks.admin, true);
});
