export const APP_BUILD_VERSION = 'V2.9.2';
export const CURRENT_APP_VERSION = APP_BUILD_VERSION;
export const APP_BUILD_STATUS: 'LIVE' | 'PARTIAL' = 'LIVE';

export const APP_BUILD_SUMMARY =
  'DONE:V2.9.2 strict Class->Subject gate(no ਸਾਰੇ ਵਿਸ਼ੇ,reset on switch)+298 live lessons(42/42 authors,C5M 1-234,C1M L9=9)+5P1E+Counting 1-20 | FIXED:EVS label+GAS 298 live | UNFIXED:0 | PENDING:WebURL,Insta';

export interface ChangelogEntry {
  version: string;
  timestamp: string;
  title: string;
  items: { done: boolean; text: string }[];
}

export const BUILD_CHANGELOG: ChangelogEntry[] = [
  {
    version: 'V1',
    timestamp: '2026-12-27 22:00 IST',
    title: 'Core Mobile-First App Shell, 7 Themes & Live Sheet API',
    items: [
      { done: true, text: 'Connected live Google Sheet API (01_Dashboard, 02_Master_Video_Hub, 03_Reminder_Center)' },
      { done: true, text: 'Built 7 extensible CSS-variable themes with 1-click Admin switcher' },
      { done: true, text: 'Added instant PA / HI / EN language switcher across all screens' },
      { done: true, text: 'Built Classes 1–5, Classroom Mode, Videos Hub (16:9 & 9:16), WhatsApp Share & QR modal' },
    ],
  },
  {
    version: 'V1.1',
    timestamp: '2026-12-27 22:45 IST',
    title: 'Tactile 3D Default Design & AI Sync Tab',
    items: [
      { done: true, text: 'Upgraded default theme to vibrant Tactile 3D Glass with high-contrast solid mobile bottom bar' },
      { done: true, text: 'Updated Class 1–5 buttons to Gurmukhi ordinal names (ਪਹਿਲੀ ਜਮਾਤ … ਪੰਜਵੀਂ ਜਮਾਤ)' },
      { done: true, text: 'Generated distinct thumbnails for sample video cards' },
      { done: true, text: 'Added Admin → AI Sync tab reading 05_AI_Instructions with Copy Prompt button' },
    ],
  },
  {
    version: 'V1.2',
    timestamp: '2026-12-27 23:25 IST',
    title: 'Clean Public Home, Social QR Hub & Multilingual Search',
    items: [
      { done: true, text: 'Removed Dashboard counts, Reminders & internal codes from public Home page' },
      { done: true, text: 'Moved Live Dashboard & Reminder Center strictly inside Admin tab' },
      { done: true, text: 'Added cross-script PA / HI / EN keyword search across lessons & videos' },
      { done: true, text: 'Added 7-slot editable Social Links editor inside Admin' },
    ],
  },
  {
    version: 'V1.3',
    timestamp: '2026-12-27 23:45 IST',
    title: 'Live YouTube RSS Proxy, Pending Socials, Green Chalkboard & Changelog',
    items: [
      { done: true, text: 'Added Express server endpoint /api/youtube/latest for channel UCCbLyqJY4n1Gd5T5jnoXPUg (no API key needed)' },
      { done: true, text: 'Filtered public Home & Videos Hub to ONLY real uploaded YouTube videos (PENDING_LINK & DRAFT hidden)' },
      { done: true, text: 'Set YouTube Channel LIVE and marked other 6 Social Hub slots Pending with friendly Punjabi popup' },
      { done: true, text: 'Added ready HTML classroom topics (Colours, Body Parts, Fruits, Vegetables, Tables) inside Classes & Classroom' },
      { done: true, text: 'Defaulted Classroom Mode to authentic Green Chalkboard with Smartboard sizing & double-tap fullscreen/landscape lock' },
      { done: true, text: 'Added collapsible Build Changelog with one-click Copy Report inside Admin → AI Sync' },
    ],
  },
  {
    version: 'V1.4',
    timestamp: '2026-12-27 23:48 IST',
    title: 'Official Social & QR Links + Exact Creator Footer + Clean Dates',
    items: [
      { done: true, text: 'Activated 5 official LIVE links with QR codes: YouTube Channel, WhatsApp Channel, WhatsApp Group 1 (1ਵੀਂ–5ਵੀਂ), WhatsApp Group 2 (ਪ੍ਰੀ-ਪ੍ਰਾਇਮਰੀ), and Facebook' },
      { done: true, text: 'Kept New Website Link and Instagram as Pending (no fake URLs, friendly Punjabi popup on click)' },
      { done: true, text: 'Added exact two-line Gurmukhi footer credit: ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ / ਤਿਆਰ ਕਰਤਾ: ਗੁਰਮਿੰਦਰ ਸਿੰਘ, ਸ.ਪ.ਸ ਜਵੱਦੀ, ਬਲਾਕ ਲੁਧਿਆਣਾ-1 (ਜ਼ਿਲ੍ਹਾ ਲੁਧਿਆਣਾ)' },
      { done: true, text: 'Localized YouTube published dates in crisp Punjabi, Hindi, and English month names' },
    ],
  },
  {
    version: 'V1.5',
    timestamp: '2026-12-28 00:18 IST',
    title: 'Bold Dark Navy Footer + Two-Way Admin AI Sync (06_Build_Log)',
    items: [
      { done: true, text: 'Upgraded footer to bold full-width deep navy dark band (20–22px white heading, 15–16px creator line, quick links with amber Admin button)' },
      { done: true, text: 'Added live 05_AI_Instructions refresh button inside Admin → AI Sync' },
      { done: true, text: 'Split AI Sync into Completed Updates (including Direct Updates) and Pending Instructions (Sheet PENDING + unlinked social slots)' },
      { done: true, text: 'Added per-item Copy Pending Prompt, Copy Full Report, and safe no-cors POST Sync Log to Sheet (06_Build_Log)' },
    ],
  },
  {
    version: 'V2',
    timestamp: '2026-12-28 00:40 IST',
    title: 'Strict Firebase Auth Admin Gate + LIVE / HIDDEN Controls',
    items: [
      { done: true, text: 'Protected Admin tab with Firebase Authentication restricted strictly to authorized accounts' },
      { done: true, text: 'Blocked unauthorized accounts with immediate sign-out and exact Gurmukhi denial message' },
      { done: true, text: 'Deployed hardened Firestore security rules enforcing verified email_verified == true and schema bounds on /site_config/visibility' },
      { done: true, text: 'Added Admin-only LIVE / HIDDEN visibility toggles for Videos, Classroom Tools, and Social Links (synced via Firestore)' },
      { done: true, text: 'Enabled automatic once-per-version build log POST to 06_Build_Log on authorized Admin sign-in' },
    ],
  },
  {
    version: 'V2.1',
    timestamp: '2026-12-28 00:50 IST',
    title: 'Privacy-Hardened Session-Only Admin Login (Email/Password + Google)',
    items: [
      { done: true, text: 'Removed all email addresses from UI, placeholders, hints, logs, and changelog' },
      { done: true, text: 'Enabled browserSessionPersistence so Admin sessions auto-logout when the tab or browser closes' },
      { done: true, text: 'Added standard Firebase Email & Password sign-in alongside Google Sign-In with zero hardcoded passwords' },
      { done: true, text: 'Added clear Logout button and clean login-only Admin screen when signed out' },
    ],
  },
  {
    version: 'V2.2',
    timestamp: '2026-12-28 04:40 IST',
    title: 'Super-Admin Team RBAC, Compact Home Redesign & Vibrant 7-Theme Gradients',
    items: [
      { done: true, text: 'Fixed Firestore hasTrustedEmail() rules and added logged-in identity banner + locked permanent Super-Admin rows inside Admin' },
      { done: true, text: 'Added duplicate-entry check and normalized email/+91 phone handling for admin_access_list' },
      { done: true, text: 'Redesigned Home compactly (latest 3 videos, whole card tappable, slim full-width mobile Social cards)' },
      { done: true, text: 'Upgraded ALL 7 themes with vibrant multi-stop radial+linear gradients, frosted white 2px colored-border cards, and seamless full-height background' },
    ],
  },
  {
    version: 'V2.3',
    timestamp: '2026-12-28 05:05 IST',
    title: 'Notice Ticker, Hero/Footer Tick Toggles, Coming-Soon Modals & Verified Audit Log',
    items: [
      { done: true, text: 'Added editable Top Scrolling Notice Ticker with ON/OFF toggle and zero sticky header clipping' },
      { done: true, text: 'Shortened Hero title to ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ — ਸਮਾਰਟ ਹੱਬ and fixed YouTube card Share icon overlap via flex row' },
      { done: true, text: 'Added Admin tick/untick checkboxes for Hero Photo (default OFF), Ticker, Chatbot, Feedback, and all 6 Footer links' },
      { done: true, text: 'Added Coming-Soon Punjabi modals for 🤖 ਮਾਸਟਰ ਜੀ AI and 💬 ਵਿਚਾਰ / ਫੀਡਬੈਕ plus bolder centered dark navy footer for Desktop/Portrait/Landscape' },
      { done: true, text: 'Upgraded 06_Build_Log sync payload with ISO date, APP_BUILD_VERSION=V2.3, non-empty APP_BUILD_SUMMARY, and last_logged_build_version auto-check' },
      { done: false, text: '04_Dropdown_Lists is not fetched yet from Google Sheet CMS (only 01, 02, 03, 05 are fetched)' },
      { done: false, text: 'Built-in Classroom demo/sample items remain in curriculum.ts, classroomTools.ts, and sampleFallback.ts pending Tree Method cleanup' },
    ],
  },
  {
    version: 'V2.5',
    timestamp: '2026-12-28 05:22 IST',
    title: 'Live 04_Dropdown_Lists CMS Sync & Compact 06_Build_Log Summary',
    items: [
      { done: true, text: 'Connected live ?sheet=04_Dropdown_Lists fetch alongside 01, 02, 03, 05 with safe fallbacks across all 8 columns' },
      { done: true, text: 'Synced Videos and Admin Reminder dropdown filters directly with 04_Dropdown_Lists' },
      { done: true, text: 'Compacted APP_BUILD_SUMMARY under 240 characters so Google Sheet 06_Build_Log previews never truncate' },
      { done: false, text: 'Classroom demo/sample files kept intact for upcoming Tree Method cleanup' },
    ],
  },
  {
    version: 'V2.6',
    timestamp: '2026-12-28 05:36 IST',
    title: 'Tree Method Single-Row Classes Table, Demo Cleanup & Separate Classroom Mode',
    items: [
      { done: true, text: 'Added 08_Lesson_Index live CMS reader with graceful fallback to grouped 02_Master_Video_Hub rows' },
      { done: true, text: 'Rebuilt Classes tab into clean single-row lesson table with real YouTube/HTML pills only (— otherwise)' },
      { done: true, text: 'Removed all fake/sample demo records from curriculum.ts, classroomTools.ts, and sampleFallback.ts' },
      { done: true, text: 'Separated Classroom Smartboard mode with quick Class + Subject switchers and authentic Green Chalkboard' },
    ],
  },
  {
    version: 'V2.7',
    timestamp: '2026-12-28 05:48 IST',
    title: 'Sandboxed Live HTML Panel Runner + Separate Syllabus vs Extra Activities',
    items: [
      { done: true, text: 'Added reusable full-screen sandboxed HtmlPanelRunner supporting srcDoc local .html uploads and direct HTTPS URLs' },
      { done: true, text: 'Added Google Drive /view fallback card with Open in Drive + Load Local .html File to Run LIVE buttons' },
      { done: true, text: 'Wired Classes 1-row HTML pills to HtmlPanelRunner with safe 5P1E V4 fallback slot (ਅਭਿਆਸ V4 Test)' },
      { done: true, text: 'Split Classroom mode into Syllabus HTMLs (5P1E + Template Ref) and Extra Activities HTMLs (1–20 Counting)' },
    ],
  },
  {
    version: 'V2.8',
    timestamp: '2026-12-28 06:32 IST',
    title: 'Clean 4-Button Interactive Panel + Double-Lock listPanels & 1-Click getHtml',
    items: [
      { done: true, text: 'Removed all technical jargon (HTML, V4 Test, .html filenames) from public Classes, Classroom, and PanelPlayerModal UI' },
      { done: true, text: 'Built 4-button C/E/M/A live mapping (ਪਾਠ / ਅਭਿਆਸ / MCQ / ਗਤੀਵਿਧੀ) from ?action=listPanels with zero hardcoded test slots' },
      { done: true, text: 'Built 1-click PanelPlayerModal fetching ?action=getHtml with session Map cache, Punjabi spinner, Fullscreen, and Admin-only local preview' },
      { done: true, text: 'Added Refresh Panels button (?action=listPanels&refresh=1) inside Admin → AI Sync' },
      { done: false, text: 'Live Apps Script deployment currently falls through to 02_Master_Video_Hub for action=listPanels/getHtml — needs Manage Deployments → New version' },
    ],
  },
  {
    version: 'V2.8.1',
    timestamp: '2026-12-28 07:35 IST',
    title: 'New API_BASE Switch, Live 1-Click Panels, 15-Col 08_Lesson_Index & Admin Editor',
    items: [
      { done: true, text: 'Switched DEFAULT_API_BASE everywhere (with auto-migration from retired URL) to the new live Apps Script deployment' },
      { done: true, text: 'Verified live ?action=listPanels and ?action=getHtml on new API_BASE (5P1E_Mera_Hindustan_Abhyas.html + C123_M_Counting_1_to_20_Interactive_Panel.html)' },
      { done: true, text: 'Mapped all 15 columns of 08_Lesson_Index, plain-text Lesson_No/Page_No formatting, and Punjabi author display under lesson titles' },
      { done: true, text: 'Added Admin-only Lesson Page_No & Author editor with local pending-sync queue and doPost updateLessonMeta hook' },
      { done: false, text: 'New Apps Script deployment lacks Google Sheets authorization (SpreadsheetApp.openById) — needs Run → Allow in Apps Script editor to serve all 298 lessons & doPost writes' },
    ],
  },
  {
    version: 'V2.8.2',
    timestamp: '2026-12-28 08:03 IST',
    title: 'Strict Class -> Subject Mapping + Common Activities in Matching Class/Subject',
    items: [
      { done: true, text: 'Enforced strict Class -> Subject map everywhere (Classes, Classroom, Videos, Admin): C1/2 only P/M/E, C3 only P/M/E/V, C4/5 P/M/E/V/H' },
      { done: true, text: 'Auto-reset selected Subject when switching to a Class that does not include that Subject' },
      { done: true, text: 'Displayed matching multi-class Common Activities (e.g., Counting 1 to 20 for Class 1–3 Maths) in ClassesView & Classroom syllabus tab as well as Extra Activities' },
      { done: false, text: 'Provided ...1E61C_CG/exec returns "No HTML file named Index was found" on GET and "Script function not found: doPost" on POST — kept ...SCbalcG/exec active so live listPanels/getHtml continue working' },
      { done: false, text: '...SCbalcG/exec still returns SpreadsheetApp.openById permission error for 08_Lesson_Index (298 rows) and 06_Build_Log POST' },
    ],
  },
  {
    version: 'V2.8.3',
    timestamp: '2026-12-28 08:11 IST',
    title: 'Clean ਜਮਾਤ ਚੁਣੋ Dropdown + ਹੋਰ ਗਤੀਵਿਧੀਆਂ Mode',
    items: [
      { done: true, text: 'Replaced crowded class button row with 2 clean controls (ਜਮਾਤ ਚੁਣੋ dropdown + ਹੋਰ ਗਤੀਵਿਧੀਆਂ button) in ClassesView & ClassroomView, plus dropdown in AdminLessonsEditor' },
      { done: true, text: 'Clicking ਹੋਰ ਗਤੀਵਿਧੀਆਂ hides class subject pills, lesson table & chalkboard completely and shows only Extra/Common activities (e.g., Counting 1 to 20)' },
      { done: true, text: 'Removed English (Common Activities) / (Extra Activities) labels from public UI in favor of clean Punjabi ਹੋਰ ਗਤੀਵਿਧੀਆਂ' },
      { done: false, text: '1E61C_CG/exec returns "No HTML file named Index was found" on GET and "Script function not found: doPost" on POST; SCbalcG/exec still returns SpreadsheetApp.openById permission error for sheets & 06_Build_Log' },
    ],
  },
  {
    version: 'V2.8.4',
    timestamp: '2026-12-28 08:17 IST',
    title: '6 Clean Classroom Mode Tabs + Multi-Class & Multi-Subject Split Boards',
    items: [
      { done: true, text: 'Replaced Classroom merged tabs with 6 pure-Punjabi tabs: ਪਾਠ, ਅਭਿਆਸ, MCQ, ਵਾਧੂ ਗਤੀਵਿਧੀਆਂ, ਸਾਂਝੀਆਂ ਜਮਾਤਾਂ, ਸਾਂਝੇ ਵਿਸ਼ੇ' },
      { done: true, text: 'Built responsive 2-pane Multi-Class Split Board (ਸਾਂਝੀਆਂ ਜਮਾਤਾਂ) with independent Class + Subject + Lesson selectors, board theme, font size, and fullscreen toggle' },
      { done: true, text: 'Built responsive 2/3-pane Multi-Subject Split Board (ਸਾਂਝੇ ਵਿਸ਼ੇ) for one Class with strict allowed-subject dropdowns and fullscreen toggle' },
      { done: false, text: '1E61C_CG/exec still returns "No HTML file named Index was found" / missing doPost; SCbalcG/exec still returns SpreadsheetApp.openById permission error for 08_Lesson_Index (298 rows) and 06_Build_Log POST' },
    ],
  },
  {
    version: 'V2.9',
    timestamp: '2026-12-28 08:31 IST',
    title: 'Permanent Owner-Bound API_BASE (...tdx7EF50/exec) + 2-Way updateLessonMeta',
    items: [
      { done: true, text: 'Switched DEFAULT_API_BASE everywhere (with localStorage auto-migration from retired URLs) to owner-bound ...tdx7EF50/exec' },
      { done: true, text: 'Verified live 06_Build_Log POST returns ok: true and both 5P1E (20 KB) & Counting 1 to 20 (4.6 MB) play live via getHtml' },
      { done: true, text: 'Updated parseListPanelsResponse to parse new lessonPanels / panelType / className schema and derive clean title & classes from C123_M_ filenames' },
      { done: true, text: 'Wired Admin updateLessonMeta POST with className + classLabel + srNo + subjectCode + lessonNo + author + pageNo' },
      { done: false, text: 'Owner-bound GAS doGet returns "sheet.getDisplayValues is not a function" for all sheet tabs (01–08_Lesson_Index) — needs 1-line fix: sheet.getDataRange().getDisplayValues()' },
    ],
  },
  {
    version: 'V2.9.2',
    timestamp: '2026-12-28 08:52 IST',
    title: 'Strict Class -> Subject Gate (No Mixed Lessons) + 298 Live Lessons Verified',
    items: [
      { done: true, text: 'Verified live 08_Lesson_Index returns all 298 lessons: Class 4 & 5 Punjabi 42/42 authors, Class 5 Maths pages 1–25..226–234, Class 1 Maths Lesson 9 displays "9"' },
      { done: true, text: 'Removed "ਸਾਰੇ ਵਿਸ਼ੇ" / "ਸਭ ਵਿਸ਼ੇ" completely from ClassesView and AdminLessonsEditor' },
      { done: true, text: 'Enforced strict Class -> Subject gate: choosing or switching a Class clears subject to null and shows "ਕਿਰਪਾ ਕਰਕੇ ਪਹਿਲਾਂ ਵਿਸ਼ਾ ਚੁਣੋ" with zero lessons until a subject button is clicked' },
      { done: true, text: 'Updated EVS Punjabi label to ਵਾਤਾਵਰਣ ਸਿੱਖਿਆ' },
    ],
  },
];

