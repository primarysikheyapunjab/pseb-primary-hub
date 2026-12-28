import { Lang, SubjectId } from '../types/app';

export const SUBJECT_LABELS: Record<SubjectId | 'general', Record<Lang, string>> = {
  punjabi: { pa: 'ਪੰਜਾਬੀ', hi: 'पंजाबी', en: 'Punjabi' },
  maths: { pa: 'ਗਣਿਤ', hi: 'गणित', en: 'Maths' },
  english: { pa: 'ਅੰਗਰੇਜ਼ੀ', hi: 'अंग्रेज़ी', en: 'English' },
  evs: { pa: 'ਵਾਤਾਵਰਣ ਸਿੱਖਿਆ', hi: 'पर्यावरण', en: 'EVS' },
  hindi: { pa: 'ਹਿੰਦੀ', hi: 'हिन्दी', en: 'Hindi' },
  general: { pa: 'ਜਨਰਲ', hi: 'सामान्य', en: 'General' },
};

export const CLASS_LABELS: Record<number, Record<Lang, string>> = {
  1: { pa: 'ਪਹਿਲੀ ਜਮਾਤ', hi: 'पहली कक्षा', en: 'Class 1' },
  2: { pa: 'ਦੂਜੀ ਜਮਾਤ', hi: 'दूसरी कक्षा', en: 'Class 2' },
  3: { pa: 'ਤੀਜੀ ਜਮਾਤ', hi: 'तीसरी कक्षा', en: 'Class 3' },
  4: { pa: 'ਚੌਥੀ ਜਮਾਤ', hi: 'चौथी कक्षा', en: 'Class 4' },
  5: { pa: 'ਪੰਜਵੀਂ ਜਮਾਤ', hi: 'पाँचवीं कक्षा', en: 'Class 5' },
};

export interface Dictionary {
  appName: string;
  appShort: string;
  nav: {
    home: string;
    classes: string;
    classroom: string;
    videos: string;
    admin: string;
  };
  common: {
    search: string;
    all: string;
    clear: string;
    loading: string;
    refresh: string;
    liveSynced: string;
    offlineFallback: string;
    updatedAt: string;
    open: string;
    close: string;
    shareWhatsapp: string;
    qrPrint: string;
    printCard: string;
    copyLink: string;
    copied: string;
    watchYoutube: string;
    linkPending: string;
    thumbPending: string;
    noResults: string;
    tryDifferentFilter: string;
    live: string;
    hidden: string;
    themeBtn: string;
  };
  home: {
    heroKicker: string;
    heroTitle: string;
    heroSubtitle: string;
    searchPlaceholder: string;
    browseClasses: string;
    openVideos: string;
    quickClassesTitle: string;
    classCardSub: string;
    metricsTitle: string;
    metricsSubtitle: string;
    latestVideosTitle: string;
    viewAllVideos: string;
    remindersTitle: string;
    manageInAdmin: string;
    searchResultsTitle: string;
    clearSearch: string;
    lessonsLabel: string;
    videosLabel: string;
    socialHubTitle: string;
    socialHubSub: string;
    openLink: string;
    showQr: string;
    linkNotSet: string;
    pendingBadge: string;
    liveBadge: string;
    editInAdmin: string;
    loadingVideos: string;
    noLiveVideos: string;
    openChannel: string;
  };
  classes: {
    title: string;
    subtitle: string;
    selectClass: string;
    selectSubject: string;
    allSubjects: string;
    chaptersTitle: string;
    chapterPrefix: string;
    questionsCount: string;
    startClassroom: string;
    emptySubject: string;
    readyToolsTitle: string;
    readyToolsSub: string;
    openBoard: string;
  };
  classroom: {
    title: string;
    subtitle: string;
    hideAllAnswers: string;
    showAllAnswers: string;
    showAnswer: string;
    hideAnswer: string;
    showHint: string;
    toolsDrawer: string;
    readingText: string;
    keyPoints: string;
    practiceQA: string;
    textSize: string;
    focusMode: string;
    focusModeDesc: string;
    lessonTimer: string;
    startTimer: string;
    pauseTimer: string;
    resetTimer: string;
    selectAnotherLesson: string;
    prevLesson: string;
    nextLesson: string;
    copyLessonSummary: string;
    relatedVideo: string;
    boardThemeLabel: string;
    greenBoard: string;
    cleanPaper: string;
    fullscreen: string;
    exitFullscreen: string;
    doubleTapHint: string;
    rotateHint: string;
    smartboardSize: string;
  };
  videos: {
    title: string;
    subtitle: string;
    filterClass: string;
    filterSubject: string;
    filterCategory: string;
    filterFormat: string;
    formatAll: string;
    formatLong: string;
    formatShort: string;
    longSectionTitle: string;
    shortSectionTitle: string;
    shortNote: string;
    teachers: string;
    general: string;
    playLabel: string;
    previewLabel: string;
    qrModalTitle: string;
    qrScanNote: string;
    qrPendingNote: string;
    totalShown: string;
  };
  admin: {
    title: string;
    subtitle: string;
    auth: {
      title: string;
      subtitle: string;
      emailLabel: string;
      emailPlaceholder: string;
      passwordLabel: string;
      passwordPlaceholder: string;
      showPassword: string;
      hidePassword: string;
      emailSignInBtn: string;
      orDivider: string;
      signInBtn: string;
      signingIn: string;
      signOutBtn: string;
      signedInAs: string;
      publicOpenNote: string;
      signInError: string;
      invalidCredentials: string;
      missingFields: string;
      rememberDevice: string;
      forgotPasswordLink: string;
      resetSending: string;
      resetSentGeneric: string;
      resetEnterEmail: string;
      emailTab: string;
      phoneTab: string;
      phoneLabel: string;
      phonePlaceholder: string;
      sendOtpBtn: string;
      sendingOtp: string;
      otpLabel: string;
      otpPlaceholder: string;
      verifyOtpBtn: string;
      otpSentMsg: string;
      changePhone: string;
      invalidPhone: string;
      invalidOtp: string;
    };
    security: {
      heading: string;
      subtitle: string;
      passwordCardTitle: string;
      passwordLinkedDesc: string;
      passwordNotLinkedDesc: string;
      newPasswordLabel: string;
      newPasswordPlaceholder: string;
      confirmPasswordLabel: string;
      confirmPasswordPlaceholder: string;
      savePasswordBtn: string;
      updatePasswordBtn: string;
      savingPassword: string;
      passwordLinkedSuccess: string;
      passwordUpdatedSuccess: string;
      passwordTooShort: string;
      passwordMismatch: string;
      reauthRequired: string;
      providerDisabled: string;
      passwordError: string;
      loginMethodsTitle: string;
      loginMethodsSub: string;
      showGoogleToggleLabel: string;
      showEmailToggleLabel: string;
      showPhoneToggleLabel: string;
      safetyLockNote: string;
      safetyLockBlocked: string;
      noPasswordWarn: string;
      superAdminOnlyNote: string;
      teamHeading: string;
      teamSub: string;
      coreProtectedNote: string;
      typeEmail: string;
      typePhone: string;
      emailInputPlaceholder: string;
      phoneInputPlaceholder: string;
      roleAdmin: string;
      roleSuperAdmin: string;
      loggedInAccountLabel: string;
      roleLabel: string;
      permanentSuperAdminBadge: string;
      duplicateMemberError: string;
      memberAddedSuccess: string;
      statusApproved: string;
      statusPending: string;
      statusBlocked: string;
      addMemberBtn: string;
      savingMember: string;
      approveBtn: string;
      blockBtn: string;
      removeBtn: string;
      emptyTeam: string;
      invalidIdentifier: string;
      memberSaved: string;
      memberRemoved: string;
      memberError: string;
      refreshTeam: string;
    };
    visibility: {
      sectionsHeading: string;
      videosItemsHeading: string;
      toolsItemsHeading: string;
      socialItemsHeading: string;
      masterVideosLabel: string;
      masterToolsLabel: string;
      masterSocialsLabel: string;
      savedCloud: string;
      savingCloud: string;
      saveFailed: string;
    };
    tabs: {
      themes: string;
      api: string;
      visibility: string;
      reminders: string;
      aiSync: string;
      socialLinks: string;
      security: string;
    };
    socialAdmin: {
      heading: string;
      sub: string;
      saveBtn: string;
      savedMsg: string;
      urlPlaceholder: string;
      handleLabel: string;
    };
    aiSync: {
      heading: string;
      sub: string;
      currentVersion: string;
      lastSync: string;
      copyPrompt: string;
      copiedPrompt: string;
      pendingStatus: string;
      noPending: string;
      matchedApp: string;
      otherPending: string;
      changelogTitle: string;
      changelogSub: string;
      copyReport: string;
      copiedReport: string;
      refreshInstructions: string;
      refreshing: string;
      refreshedOk: string;
      refreshedFallback: string;
      completedTitle: string;
      completedSub: string;
      pendingTitle: string;
      pendingSub: string;
      copyPendingPrompt: string;
      copyFullReport: string;
      syncLogBtn: string;
      syncingLog: string;
      syncLogSent: string;
      syncLogFailed: string;
      pendingSocialTag: string;
      directUpdateTag: string;
      sheetDoneTag: string;
      openSocialLinks: string;
      noPendingItems: string;
    };
    themesHeading: string;
    themesSub: string;
    activeTheme: string;
    applyTheme: string;
    extensibleHint: string;
    apiHeading: string;
    apiSub: string;
    apiUrlLabel: string;
    testConnection: string;
    saveAndSync: string;
    resetDefaultUrl: string;
    testing: string;
    connectionSuccess: string;
    connectionFailed: string;
    latency: string;
    recordsFound: string;
    invalidUrl: string;
    visibilityHeading: string;
    visibilitySub: string;
    sections: {
      heroBanner: string;
      quickClasses: string;
      dashboardMetrics: string;
      latestVideos: string;
      remindersPreview: string;
    };
    remindersHeading: string;
    remindersSub: string;
    nextActionLabel: string;
    allPriorities: string;
    noReminders: string;
  };
}