export interface FullReportOptions {
  sheetCompleted?: { version: string; status: string; prompt: string; date: string }[];
  pendingItems?: { label: string; detail: string }[];
}

export function formatChangelogReport(options?: FullReportOptions): string {
  const lines: string[] = [
    `# ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ (PSEB Primary Hub) — Full Build Report (${CURRENT_APP_VERSION})`,
    `Generated: ${new Date().toISOString()}`,
    '',
    '## Completed Updates (Direct Updates & Build Changelog)',
  ];

  for (const entry of [...BUILD_CHANGELOG].reverse()) {
    lines.push(`### ${entry.version} — ${entry.title} (${entry.timestamp})`);
    for (const item of entry.items) {
      lines.push(`- [${item.done ? 'x' : ' '}] ${item.text}`);
    }
    lines.push('');
  }

  if (options?.sheetCompleted && options.sheetCompleted.length > 0) {
    lines.push('## Completed Sheet Instructions (05_AI_Instructions)');
    for (const row of options.sheetCompleted) {
      lines.push(`- [x] ${row.version} (${row.status} · ${row.date.slice(0, 10)}): ${row.prompt}`);
    }
    lines.push('');
  }

  lines.push('## Pending Instructions & Unlinked Items');
  if (options?.pendingItems && options.pendingItems.length > 0) {
    for (const item of options.pendingItems) {
      lines.push(`- [ ] ${item.label}: ${item.detail}`);
    }
  } else {
    lines.push('- None');
  }

  return lines.join('\n').trim();
}