export const DICT: Record<Lang, Dictionary> = {
  pa: {
    appName: 'ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ ਪੰਜਾਬ',
    appShort: 'ਪ੍ਰਾਇਮਰੀ ਪੰਜਾਬ',
    nav: {
      home: 'ਹੋਮ',
      classes: 'ਜਮਾਤਾਂ',
      classroom: 'ਕਲਾਸਰੂਮ',
      videos: 'ਵੀਡੀਓਜ਼',
      admin: 'ਐਡਮਿਨ',
    },
    common: {
      search: 'ਖੋਜੋ',
      all: 'ਸਭ',
      clear: 'ਸਾਫ਼ ਕਰੋ',
      loading: 'ਲਾਈਵ ਡੇਟਾ ਲੋਡ ਹੋ ਰਿਹਾ ਹੈ...',
      refresh: 'ਤਾਜ਼ਾ ਕਰੋ',
      liveSynced: 'ਗੂਗਲ ਸ਼ੀਟ ਤੋਂ ਲਾਈਵ',
      offlineFallback: 'ਸੈਂਪਲ ਮੋਡ (ਆਫਲਾਈਨ)',
      updatedAt: 'ਅੱਪਡੇਟ',
      open: 'ਖੋਲ੍ਹੋ',
      close: 'ਬੰਦ ਕਰੋ',
      shareWhatsapp: 'ਵਟਸਐਪ ਸ਼ੇਅਰ',
      qrPrint: 'QR / ਪ੍ਰਿੰਟ',
      printCard: 'ਪ੍ਰਿੰਟ ਕਰੋ',
      copyLink: 'ਲਿੰਕ ਕਾਪੀ',
      copied: 'ਕਾਪੀ ਹੋ ਗਿਆ',
      watchYoutube: 'YouTube ਤੇ ਦੇਖੋ',
      linkPending: 'ਲਿੰਕ ਪੈਂਡਿੰਗ',
      thumbPending: 'ਥੰਬਨੇਲ ਪੈਂਡਿੰਗ',
      noResults: 'ਕੋਈ ਨਤੀਜਾ ਨਹੀਂ ਮਿਲਿਆ',
      tryDifferentFilter: 'ਕਿਰਪਾ ਕਰਕੇ ਕੋਈ ਹੋਰ ਫਿਲਟਰ ਜਾਂ ਖੋਜ ਸ਼ਬਦ ਚੁਣੋ।',
      live: 'LIVE',
      hidden: 'HIDDEN',
      themeBtn: 'ਥੀਮ ਬਦਲੋ',
    },
    home: {
      heroKicker: 'PSEB ਜਮਾਤ 1 ਤੋਂ 5',
      heroTitle: 'ਪ੍ਰਾਇਮਰੀ ਸਿੱਖਿਆ — ਸਮਾਰਟ ਹੱਬ',
      heroSubtitle:
        'ਪਾਠ, ਅਭਿਆਸ, ਕਲਾਸਰੂਮ ਮੋਡ ਅਤੇ YouTube ਵੀਡੀਓਜ਼ ਸਿੱਧਾ ਤੁਹਾਡੀ ਲਾਈਵ ਗੂਗਲ ਸ਼ੀਟ ਨਾਲ ਜੁੜੇ ਹੋਏ।',
      searchPlaceholder: 'ਪਾਠ, ਵਿਸ਼ਾ ਜਾਂ ਵੀਡੀਓ ਖੋਜੋ...',
      browseClasses: 'ਜਮਾਤਾਂ ਖੋਲ੍ਹੋ',
      openVideos: 'ਵੀਡੀਓਜ਼ ਦੇਖੋ',
      quickClassesTitle: 'ਜਮਾਤ ਚੁਣੋ',
      classCardSub: 'ਪਾਠ ਤੇ ਅਭਿਆਸ',
      metricsTitle: 'ਲਾਈਵ ਡੈਸ਼ਬੋਰਡ',
      metricsSubtitle: '01_Dashboard ਅਤੇ ਮਾਸਟਰ ਸ਼ੀਟ ਤੋਂ ਤਾਜ਼ਾ ਅੰਕੜੇ',
      latestVideosTitle: 'ਤਾਜ਼ਾ YouTube ਵੀਡੀਓਜ਼',
      viewAllVideos: 'ਸਾਰੀਆਂ ਵੀਡੀਓਜ਼ ਦੇਖੋ',
      remindersTitle: 'ਜ਼ਰੂਰੀ ਰਿਮਾਈਂਡਰ',
      manageInAdmin: 'ਐਡਮਿਨ ਵਿੱਚ ਦੇਖੋ',
      searchResultsTitle: 'ਖੋਜ ਦੇ ਨਤੀਜੇ',
      clearSearch: 'ਖੋਜ ਸਾਫ਼ ਕਰੋ',
      lessonsLabel: 'ਪਾਠ',
      videosLabel: 'ਵੀਡੀਓਜ਼',
      socialHubTitle: 'ਸਾਂਝਾ ਕਰੋ ਤੇ ਜੁੜੋ',
      socialHubSub: 'ਵੈੱਬਸਾਈਟ, YouTube, WhatsApp, Facebook ਅਤੇ Instagram ਨਾਲ ਜੁੜੋ ਜਾਂ QR ਸਕੈਨ ਕਰੋ।',
      openLink: 'ਖੋਲ੍ਹੋ',
      showQr: 'QR',
      linkNotSet:
        'ਇਹ ਲਿੰਕ ਅਜੇ ਅੱਪਡੇਟ ਕਰਨ ਵਾਲਾ ਹੈ (Pending) — Admin → Social Links ਤੋਂ ਇਸਨੂੰ ਜੋੜਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
      pendingBadge: 'ਅੱਪਡੇਟ ਬਾਕੀ',
      liveBadge: 'LIVE',
      editInAdmin: 'ਐਡਮਿਨ ਵਿੱਚ ਲਿੰਕ ਜੋੜੋ',
      loadingVideos: 'YouTube ਚੈਨਲ ਤੋਂ ਤਾਜ਼ਾ ਵੀਡੀਓਜ਼ ਲੋਡ ਹੋ ਰਹੀਆਂ ਹਨ...',
      noLiveVideos: 'ਇਸ ਵੇਲੇ ਕੋਈ ਲਾਈਵ YouTube ਵੀਡੀਓ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।',
      openChannel: 'YouTube ਚੈਨਲ ਖੋਲ੍ਹੋ',
    },
    classes: {
      title: 'ਜਮਾਤਾਂ ਅਤੇ ਵਿਸ਼ੇ',
      subtitle: 'ਜਮਾਤ 1 ਤੋਂ 5 ਤੱਕ ਪੰਜਾਬੀ, ਗਣਿਤ, ਅੰਗਰੇਜ਼ੀ, ਵਾਤਾਵਰਨ ਤੇ ਹਿੰਦੀ',
      selectClass: 'ਜਮਾਤ',
      selectSubject: 'ਵਿਸ਼ਾ',
      allSubjects: 'ਸਾਰੇ ਵਿਸ਼ੇ',
      chaptersTitle: 'ਪਾਠ ਅਤੇ ਵਿਸ਼ੇ',
      chapterPrefix: 'ਪਾਠ',
      questionsCount: 'ਪ੍ਰਸ਼ਨ',
      startClassroom: 'ਕਲਾਸਰੂਮ ਵਿੱਚ ਖੋਲ੍ਹੋ',
      emptySubject: 'ਇਸ ਜਮਾਤ ਅਤੇ ਵਿਸ਼ੇ ਲਈ ਪਾਠ ਜਲਦੀ ਜੋੜੇ ਜਾਣਗੇ।',
      readyToolsTitle: 'ਤਿਆਰ ਕਲਾਸਰੂਮ ਟੂਲਜ਼ ਤੇ ਵਿਸ਼ੇ',
      readyToolsSub: 'ਸਿੱਧਾ ਗ੍ਰੀਨ ਬੋਰਡ ਤੇ ਵੱਡੇ ਅੱਖਰਾਂ ਵਿੱਚ ਪੜ੍ਹਾਓ',
      openBoard: 'ਬੋਰਡ ਤੇ ਖੋਲ੍ਹੋ',
    },
    classroom: {
      title: 'ਕਲਾਸਰੂਮ ਮੋਡ',
      subtitle: 'ਪੂਰੇ ਧਿਆਨ ਨਾਲ ਪੜ੍ਹਾਉਣ ਲਈ ਸਾਫ਼ ਸਕ੍ਰੀਨ',
      hideAllAnswers: 'ਸਭ ਉੱਤਰ ਛੁਪਾਓ',
      showAllAnswers: 'ਸਭ ਉੱਤਰ ਦਿਖਾਓ',
      showAnswer: 'ਉੱਤਰ ਦਿਖਾਓ',
      hideAnswer: 'ਉੱਤਰ ਛੁਪਾਓ',
      showHint: 'ਸੰਕੇਤ',
      toolsDrawer: 'ਕਲਾਸਰੂਮ ਟੂਲਜ਼',
      readingText: 'ਮੁੱਖ ਪਾਠ',
      keyPoints: 'ਯਾਦ ਰੱਖਣ ਯੋਗ ਗੱਲਾਂ',
      practiceQA: 'ਅਭਿਆਸ ਪ੍ਰਸ਼ਨ-ਉੱਤਰ',
      textSize: 'ਅੱਖਰਾਂ ਦਾ ਸਾਈਜ਼',
      focusMode: 'ਫੋਕਸ ਰੀਡਿੰਗ',
      focusModeDesc: 'ਸਿਰਫ਼ ਪਾਠ ਤੇ ਪ੍ਰਸ਼ਨਾਂ ਤੇ ਧਿਆਨ ਦਿਓ',
      lessonTimer: 'ਕਲਾਸ ਟਾਈਮਰ',
      startTimer: 'ਸ਼ੁਰੂ',
      pauseTimer: 'ਰੋਕੋ',
      resetTimer: 'ਰੀਸੈੱਟ',
      selectAnotherLesson: 'ਹੋਰ ਪਾਠ ਚੁਣੋ',
      prevLesson: 'ਪਿਛਲਾ ਪਾਠ',
      nextLesson: 'ਅਗਲਾ ਪਾਠ',
      copyLessonSummary: 'ਪਾਠ ਸਾਰ ਕਾਪੀ',
      relatedVideo: 'ਸਬੰਧਤ ਵੀਡੀਓ ਖੋਲ੍ਹੋ',
      boardThemeLabel: 'ਬੋਰਡ ਸਟਾਈਲ',
      greenBoard: 'ਗ੍ਰੀਨ ਬੋਰਡ',
      cleanPaper: 'ਸਾਫ਼ ਪੇਪਰ',
      fullscreen: 'ਫੁੱਲ ਸਕ੍ਰੀਨ',
      exitFullscreen: 'ਬਾਹਰ ਨਿਕਲੋ',
      doubleTapHint: 'ਫੁੱਲ ਸਕ੍ਰੀਨ ਲਈ ਡਬਲ-ਟੈਪ ਜਾਂ ਡਬਲ-ਕਲਿੱਕ ਕਰੋ',
      rotateHint: 'ਵਧੀਆ ਦਿੱਖ ਲਈ ਫੋਨ ਨੂੰ ਟੇਢਾ (Landscape) ਘੁਮਾਓ',
      smartboardSize: 'ਅੱਖਰ ਸਾਈਜ਼ (ਸਮਾਰਟਬੋਰਡ)',
    },
    videos: {
      title: 'ਵੀਡੀਓਜ਼ ਹੱਬ',
      subtitle: '02_Master_Video_Hub ਤੋਂ ਲੌਂਗ (16:9) ਤੇ ਸ਼ਾਰਟਸ (9:16)',
      filterClass: 'ਜਮਾਤ',
      filterSubject: 'ਵਿਸ਼ਾ',
      filterCategory: 'ਸ਼੍ਰੇਣੀ',
      filterFormat: 'ਫਾਰਮੈਟ',
      formatAll: 'ਸਾਰੇ',
      formatLong: 'ਲੌਂਗ 16:9',
      formatShort: 'ਸ਼ਾਰਟਸ 9:16',
      longSectionTitle: 'ਲੌਂਗ ਵੀਡੀਓਜ਼ (16:9)',
      shortSectionTitle: 'YouTube ਸ਼ਾਰਟਸ (9:16)',
      shortNote: 'ਸ਼ਾਰਟਸ ਲਈ ਵੱਖਰੇ ਥੰਬਨੇਲ ਦੀ ਲੋੜ ਨਹੀਂ ਹੁੰਦੀ।',
      teachers: 'ਅਧਿਆਪਕ',
      general: 'ਸਭ / ਜਨਰਲ',
      playLabel: 'ਚਲਾਓ',
      previewLabel: 'ਵੇਰਵਾ',
      qrModalTitle: 'QR ਕੋਡ ਅਤੇ ਪ੍ਰਿੰਟ ਕਾਰਡ',
      qrScanNote: 'ਫੋਨ ਕੈਮਰੇ ਨਾਲ ਸਕੈਨ ਕਰਕੇ ਵੀਡੀਓ/ਪਾਠ ਖੋਲ੍ਹੋ।',
      qrPendingNote: 'YouTube ਲਿੰਕ ਹਾਲੇ ਪੈਂਡਿੰਗ ਹੈ। ਇਹ QR ਕੋਡ ਕੋਡ-ID ਵੇਰਵਾ ਦਿਖਾਉਂਦਾ ਹੈ।',
      totalShown: 'ਕੁੱਲ ਨਤੀਜੇ',
    },
    admin: {
      title: 'ਐਡਮਿਨ ਕੰਟਰੋਲ ਪੈਨਲ',
      subtitle: 'ਥੀਮ, ਲਾਈਵ API, LIVE / HIDDEN ਕੰਟਰੋਲ ਤੇ AI Sync',
      auth: {
        title: 'ਐਡਮਿਨ ਲੌਗਇਨ',
        subtitle: 'ਸਿਰਫ਼ ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਐਡਮਿਨ ਪਹੁੰਚ।',
        emailLabel: 'ਈਮੇਲ',
        emailPlaceholder: 'ਈਮੇਲ ਦਰਜ ਕਰੋ',
        passwordLabel: 'ਪਾਸਵਰਡ',
        passwordPlaceholder: 'ਪਾਸਵਰਡ ਦਰਜ ਕਰੋ',
        showPassword: 'ਪਾਸਵਰਡ ਦਿਖਾਓ',
        hidePassword: 'ਪਾਸਵਰਡ ਛੁਪਾਓ',
        emailSignInBtn: 'ਲੌਗਇਨ ਕਰੋ',
        orDivider: 'ਜਾਂ',
        signInBtn: 'Google ਨਾਲ ਲੌਗਇਨ ਕਰੋ',
        signingIn: 'ਲੌਗਇਨ ਹੋ ਰਿਹਾ ਹੈ...',
        signOutBtn: 'ਲੌਗਆਊਟ',
        signedInAs: 'ਐਡਮਿਨ',
        publicOpenNote: 'ਹੋਮ, ਜਮਾਤਾਂ, ਕਲਾਸਰੂਮ ਤੇ ਵੀਡੀਓਜ਼ ਸਭ ਲਈ ਖੁੱਲ੍ਹੇ ਹਨ।',
        signInError: 'ਲੌਗਇਨ ਪੂਰਾ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        invalidCredentials: 'ਈਮੇਲ ਜਾਂ ਪਾਸਵਰਡ ਸਹੀ ਨਹੀਂ ਹੈ।',
        missingFields: 'ਕਿਰਪਾ ਕਰਕੇ ਈਮੇਲ ਅਤੇ ਪਾਸਵਰਡ ਦਰਜ ਕਰੋ।',
        rememberDevice: "ਇਸ ਡਿਵਾਈਸ 'ਤੇ ਯਾਦ ਰੱਖੋ",
        forgotPasswordLink: 'ਪਾਸਵਰਡ ਭੁੱਲ ਗਏ? (Reset)',
        resetSending: 'ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ...',
        resetSentGeneric: 'ਜੇ ਇਹ ਈਮੇਲ ਰਜਿਸਟਰਡ ਹੈ, ਤਾਂ ਪਾਸਵਰਡ ਰੀਸੈੱਟ ਲਿੰਕ ਭੇਜ ਦਿੱਤਾ ਗਿਆ ਹੈ।',
        resetEnterEmail: 'ਪਾਸਵਰਡ ਰੀਸੈੱਟ ਕਰਨ ਲਈ ਪਹਿਲਾਂ ਉੱਪਰ ਈਮੇਲ ਦਰਜ ਕਰੋ।',
        emailTab: 'ਈਮੇਲ / ਪਾਸਵਰਡ',
        phoneTab: 'ਮੋਬਾਈਲ OTP',
        phoneLabel: 'ਮੋਬਾਈਲ ਨੰਬਰ',
        phonePlaceholder: '+91XXXXXXXXXX',
        sendOtpBtn: 'OTP ਭੇਜੋ',
        sendingOtp: 'OTP ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ...',
        otpLabel: '6-ਅੰਕਾਂ ਦਾ OTP',
        otpPlaceholder: 'OTP ਦਰਜ ਕਰੋ',
        verifyOtpBtn: 'OTP ਤਸਦੀਕ ਕਰੋ',
        otpSentMsg: 'OTP ਭੇਜ ਦਿੱਤਾ ਗਿਆ ਹੈ। ਕਿਰਪਾ ਕਰਕੇ SMS ਕੋਡ ਦਰਜ ਕਰੋ।',
        changePhone: 'ਨੰਬਰ ਬਦਲੋ',
        invalidPhone: 'ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ +91 ਮੋਬਾਈਲ ਨੰਬਰ ਦਰਜ ਕਰੋ।',
        invalidOtp: 'ਕਿਰਪਾ ਕਰਕੇ 6-ਅੰਕਾਂ ਦਾ ਸਹੀ OTP ਦਰਜ ਕਰੋ।',
      },
      security: {
        heading: 'ਸੁਰੱਖਿਆ ਤੇ ਟੀਮ',
        subtitle: 'ਪਾਸਵਰਡ ਸੈੱਟਅੱਪ, ਲੌਗਇਨ ਵਿਕਲਪ ਅਤੇ ਐਡਮਿਨ ਟੀਮ ਮਨਜ਼ੂਰੀ ਕੰਟਰੋਲ।',
        passwordCardTitle: 'ਪਾਸਵਰਡ ਸੈੱਟਅੱਪ (Firebase Auth)',
        passwordLinkedDesc: 'ਤੁਹਾਡਾ ਪਾਸਵਰਡ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ Firebase Auth ਨਾਲ ਜੁੜਿਆ ਹੋਇਆ ਹੈ। ਤੁਸੀਂ ਹੇਠਾਂ ਤੋਂ ਇਸਨੂੰ ਬਦਲ ਸਕਦੇ ਹੋ।',
        passwordNotLinkedDesc: 'ਇੱਕ ਵਾਰ ਆਪਣਾ ਪਾਸਵਰਡ ਸੈੱਟ ਕਰੋ ਤਾਂ ਜੋ ਤੁਸੀਂ ਕਿਸੇ ਵੀ ਡਿਵਾਈਸ ਤੋਂ ਈਮੇਲ + ਪਾਸਵਰਡ ਨਾਲ ਲੌਗਇਨ ਕਰ ਸਕੋ।',
        newPasswordLabel: 'ਨਵਾਂ ਪਾਸਵਰਡ',
        newPasswordPlaceholder: 'ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰ',
        confirmPasswordLabel: 'ਪਾਸਵਰਡ ਦੁਬਾਰਾ ਦਰਜ ਕਰੋ',
        confirmPasswordPlaceholder: 'ਉਹੀ ਪਾਸਵਰਡ ਦੁਬਾਰਾ ਦਰਜ ਕਰੋ',
        savePasswordBtn: 'ਪਾਸਵਰਡ ਸੇਵ ਕਰੋ',
        updatePasswordBtn: 'ਪਾਸਵਰਡ ਅੱਪਡੇਟ ਕਰੋ',
        savingPassword: 'ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ...',
        passwordLinkedSuccess: 'ਪਾਸਵਰਡ ਸੁਰੱਖਿਅਤ ਢੰਗ ਨਾਲ ਸੈੱਟ ਹੋ ਗਿਆ!',
        passwordUpdatedSuccess: 'ਪਾਸਵਰਡ ਸਫਲਤਾਪੂਰਵਕ ਅੱਪਡੇਟ ਹੋ ਗਿਆ!',
        passwordTooShort: 'ਪਾਸਵਰਡ ਘੱਟੋ-ਘੱਟ 8 ਅੱਖਰਾਂ ਦਾ ਹੋਣਾ ਚਾਹੀਦਾ ਹੈ।',
        passwordMismatch: 'ਦੋਵੇਂ ਪਾਸਵਰਡ ਆਪਸ ਵਿੱਚ ਮੇਲ ਨਹੀਂ ਖਾਂਦੇ।',
        reauthRequired: 'ਸੁਰੱਖਿਆ ਲਈ ਕਿਰਪਾ ਕਰਕੇ ਲਾਗਆਊਟ ਕਰਕੇ Google ਨਾਲ ਦੁਬਾਰਾ ਲੌਗਇਨ ਕਰੋ ਅਤੇ ਫਿਰ ਪਾਸਵਰਡ ਸੈੱਟ ਕਰੋ।',
        providerDisabled: 'Firebase Console → Authentication → Sign-in method ਵਿੱਚ Email/Password ਚਾਲੂ ਕਰੋ।',
        passwordError: 'ਪਾਸਵਰਡ ਸੇਵ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        loginMethodsTitle: 'ਲੌਗਇਨ ਸਕ੍ਰੀਨ ਕੰਟਰੋਲ',
        loginMethodsSub: 'ਪਬਲਿਕ Admin ਲੌਗਇਨ ਕਾਰਡ ’ਤੇ ਕਿਹੜੇ ਬਟਨ ਦਿਖਾਉਣੇ ਹਨ।',
        showGoogleToggleLabel: "ਲੌਗਇਨ ਸਕ੍ਰੀਨ 'ਤੇ 'Google ਨਾਲ ਲੌਗਇਨ ਕਰੋ' ਦਿਖਾਓ",
        showEmailToggleLabel: "ਲੌਗਇਨ ਸਕ੍ਰੀਨ 'ਤੇ 'ਈਮੇਲ ਤੇ ਪਾਸਵਰਡ' ਦਿਖਾਓ",
        showPhoneToggleLabel: "ਲੌਗਇਨ ਸਕ੍ਰੀਨ 'ਤੇ 'Phone OTP' ਦਿਖਾਓ",
        safetyLockNote: 'ਸੁਰੱਖਿਆ ਲਾਕ: ਘੱਟੋ-ਘੱਟ ਇੱਕ ਲੌਗਇਨ ਤਰੀਕਾ ਹਮੇਸ਼ਾਂ ਚਾਲੂ ਰਹੇਗਾ।',
        safetyLockBlocked: 'ਸਾਰੇ ਲੌਗਇਨ ਤਰੀਕੇ ਇੱਕੋ ਵੇਲੇ ਬੰਦ ਨਹੀਂ ਕੀਤੇ ਜਾ ਸਕਦੇ।',
        noPasswordWarn: 'ਸਲਾਹ: Google ਲੌਗਇਨ ਬੰਦ ਕਰਨ ਤੋਂ ਪਹਿਲਾਂ ਉੱਪਰ ਆਪਣਾ ਪਾਸਵਰਡ ਜ਼ਰੂਰ ਸੈੱਟ ਕਰ ਲਓ।',
        superAdminOnlyNote: 'ਟੀਮ ਅਤੇ ਲੌਗਇਨ ਵਿਕਲਪਾਂ ਵਿੱਚ ਬਦਲਾਅ ਕਰਨ ਦੀ ਇਜਾਜ਼ਤ ਸਿਰਫ਼ Super-Admin ਕੋਲ ਹੈ।',
        teamHeading: 'ਐਡਮਿਨ ਟੀਮ ਮਨਜ਼ੂਰੀ (admin_access_list)',
        teamSub: 'ਸਿਰਫ਼ Super-Admin ਹੋਰ Gmail ID ਜਾਂ +91 ਮੋਬਾਈਲ ਨੰਬਰ ਜੋੜ, ਮਨਜ਼ੂਰ, ਬਲਾਕ ਜਾਂ ਹਟਾ ਸਕਦੇ ਹਨ।',
        coreProtectedNote: 'ਮੁੱਖ Super-Admin ਖਾਤੇ ਸੁਰੱਖਿਅਤ ਹਨ ਅਤੇ ਹਟਾਏ ਜਾਂ ਬਲਾਕ ਨਹੀਂ ਕੀਤੇ ਜਾ ਸਕਦੇ।',
        typeEmail: 'ਈਮੇਲ (Gmail)',
        typePhone: 'ਮੋਬਾਈਲ (+91)',
        emailInputPlaceholder: 'ਨਵੀਂ ਈਮੇਲ ਦਰਜ ਕਰੋ',
        phoneInputPlaceholder: '+91XXXXXXXXXX',
        roleAdmin: 'ਐਡਮਿਨ',
        roleSuperAdmin: 'ਸੁਪਰ-ਐਡਮਿਨ',
        loggedInAccountLabel: 'ਲੌਗਇਨ ਖਾਤਾ',
        roleLabel: 'ਰੋਲ',
        permanentSuperAdminBadge: '🔒 ਪੱਕਾ ਸੁਪਰ-ਐਡਮਿਨ',
        duplicateMemberError: 'ਇਹ ਈਮੇਲ ਜਾਂ ਨੰਬਰ ਪਹਿਲਾਂ ਹੀ ਲਿਸਟ ਵਿੱਚ ਮੌਜੂਦ ਹੈ।',
        memberAddedSuccess: 'ਸਫਲਤਾਪੂਰਵਕ ਲਿਸਟ ਵਿੱਚ ਸ਼ਾਮਲ ਹੋ ਗਿਆ।',
        statusApproved: 'APPROVED',
        statusPending: 'PENDING',
        statusBlocked: 'BLOCKED',
        addMemberBtn: 'ਸ਼ਾਮਲ ਕਰੋ',
        savingMember: 'ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ...',
        approveBtn: 'ਮਨਜ਼ੂਰ',
        blockBtn: 'ਬਲਾਕ',
        removeBtn: 'ਹਟਾਓ',
        emptyTeam: 'ਅਜੇ ਕੋਈ ਵਾਧੂ ਐਡਮਿਨ ਨਹੀਂ ਜੋੜਿਆ ਗਿਆ।',
        invalidIdentifier: 'ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ ਈਮੇਲ ਜਾਂ +91 10-ਅੰਕਾਂ ਦਾ ਨੰਬਰ ਦਰਜ ਕਰੋ।',
        memberSaved: 'ਟੀਮ ਸੂਚੀ ਅੱਪਡੇਟ ਹੋ ਗਈ!',
        memberRemoved: 'ਐਡਮਿਨ ਐਂਟਰੀ ਹਟਾ ਦਿੱਤੀ ਗਈ।',
        memberError: 'ਕਾਰਵਾਈ ਪੂਰੀ ਨਹੀਂ ਹੋ ਸਕੀ। ਕਿਰਪਾ ਕਰਕੇ ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
        refreshTeam: 'ਰਿਫ਼ਰੈਸ਼',
      },
      visibility: {
        sectionsHeading: 'ਮੁੱਖ ਸੈਕਸ਼ਨ LIVE / HIDDEN',
        videosItemsHeading: 'ਵੀਡੀਓਜ਼ LIVE / HIDDEN',
        toolsItemsHeading: 'ਕਲਾਸਰੂਮ ਟੈਂਪਲੇਟ LIVE / HIDDEN',
        socialItemsHeading: 'ਸੋਸ਼ਲ ਲਿੰਕ LIVE / HIDDEN',
        masterVideosLabel: 'ਵੀਡੀਓਜ਼ ਸੈਕਸ਼ਨ (Home ਤੇ Videos Hub)',
        masterToolsLabel: 'ਕਲਾਸਰੂਮ ਟੂਲਜ਼ (Classes ਤੇ Classroom)',
        masterSocialsLabel: 'ਸਾਂਝਾ ਕਰੋ ਤੇ ਜੁੜੋ (Social & QR Hub)',
        savedCloud: 'Firestore ਵਿੱਚ ਸੇਵ ਹੋ ਗਿਆ!',
        savingCloud: 'ਸੇਵ ਹੋ ਰਿਹਾ ਹੈ...',
        saveFailed: 'Firestore ਵਿੱਚ ਸੇਵ ਨਹੀਂ ਹੋਇਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।',
      },
      tabs: {
        themes: '7 ਥੀਮਜ਼',
        api: 'API ਸੈਟਿੰਗਜ਼',
        visibility: 'LIVE / HIDDEN',
        reminders: 'ਡੈਸ਼ਬੋਰਡ ਤੇ ਰਿਮਾਈਂਡਰ',
        aiSync: 'AI Sync',
        socialLinks: 'Social Links',
        security: 'ਸੁਰੱਖਿਆ ਤੇ ਟੀਮ',
      },
      socialAdmin: {
        heading: 'ਸਾਂਝਾ ਕਰੋ ਤੇ ਜੁੜੋ — 7 ਲਿੰਕ',
        sub: 'ਇੱਥੇ ਆਪਣੇ ਅਸਲੀ ਲਿੰਕ ਪੇਸਟ ਕਰਕੇ ਸੇਵ ਕਰੋ। ਹੋਮ ਪੇਜ ਤੇ QR ਕਾਰਡ ਆਪਣੇ-ਆਪ ਅੱਪਡੇਟ ਹੋ ਜਾਣਗੇ।',
        saveBtn: 'ਸਾਰੇ ਲਿੰਕ ਸੇਵ ਕਰੋ',
        savedMsg: 'ਸਾਰੇ Social ਲਿੰਕ ਸੇਵ ਹੋ ਗਏ!',
        urlPlaceholder: 'https://...',
        handleLabel: 'ਛੋਟਾ ਨਾਮ / ਹੈਂਡਲ',
      },
      aiSync: {
        heading: 'AI Sync — ਹਦਾਇਤਾਂ ਤੇ ਬਿਲਡ ਲੌਗ',
        sub: '05_AI_Instructions ਤੋਂ ਤਾਜ਼ਾ ਹਦਾਇਤਾਂ ਲਓ ਅਤੇ 06_Build_Log ਵਿੱਚ ਰਿਪੋਰਟ ਭੇਜੋ।',
        currentVersion: 'ਮੌਜੂਦਾ ਵਰਜ਼ਨ',
        lastSync: 'ਆਖਰੀ ਸਿੰਕ',
        copyPrompt: 'Copy Pending Prompt',
        copiedPrompt: 'ਕਾਪੀ ਹੋ ਗਿਆ!',
        pendingStatus: 'PENDING ਹਦਾਇਤ',
        noPending: 'ਇਸ ਐਪ ਲਈ ਕੋਈ PENDING ਹਦਾਇਤ ਨਹੀਂ ਹੈ।',
        matchedApp: 'ਫਿਲਟਰ ਕੀਤਾ ਐਪ',
        otherPending: 'ਇਸ ਐਪ ਦੀਆਂ ਹੋਰ ਹਦਾਇਤਾਂ',
        changelogTitle: 'Build Changelog',
        changelogSub: 'V1 ਤੋਂ V2 ਤੱਕ ਪੂਰੇ ਹੋਏ ਸਾਰੇ ਬਦਲਾਅ',
        copyReport: 'Copy Full Report',
        copiedReport: 'ਪੂਰੀ ਰਿਪੋਰਟ ਕਾਪੀ ਹੋ ਗਈ!',
        refreshInstructions: 'ਨਵੀਆਂ ਹਦਾਇਤਾਂ ਰਿਫ਼ਰੈਸ਼ ਕਰੋ',
        refreshing: 'ਰਿਫ਼ਰੈਸ਼ ਹੋ ਰਿਹਾ ਹੈ...',
        refreshedOk: '05_AI_Instructions ਤੋਂ ਤਾਜ਼ਾ ਹਦਾਇਤਾਂ ਲੋਡ ਹੋ ਗਈਆਂ।',
        refreshedFallback: 'ਸ਼ੀਟ ਨਾਲ ਕੁਨੈਕਸ਼ਨ ਨਹੀਂ ਹੋਇਆ — ਮੌਜੂਦਾ/ਆਫਲਾਈਨ ਡੇਟਾ ਦਿਖ ਰਿਹਾ ਹੈ।',
        completedTitle: 'ਪੂਰੇ ਹੋਏ ਅੱਪਡੇਟ (Completed Updates)',
        completedSub: 'Direct Updates ਅਤੇ ਪੂਰੀਆਂ ਹੋਈਆਂ ਸ਼ੀਟ ਹਦਾਇਤਾਂ',
        pendingTitle: 'ਬਾਕੀ ਹਦਾਇਤਾਂ (Pending Instructions)',
        pendingSub: '05_AI_Instructions (PENDING) ਅਤੇ ਅਜੇ ਅਣਜੁੜੇ ਲਿੰਕ',
        copyPendingPrompt: 'Copy Pending Prompt',
        copyFullReport: 'Copy Full Report',
        syncLogBtn: 'Sync Log to Sheet',
        syncingLog: 'ਭੇਜਿਆ ਜਾ ਰਿਹਾ ਹੈ...',
        syncLogSent: '06_Build_Log ਨੂੰ ਰਿਪੋਰਟ ਸੁਰੱਖਿਅਤ ਤਰੀਕੇ ਨਾਲ ਭੇਜ ਦਿੱਤੀ ਗਈ।',
        syncLogFailed: 'ਲੌਗ ਭੇਜਣ ਵਿੱਚ ਸਮੱਸਿਆ ਆਈ। API URL ਜਾਂਚੋ।',
        pendingSocialTag: 'ਅਣਜੁੜਿਆ ਲਿੰਕ (Pending)',
        directUpdateTag: 'Direct Update',
        sheetDoneTag: 'Sheet DONE',
        openSocialLinks: 'Social Links ਖੋਲ੍ਹੋ',
        noPendingItems: 'ਇਸ ਵੇਲੇ ਕੋਈ PENDING ਹਦਾਇਤ ਜਾਂ ਅਣਜੁੜਿਆ ਲਿੰਕ ਨਹੀਂ ਹੈ!',
      },
      themesHeading: '7 ਆਧੁਨਿਕ ਥੀਮਜ਼',
      themesSub: 'ਇੱਕ ਕਲਿੱਕ ਨਾਲ ਪੂਰੀ ਵੈੱਬਸਾਈਟ ਦਾ ਰੰਗ ਤੇ ਸਟਾਈਲ ਬਦਲੋ।',
      activeTheme: 'ਚਾਲੂ ਥੀਮ',
      applyTheme: 'ਲਾਗੂ ਕਰੋ',
      extensibleHint: 'ਨਵੇਂ ਥੀਮ ਸਿੱਧਾ src/config/themes.ts ਐਰੇ ਵਿੱਚ ਜੋੜੇ ਜਾ ਸਕਦੇ ਹਨ।',
      apiHeading: 'ਗੂਗਲ ਸ਼ੀਟ API ਕੁਨੈਕਸ਼ਨ',
      apiSub: 'ਲਾਈਵ API URL ਬਦਲੋ, ਟੈਸਟ ਕਰੋ ਅਤੇ ਡੇਟਾ ਦੁਬਾਰਾ ਸਿੰਕ ਕਰੋ।',
      apiUrlLabel: 'Apps Script API Base URL',
      testConnection: 'ਕੁਨੈਕਸ਼ਨ ਟੈਸਟ ਕਰੋ',
      saveAndSync: 'ਸੇਵ ਤੇ ਸਿੰਕ ਕਰੋ',
      resetDefaultUrl: 'ਡਿਫਾਲਟ URL',
      testing: 'ਟੈਸਟ ਹੋ ਰਿਹਾ ਹੈ...',
      connectionSuccess: 'ਕੁਨੈਕਸ਼ਨ ਸਫਲ ਰਿਹਾ',
      connectionFailed: 'ਕੁਨੈਕਸ਼ਨ ਨਹੀਂ ਹੋ ਸਕਿਆ',
      latency: 'ਸਮਾਂ',
      recordsFound: 'ਰਿਕਾਰਡ ਮਿਲੇ',
      invalidUrl: 'ਕਿਰਪਾ ਕਰਕੇ ਸਹੀ https:// URL ਦਰਜ ਕਰੋ।',
      visibilityHeading: 'ਹੋਮ ਸੈਕਸ਼ਨ ਦਿਖਾਓ / ਛੁਪਾਓ',
      visibilitySub: 'ਕਿਸੇ ਵੀ ਸੈਕਸ਼ਨ ਨੂੰ ਤੁਰੰਤ LIVE ਜਾਂ HIDDEN ਕਰੋ।',
      sections: {
        heroBanner: 'ਮੁੱਖ ਹੀਰੋ ਬੈਨਰ',
        quickClasses: 'ਜਮਾਤ 1–5 ਤੇਜ਼ ਬਟਨ',
        dashboardMetrics: 'ਲਾਈਵ ਡੈਸ਼ਬੋਰਡ ਅੰਕੜੇ',
        latestVideos: 'ਤਾਜ਼ਾ ਵੀਡੀਓਜ਼ ਸੈਕਸ਼ਨ',
        remindersPreview: 'ਰਿਮਾਈਂਡਰ ਝਲਕ',
      },
      remindersHeading: 'ਰਿਮਾਈਂਡਰ ਸੈਂਟਰ',
      remindersSub: '03_Reminder_Center ਤੋਂ ਲਾਈਵ ਕੰਮ ਤੇ ਪ੍ਰਾਇਓਰਿਟੀ',
      nextActionLabel: 'ਅਗਲਾ ਕਦਮ',
      allPriorities: 'ਸਭ ਪ੍ਰਾਇਓਰਿਟੀ',
      noReminders: 'ਇਸ ਫਿਲਟਰ ਲਈ ਕੋਈ ਰਿਮਾਈਂਡਰ ਨਹੀਂ ਹੈ।',
    },
  },
  hi: {
    appName: 'प्राइमरी शिक्षा पंजाब',
    appShort: 'प्राइमरी पंजाब',
    nav: {
      home: 'होम',
      classes: 'कक्षाएँ',
      classroom: 'क्लासरूम',
      videos: 'वीडियो',
      admin: 'एडमिन',
    },
    common: {
      search: 'खोजें',
      all: 'सभी',
      clear: 'साफ़ करें',
      loading: 'लाइव डेटा लोड हो रहा है...',
      refresh: 'रिफ़्रेश करें',
      liveSynced: 'गूगल शीट से लाइव',
      offlineFallback: 'सैंपल मोड (ऑफ़लाइन)',
      updatedAt: 'अपडेट',
      open: 'खोलें',
      close: 'बंद करें',
      shareWhatsapp: 'व्हाट्सऐप शेयर',
      qrPrint: 'QR / प्रिंट',
      printCard: 'प्रिंट करें',
      copyLink: 'लिंक कॉपी',
      copied: 'कॉपी हो गया',
      watchYoutube: 'YouTube पर देखें',
      linkPending: 'लिंक पेंडिंग',
      thumbPending: 'थंबनेल पेंडिंग',
      noResults: 'कोई परिणाम नहीं मिला',
      tryDifferentFilter: 'कृपया दूसरा फ़िल्टर या खोज शब्द चुनें।',
      live: 'LIVE',
      hidden: 'HIDDEN',
      themeBtn: 'थीम बदलें',
    },
    home: {
      heroKicker: 'PSEB कक्षा 1 से 5',
      heroTitle: 'प्राइमरी शिक्षा — स्मार्ट हब',
      heroSubtitle:
        'पाठ, अभ्यास, क्लासरूम मोड और YouTube वीडियो सीधे आपकी लाइव गूगल शीट से जुड़े हुए।',
      searchPlaceholder: 'पाठ, विषय या वीडियो खोजें...',
      browseClasses: 'कक्षाएँ खोलें',
      openVideos: 'वीडियो देखें',
      quickClassesTitle: 'कक्षा चुनें',
      classCardSub: 'पाठ व अभ्यास',
      metricsTitle: 'लाइव डैशबोर्ड',
      metricsSubtitle: '01_Dashboard और मास्टर शीट से ताज़ा आँकड़े',
      latestVideosTitle: 'ताज़ा YouTube वीडियो',
      viewAllVideos: 'सभी देखें',
      remindersTitle: 'ज़रूरी रिमाइंडर',
      manageInAdmin: 'एडमिन में देखें',
      searchResultsTitle: 'खोज परिणाम',
      clearSearch: 'खोज साफ़ करें',
      lessonsLabel: 'पाठ',
      videosLabel: 'वीडियो',
      socialHubTitle: 'साझा करें और जुड़ें',
      socialHubSub: 'वेबसाइट, YouTube, WhatsApp, Facebook और Instagram से जुड़ें या QR स्कैन करें।',
      openLink: 'खोलें',
      showQr: 'QR',
      linkNotSet:
        'ਇਹ ਲਿੰਕ ਅਜੇ ਅੱਪਡੇਟ ਕਰਨ ਵਾਲਾ ਹੈ (Pending) — Admin → Social Links ਤੋਂ ਇਸਨੂੰ ਜੋੜਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
      pendingBadge: 'Pending',
      liveBadge: 'LIVE',
      editInAdmin: 'एडमिन में जोड़ें',
      loadingVideos: 'YouTube चैनल से ताज़ा वीडियो लोड हो रहे हैं...',
      noLiveVideos: 'अभी कोई लाइव YouTube वीडियो उपलब्ध नहीं है।',
      openChannel: 'YouTube चैनल खोलें',
    },
    classes: {
      title: 'कक्षाएँ और विषय',
      subtitle: 'कक्षा 1 से 5 तक पंजाबी, गणित, अंग्रेज़ी, पर्यावरण और हिन्दी',
      selectClass: 'कक्षा',
      selectSubject: 'विषय',
      allSubjects: 'सभी विषय',
      chaptersTitle: 'पाठ और विषय',
      chapterPrefix: 'पाठ',
      questionsCount: 'प्रश्न',
      startClassroom: 'क्लासरूम में खोलें',
      emptySubject: 'इस कक्षा और विषय के पाठ जल्द जोड़े जाएँगे।',
      readyToolsTitle: 'तैयार क्लासरूम टूल्स व विषय',
      readyToolsSub: 'सीधे ग्रीन बोर्ड पर बड़े अक्षरों में पढ़ाएँ',
      openBoard: 'बोर्ड पर खोलें',
    },
    classroom: {
      title: 'क्लासरूम मोड',
      subtitle: 'पूरे ध्यान से पढ़ाने के लिए साफ़ स्क्रीन',
      hideAllAnswers: 'सभी उत्तर छिपाएँ',
      showAllAnswers: 'सभी उत्तर दिखाएँ',
      showAnswer: 'उत्तर दिखाएँ',
      hideAnswer: 'उत्तर छिपाएँ',
      showHint: 'संकेत',
      toolsDrawer: 'क्लासरूम टूल्स',
      readingText: 'मुख्य पाठ',
      keyPoints: 'मुख्य बिंदु',
      practiceQA: 'अभ्यास प्रश्न-उत्तर',
      textSize: 'अक्षर आकार',
      focusMode: 'फ़ोकस रीडिंग',
      focusModeDesc: 'सिर्फ़ पाठ और प्रश्नों पर ध्यान दें',
      lessonTimer: 'क्लास टाइमर',
      startTimer: 'शुरू',
      pauseTimer: 'रोकें',
      resetTimer: 'रीसेट',
      selectAnotherLesson: 'अन्य पाठ चुनें',
      prevLesson: 'पिछला पाठ',
      nextLesson: 'अगला पाठ',
      copyLessonSummary: 'पाठ सारांश कॉपी',
      relatedVideo: 'संबंधित वीडियो खोलें',
      boardThemeLabel: 'बोर्ड स्टाइल',
      greenBoard: 'ग्रीन बोर्ड',
      cleanPaper: 'साफ़ पेपर',
      fullscreen: 'फ़ुल स्क्रीन',
      exitFullscreen: 'बाहर निकलें',
      doubleTapHint: 'फ़ुल स्क्रीन के लिए डबल-टैप या डबल-क्लिक करें',
      rotateHint: 'बेहतर दृश्य के लिए फ़ोन को आड़ा (Landscape) घुमाएँ',
      smartboardSize: 'अक्षर आकार (स्मार्टबोर्ड)',
    },
    videos: {
      title: 'वीडियो हब',
      subtitle: '02_Master_Video_Hub से लॉन्ग (16:9) और शॉर्ट्स (9:16)',
      filterClass: 'कक्षा',
      filterSubject: 'विषय',
      filterCategory: 'श्रेणी',
      filterFormat: 'फ़ॉर्मेट',
      formatAll: 'सभी',
      formatLong: 'लॉन्ग 16:9',
      formatShort: 'शॉर्ट्स 9:16',
      longSectionTitle: 'लॉन्ग वीडियो (16:9)',
      shortSectionTitle: 'YouTube शॉर्ट्स (9:16)',
      shortNote: 'शॉर्ट्स के लिए अलग थंबनेल आवश्यक नहीं है।',
      teachers: 'शिक्षक',
      general: 'सभी / सामान्य',
      playLabel: 'चलाएँ',
      previewLabel: 'विवरण',
      qrModalTitle: 'QR कोड और प्रिंट कार्ड',
      qrScanNote: 'फ़ोन कैमरे से स्कैन करके वीडियो/पाठ खोलें।',
      qrPendingNote: 'YouTube लिंक अभी पेंडिंग है। यह QR कोड ID विवरण दिखाता है।',
      totalShown: 'कुल परिणाम',
    },
    admin: {
      title: 'एडमिन कंट्रोल पैनल',
      subtitle: 'थीम, लाइव API, LIVE / HIDDEN कंट्रोल व AI Sync',
      auth: {
        title: 'एडमिन लॉगिन',
        subtitle: 'केवल अधिकृत एडमिन पहुँच।',
        emailLabel: 'ईमेल',
        emailPlaceholder: 'ईमेल दर्ज करें',
        passwordLabel: 'पासवर्ड',
        passwordPlaceholder: 'पासवर्ड दर्ज करें',
        showPassword: 'पासवर्ड दिखाएँ',
        hidePassword: 'पासवर्ड छिपाएँ',
        emailSignInBtn: 'लॉगिन करें',
        orDivider: 'या',
        signInBtn: 'Google से लॉगिन करें',
        signingIn: 'लॉगिन हो रहा है...',
        signOutBtn: 'लॉगआउट',
        signedInAs: 'एडमिन',
        publicOpenNote: 'होम, कक्षाएँ, क्लासरूम और वीडियो सभी के लिए खुले हैं।',
        signInError: 'लॉगिन पूरा नहीं हो सका। कृपया पुनः प्रयास करें।',
        invalidCredentials: 'ईमेल या पासवर्ड सही नहीं है।',
        missingFields: 'कृपया ईमेल और पासवर्ड दर्ज करें।',
        rememberDevice: 'इस डिवाइस पर याद रखें',
        forgotPasswordLink: 'पासवर्ड भूल गए? (Reset)',
        resetSending: 'भेजा जा रहा है...',
        resetSentGeneric: 'यदि यह ईमेल पंजीकृत है, तो पासवर्ड रीसेट लिंक भेज दिया गया है।',
        resetEnterEmail: 'रीसेट करने के लिए पहले ऊपर ईमेल दर्ज करें।',
        emailTab: 'ईमेल / पासवर्ड',
        phoneTab: 'मोबाइल OTP',
        phoneLabel: 'मोबाइल नंबर',
        phonePlaceholder: '+91XXXXXXXXXX',
        sendOtpBtn: 'OTP भेजें',
        sendingOtp: 'OTP भेजा जा रहा है...',
        otpLabel: '6-अंकों का OTP',
        otpPlaceholder: 'OTP दर्ज करें',
        verifyOtpBtn: 'OTP सत्यापित करें',
        otpSentMsg: 'OTP भेज दिया गया है। कृपया SMS कोड दर्ज करें।',
        changePhone: 'नंबर बदलें',
        invalidPhone: 'कृपया सही +91 मोबाइल नंबर दर्ज करें।',
        invalidOtp: 'कृपया 6-अंकों का सही OTP दर्ज करें।',
      },
      security: {
        heading: 'सुरक्षा व टीम',
        subtitle: 'पासवर्ड सेटअप, लॉगिन विकल्प और एडमिन टीम अनुमतियाँ।',
        passwordCardTitle: 'पासवर्ड सेटअप (Firebase Auth)',
        passwordLinkedDesc: 'आपका पासवर्ड Firebase Auth से सुरक्षित रूप से जुड़ा हुआ है। आप नीचे से इसे बदल सकते हैं।',
        passwordNotLinkedDesc: 'एक बार अपना पासवर्ड सेट करें ताकि आप किसी भी डिवाइस से ईमेल + पासवर्ड से लॉगिन कर सकें।',
        newPasswordLabel: 'नया पासवर्ड',
        newPasswordPlaceholder: 'कम से कम 8 अक्षर',
        confirmPasswordLabel: 'पासवर्ड दोबारा दर्ज करें',
        confirmPasswordPlaceholder: 'वही पासवर्ड दोबारा दर्ज करें',
        savePasswordBtn: 'पासवर्ड सेव करें',
        updatePasswordBtn: 'पासवर्ड अपडेट करें',
        savingPassword: 'सेव हो रहा है...',
        passwordLinkedSuccess: 'पासवर्ड सफलतापूर्वक सेट हो गया!',
        passwordUpdatedSuccess: 'पासवर्ड सफलतापूर्वक अपडेट हो गया!',
        passwordTooShort: 'पासवर्ड कम से कम 8 अक्षरों का होना चाहिए।',
        passwordMismatch: 'दोनों पासवर्ड मेल नहीं खाते।',
        reauthRequired: 'सुरक्षा के लिए कृपया लॉगआउट करके Google से फिर से लॉगिन करें और दोबारा प्रयास करें।',
        providerDisabled: 'Firebase Console → Authentication → Sign-in method में Email/Password चालू करें।',
        passwordError: 'पासवर्ड सेव नहीं हो सका। कृपया पुनः प्रयास करें।',
        loginMethodsTitle: 'लॉगिन स्क्रीन नियंत्रण',
        loginMethodsSub: 'Admin लॉगिन कार्ड पर कौन से विकल्प दिखाई दें।',
        showGoogleToggleLabel: "लॉगिन स्क्रीन पर 'Google से लॉगिन करें' दिखाएँ",
        showEmailToggleLabel: "लॉगिन स्क्रीन पर 'ईमेल और पासवर्ड' दिखाएँ",
        showPhoneToggleLabel: "लॉगिन स्क्रीन पर 'Phone OTP' दिखाएँ",
        safetyLockNote: 'सुरक्षा लॉक: कम से कम एक लॉगिन विकल्प हमेशा चालू रहेगा।',
        safetyLockBlocked: 'सभी लॉगिन विकल्प एक साथ बंद नहीं किए जा सकते।',
        noPasswordWarn: 'सुझाव: Google लॉगिन बंद करने से पहले ऊपर अपना पासवर्ड सेट करें।',
        superAdminOnlyNote: 'टीम और लॉगिन विकल्प बदलने का अधिकार केवल Super-Admin को है।',
        teamHeading: 'एडमिन टीम अनुमतियाँ (admin_access_list)',
        teamSub: 'केवल Super-Admin अन्य Gmail ID या +91 मोबाइल नंबर जोड़, मंज़ूर, ब्लॉक या हटा सकते हैं।',
        coreProtectedNote: 'मुख्य Super-Admin खाते सुरक्षित हैं और हटाए या ब्लॉक नहीं किए जा सकते।',
        typeEmail: 'ईमेल (Gmail)',
        typePhone: 'मोबाइल (+91)',
        emailInputPlaceholder: 'नई ईमेल दर्ज करें',
        phoneInputPlaceholder: '+91XXXXXXXXXX',
        roleAdmin: 'एडमिन',
        roleSuperAdmin: 'सुपर-एडमिन',
        loggedInAccountLabel: 'लॉगिन खाता',
        roleLabel: 'रोल',
        permanentSuperAdminBadge: '🔒 स्थायी सुपर-एडमिन',
        duplicateMemberError: 'यह ईमेल या नंबर पहले से सूची में मौजूद है।',
        memberAddedSuccess: 'सफलतापूर्वक सूची में जोड़ दिया गया।',
        statusApproved: 'APPROVED',
        statusPending: 'PENDING',
        statusBlocked: 'BLOCKED',
        addMemberBtn: 'जोड़ें',
        savingMember: 'सेव हो रहा है...',
        approveBtn: 'मंज़ूर',
        blockBtn: 'ब्लॉक',
        removeBtn: 'हटाएँ',
        emptyTeam: 'अभी कोई अतिरिक्त एडमिन नहीं जोड़ा गया है।',
        invalidIdentifier: 'कृपया सही ईमेल या +91 10-अंकों का नंबर दर्ज करें।',
        memberSaved: 'टीम सूची अपडेट हो गई!',
        memberRemoved: 'एडमिन प्रविष्टि हटा दी गई।',
        memberError: 'कार्रवाई पूरी नहीं हो सकी। कृपया पुनः प्रयास करें।',
        refreshTeam: 'रिफ़्रेश',
      },
      visibility: {
        sectionsHeading: 'मुख्य सेक्शन LIVE / HIDDEN',
        videosItemsHeading: 'वीडियो LIVE / HIDDEN',
        toolsItemsHeading: 'क्लासरूम टेम्पलेट LIVE / HIDDEN',
        socialItemsHeading: 'सोशल लिंक LIVE / HIDDEN',
        masterVideosLabel: 'वीडियो सेक्शन (Home व Videos Hub)',
        masterToolsLabel: 'क्लासरूम टूल्स (Classes व Classroom)',
        masterSocialsLabel: 'साझा करें और जुड़ें (Social & QR Hub)',
        savedCloud: 'Firestore में सेव हो गया!',
        savingCloud: 'सेव हो रहा है...',
        saveFailed: 'Firestore में सेव नहीं हो सका।',
      },
      tabs: {
        themes: '7 थीम्स',
        api: 'API सेटिंग्स',
        visibility: 'LIVE / HIDDEN',
        reminders: 'डैशबोर्ड व रिमाइंडर',
        aiSync: 'AI Sync',
        socialLinks: 'Social Links',
        security: 'सुरक्षा व टीम',
      },
      socialAdmin: {
        heading: 'सोशल व QR लिंक (7 लिंक)',
        sub: 'यहाँ अपने असली लिंक पेस्ट कर सेव करें। होम पेज और QR अपने-आप अपडेट होंगे।',
        saveBtn: 'सभी लिंक सेव करें',
        savedMsg: 'सभी सोशल लिंक सेव हो गए!',
        urlPlaceholder: 'https://...',
        handleLabel: 'हैंडल / छोटा नाम',
      },
      aiSync: {
        heading: 'AI Sync — निर्देश और बिल्ड लॉग',
        sub: '05_AI_Instructions से लाइव निर्देश पाएँ और 06_Build_Log में रिपोर्ट भेजें।',
        currentVersion: 'मौजूदा वर्ज़न',
        lastSync: 'अंतिम सिंक',
        copyPrompt: 'Copy Pending Prompt',
        copiedPrompt: 'कॉपी हो गया!',
        pendingStatus: 'PENDING निर्देश',
        noPending: 'इस ऐप के लिए कोई PENDING निर्देश नहीं है।',
        matchedApp: 'फ़िल्टर किया गया ऐप',
        otherPending: 'अन्य निर्देश',
        changelogTitle: 'Build Changelog',
        changelogSub: 'V1 से V2 तक पूरे हुए सभी अपडेट',
        copyReport: 'Copy Full Report',
        copiedReport: 'पूरी रिपोर्ट कॉपी हो गई!',
        refreshInstructions: 'नए निर्देश रिफ़्रेश करें',
        refreshing: 'रिफ़्रेश हो रहा है...',
        refreshedOk: '05_AI_Instructions से ताज़ा निर्देश लोड हो गए।',
        refreshedFallback: 'शीट से कनेक्शन नहीं हुआ — वर्तमान डेटा दिखाया जा रहा है।',
        completedTitle: 'पूरे हुए अपडेट (Completed Updates)',
        completedSub: 'Direct Updates और पूरी हुई शीट प्रविष्टियाँ',
        pendingTitle: 'बाक़ी निर्देश (Pending Instructions)',
        pendingSub: '05_AI_Instructions (PENDING) और असंबद्ध सोशल लिंक',
        copyPendingPrompt: 'Copy Pending Prompt',
        copyFullReport: 'Copy Full Report',
        syncLogBtn: 'Sync Log to Sheet',
        syncingLog: 'भेजा जा रहा है...',
        syncLogSent: '06_Build_Log को रिपोर्ट सुरक्षित रूप से भेज दी गई।',
        syncLogFailed: 'लॉग भेजने में समस्या आई। API URL जाँचें।',
        pendingSocialTag: 'Pending सोशल लिंक',
        directUpdateTag: 'Direct Update',
        sheetDoneTag: 'Sheet DONE',
        openSocialLinks: 'Social Links खोलें',
        noPendingItems: 'अभी कोई PENDING निर्देश या असंबद्ध लिंक नहीं है!',
      },
      themesHeading: '7 आधुनिक थीम्स',
      themesSub: 'एक क्लिक में पूरी वेबसाइट का रंग और स्टाइल बदलें।',
      activeTheme: 'सक्रिय थीम',
      applyTheme: 'लागू करें',
      extensibleHint: 'नई थीम सीधे src/config/themes.ts में जोड़ी जा सकती है।',
      apiHeading: 'गूगल शीट API कनेक्शन',
      apiSub: 'लाइव API URL बदलें, टेस्ट करें और डेटा दोबारा सिंक करें।',
      apiUrlLabel: 'Apps Script API Base URL',
      testConnection: 'कनेक्शन टेस्ट करें',
      saveAndSync: 'सेव व सिंक करें',
      resetDefaultUrl: 'डिफ़ॉल्ट URL',
      testing: 'जाँच हो रही है...',
      connectionSuccess: 'कनेक्शन सफल रहा',
      connectionFailed: 'कनेक्शन विफल रहा',
      latency: 'समय',
      recordsFound: 'रिकॉर्ड मिले',
      invalidUrl: 'कृपया सही https:// URL दर्ज करें।',
      visibilityHeading: 'होम सेक्शन दिखाएँ / छिपाएँ',
      visibilitySub: 'किसी भी सेक्शन को तुरंत LIVE या HIDDEN करें।',
      sections: {
        heroBanner: 'मुख्य हीरो बैनर',
        quickClasses: 'कक्षा 1–5 त्वरित बटन',
        dashboardMetrics: 'लाइव डैशबोर्ड आँकड़े',
        latestVideos: 'ताज़ा वीडियो सेक्शन',
        remindersPreview: 'रिमाइंडर झलक',
      },
      remindersHeading: 'रिमाइंडर सेंटर',
      remindersSub: '03_Reminder_Center से लाइव कार्य और प्राथमिकता',
      nextActionLabel: 'अगला कदम',
      allPriorities: 'सभी प्राथमिकताएँ',
      noReminders: 'इस फ़िल्टर के लिए कोई रिमाइंडर नहीं है।',
    },
  },
  en: {
    appName: 'PSEB Primary Hub',
    appShort: 'PSEB Hub',
    nav: {
      home: 'Home',
      classes: 'Classes',
      classroom: 'Classroom',
      videos: 'Videos',
      admin: 'Admin',
    },
    common: {
      search: 'Search',
      all: 'All',
      clear: 'Clear',
      loading: 'Syncing live sheet data...',
      refresh: 'Refresh',
      liveSynced: 'Live Google Sheet',
      offlineFallback: 'Sample Mode (Offline)',
      updatedAt: 'Updated',
      open: 'Open',
      close: 'Close',
      shareWhatsapp: 'WhatsApp',
      qrPrint: 'QR / Print',
      printCard: 'Print Card',
      copyLink: 'Copy Link',
      copied: 'Copied',
      watchYoutube: 'Watch on YouTube',
      linkPending: 'Link Pending',
      thumbPending: 'Thumbnail Pending',
      noResults: 'No matching items found',
      tryDifferentFilter: 'Try clearing filters or entering another keyword.',
      live: 'LIVE',
      hidden: 'HIDDEN',
      themeBtn: 'Switch Theme',
    },
    home: {
      heroKicker: 'PSEB Classes 1–5',
      heroTitle: 'Primary Education — Smart Hub',
      heroSubtitle:
        'Lessons, practice Q&A, distraction-free Classroom Mode, and YouTube videos synced live from your Google Sheet.',
      searchPlaceholder: 'Search lessons, subjects or videos...',
      browseClasses: 'Browse Classes',
      openVideos: 'Open Videos',
      quickClassesTitle: 'Select Class',
      classCardSub: 'Lessons & Practice',
      metricsTitle: 'Live Dashboard',
      metricsSubtitle: 'Metrics from 01_Dashboard and master sheets',
      latestVideosTitle: 'Latest YouTube Videos',
      viewAllVideos: 'View all',
      remindersTitle: 'Key Reminders',
      manageInAdmin: 'View in Admin',
      searchResultsTitle: 'Search Results',
      clearSearch: 'Clear Search',
      lessonsLabel: 'Lessons',
      videosLabel: 'Videos',
      socialHubTitle: 'Share & Connect',
      socialHubSub: 'Connect or scan QR codes for Website, YouTube, WhatsApp, Facebook, and Instagram.',
      openLink: 'Open',
      showQr: 'QR',
      linkNotSet:
        'ਇਹ ਲਿੰਕ ਅਜੇ ਅੱਪਡੇਟ ਕਰਨ ਵਾਲਾ ਹੈ (Pending) — Admin → Social Links ਤੋਂ ਇਸਨੂੰ ਜੋੜਿਆ ਜਾ ਸਕਦਾ ਹੈ।',
      pendingBadge: 'Pending',
      liveBadge: 'LIVE',
      editInAdmin: 'Edit in Admin',
      loadingVideos: 'Loading latest videos from YouTube channel...',
      noLiveVideos: 'No live YouTube videos available right now.',
      openChannel: 'Open YouTube Channel',
    },
    classes: {
      title: 'Classes & Subjects',
      subtitle: 'Punjabi, Maths, English, EVS, and Hindi across Classes 1 to 5',
      selectClass: 'Class',
      selectSubject: 'Subject',
      allSubjects: 'All Subjects',
      chaptersTitle: 'Chapters & Topics',
      chapterPrefix: 'Chapter',
      questionsCount: 'Questions',
      startClassroom: 'Open in Classroom',
      emptySubject: 'More chapters for this subject will be added soon.',
      readyToolsTitle: 'Ready Classroom Tools & Topics',
      readyToolsSub: 'Launch instant visual charts on the Green Chalkboard',
      openBoard: 'Open on Board',
    },
    classroom: {
      title: 'Classroom Mode',
      subtitle: 'Clean full-width teaching view without distractions',
      hideAllAnswers: 'Hide All Answers',
      showAllAnswers: 'Show All Answers',
      showAnswer: 'Show Answer',
      hideAnswer: 'Hide Answer',
      showHint: 'Hint',
      toolsDrawer: 'Classroom Tools',
      readingText: 'Reading Passage',
      keyPoints: 'Key Takeaways',
      practiceQA: 'Practice Q&A',
      textSize: 'Text Size',
      focusMode: 'Focus Reading',
      focusModeDesc: 'Highlight core passage and Q&A cleanly',
      lessonTimer: 'Lesson Timer',
      startTimer: 'Start',
      pauseTimer: 'Pause',
      resetTimer: 'Reset',
      selectAnotherLesson: 'Change Lesson',
      prevLesson: 'Previous',
      nextLesson: 'Next',
      copyLessonSummary: 'Copy Summary',
      relatedVideo: 'Open Related Video',
      boardThemeLabel: 'Board Style',
      greenBoard: 'Green Board',
      cleanPaper: 'Clean Paper',
      fullscreen: 'Fullscreen',
      exitFullscreen: 'Exit',
      doubleTapHint: 'Double-tap or double-click board for Fullscreen',
      rotateHint: 'Rotate your phone sideways (Landscape) for best view',
      smartboardSize: 'Smartboard Text Size',
    },
    videos: {
      title: 'Videos Hub',
      subtitle: 'Long (16:9) & Shorts (9:16) synced from 02_Master_Video_Hub',
      filterClass: 'Class',
      filterSubject: 'Subject',
      filterCategory: 'Category',
      filterFormat: 'Format',
      formatAll: 'All',
      formatLong: 'Long 16:9',
      formatShort: 'Shorts 9:16',
      longSectionTitle: 'Long Videos (16:9)',
      shortSectionTitle: 'YouTube Shorts (9:16)',
      shortNote: 'Vertical Shorts cards do not require separate thumbnails.',
      teachers: 'Teachers',
      general: 'All / General',
      playLabel: 'Play',
      previewLabel: 'Details',
      qrModalTitle: 'QR Code & Print Card',
      qrScanNote: 'Scan with a phone camera to open the resource.',
      qrPendingNote: 'YouTube link is currently pending. QR encodes the catalog card ID.',
      totalShown: 'Showing',
    },
    admin: {
      title: 'Admin Console',
      subtitle: 'Themes, live API, LIVE / HIDDEN controls, and AI Sync',
      auth: {
        title: 'Admin Sign-In',
        subtitle: 'Authorized admin access only.',
        emailLabel: 'Email',
        emailPlaceholder: 'Enter email',
        passwordLabel: 'Password',
        passwordPlaceholder: 'Enter password',
        showPassword: 'Show password',
        hidePassword: 'Hide password',
        emailSignInBtn: 'Sign In',
        orDivider: 'or',
        signInBtn: 'Continue with Google',
        signingIn: 'Signing in...',
        signOutBtn: 'Logout',
        signedInAs: 'Admin',
        publicOpenNote: 'Home, Classes, Classroom, and Videos remain open to everyone.',
        signInError: 'Sign-in could not be completed. Please try again.',
        invalidCredentials: 'Invalid email or password.',
        missingFields: 'Please enter both email and password.',
        rememberDevice: 'Remember me on this device',
        forgotPasswordLink: 'Forgot password? (Reset)',
        resetSending: 'Sending...',
        resetSentGeneric: 'If this email is registered, a password reset link has been sent.',
        resetEnterEmail: 'Enter your email above first to send a reset link.',
        emailTab: 'Email / Password',
        phoneTab: 'Mobile OTP',
        phoneLabel: 'Mobile Number',
        phonePlaceholder: '+91XXXXXXXXXX',
        sendOtpBtn: 'Send OTP',
        sendingOtp: 'Sending OTP...',
        otpLabel: '6-digit OTP',
        otpPlaceholder: 'Enter OTP',
        verifyOtpBtn: 'Verify OTP',
        otpSentMsg: 'OTP sent. Please enter the SMS verification code.',
        changePhone: 'Change Number',
        invalidPhone: 'Please enter a valid +91 mobile number.',
        invalidOtp: 'Please enter a valid 6-digit OTP.',
      },
      security: {
        heading: 'Security & Team',
        subtitle: 'Password setup, login screen toggles, and admin approval list.',
        passwordCardTitle: 'Password Setup (Firebase Auth)',
        passwordLinkedDesc: 'Your password is linked securely in Firebase Auth. You can update it below.',
        passwordNotLinkedDesc: 'Set your password once so you can sign in with Email + Password from any device.',
        newPasswordLabel: 'New Password',
        newPasswordPlaceholder: 'Minimum 8 characters',
        confirmPasswordLabel: 'Confirm Password',
        confirmPasswordPlaceholder: 'Re-enter password',
        savePasswordBtn: 'Save Password',
        updatePasswordBtn: 'Update Password',
        savingPassword: 'Saving...',
        passwordLinkedSuccess: 'Password set securely!',
        passwordUpdatedSuccess: 'Password updated successfully!',
        passwordTooShort: 'Password must be at least 8 characters long.',
        passwordMismatch: 'Passwords do not match.',
        reauthRequired: 'Please log out, sign in with Google again, and retry setting your password.',
        providerDisabled: 'Enable Email/Password in Firebase Console → Authentication → Sign-in method.',
        passwordError: 'Could not save password. Please try again.',
        loginMethodsTitle: 'Login Screen Controls',
        loginMethodsSub: 'Choose which sign-in options appear on the Admin login card.',
        showGoogleToggleLabel: "Show 'Continue with Google' on login screen",
        showEmailToggleLabel: "Show 'Email & Password' on login screen",
        showPhoneToggleLabel: "Show 'Phone OTP' on login screen",
        safetyLockNote: 'Safety lock: at least one sign-in method must stay enabled.',
        safetyLockBlocked: 'Cannot hide all sign-in methods at the same time.',
        noPasswordWarn: 'Tip: Set your password above before hiding Google Sign-In.',
        superAdminOnlyNote: 'Only Core Super-Admins can manage team access or toggle login buttons.',
        teamHeading: 'Admin Approval List (admin_access_list)',
        teamSub: 'ONLY Super-Admins can add, approve, block, or remove emails or +91 phone numbers.',
        coreProtectedNote: 'Core Super-Admin accounts are protected and cannot be blocked or deleted.',
        typeEmail: 'Email (Gmail)',
        typePhone: 'Mobile (+91)',
        emailInputPlaceholder: 'Enter email address',
        phoneInputPlaceholder: '+91XXXXXXXXXX',
        roleAdmin: 'Admin',
        roleSuperAdmin: 'Super-Admin',
        loggedInAccountLabel: 'Signed in',
        roleLabel: 'Role',
        permanentSuperAdminBadge: '🔒 Permanent Super-Admin',
        duplicateMemberError: 'This email or number already exists in the list.',
        memberAddedSuccess: 'Successfully added to the list.',
        statusApproved: 'APPROVED',
        statusPending: 'PENDING',
        statusBlocked: 'BLOCKED',
        addMemberBtn: 'Add Member',
        savingMember: 'Saving...',
        approveBtn: 'Approve',
        blockBtn: 'Block',
        removeBtn: 'Remove',
        emptyTeam: 'No additional admin members added yet.',
        invalidIdentifier: 'Please enter a valid email or +91 10-digit mobile number.',
        memberSaved: 'Team access list updated!',
        memberRemoved: 'Admin entry removed.',
        memberError: 'Could not complete action. Please try again.',
        refreshTeam: 'Refresh',
      },
      visibility: {
        sectionsHeading: 'Master Sections LIVE / HIDDEN',
        videosItemsHeading: 'Videos LIVE / HIDDEN',
        toolsItemsHeading: 'Classroom Templates LIVE / HIDDEN',
        socialItemsHeading: 'Social Links LIVE / HIDDEN',
        masterVideosLabel: 'Videos Section (Home & Videos Hub)',
        masterToolsLabel: 'Classroom Tools (Classes & Classroom)',
        masterSocialsLabel: 'Share & Connect (Social & QR Hub)',
        savedCloud: 'Saved to Firestore!',
        savingCloud: 'Saving...',
        saveFailed: 'Could not save to Firestore. Please retry.',
      },
      tabs: {
        themes: '7 Themes',
        api: 'API Settings',
        visibility: 'LIVE / HIDDEN',
        reminders: 'Dashboard & Reminders',
        aiSync: 'AI Sync',
        socialLinks: 'Social Links',
        security: 'Security & Team',
      },
      socialAdmin: {
        heading: 'Share & Connect — 7 Social Links',
        sub: 'Paste your exact URLs once. Home cards and QR codes update automatically.',
        saveBtn: 'Save All Links',
        savedMsg: 'Social links saved!',
        urlPlaceholder: 'https://...',
        handleLabel: 'Short Name / Handle',
      },
      aiSync: {
        heading: 'AI Sync — Instructions & Build Log',
        sub: 'Pull live prompts from 05_AI_Instructions and log build updates to 06_Build_Log.',
        currentVersion: 'Current Version',
        lastSync: 'Last Sync',
        copyPrompt: 'Copy Pending Prompt',
        copiedPrompt: 'Copied!',
        pendingStatus: 'PENDING Instruction',
        noPending: 'No PENDING instruction found for this app.',
        matchedApp: 'Filtered App',
        otherPending: 'All Matching Instructions',
        changelogTitle: 'Build Changelog',
        changelogSub: 'All completed versions from V1 to V2',
        copyReport: 'Copy Full Report',
        copiedReport: 'Full Report Copied!',
        refreshInstructions: 'Refresh New Instructions',
        refreshing: 'Refreshing...',
        refreshedOk: 'Latest instructions loaded from 05_AI_Instructions.',
        refreshedFallback: 'Could not reach Sheet — showing cached/sample data.',
        completedTitle: 'Completed Updates',
        completedSub: 'Includes Direct Updates & completed Sheet instructions',
        pendingTitle: 'Pending Instructions',
        pendingSub: '05_AI_Instructions (PENDING) & unlinked social slots',
        copyPendingPrompt: 'Copy Pending Prompt',
        copyFullReport: 'Copy Full Report',
        syncLogBtn: 'Sync Log to Sheet',
        syncingLog: 'Sending log...',
        syncLogSent: 'Report dispatched safely to 06_Build_Log (no-cors).',
        syncLogFailed: 'Failed to send build log. Check your API URL.',
        pendingSocialTag: 'Pending Social Link',
        directUpdateTag: 'Direct Update',
        sheetDoneTag: 'Sheet DONE',
        openSocialLinks: 'Open Social Links',
        noPendingItems: 'No PENDING instructions or unlinked social slots right now!',
      },
      themesHeading: '7 Modern Themes',
      themesSub: 'Switch the entire app appearance in one click.',
      activeTheme: 'Active Theme',
      applyTheme: 'Apply',
      extensibleHint: 'Add new themes anytime in the src/config/themes.ts array.',
      apiHeading: 'Google Sheet API Connection',
      apiSub: 'Edit, test, and re-sync your live read-only Apps Script endpoint.',
      apiUrlLabel: 'Apps Script API Base URL',
      testConnection: 'Test Connection',
      saveAndSync: 'Save & Sync',
      resetDefaultUrl: 'Reset Default',
      testing: 'Testing...',
      connectionSuccess: 'Connection succeeded',
      connectionFailed: 'Connection failed',
      latency: 'Latency',
      recordsFound: 'records loaded',
      invalidUrl: 'Please enter a valid https:// URL.',
      visibilityHeading: 'Section Visibility Toggles',
      visibilitySub: 'Switch any Home section between LIVE and HIDDEN immediately.',
      sections: {
        heroBanner: 'Hero Banner',
        quickClasses: 'Class 1–5 Quick Selectors',
        dashboardMetrics: 'Live Dashboard Metrics',
        latestVideos: 'Latest Videos Grid',
        remindersPreview: 'Reminders Preview',
      },
      remindersHeading: 'Reminder Center',
      remindersSub: 'Tasks and priorities synced from 03_Reminder_Center',
      nextActionLabel: 'Next Action',
      allPriorities: 'All Priorities',
      noReminders: 'No reminders match the selected priority.',
    },
  },
};
