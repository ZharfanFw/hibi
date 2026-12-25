import type { Locale } from "./i18n";
import type { ActiveTrack } from "./storage";

export interface UiMessages {
  nav: {
    home: string;
    learn: string;
    curriculum: string;
    curriculumN4: string;
    curriculumShort: string;
    review: string;
    reviewShort: string;
    wrongAnswers: string;
    kana: string;
    n5: string;
    n4: string;
    exams: string;
    examsShort: string;
    kanji: string;
    vocab: string;
    bunpou: string;
    dokkai: string;
    choukai: string;
    progress: string;
    more: string;
    groupStudy: string;
    groupPractice: string;
    groupReference: string;
    groupUtilities: string;
    sidebarLabel: string;
    sidebarCollapse: string;
    sidebarExpand: string;
    sidebarShortcutHint: string;
    breadcrumbLabel: string;
    moreDrawerTitle: string;
    moreDrawerClose: string;
    focusModeLabel: string;
    focusModeExit: string;
    focusExitToHome: string;
    focusExitToExams: string;
    badgeDueSuffix: string;
    badgeWrongSuffix: string;
    roadmap: string;
    licenses: string;
    primaryLabel: string;
    mobileLabel: string;
    skipToContent: string;
  };
  controls: {
    groupLabel: string;
    utilitiesLabel: string;
    utilitiesTitle: string;
    preferencesAndAccount: string;
    readingAidsLabel: string;
    readingAidsScopeNote: string;
    languageLabel: string;
    syncStatusLabel: string;
    syncLocalOnly: string;
    syncSyncing: string;
    syncSynced: string;
    syncPending: string;
    syncError: string;
    syncRetry: string;
    syncLastAtPrefix: string;
    accountLabel: string;
    accountGuest: string;
    signIn: string;
    signOut: string;
    signOutTitle: string;
    signOutBody: string;
    signOutClearLocalLabel: string;
    signOutConfirm: string;
    signOutCancel: string;
    signInCloudBadge: string;
    signInCloudTitle: string;
    signInCloudBody: string;
    signInWithGoogle: string;
    signInEmailLabel: string;
    signInEmailPlaceholder: string;
    signInEmailSubmit: string;
    signInEmailSending: string;
    signInEmailSent: string;
    signInEmailError: string;
    signInInvalidEmail: string;
    signInOrDivider: string;
    manageDataLink: string;
    closePopover: string;
    furigana: string;
    furiganaOn: string;
    furiganaOff: string;
    romaji: string;
    romajiOn: string;
    romajiOff: string;
    theme: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    switchLanguage: string;
    preferencesLoading: string;
    preferencesErrorTitle: string;
    preferencesErrorBody: string;
    preferencesErrorInline: string;
    retry: string;
    resetLocalData: string;
  };
  fallback: {
    badge: string;
    ariaLabel: string;
  };
  home: {
    heroEyebrow: string;
    heroTitle: string;
    heroSubtitle: string;
    previewLabel: string;
    previewMeaning: string;
    previewHint: string;
    storageSummaryTitle: string;
    storageLocalBadge: string;
    storageSummaryBody: string;
    storageEmptyTitle: string;
    storageEmptyBody: string;
    statTrackedItems: string;
    statSrsCards: string;
    statExamAttempts: string;
    statWrongBank: string;
    roadmapTitle: string;
    roadmapSubtitle: string;
    groupFoundation: string;
    groupJlpt: string;
    groupExam: string;
    statusAvailable: string;
    statusInProgress: string;
    statusPlanned: string;
    itemCountLabel: string;
    choukaiSlotsLabel: string;
    openModule: string;
    noModulesAvailable: string;
  };
  kana: {
    eyebrow: string;
    title: string;
    subtitle: string;
    scriptTabsLabel: string;
    categoryNavLabel: string;
    charNavLabel: string;
    hiraganaTab: string;
    katakanaTab: string;
    hiraganaDesc: string;
    katakanaDesc: string;
    romajiToggleLabel: string;
    sectionBasic: string;
    sectionBasicDesc: string;
    sectionDakuten: string;
    sectionDakutenDesc: string;
    sectionHandakuten: string;
    sectionHandakutenDesc: string;
    sectionYoon: string;
    sectionYoonDesc: string;
    rowColumnLabel: string;
    kanaCountLabel: string;
    emptySection: string;
    openDetailPrefix: string;
    backToChart: string;
    categoryBasic: string;
    categoryDakuten: string;
    categoryHandakuten: string;
    categoryYoon: string;
    scriptHiragana: string;
    scriptKatakana: string;
    strokesLabel: string;
    exampleLabel: string;
    noteLabel: string;
    prevChar: string;
    nextChar: string;
    audioLabel: string;
    audioUnavailableTitle: string;
    audioUnavailableBody: string;
    audioPlay: string;
    viewerTitle: string;
    viewerLoading: string;
    viewerEmpty: string;
    viewerErrorTitle: string;
    viewerErrorBody: string;
    viewerRetry: string;
    viewerIdleHint: string;
    viewerCompletedHint: string;
    viewerStrokeProgress: string;
    play: string;
    pause: string;
    replay: string;
    prevStroke: string;
    nextStroke: string;
    reset: string;
    speedLabel: string;
    numbersToggle: string;
    numbersOn: string;
    numbersOff: string;
    keyboardHint: string;
    reducedMotionNotice: string;
    attributionPrefix: string;
    attributionLinkText: string;
    attributionSuffix: string;
    previewTitle: string;
    previewReadingLabel: string;
    previewExampleLabel: string;
    previewStrokeLink: string;
    previewClose: string;
    masteryLegendLabel: string;
    masteryTitle: string;
    masterySubtitle: string;
    masteryLoading: string;
    masteryError: string;
    masteryEmptyHint: string;
    hiraganaMasteryLabel: string;
    katakanaMasteryLabel: string;
    basicMilestoneLabel: string;
    learningCountLabel: string;
    stage0FramingTitle: string;
    stage0FramingBody: string;
    openStage0Cta: string;
    openCurriculumCta: string;
  };
  n5: {
    eyebrow: string;
    title: string;
    subtitle: string;
    kanjiTitle: string;
    kanjiDesc: string;
    vocabTitle: string;
    vocabDesc: string;
    bunpouTitle: string;
    bunpouDesc: string;
    dokkaiTitle: string;
    dokkaiDesc: string;
    choukaiTitle: string;
    choukaiDesc: string;
    openList: string;
    openSlot: string;
    comingSoon: string;
    audioPendingBadge: string;
    itemCountUnit: string;
    verifiedSummary: string;
    unitsTitle: string;
    unitsDesc: string;
    openUnit: string;
    choukaiSlotUnit: string;
    pendingChoukaiSummary: string;
    stagesCountLabel: string;
    unitsCountLabel: string;
    softGuidedNote: string;
    skipStage0Cta: string;
    activeStageBadge: string;
    stageCompletedBadge: string;
    stageProgressLabel: string;
    reviewUnitLabel: string;
    romajiOnDefault: string;
    romajiOffDefault: string;
    romajiOnShort: string;
    romajiOffShort: string;
    beyondN5Default: string;
    beyondN5Short: string;
    prerequisitesLabel: string;
    unitItemsLabel: string;
    unitCompletedBadge: string;
    unitInProgressBadge: string;
    nextUpBadge: string;
    unitContinueCta: string;
    unitReviewCta: string;
    unitMiniCheckBest: string;
    loadingLabel: string;
    errorTitle: string;
    errorBody: string;
    errorProgressPaused: string;
    retry: string;
  };
  unit: {
    eyebrow: string;
    backToHub: string;
    orderLabel: string;
    minutesLabel: string;
    progressLabel: string;
    progressItemsLabel: string;
    miniCheckBestLabel: string;
    miniCheckAttemptsLabel: string;
    completedBadge: string;
    sectionKanji: string;
    sectionKanjiDesc: string;
    sectionVocab: string;
    sectionVocabDesc: string;
    sectionGrammar: string;
    sectionGrammarDesc: string;
    sectionDokkai: string;
    sectionDokkaiDesc: string;
    sectionMiniCheck: string;
    sectionMiniCheckDesc: string;
    markComplete: string;
    completed: string;
    openDetail: string;
    saveFailed: string;
    answeredLabel: string;
    submitMiniCheck: string;
    retryMiniCheck: string;
    miniCheckScoreLabel: string;
    miniCheckPassedTitle: string;
    miniCheckNotYetTitle: string;
    miniCheckPassHint: string;
    correctLabel: string;
    incorrectLabel: string;
    explanationLabel: string;
    savedToWrongBank: string;
    wrongBankError: string;
    allUnitsTitle: string;
    allUnitsDesc: string;
    nextUnitTitle: string;
    allUnitsCompleted: string;
    openUnit: string;
    currentUnitBadge: string;
    sourceOriginal: string;
    miniCheckNeedAnswers: string;
    dokkaiReadLink: string;
    reviewUnitBadge: string;
    targetLabel: string;
    prerequisitesLabel: string;
    coreProgressNote: string;
    loadingLabel: string;
    errorTitle: string;
    errorBody: string;
    retry: string;
    outlineTitle: string;
    outlineNavLabel: string;
    outlineButtonLabel: string;
    closeOutline: string;
    phaseStepperLabel: string;
    phaseOpenerVocab: string;
    phaseOpenerVocabShort: string;
    phaseGrammar: string;
    phaseGrammarShort: string;
    phaseContext: string;
    phaseContextShort: string;
    phaseMiniCheck: string;
    phaseMiniCheckShort: string;
    phaseCompleteStatus: string;
    phaseCurrentStatus: string;
    phaseIncompleteStatus: string;
    markSectionAndContinue: string;
    markSectionComplete: string;
    continueToPhase: string;
    sectionCompletedHint: string;
    scaffoldingTitle: string;
    scaffoldingStageDefault: string;
    scaffoldingFallbackDefault: string;
    scaffoldingRomajiLabel: string;
    scaffoldingFuriganaLabel: string;
    scaffoldingReset: string;
    scaffoldingOverridden: string;
    scaffoldingOn: string;
    scaffoldingOff: string;
    siblingUnitsLabel: string;
    coreVocabTitle: string;
    bonusVocabToggle: string;
    bonusVocabOptionalNote: string;
    reviewPatternTitle: string;
    reviewPatternDesc: string;
    grammarFormationLabel: string;
    commonMistakesTitle: string;
    dialogueTitle: string;
    dialoguePolite: string;
    dialogueCasual: string;
    choukaiTitle: string;
    choukaiDesc: string;
    cultureNoteTitle: string;
    returnToCurriculum: string;
    recommendedNextCta: string;
    backToCurriculumShort: string;
    backToHubN4: string;
    backToCurriculumN4Short: string;
    returnToCurriculumN4: string;
    allUnitsCompletedTrack: string;
    bridgePatternBadge: string;
    beyondN5: {
      groupLabel: string;
      modeStageDefault: string;
      modeAll: string;
      modeOff: string;
      hintBeyondN5: string;
      lockedNote: string;
      ruleBeyondN5: string;
      cycleModeHint: string;
    };
  };
  bunpou: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToHub: string;
    backToIndex: string;
    countLabel: string;
    emptyList: string;
    patternLabel: string;
    explanationLabel: string;
    notesLabel: string;
    examplesLabel: string;
    popoverHint: string;
    prevGrammar: string;
    nextGrammar: string;
    navLabel: string;
    sourceOriginal: string;
  };
  dokkai: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToHub: string;
    backToIndex: string;
    countLabel: string;
    emptyList: string;
    questionCountUnit: string;
    passageLabel: string;
    popoverHint: string;
    showTranslation: string;
    hideTranslation: string;
    translationLabel: string;
    quizTitle: string;
    quizSubtitle: string;
    quizEmpty: string;
    quizKeyboardHint: string;
    correctLabel: string;
    incorrectLabel: string;
    explanationLabel: string;
    savedToWrongBank: string;
    wrongBankError: string;
    resetQuiz: string;
    scoreLabel: string;
    prevDokkai: string;
    nextDokkai: string;
    navLabel: string;
    sourceOriginal: string;
  };
  choukai: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToHub: string;
    countLabel: string;
    emptyList: string;
    statusBadge: string;
    unavailableTitle: string;
    unavailableBody: string;
    showTranscript: string;
    hideTranscript: string;
    transcriptLabel: string;
    translationLabel: string;
    contextLabel: string;
    durationLabel: string;
  };
  crossLink: {
    closeLabel: string;
    readingLabel: string;
    meaningLabel: string;
    openDetail: string;
    openStrokeOrder: string;
    strokeOrderKanjiLabel: string;
    kindKana: string;
    kindKanji: string;
    kindVocab: string;
    kindGrammar: string;
    kindDokkai: string;
  };
  kanji: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToHub: string;
    backToIndex: string;
    countLabel: string;
    emptyList: string;
    onyomiLabel: string;
    kunyomiLabel: string;
    meaningLabel: string;
    strokesLabel: string;
    examplesLabel: string;
    openVocabHint: string;
    prevKanji: string;
    nextKanji: string;
    navLabel: string;
    sourceOriginal: string;
  };
  vocab: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToHub: string;
    backToIndex: string;
    countLabel: string;
    filterLabel: string;
    filterAll: string;
    searchLabel: string;
    searchPlaceholder: string;
    clearSearch: string;
    statusFilterLabel: string;
    unitFilterLabel: string;
    unitAll: string;
    emptyFilter: string;
    resetFilter: string;
    meaningLabel: string;
    exampleLabel: string;
    conjugationTitle: string;
    conjugationSubtitle: string;
    conjugationExceptionBadge: string;
    conjugationFormColumn: string;
    conjugationResultColumn: string;
    conjugationRomajiColumn: string;
    formDictionary: string;
    formMasu: string;
    formTe: string;
    formNai: string;
    formTa: string;
    formPotential: string;
    formVolitional: string;
    audioLabel: string;
    prevVocab: string;
    nextVocab: string;
    navLabel: string;
    posLabels: {
      noun: string;
      "godan-verb": string;
      "ichidan-verb": string;
      "irregular-verb": string;
      "i-adjective": string;
      "na-adjective": string;
      adverb: string;
      particle: string;
      expression: string;
      counter: string;
    };
  };
  licenses: {
    backHome: string;
    eyebrow: string;
    title: string;
    subtitle: string;
    originalHeading: string;
    originalDesc: string;
    thirdPartyHeading: string;
    thirdPartyDesc: string;
    authorLabel: string;
    licenseLabel: string;
    usageLabel: string;
    visitSource: string;
  };
  search: {
    triggerLabel: string;
    triggerAriaLabel: string;
    dialogTitle: string;
    inputLabel: string;
    placeholder: string;
    clearQuery: string;
    closeLabel: string;
    filterGroupLabel: string;
    filterAll: string;
    kindKana: string;
    kindKanji: string;
    kindVocab: string;
    kindGrammar: string;
    kindUnit: string;
    kindDokkai: string;
    kindChoukai: string;
    kindExam: string;
    loadingTitle: string;
    loadingBody: string;
    errorTitle: string;
    errorBody: string;
    retry: string;
    idleTitle: string;
    idleBody: string;
    emptyTitle: string;
    emptyBody: string;
    resultsLabel: string;
    resultsCountLabel: string;
    keyboardHint: string;
  };
  learning: {
    statusLabel: string;
    statusNew: string;
    statusLearning: string;
    statusMastered: string;
    bookmarkAdd: string;
    bookmarkSaved: string;
    srsDueNow: string;
    srsNextReviewPrefix: string;
    srsQueueLink: string;
    saveError: string;
  };
  review: {
    eyebrow: string;
    title: string;
    subtitle: string;
    backToProgress: string;
    dueCountLabel: string;
    completedCountLabel: string;
    loadingTitle: string;
    emptyTitle: string;
    emptyBody: string;
    addStarterButton: string;
    exploreN5Button: string;
    exploreKanaButton: string;
    frontLabel: string;
    backLabel: string;
    showAnswer: string;
    openDetail: string;
    ratePrompt: string;
    ratingAgain: string;
    ratingHard: string;
    ratingGood: string;
    ratingEasy: string;
    keyboardHint: string;
    cardMetaRepetitions: string;
    cardMetaEase: string;
    cardMetaLapses: string;
    kindKana: string;
    kindKanji: string;
    kindVocab: string;
    kindGrammar: string;
    filterKindLabel: string;
    filterKindAll: string;
    filterUnitLabel: string;
    filterUnitAll: string;
    directionLabel: string;
    directionJpToMeaning: string;
    directionMeaningToJp: string;
    cramModeLabel: string;
    cramModeHint: string;
    cramCountLabel: string;
    undoButton: string;
    undoDoneLabel: string;
    starterPreviewTitle: string;
    starterPreviewBody: string;
    starterConfirmButton: string;
    starterCancelButton: string;
    filteredEmptyTitle: string;
    filteredEmptyBody: string;
    resetFiltersButton: string;
  };
  progress: {
    eyebrow: string;
    title: string;
    subtitle: string;
    loadingLabel: string;
    retry: string;
    openReview: string;
    dueTodayBadge: string;
    statMastered: string;
    statLearning: string;
    statDueToday: string;
    statBookmarks: string;
    statWrongBank: string;
    statExamAttempts: string;
    streakTitle: string;
    streakCurrentLabel: string;
    streakLongestLabel: string;
    streakDaysUnit: string;
    streakFreezeLabel: string;
    streakFreezeHint: string;
    dailyGoalTitle: string;
    dailyGoalSelectLabel: string;
    dailyGoalMinutesUnit: string;
    dailyGoalCardsUnit: string;
    dailyGoalMet: string;
    dailyGoalProgressLabel: string;
    badgesTitle: string;
    badgesEmpty: string;
    bookmarksTitle: string;
    bookmarksEmpty: string;
    removeBookmark: string;
    trackedTitle: string;
    trackedEmpty: string;
    backupTitle: string;
    backupSubtitle: string;
    exportButton: string;
    exportSuccess: string;
    importButton: string;
    importHelp: string;
    importErrorCorrupt: string;
    importErrorVersion: string;
    importErrorSchema: string;
    importErrorRead: string;
    confirmTitle: string;
    confirmBody: string;
    confirmExportedAt: string;
    confirmLearning: string;
    confirmSrs: string;
    confirmWrong: string;
    confirmExams: string;
    confirmBookmarks: string;
    confirmMerge: string;
    confirmReplace: string;
    confirmCancel: string;
    importSuccessMerge: string;
    importSuccessReplace: string;
    openDetail: string;
    showMore: string;
    showingCountPrefix: string;
    toggleToMastered: string;
    toggleToLearning: string;
    resetItemStatus: string;
    orphanNoticeTitle: string;
    orphanNoticeBody: string;
  };
  exams: {
    eyebrow: string;
    hubTitle: string;
    hubSubtitle: string;
    emptyTitle: string;
    emptyBody: string;
    openExam: string;
    sectionsLabel: string;
    questionsLabel: string;
    scaleLabel: string;
    passingLabel: string;
    modePractice: string;
    modePracticeDesc: string;
    modeExam: string;
    modeExamDesc: string;
    withoutListeningBadge: string;
    withoutListeningNotice: string;
    lockedBackNavNotice: string;
    romajiSuggestionTitle: string;
    romajiSuggestionBody: string;
    turnOffRomaji: string;
    romajiAlreadyOff: string;
    startButton: string;
    timerLabel: string;
    sectionLockedLabel: string;
    questionProgress: string;
    keyboardHint: string;
    showTranscript: string;
    hideTranscript: string;
    transcriptLabel: string;
    audioDeferredNotice: string;
    correctLabel: string;
    incorrectLabel: string;
    explanationLabel: string;
    prevQuestion: string;
    nextQuestion: string;
    reviewSection: string;
    prevSection: string;
    nextSection: string;
    submitExam: string;
    sectionReviewTitle: string;
    sectionReviewSubtitle: string;
    lockWarningOnAdvance: string;
    answeredCount: string;
    unansweredLabel: string;
    backToQuestions: string;
    flagButton: string;
    unflagButton: string;
    flagSupportedLabel: string;
    flaggedCount: string;
    jumpToFlagged: string;
    sectorLabel: string;
    sswRoadmapTitle: string;
    sswRoadmapSubtitle: string;
    comingSoonLabel: string;
    resultTitle: string;
    resultPassed: string;
    resultNotPassed: string;
    rawScoreLabel: string;
    estimatedScoreLabel: string;
    passingThresholdLabel: string;
    sectionBreakdownTitle: string;
    disclaimerLabel: string;
    reviewAllTitle: string;
    yourAnswerLabel: string;
    correctAnswerLabel: string;
    noAnswerLabel: string;
    savedHistoryNotice: string;
    saveHistoryError: string;
    retryPractice: string;
    retryExam: string;
    backToHub: string;
    historyTitle: string;
    historyEmpty: string;
    historyModePractice: string;
    historyModeExam: string;
    restoringSession: string;
    questionJumperLabel: string;
    filterReviewAll: string;
    filterReviewWrong: string;
    filterReviewWrongEmpty: string;
    openWrongBank: string;
    showMoreHistory: string;
  };
  wrongBank: {
    eyebrow: string;
    title: string;
    subtitle: string;
    filterGroupLabel: string;
    filterAll: string;
    filterDokkai: string;
    filterJlpt: string;
    filterJft: string;
    filterSsw: string;
    filterUnit: string;
    startDrill: string;
    practiceOne: string;
    removeItem: string;
    removeSuccess: string;
    saveError: string;
    wrongCountPrefix: string;
    wrongCountSuffix: string;
    lastWrongLabel: string;
    openSource: string;
    missingQuestionTitle: string;
    missingQuestionBody: string;
    emptyTitle: string;
    emptyBody: string;
    emptyActionDokkai: string;
    emptyActionExams: string;
    filteredEmptyTitle: string;
    filteredEmptyBody: string;
    showAllFilter: string;
    drillTitle: string;
    drillProgress: string;
    drillKeyboardHint: string;
    drillExit: string;
    drillCorrectLabel: string;
    drillIncorrectLabel: string;
    drillClearedBadge: string;
    drillKeptBadge: string;
    drillExplanationLabel: string;
    drillNext: string;
    drillFinish: string;
    drillCompleteTitle: string;
    drillCompleteBody: string;
    drillClearedCount: string;
    drillRemainingCount: string;
    drillBackToBank: string;
    openBankLink: string;
    undoRemoveButton: string;
  };
  footer: {
    disclaimer: string;
    licenseLink: string;
    progressLink: string;
    introLink: string;
    localFirstNote: string;
  };
  landing: {
    signIn: string;
    ctaGuest: string;
    ctaSignIn: string;
    heroNote: string;
    loginModalTitle: string;
    loginModalBadge: string;
    loginModalBody: string;
    loginModalPoint1: string;
    loginModalPoint2: string;
    loginModalClose: string;
    sandboxEyebrow: string;
    sandboxTitle: string;
    sandboxSubtitle: string;
    sandboxBadge: string;
    demo1Title: string;
    demo1Desc: string;
    demo1Meaning: string;
    demo1FuriganaLabel: string;
    demo1RomajiLabel: string;
    demo2Title: string;
    demo2Desc: string;
    demo2CharLabel: string;
    demo2AttributionPrefix: string;
    demo2AttributionLink: string;
    demo3Title: string;
    demo3Desc: string;
    demo3FrontHint: string;
    demo3RevealCta: string;
    demo3ExampleMeaning: string;
    demo3RatePrompt: string;
    demo3RatedPrefix: string;
    demo3RatedSuffix: string;
    demo3ResetCta: string;
    demo3IntervalAgain: string;
    demo3IntervalHard: string;
    demo3IntervalGood: string;
    demo3IntervalEasy: string;
    curriculumEyebrow: string;
    curriculumTitle: string;
    curriculumSubtitle: string;
    curriculumKanaTitle: string;
    curriculumKanaScope: string;
    curriculumN5Title: string;
    curriculumN5Scope: string;
    curriculumVocabWord: string;
    curriculumExamsTitle: string;
    curriculumExamsScope: string;
    curriculumOriginalItemsWord: string;
    curriculumChoukaiNote: string;
    curriculumPlannedTitle: string;
    curriculumPlannedN4: string;
    curriculumPlannedN3: string;
    curriculumPlannedSsw: string;
    curriculumSoonBadge: string;
    bottomCtaTitle: string;
    bottomCtaBody: string;
  };
  dashboard: {
    eyebrow: string;
    title: string;
    subtitle: string;
    loadingLabel: string;
    errorTitle: string;
    errorBody: string;
    retry: string;
    continueLabel: string;
    emptyTitle: string;
    emptyBody: string;
    startStage0Cta: string;
    skipStage0Cta: string;
    kanaReferenceLink: string;
    reviewDueTitle: string;
    reviewDueBody: string;
    reviewDueCta: string;
    unitContinueTitle: string;
    unitContinueBody: string;
    unitContinueCta: string;
    examsNextTitle: string;
    examsNextBody: string;
    examsNextCta: string;
    wrongBankHint: string;
    dailySummaryLabel: string;
    dailySummaryProgressLink: string;
    streakLabel: string;
    goalLabel: string;
    badgesLabel: string;
    activeStageLabel: string;
    activeStageProgressLabel: string;
    romajiOnDefault: string;
    romajiOffDefault: string;
    openCurriculumCta: string;
    openCurriculumN4Cta: string;
    examsNextN4Title: string;
    softGuidedNote: string;
    skipStage0ShortCta: string;
    reviewUnitLabel: string;
    nextUpBadge: string;
    unitItemsLabel: string;
    unitCompletedBadge: string;
    unitInProgressBadge: string;
    unitOpenCta: string;
    unitContinueShortCta: string;
    unitReviewCta: string;
    unitMiniCheckBest: string;
    examsAvailableLabel: string;
    attemptsLoggedLabel: string;
  };
  n4: {
    eyebrow: string;
    title: string;
    subtitle: string;
    stagesCountLabel: string;
    unitsCountLabel: string;
  };
  track: {
    switcherLabel: string;
    n5Label: string;
    n4Label: string;
    n5Short: string;
    n4Short: string;
    openFullSyllabus: string;
    n5EmptyTitle: string;
    n5EmptyBody: string;
    n5EmptyCtaN4: string;
    n4EmptyTitle: string;
    n4EmptyBody: string;
    n4EmptyCtaN5: string;
    n4EmptyCtaHome: string;
    n4FallbackNotice: string;
    n4FallbackLink: string;
  };
  reference: {
    levelFilterLabel: string;
    levelAll: string;
    emptyLevelFilter: string;
    resetLevelFilter: string;
  };
}

const ID_MESSAGES: UiMessages = {
  nav: {
    home: "Beranda",
    learn: "Kurikulum JLPT N5",
    curriculum: "Kurikulum JLPT N5",
    curriculumN4: "Kurikulum JLPT N4",
    curriculumShort: "Kurikulum",
    review: "Review SRS",
    reviewShort: "Review",
    wrongAnswers: "Bank Soal Salah",
    kana: "Kana",
    n5: "N5",
    n4: "N4",
    exams: "Simulasi Ujian",
    examsShort: "Ujian",
    kanji: "Kanji",
    vocab: "Kosakata",
    bunpou: "Tata Bahasa",
    dokkai: "Bacaan",
    choukai: "Menyimak",
    progress: "Progres & Backup",
    more: "Lainnya",
    groupStudy: "Belajar",
    groupPractice: "Latihan & Ujian",
    groupReference: "Bank Referensi",
    groupUtilities: "Utilitas",
    sidebarLabel: "Navigasi ruang belajar",
    sidebarCollapse: "Ciutkan sidebar",
    sidebarExpand: "Luaskan sidebar",
    sidebarShortcutHint: "Pintasan: [ atau Ctrl+\\",
    breadcrumbLabel: "Lokasi halaman",
    moreDrawerTitle: "Menu lainnya",
    moreDrawerClose: "Tutup menu",
    focusModeLabel: "Mode Fokus",
    focusModeExit: "Tampilkan navigasi",
    focusExitToHome: "Kembali ke Beranda",
    focusExitToExams: "Kembali ke Ujian",
    badgeDueSuffix: "kartu jatuh tempo",
    badgeWrongSuffix: "soal belum selesai",
    roadmap: "Peta Materi",
    licenses: "Sumber & Lisensi",
    primaryLabel: "Navigasi utama",
    mobileLabel: "Navigasi seluler",
    skipToContent: "Langsung ke konten utama",
  },
  controls: {
    groupLabel: "Kontrol tampilan dan utilitas",
    utilitiesLabel: "Pengaturan",
    utilitiesTitle: "Pengaturan tampilan & akun",
    preferencesAndAccount: "Preferensi & Akun",
    readingAidsLabel: "Bantuan baca",
    readingAidsScopeNote:
      "Berlaku untuk lookup Bank Referensi dan latihan bebas. Halaman Unit mengikuti default Scaffolding Decay per Stage.",
    languageLabel: "Bahasa",
    syncStatusLabel: "Status penyimpanan",
    syncLocalOnly: "Tersimpan lokal",
    syncSyncing: "Menyinkronkan...",
    syncSynced: "Tersinkron ke cloud",
    syncPending: "Menunggu sinkronisasi",
    syncError: "Gagal sinkronisasi",
    syncRetry: "Coba lagi",
    syncLastAtPrefix: "Sinkron terakhir:",
    accountLabel: "Akun",
    accountGuest: "Mode tamu lokal",
    signIn: "Masuk",
    signOut: "Keluar",
    signOutTitle: "Keluar dari akun?",
    signOutBody: "Sesi cloud di perangkat ini akan diakhiri. Pilih apakah salinan lokal ikut dihapus.",
    signOutClearLocalLabel: "Hapus juga salinan lokal di perangkat ini (disarankan untuk perangkat bersama)",
    signOutConfirm: "Keluar sekarang",
    signOutCancel: "Batal",
    signInCloudBadge: "Sinkronisasi Cloud Aktif",
    signInCloudTitle: "Masuk & Simpan Progres",
    signInCloudBody: "Masuk tanpa kata sandi. Progres tamu lokal Anda akan digabung otomatis tanpa menimpa data cloud.",
    signInWithGoogle: "Lanjutkan dengan Google",
    signInEmailLabel: "Atau masuk lewat Email Magic Link / OTP",
    signInEmailPlaceholder: "nama@email.com",
    signInEmailSubmit: "Kirim tautan masuk",
    signInEmailSending: "Mengirim...",
    signInEmailSent: "Tautan masuk telah dikirim. Cek kotak masuk atau spam email Anda.",
    signInEmailError: "Gagal mengirim tautan masuk. Silakan coba lagi.",
    signInInvalidEmail: "Masukkan alamat email yang valid.",
    signInOrDivider: "atau",
    manageDataLink: "Progres & Data",
    closePopover: "Tutup pengaturan",
    furigana: "Furigana",
    furiganaOn: "Furigana aktif",
    furiganaOff: "Furigana mati",
    romaji: "Romaji",
    romajiOn: "Romaji aktif",
    romajiOff: "Romaji mati",
    theme: "Tema",
    themeLight: "Terang",
    themeDark: "Gelap",
    themeSystem: "Sistem",
    switchLanguage: "Ganti bahasa ke English",
    preferencesLoading: "Memuat preferensi belajar...",
    preferencesErrorTitle: "Data lokal tidak dapat dibaca",
    preferencesErrorBody:
      "Data progres yang tersimpan di browser rusak atau tidak cocok versinya. Anda dapat mencoba ulang atau mengatur ulang penyimpanan lokal.",
    preferencesErrorInline:
      "Ringkasan progres ditunda hingga data lokal diperbaiki lewat bilah peringatan di atas.",
    retry: "Coba ulang",
    resetLocalData: "Reset data lokal",
  },
  fallback: {
    badge: "ID",
    ariaLabel: "Belum diterjemahkan ke Bahasa Inggris; menampilkan teks Bahasa Indonesia.",
  },
  home: {
    heroEyebrow: "Ruang belajar bahasa Jepang",
    heroTitle: "Belajar tenang, bertahap, hari demi hari.",
    heroSubtitle:
      "Fondasi Hiragana, Katakana, materi N5 hingga N3, animasi urutan goresan, serta simulasi JLPT, JFT-Basic, dan SSW — dirancang untuk ritme belajar harian tanpa gangguan.",
    previewLabel: "Pratinjau bantuan baca",
    previewMeaning: "Setiap hari, saya belajar bahasa Jepang.",
    previewHint:
      "Gunakan tombol Furigana dan Romaji di bilah atas untuk melatih kemampuan membaca tanpa bantuan huruf Latin.",
    storageSummaryTitle: "Progres lokal di perangkat ini",
    storageLocalBadge: "Tanpa akun",
    storageSummaryBody:
      "Preferensi baca, status hafalan, jadwal review SRS, dan riwayat simulasi tersimpan langsung di browser Anda.",
    storageEmptyTitle: "Belum ada sesi belajar tercatat",
    storageEmptyBody:
      "Status hafalan, jadwal review SRS, dan riwayat simulasi akan muncul di sini setelah fitur pelacakan mulai digunakan.",
    statTrackedItems: "Item dilacak",
    statSrsCards: "Kartu SRS",
    statExamAttempts: "Riwayat simulasi",
    statWrongBank: "Soal salah",
    roadmapTitle: "Peta Materi & Cakupan Nyata",
    roadmapSubtitle:
      "Materi ditambahkan bertahap dari Kana dan N5 agar setiap item tetap akurat. Tidak ada halaman kosong buntu atau angka palsu.",
    groupFoundation: "Dasar Tulisan",
    groupJlpt: "Kurikulum JLPT",
    groupExam: "Simulasi Ujian",
    statusAvailable: "Tersedia",
    statusInProgress: "Dalam Penyusunan",
    statusPlanned: "Segera Hadir",
    itemCountLabel: "item aktif terverifikasi",
    choukaiSlotsLabel: "slot choukai (audio tertunda)",
    openModule: "Buka modul",
    noModulesAvailable: "Belum ada modul yang terdaftar pada kategori ini.",
  },
  kana: {
    eyebrow: "Bank Referensi · Aksara Jepang",
    title: "Tabel Hiragana & Katakana",
    subtitle:
      "Jelajahi tabel lengkap dasar, dakuten, handakuten, dan yoon. Ketuk karakter mana pun untuk melihat animasi urutan goresan KanjiVG langkah demi langkah.",
    scriptTabsLabel: "Pilih sistem tulisan",
    categoryNavLabel: "Lompat ke kategori kana",
    charNavLabel: "Navigasi karakter",
    hiraganaTab: "Hiragana",
    katakanaTab: "Katakana",
    hiraganaDesc: "Digunakan untuk kata asli Jepang, partikel, dan akhiran tata bahasa.",
    katakanaDesc: "Digunakan untuk kata serapan asing, nama luar negeri, dan penekanan.",
    romajiToggleLabel: "Tampilkan romaji",
    sectionBasic: "Dasar (Gojūon)",
    sectionBasicDesc: "46 karakter dasar pembentuk suku kata Jepang.",
    sectionDakuten: "Dakuten (Tenten ゛)",
    sectionDakutenDesc: "20 karakter bersuara (g, z, d, b) dari perubahan bunyi dasar.",
    sectionHandakuten: "Handakuten (Maru ゜)",
    sectionHandakutenDesc: "5 karakter bunyi p pada baris ha.",
    sectionYoon: "Yoon (Bunyi Gabungan)",
    sectionYoonDesc: "33 kombinasi konsonan + ゃ/ゅ/ょ kecil (satu suku kata).",
    rowColumnLabel: "Baris",
    kanaCountLabel: "karakter",
    emptySection: "Tidak ada karakter pada bagian ini.",
    openDetailPrefix: "Lihat detail dan urutan goresan",
    backToChart: "Kembali ke Tabel Kana",
    categoryBasic: "Dasar",
    categoryDakuten: "Dakuten",
    categoryHandakuten: "Handakuten",
    categoryYoon: "Yoon",
    scriptHiragana: "Hiragana",
    scriptKatakana: "Katakana",
    strokesLabel: "goresan",
    exampleLabel: "Contoh penggunaan",
    noteLabel: "Catatan pelafalan & ketik",
    prevChar: "Sebelumnya",
    nextChar: "Berikutnya",
    audioLabel: "Audio pelafalan (opsional)",
    audioUnavailableTitle: "Audio belum disiapkan",
    audioUnavailableBody:
      "Slot pelafalan sudah siap dan akan aktif saat aset audio statis ditambahkan.",
    audioPlay: "Putar pelafalan",
    viewerTitle: "Urutan Goresan",
    viewerLoading: "Memuat data goresan karakter...",
    viewerEmpty: "Data urutan goresan belum tersedia untuk karakter ini.",
    viewerErrorTitle: "Gagal memuat SVG goresan",
    viewerErrorBody:
      "Berkas KanjiVG untuk karakter ini tidak dapat dimuat. Periksa koneksi Anda lalu coba ulang.",
    viewerRetry: "Muat ulang SVG",
    viewerIdleHint: "Tekan Putar atau tombol → untuk mengikuti goresan satu per satu.",
    viewerCompletedHint: "Semua goresan selesai ditampilkan.",
    viewerStrokeProgress: "Goresan",
    play: "Putar",
    pause: "Jeda",
    replay: "Ulangi",
    prevStroke: "Goresan sebelumnya",
    nextStroke: "Goresan berikutnya",
    reset: "Reset",
    speedLabel: "Kecepatan",
    numbersToggle: "Nomor goresan",
    numbersOn: "Nomor aktif",
    numbersOff: "Nomor mati",
    keyboardHint: "Pintasan: ← / → untuk langkah mundur atau maju.",
    reducedMotionNotice:
      "Mode kurangi gerakan aktif: goresan ditampilkan bertahap tanpa animasi sapuan.",
    attributionPrefix: "Data urutan goresan SVG berasal dari pihak ketiga:",
    attributionLinkText: "KanjiVG (CC BY-SA 3.0)",
    attributionSuffix: "— terpisah dari penjelasan dan contoh orisinal Hibi.",
    previewTitle: "Pratinjau cepat",
    previewReadingLabel: "Bacaan",
    previewExampleLabel: "Contoh",
    previewStrokeLink: "Lihat urutan goresan",
    previewClose: "Tutup pratinjau",
    masteryLegendLabel: "Status penguasaan",
    masteryTitle: "Penguasaan Kana",
    masterySubtitle: "Lacak karakter yang sudah ditandai hafal pada Hiragana dan Katakana.",
    masteryLoading: "Memuat progres penguasaan Kana...",
    masteryError:
      "Progres penguasaan Kana sementara tidak dapat dibaca. Tabel dan urutan goresan tetap dapat dipakai.",
    masteryEmptyHint:
      "Belum ada karakter yang ditandai hafal. Ketuk karakter mana pun untuk melihat urutan goresan dan menandai status belajarmu.",
    hiraganaMasteryLabel: "Hiragana",
    katakanaMasteryLabel: "Katakana",
    basicMilestoneLabel: "Dasar (gojūon)",
    learningCountLabel: "sedang dipelajari",
    stage0FramingTitle: "Alat lookup di Bank Referensi",
    stage0FramingBody:
      "Halaman ini berfungsi untuk mencari bacaan dan melihat animasi urutan goresan KanjiVG secara bebas. Untuk belajar ritme mora, vokal panjang, sokuon っ, dan latihan kontekstual terarah, gunakan Unit terpandu di Stage 0.",
    openStage0Cta: "Buka Stage 0",
    openCurriculumCta: "Lihat Kurikulum JLPT N5",
  },
  n5: {
    eyebrow: "Track JLPT N5",
    title: "Kurikulum JLPT N5",
    subtitle:
      "Silabus terstruktur dari Stage 0 sampai Stage 6 dengan Soft-Guided Progression: setiap Unit dan Review Unit tetap terbuka bebas tanpa kunci.",
    kanjiTitle: "Kanji N5",
    kanjiDesc:
      "Karakter fondasi lengkap dengan onyomi, kunyomi, jumlah goresan, contoh kosakata tertaut, dan viewer urutan goresan.",
    vocabTitle: "Kosakata N5",
    vocabDesc:
      "Kata kerja, kata sifat, dan kosakata harian bilingual dengan kalimat contoh beranotasi furigana/romaji serta konjugasi otomatis.",
    bunpouTitle: "Tata Bahasa (Bunpou)",
    bunpouDesc:
      "Pola kalimat dasar N5 dengan penjelasan bilingual, catatan penggunaan, dan kalimat contoh bertautan silang.",
    dokkaiTitle: "Bacaan Pendek (Dokkai)",
    dokkaiDesc:
      "Teks pendek N5 dengan toggle furigana/romaji, popover kosakata, dan kuis pemahaman langsung.",
    choukaiTitle: "Latihan Dengar (Choukai)",
    choukaiDesc:
      "Slot listening jujur selama aset audio statis belum tersedia, lengkap dengan transkrip sementara.",
    openList: "Buka daftar",
    openSlot: "Buka slot choukai",
    comingSoon: "Segera Hadir",
    audioPendingBadge: "Audio ditunda",
    itemCountUnit: "item",
    verifiedSummary: "item referensi aktif terverifikasi",
    unitsTitle: "Silabus Stage 0–6",
    unitsDesc:
      "Hanya Stage aktifmu yang dibuka secara otomatis. Klik Stage lain untuk meninjau atau langsung membuka Unit mana pun.",
    openUnit: "Buka Unit",
    choukaiSlotUnit: "slot choukai",
    pendingChoukaiSummary: "slot choukai (audio tertunda)",
    stagesCountLabel: "Stage",
    unitsCountLabel: "Unit",
    softGuidedNote:
      "Soft-Guided Progression — seluruh Unit terbuka tanpa kunci; prasyarat bersifat saran.",
    skipStage0Cta: "Sudah bisa kana? Lewati Stage 0 →",
    activeStageBadge: "Stage aktif",
    stageCompletedBadge: "Stage selesai",
    stageProgressLabel: "Unit selesai",
    reviewUnitLabel: "Review Unit",
    romajiOnDefault: "Scaffolding Decay: romaji aktif default",
    romajiOffDefault: "Scaffolding Decay: romaji nonaktif default",
    romajiOnShort: "Romaji aktif",
    romajiOffShort: "Romaji nonaktif",
    beyondN5Default: "Furigana: mode beyond-n5 (kanji N5 tersembunyi)",
    beyondN5Short: "Furigana beyond-n5",
    prerequisitesLabel: "Disarankan sebelumnya:",
    unitItemsLabel: "item selesai",
    unitCompletedBadge: "Selesai",
    unitInProgressBadge: "Berjalan",
    nextUpBadge: "Berikutnya",
    unitContinueCta: "Lanjutkan",
    unitReviewCta: "Ulangi",
    unitMiniCheckBest: "Mini-Check terbaik",
    loadingLabel: "Memuat progres kurikulum...",
    errorTitle: "Progres lokal sementara tidak dapat dibaca",
    errorBody:
      "Seluruh Unit tetap dapat dibuka, namun progres penyelesaian dijeda hingga penyimpanan lokal berhasil dimuat ulang.",
    errorProgressPaused: "Progres dijeda",
    retry: "Coba lagi",
  },
  unit: {
    eyebrow: "Unit · JLPT N5",
    backToHub: "Kembali ke Kurikulum JLPT N5",
    orderLabel: "Unit",
    minutesLabel: "menit",
    progressLabel: "Progres inti unit",
    progressItemsLabel: "item inti selesai",
    miniCheckBestLabel: "Skor terbaik Mini-Check",
    miniCheckAttemptsLabel: "percobaan",
    completedBadge: "Unit selesai",
    sectionKanji: "Kanji",
    sectionKanjiDesc: "Kenali bentuk, arti, dan bacaan dasar setiap kanji.",
    sectionVocab: "Core Vocabulary",
    sectionVocabDesc: "Pelajari kata inti unit ini beserta arti dan cara bacanya.",
    sectionGrammar: "Tata Bahasa (Bunpou)",
    sectionGrammarDesc: "Pahami pola kalimat yang menghubungkan kosakata unit.",
    sectionDokkai: "Bacaan (Dokkai)",
    sectionDokkaiDesc: "Terapkan kanji, kosakata, dan pola kalimat pada teks pendek.",
    sectionMiniCheck: "Mini-Check",
    sectionMiniCheckDesc:
      "Kerjakan soal kontekstual singkat. Skor 80+ menuntaskan tahap ini dan membuka lencana unit.",
    markComplete: "Tandai selesai",
    completed: "Selesai",
    openDetail: "Buka detail",
    saveFailed: "Tidak dapat menyimpan progres ke penyimpanan lokal.",
    answeredLabel: "Terjawab",
    submitMiniCheck: "Kirim mini-check",
    retryMiniCheck: "Ulangi mini-check",
    miniCheckScoreLabel: "Skor mini-check",
    miniCheckPassedTitle: "Mini-check lulus!",
    miniCheckNotYetTitle: "Belum lulus — coba lagi",
    miniCheckPassHint:
      "Skor 80 atau lebih dihitung lulus. Jawaban salah tercatat di Bank Soal Salah.",
    correctLabel: "Benar",
    incorrectLabel: "Kurang tepat",
    explanationLabel: "Pembahasan",
    savedToWrongBank: "Tercatat di Bank Soal Salah lokal.",
    wrongBankError: "Tidak dapat menyimpan ke penyimpanan lokal.",
    allUnitsTitle: "Semua Unit N5",
    allUnitsDesc: "Semua unit dapat dibuka langsung tanpa urutan terkunci.",
    nextUnitTitle: "Lanjutkan belajar",
    allUnitsCompleted: "Semua unit N5 sudah selesai. Hebat!",
    openUnit: "Buka unit",
    currentUnitBadge: "Unit ini",
    sourceOriginal: "Materi & Mini-Check orisinal Hibi",
    miniCheckNeedAnswers:
      "Jawab semua soal terlebih dahulu untuk mengirim Mini-Check.",
    dokkaiReadLink: "Baca teks lengkap",
    reviewUnitBadge: "Review Unit",
    targetLabel: "Target",
    prerequisitesLabel: "Prasyarat disarankan",
    coreProgressNote: "Bonus Vocabulary opsional dan tidak dihitung ke progres inti.",
    loadingLabel: "Memuat progres unit",
    errorTitle: "Progres lokal gagal dimuat",
    errorBody:
      "Kamu tetap bisa membaca materi unit ini. Coba muat ulang agar progres dan Mini-Check kembali tersimpan.",
    retry: "Coba lagi",
    outlineTitle: "Daftar Tahap Unit",
    outlineNavLabel: "Navigasi Unit Phase",
    outlineButtonLabel: "Tahap & Bantuan",
    closeOutline: "Tutup ringkasan unit",
    phaseStepperLabel: "Tahapan belajar unit",
    phaseOpenerVocab: "Opener & Core Vocabulary",
    phaseOpenerVocabShort: "Kosakata",
    phaseGrammar: "Tata Bahasa",
    phaseGrammarShort: "Grammar",
    phaseContext: "Praktik Kontekstual",
    phaseContextShort: "Konteks",
    phaseMiniCheck: "Mini-Check",
    phaseMiniCheckShort: "Check",
    phaseCompleteStatus: "Selesai",
    phaseCurrentStatus: "Aktif",
    phaseIncompleteStatus: "Belum selesai",
    markSectionAndContinue: "Tandai bagian selesai & lanjut ke",
    markSectionComplete: "Tandai bagian selesai",
    continueToPhase: "Lanjut ke",
    sectionCompletedHint: "Semua item inti pada tahap ini sudah selesai.",
    scaffoldingTitle: "Scaffolding Decay",
    scaffoldingStageDefault: "Stage {stage} · Default: Romaji {romaji}, Furigana {furigana}",
    scaffoldingFallbackDefault: "Default: Romaji {romaji}, Furigana {furigana}",
    scaffoldingRomajiLabel: "Romaji",
    scaffoldingFuriganaLabel: "Furigana",
    scaffoldingReset: "Kembalikan ke default Stage",
    scaffoldingOverridden: "Diubah manual",
    scaffoldingOn: "ON",
    scaffoldingOff: "OFF",
    siblingUnitsLabel: "Unit dalam Stage ini",
    coreVocabTitle: "Core Vocabulary",
    bonusVocabToggle: "Bonus Vocabulary (opsional)",
    bonusVocabOptionalNote:
      "Kata tambahan untuk lookup & review SRS — tidak memengaruhi 100% progres inti Unit.",
    reviewPatternTitle: "Peta Pola & Pasangan Rancu",
    reviewPatternDesc:
      "Ringkasan cepat untuk menyatukan seluruh pola pada Stage ini sebelum latihan.",
    grammarFormationLabel: "Pembentukan",
    commonMistakesTitle: "Jebakan Umum",
    dialogueTitle: "Dialog Kontekstual",
    dialoguePolite: "Sopan (です/ます)",
    dialogueCasual: "Kasual (普通形)",
    choukaiTitle: "Latihan Mendengar (Choukai)",
    choukaiDesc:
      "Dengarkan percakapan singkat yang terhubung langsung dengan unit ini.",
    cultureNoteTitle: "Catatan Budaya & Pembelajar Indonesia",
    returnToCurriculum: "Lihat Kurikulum JLPT N5",
    recommendedNextCta: "Lanjut ke unit berikutnya",
    backToCurriculumShort: "Kurikulum JLPT N5",
    backToHubN4: "Kembali ke kurikulum JLPT N4",
    backToCurriculumN4Short: "Kurikulum JLPT N4",
    returnToCurriculumN4: "Lihat Kurikulum JLPT N4",
    allUnitsCompletedTrack: "Semua unit {level} sudah selesai. Hebat!",
    bridgePatternBadge: "Bridge Pattern (N5→N4)",
    beyondN5: {
      groupLabel: "Mode furigana (beyond-n5)",
      modeStageDefault: "Kanji baru",
      modeAll: "Semua",
      modeOff: "Sembunyi",
      hintBeyondN5:
        "Otomatis menyembunyikan furigana kanji N5 (kecuali bacaan khusus).",
      lockedNote: "Terkunci oleh mode ujian ketat.",
      ruleBeyondN5: "kanji baru saja (beyond-n5)",
      cycleModeHint: "klik untuk ganti mode",
    },
  },
  bunpou: {
    eyebrow: "Bank Referensi · JLPT",
    title: "Tata Bahasa (Bunpou)",
    subtitle:
      "Kumpulan pola kalimat JLPT N5 & N4 dengan penjelasan bilingual, catatan penggunaan, dan kalimat contoh beranotasi. Klik kosakata bergaris bawah untuk melihat arti singkat.",
    backToHub: "Kembali ke Kurikulum",
    backToIndex: "Kembali ke Daftar Bunpou",
    countLabel: "pola terverifikasi",
    emptyList: "Belum ada pola bunpou yang tersedia.",
    patternLabel: "Pola kalimat",
    explanationLabel: "Penjelasan",
    notesLabel: "Catatan penggunaan",
    examplesLabel: "Kalimat contoh",
    popoverHint: "Klik kata bertanda titik-titik untuk membuka arti & tautan stroke order.",
    prevGrammar: "Pola sebelumnya",
    nextGrammar: "Pola berikutnya",
    navLabel: "Navigasi bunpou",
    sourceOriginal: "Penjelasan & contoh orisinal Hibi",
  },
  dokkai: {
    eyebrow: "Bank Referensi · JLPT",
    title: "Bacaan Pendek (Dokkai)",
    subtitle:
      "Latih pemahaman paragraf pendek JLPT N5 & N4 dengan toggle furigana/romaji, popover kosakata langsung, dan kuis pilihan ganda yang mencatat kesalahan ke Bank Soal Salah.",
    backToHub: "Kembali ke Kurikulum",
    backToIndex: "Kembali ke Daftar Dokkai",
    countLabel: "bacaan terverifikasi",
    emptyList: "Belum ada teks dokkai yang tersedia.",
    questionCountUnit: "soal",
    passageLabel: "Teks bacaan",
    popoverHint: "Klik kosakata atau kanji bergaris titik-titik untuk membuka popover arti & stroke order.",
    showTranslation: "Tampilkan terjemahan",
    hideTranslation: "Sembunyikan terjemahan",
    translationLabel: "Terjemahan bacaan",
    quizTitle: "Soal Pemahaman",
    quizSubtitle: "Pilih jawaban yang paling tepat berdasarkan teks di atas. Kesalahan otomatis dicatat untuk latihan ulang nanti.",
    quizEmpty: "Belum ada soal pemahaman untuk bacaan ini.",
    quizKeyboardHint: "Pintasan keyboard: tekan 1–4 untuk memilih opsi pada soal aktif.",
    correctLabel: "Benar",
    incorrectLabel: "Kurang tepat",
    explanationLabel: "Pembahasan",
    savedToWrongBank: "Tercatat di Bank Soal Salah lokal.",
    wrongBankError: "Tidak dapat menyimpan ke penyimpanan lokal.",
    resetQuiz: "Ulangi kuis",
    scoreLabel: "Skor sementara",
    prevDokkai: "Bacaan sebelumnya",
    nextDokkai: "Bacaan berikutnya",
    navLabel: "Navigasi dokkai",
    sourceOriginal: "Bacaan & soal orisinal Hibi",
  },
  choukai: {
    eyebrow: "Bank Referensi · JLPT",
    title: "Latihan Dengar (Choukai)",
    subtitle:
      "Daftar skenario listening JLPT N5 & N4 lengkap dengan pemutar audio atau transkrip sementara apabila aset audio belum tersedia.",
    backToHub: "Kembali ke Kurikulum",
    countLabel: "slot choukai",
    emptyList: "Belum ada slot choukai yang terdaftar.",
    statusBadge: "Audio statis belum tersedia",
    unavailableTitle: "Rekaman audio belum tersedia",
    unavailableBody:
      "Hibi tidak memutar audio palsu. Anda tetap dapat mempelajari dialog melalui transkrip sementara di bawah ini.",
    showTranscript: "Tampilkan transkrip sementara",
    hideTranscript: "Sembunyikan transkrip sementara",
    transcriptLabel: "Transkrip sementara",
    translationLabel: "Arti percakapan",
    contextLabel: "Konteks",
    durationLabel: "Estimasi durasi nanti",
  },
  crossLink: {
    closeLabel: "Tutup popover",
    readingLabel: "Bacaan",
    meaningLabel: "Arti singkat",
    openDetail: "Buka halaman detail",
    openStrokeOrder: "Lihat stroke order",
    strokeOrderKanjiLabel: "Stroke order kanji",
    kindKana: "Kana",
    kindKanji: "Kanji",
    kindVocab: "Kosakata",
    kindGrammar: "Bunpou",
    kindDokkai: "Dokkai",
  },
  kanji: {
    eyebrow: "Bank Referensi · JLPT",
    title: "Daftar Kanji",
    subtitle:
      "Pilih karakter kanji N5 atau N4 untuk melihat bacaan onyomi/kunyomi, arti bilingual, contoh kosakata tertaut, dan animasi urutan goresan KanjiVG.",
    backToHub: "Kembali ke Kurikulum",
    backToIndex: "Kembali ke Daftar Kanji",
    countLabel: "kanji terverifikasi",
    emptyList: "Belum ada entri kanji yang tersedia.",
    onyomiLabel: "Onyomi",
    kunyomiLabel: "Kunyomi",
    meaningLabel: "Arti",
    strokesLabel: "goresan",
    examplesLabel: "Contoh kosakata",
    openVocabHint: "Lihat detail kosakata",
    prevKanji: "Kanji sebelumnya",
    nextKanji: "Kanji berikutnya",
    navLabel: "Navigasi kanji",
    sourceOriginal: "Penjelasan orisinal Hibi · SVG KanjiVG",
  },
  vocab: {
    eyebrow: "Bank Referensi · JLPT",
    title: "Daftar Kosakata",
    subtitle:
      "Saring kosakata JLPT N5 & N4 berdasarkan level atau kelas kata. Halaman kata kerja dan kata sifat menampilkan tabel konjugasi otomatis.",
    backToHub: "Kembali ke Kurikulum",
    backToIndex: "Kembali ke Daftar Kosakata",
    countLabel: "kosakata terverifikasi",
    filterLabel: "Saring berdasarkan kelas kata",
    filterAll: "Semua",
    searchLabel: "Cari kosakata",
    searchPlaceholder: "Cari kata Jepang, kana, romaji, atau arti…",
    clearSearch: "Hapus pencarian",
    statusFilterLabel: "Status belajar",
    unitFilterLabel: "Filter Unit",
    unitAll: "Semua Unit",
    emptyFilter: "Tidak ada kosakata yang cocok dengan pencarian atau filter ini.",
    resetFilter: "Reset filter",
    meaningLabel: "Arti",
    exampleLabel: "Contoh kalimat",
    conjugationTitle: "Tabel Konjugasi Otomatis",
    conjugationSubtitle:
      "Bentuk dasar pembelajaran yang dihasilkan secara otomatis. Gunakan tombol Furigana dan Romaji di bilah atas untuk menyesuaikan tampilan.",
    conjugationExceptionBadge: "Pengecualian / Tidak beraturan",
    conjugationFormColumn: "Bentuk",
    conjugationResultColumn: "Perubahan",
    conjugationRomajiColumn: "Romaji",
    formDictionary: "Kamus",
    formMasu: "Masu / Sopan",
    formTe: "Te",
    formNai: "Nai (Negatif)",
    formTa: "Ta (Lampau)",
    formPotential: "Bentuk Potensial (可能形)",
    formVolitional: "Bentuk Ajakan (意向形)",
    audioLabel: "Audio kosakata (opsional)",
    prevVocab: "Sebelumnya",
    nextVocab: "Berikutnya",
    navLabel: "Navigasi kosakata",
    posLabels: {
      noun: "Kata benda",
      "godan-verb": "Kata kerja godan",
      "ichidan-verb": "Kata kerja ichidan",
      "irregular-verb": "Kata kerja tidak beraturan",
      "i-adjective": "Kata sifat -i",
      "na-adjective": "Kata sifat -na",
      adverb: "Kata keterangan",
      particle: "Partikel",
      expression: "Ungkapan",
      counter: "Kata bantu bilangan",
    },
  },
  licenses: {
    backHome: "Kembali ke Beranda",
    eyebrow: "Transparansi data",
    title: "Sumber & Lisensi",
    subtitle:
      "Hibi memisahkan konten orisinal dan kode aplikasi dari dataset referensi pihak ketiga berlisensi terbuka agar kepatuhan atribusi selalu jelas.",
    originalHeading: "Konten & Kode Orisinal Hibi",
    originalDesc:
      "Penjelasan materi berbahasa Indonesia dan Inggris, kalimat contoh buatan sendiri, serta seluruh soal simulasi.",
    thirdPartyHeading: "Dataset Pihak Ketiga (Terbuka)",
    thirdPartyDesc:
      "Sumber referensi terbuka yang direncanakan atau digunakan sesuai ketentuan atribusi dan share-alike masing-masing.",
    authorLabel: "Penyusun",
    licenseLabel: "Lisensi",
    usageLabel: "Penggunaan",
    visitSource: "Kunjungi sumber resmi",
  },
  search: {
    triggerLabel: "Cari",
    triggerAriaLabel: "Buka pencarian global (Ctrl+K)",
    dialogTitle: "Pencarian materi Jepang",
    inputLabel: "Kata kunci pencarian",
    placeholder: "Cari kanji, kana, romaji, arti ID/EN, unit, bacaan, atau ujian…",
    clearQuery: "Hapus kata kunci",
    closeLabel: "Tutup pencarian",
    filterGroupLabel: "Filter kategori pencarian",
    filterAll: "Semua",
    kindKana: "Kana",
    kindKanji: "Kanji",
    kindVocab: "Kosakata",
    kindGrammar: "Bunpou",
    kindUnit: "Unit",
    kindDokkai: "Dokkai",
    kindChoukai: "Choukai",
    kindExam: "Ujian",
    loadingTitle: "Memuat indeks pencarian…",
    loadingBody: "Diunduh sekali saat pencarian dibuka agar halaman awal tetap ringan.",
    errorTitle: "Gagal memuat indeks pencarian",
    errorBody: "Periksa koneksi Anda lalu coba muat ulang indeks pencarian.",
    retry: "Coba lagi",
    idleTitle: "Cari materi dari seluruh Hibi",
    idleBody: "Ketik kanji (水), kana (みず), romaji (mizu), arti Bahasa Indonesia/Inggris, atau pola bunpou (です).",
    emptyTitle: "Tidak ada hasil yang cocok",
    emptyBody: "Coba gunakan kata kunci lain, romaji, atau ubah filter kategori.",
    resultsLabel: "Hasil pencarian",
    resultsCountLabel: "hasil",
    keyboardHint: "↑↓ navigasi · Enter buka · Esc tutup",
  },
  learning: {
    statusLabel: "Status belajar",
    statusNew: "Belum",
    statusLearning: "Belajar",
    statusMastered: "Hafal",
    bookmarkAdd: "Bookmark",
    bookmarkSaved: "Tersimpan",
    srsDueNow: "Jatuh tempo hari ini",
    srsNextReviewPrefix: "Review berikutnya:",
    srsQueueLink: "Buka Review hari ini",
    saveError: "Gagal menyimpan status ke browser.",
  },
  review: {
    eyebrow: "Spaced Repetition (SM-2)",
    title: "Review hari ini",
    subtitle:
      "Latih kartu yang sudah jatuh tempo menggunakan algoritma SM-2. Seluruh jadwal tersimpan lokal di perangkat ini tanpa perlu akun.",
    backToProgress: "Kembali ke Progres",
    dueCountLabel: "tersisa hari ini",
    completedCountLabel: "selesai sesi ini",
    loadingTitle: "Memuat antrean review…",
    emptyTitle: "Semua review hari ini sudah selesai",
    emptyBody:
      "Belum ada kartu yang jatuh tempo saat ini. Tandai item Kana, Kanji, Kosakata, atau Bunpou sebagai Belajar untuk menambahkannya ke antrean, atau muat paket pemula.",
    addStarterButton: "Muat 12 kartu pemula",
    exploreN5Button: "Jelajahi N5",
    exploreKanaButton: "Jelajahi Kana",
    frontLabel: "Kartu depan",
    backLabel: "Jawaban",
    showAnswer: "Lihat jawaban",
    openDetail: "Buka detail",
    ratePrompt: "Seberapa mudah Anda mengingat kartu ini?",
    ratingAgain: "Again",
    ratingHard: "Hard",
    ratingGood: "Good",
    ratingEasy: "Easy",
    keyboardHint: "Pintasan: Space membalik kartu · 1–4 memberi penilaian SRS.",
    cardMetaRepetitions: "Rep",
    cardMetaEase: "EF",
    cardMetaLapses: "Lapse",
    kindKana: "Kana",
    kindKanji: "Kanji",
    kindVocab: "Kosakata",
    kindGrammar: "Bunpou",
    filterKindLabel: "Jenis kartu",
    filterKindAll: "Semua",
    filterUnitLabel: "Unit N5",
    filterUnitAll: "Semua unit",
    directionLabel: "Sisi depan",
    directionJpToMeaning: "JP → Arti",
    directionMeaningToJp: "Arti → JP",
    cramModeLabel: "Mode cram",
    cramModeHint: "Latih kartu tanpa mengubah jadwal SM-2.",
    cramCountLabel: "tersisa di mode cram",
    undoButton: "Undo terakhir",
    undoDoneLabel: "Penilaian terakhir dibatalkan.",
    starterPreviewTitle: "Pratinjau paket pemula",
    starterPreviewBody:
      "Berikut kartu yang akan ditambahkan ke status Belajar & antrean review SM-2 Anda:",
    starterConfirmButton: "Tambahkan ke antrean",
    starterCancelButton: "Batal",
    filteredEmptyTitle: "Tidak ada kartu yang cocok dengan filter",
    filteredEmptyBody:
      "Ubah filter jenis kartu atau Unit N5, atau aktifkan mode cram untuk melatih kartu yang belum jatuh tempo.",
    resetFiltersButton: "Reset filter",
  },
  progress: {
    eyebrow: "Penyimpanan lokal",
    title: "Progres Belajar & Backup",
    subtitle:
      "Pantau status hafalan Kana, Kanji, Kosakata, dan Bunpou, jalankan review harian SM-2, serta ekspor atau impor backup JSON untuk pindah perangkat.",
    loadingLabel: "Memuat progres dan backup...",
    retry: "Coba ulang",
    openReview: "Mulai Review hari ini",
    dueTodayBadge: "jatuh tempo",
    statMastered: "Hafal",
    statLearning: "Belajar",
    statDueToday: "Review hari ini",
    statBookmarks: "Bookmark",
    statWrongBank: "Soal salah",
    statExamAttempts: "Simulasi",
    streakTitle: "Streak Harian",
    streakCurrentLabel: "Streak saat ini",
    streakLongestLabel: "Terpanjang",
    streakDaysUnit: "hari",
    streakFreezeLabel: "Streak freeze tersisa",
    streakFreezeHint:
      "Kuota token diisi ulang setiap awal minggu ISO dan otomatis menutup hari terlewat selama jumlah celah tidak melebihi token tersisa.",
    dailyGoalTitle: "Target Harian",
    dailyGoalSelectLabel: "Pilih target harian",
    dailyGoalMinutesUnit: "menit",
    dailyGoalCardsUnit: "kartu",
    dailyGoalMet: "Target tercapai",
    dailyGoalProgressLabel: "Progres target harian",
    badgesTitle: "Badge Terbuka",
    badgesEmpty:
      "Belum ada badge terbuka. Tuntaskan Kana dasar, Unit N5, atau capai streak 7 hari.",
    bookmarksTitle: "Item yang Di-bookmark",
    bookmarksEmpty: "Belum ada item yang di-bookmark. Ketuk tombol Bookmark di halaman detail materi.",
    removeBookmark: "Hapus bookmark",
    trackedTitle: "Item yang Dilacak",
    trackedEmpty: "Belum ada item yang ditandai Belajar atau Hafal.",
    backupTitle: "Backup & Restore JSON",
    backupSubtitle:
      "Unduh seluruh snapshot progres (status belajar, kartu SRS, soal salah, riwayat simulasi, bookmark, dan preferensi) ke satu file JSON.",
    exportButton: "Export JSON",
    exportSuccess: "File backup JSON berhasil diunduh.",
    importButton: "Import JSON",
    importHelp: "File backup akan divalidasi secara ketat sebelum meminta konfirmasi.",
    importErrorCorrupt: "File tidak dapat dibaca karena bukan JSON yang valid.",
    importErrorVersion: "Versi skema backup tidak kompatibel dengan versi Hibi saat ini.",
    importErrorSchema: "Struktur file backup tidak sesuai dengan skema progres Hibi.",
    importErrorRead: "Gagal membaca isi file yang dipilih.",
    confirmTitle: "Konfirmasi Import Backup",
    confirmBody: "Pilih cara menerapkan data backup ini ke penyimpanan lokal perangkat Anda:",
    confirmExportedAt: "Waktu export",
    confirmLearning: "Status belajar",
    confirmSrs: "Kartu SRS",
    confirmWrong: "Soal salah",
    confirmExams: "Riwayat simulasi",
    confirmBookmarks: "Bookmark",
    confirmMerge: "Gabungkan (Merge)",
    confirmReplace: "Timpa Semua (Replace)",
    confirmCancel: "Batal",
    importSuccessMerge: "Backup berhasil digabungkan dengan data lokal.",
    importSuccessReplace: "Data lokal berhasil diganti dengan isi backup.",
    openDetail: "Buka",
    showMore: "Tampilkan lebih banyak",
    showingCountPrefix: "Menampilkan",
    toggleToMastered: "Tandai Hafal",
    toggleToLearning: "Ubah ke Belajar",
    resetItemStatus: "Reset",
    orphanNoticeTitle: "Catatan ID lama",
    orphanNoticeBody:
      "Sebagian ID tersimpan tidak lagi ditemukan di bundle materi saat ini. Anda tetap dapat mengekspor backup atau menghapusnya.",
  },
  exams: {
    eyebrow: "Simulasi Ujian Orisinal",
    hubTitle: "Simulasi Ujian JLPT, JFT-Basic & SSW",
    hubSubtitle:
      "Latih ritme ujian dengan dua mode: Mode Latihan tanpa tekanan waktu dan Mode Ujian dengan timer per sesi serta aturan navigasi menyerupai ujian asli.",
    emptyTitle: "Belum ada paket simulasi",
    emptyBody: "Paket simulasi akan tampil di sini setelah divalidasi.",
    openExam: "Mulai Simulasi",
    sectionsLabel: "seksi",
    questionsLabel: "soal",
    scaleLabel: "Skala estimasi",
    passingLabel: "Ambang lulus estimasi",
    modePractice: "Mode Latihan",
    modePracticeDesc:
      "Tanpa timer wajib, jawaban benar dan pembahasan langsung tampil, serta transkrip sementara tersedia untuk soal listening tanpa audio.",
    modeExam: "Mode Ujian",
    modeExamDesc:
      "Timer mundur per sesi berbasis waktu akhir (aman saat refresh), pembahasan disembunyikan sampai akhir, dan navigasi mundur antar sesi dikunci untuk JLPT.",
    withoutListeningBadge: "Mode Tanpa Listening",
    withoutListeningNotice:
      "Audio listening belum tersedia pada paket mini ini. Pada Mode Ujian, seksi listening otomatis dikecualikan agar skor estimasi tetap adil.",
    lockedBackNavNotice:
      "Aturan JLPT: Setelah berpindah ke sesi berikutnya, Anda tidak dapat kembali ke sesi sebelumnya.",
    romajiSuggestionTitle: "Saran Mode Ujian: matikan romaji",
    romajiSuggestionBody:
      "Agar latihan lebih realistis seperti ujian asli, pertimbangkan mematikan bantuan romaji selama Mode Ujian.",
    turnOffRomaji: "Matikan Romaji",
    romajiAlreadyOff: "Romaji sudah mati — siap untuk Mode Ujian.",
    startButton: "Mulai Sekarang",
    timerLabel: "Sisa waktu sesi",
    sectionLockedLabel: "Sesi terkunci",
    questionProgress: "Soal",
    keyboardHint: "Pintasan keyboard: tekan 1–4 untuk memilih jawaban.",
    showTranscript: "Tampilkan transkrip sementara",
    hideTranscript: "Sembunyikan transkrip sementara",
    transcriptLabel: "Transkrip sementara (audio belum tersedia)",
    audioDeferredNotice:
      "Audio listening ditunda pada paket mini ini. Gunakan tombol di bawah untuk membaca transkrip sementara saat berlatih.",
    correctLabel: "Jawaban Benar",
    incorrectLabel: "Kurang Tepat",
    explanationLabel: "Pembahasan",
    prevQuestion: "Sebelumnya",
    nextQuestion: "Berikutnya",
    reviewSection: "Tinjau Sesi",
    prevSection: "Sesi Sebelumnya",
    nextSection: "Lanjut ke Sesi Berikutnya",
    submitExam: "Kirim & Lihat Hasil",
    sectionReviewTitle: "Ringkasan Sesi",
    sectionReviewSubtitle:
      "Periksa kembali soal yang sudah dijawab sebelum melanjutkan.",
    lockWarningOnAdvance:
      "Perhatian: Setelah lanjut ke sesi berikutnya, Anda tidak dapat kembali ke sesi ini.",
    answeredCount: "Terjawab",
    unansweredLabel: "Belum dijawab",
    backToQuestions: "Kembali ke Soal",
    flagButton: "Tandai",
    unflagButton: "Hapus Tanda",
    flagSupportedLabel: "Flag CBT aktif",
    flaggedCount: "Ditandai",
    jumpToFlagged: "Ke Soal Ditandai",
    sectorLabel: "Sektor",
    sswRoadmapTitle: "Sektor SSW (Modular)",
    sswRoadmapSubtitle:
      "Pengolahan Makanan sudah tersedia sebagai paket mini pertama. Sektor lainnya disiapkan bertahap dengan struktur modular.",
    comingSoonLabel: "Segera Hadir",
    resultTitle: "Hasil Simulasi",
    resultPassed: "Lulus Estimasi",
    resultNotPassed: "Belum Lulus Estimasi",
    rawScoreLabel: "Skor Mentah",
    estimatedScoreLabel: "Skor Estimasi",
    passingThresholdLabel: "Ambang Lulus Estimasi",
    sectionBreakdownTitle: "Rincian per Seksi",
    disclaimerLabel: "Catatan Penting",
    reviewAllTitle: "Pembahasan Lengkap",
    yourAnswerLabel: "Jawaban Anda",
    correctAnswerLabel: "Kunci Jawaban",
    noAnswerLabel: "Tidak dijawab",
    savedHistoryNotice:
      "Percobaan ini tersimpan ke riwayat progres lokal dan jawaban salah tercatat di Bank Salah.",
    saveHistoryError:
      "Gagal menyimpan riwayat ujian ke penyimpanan lokal. Periksa pengaturan penyimpanan browser Anda.",
    retryPractice: "Ulangi Mode Latihan",
    retryExam: "Ulangi Mode Ujian",
    backToHub: "Kembali ke Daftar Ujian",
    historyTitle: "Riwayat Percobaan Lokal",
    historyEmpty:
      "Belum ada riwayat simulasi tersimpan. Mulai paket mini JLPT N5, JFT-Basic, atau SSW di atas untuk mencatat percobaan pertama Anda.",
    historyModePractice: "Latihan",
    historyModeExam: "Ujian",
    restoringSession: "Memulihkan sesi simulasi…",
    questionJumperLabel: "Lompat ke nomor soal",
    filterReviewAll: "Semua",
    filterReviewWrong: "Hanya yang salah",
    filterReviewWrongEmpty: "Tidak ada jawaban salah pada seksi ini.",
    openWrongBank: "Buka Bank Soal Salah",
    showMoreHistory: "Tampilkan lebih banyak",
  },
  wrongBank: {
    eyebrow: "Latihan Ulang Terarah",
    title: "Bank Soal Salah",
    subtitle:
      "Seluruh kesalahan dari kuis dokkai dan simulasi ujian (JLPT N5, JFT-Basic, dan SSW) terkumpul otomatis di sini. Jawab benar dalam latihan ulang untuk mengeluarkannya dari antrean aktif.",
    filterGroupLabel: "Filter sumber soal",
    filterAll: "Semua",
    filterDokkai: "Dokkai",
    filterJlpt: "JLPT",
    filterJft: "JFT-Basic",
    filterSsw: "SSW",
    filterUnit: "Unit",
    startDrill: "Mulai Latihan Ulang",
    practiceOne: "Latih",
    removeItem: "Hapus",
    removeSuccess: "Soal dihapus dari Bank Soal Salah.",
    saveError: "Gagal menyimpan perubahan ke penyimpanan lokal.",
    wrongCountPrefix: "Salah",
    wrongCountSuffix: "×",
    lastWrongLabel: "Terakhir salah",
    openSource: "Buka materi",
    missingQuestionTitle: "Data soal tidak ditemukan di katalog saat ini",
    missingQuestionBody:
      "Soal ini mungkin telah berubah atau dihapus dari paket materi. Anda tetap dapat menghapusnya secara manual dari antrean.",
    emptyTitle: "Antrean kosong — belum ada soal yang perlu diulang",
    emptyBody:
      "Setiap kali Anda menjawab salah pada kuis dokkai atau simulasi ujian, soal tersebut akan otomatis masuk ke sini agar mudah dilatih kembali.",
    emptyActionDokkai: "Latihan Dokkai",
    emptyActionExams: "Buka Simulasi Ujian",
    filteredEmptyTitle: "Tidak ada soal salah untuk sumber ini",
    filteredEmptyBody:
      "Tidak ditemukan soal aktif pada filter yang dipilih. Coba pilih filter sumber lain atau tampilkan semua.",
    showAllFilter: "Tampilkan Semua",
    drillTitle: "Sesi Latihan Ulang Terarah",
    drillProgress: "Soal",
    drillKeyboardHint: "Shortcut keyboard: tekan 1–4 untuk memilih jawaban · Enter untuk lanjut.",
    drillExit: "Kembali ke daftar",
    drillCorrectLabel: "Benar!",
    drillIncorrectLabel: "Belum tepat",
    drillClearedBadge: "Selesai · keluar dari antrean aktif",
    drillKeptBadge: "Tetap di antrean aktif · penghitung kesalahan bertambah",
    drillExplanationLabel: "Pembahasan",
    drillNext: "Berikutnya",
    drillFinish: "Selesaikan Sesi",
    drillCompleteTitle: "Sesi latihan ulang selesai",
    drillCompleteBody:
      "Progres Anda langsung tersimpan secara lokal di perangkat ini.",
    drillClearedCount: "Berhasil dibersihkan",
    drillRemainingCount: "Masih di antrean aktif",
    drillBackToBank: "Kembali ke Bank Soal Salah",
    openBankLink: "Bank Soal Salah",
    undoRemoveButton: "Urungkan",
  },
  footer: {
    disclaimer:
      "Seluruh simulasi JLPT, JFT-Basic, dan SSW merupakan soal latihan orisinal dengan skor estimasi lokal, bukan materi atau skor resmi.",
    licenseLink: "Sumber & Lisensi",
    progressLink: "Progres & Data",
    introLink: "Tentang Hibi",
    localFirstNote: "Penyimpanan lokal · Tanpa pelacakan bawaan",
  },
  landing: {
    signIn: "Masuk",
    ctaGuest: "Coba Sekarang (Tamu)",
    ctaSignIn: "Masuk & Simpan Progress",
    heroNote:
      "Progres mode tamu disimpan di browser perangkat ini dan dapat digabung ke akun nanti.",
    loginModalTitle: "Sinkronisasi Akun Segera Hadir",
    loginModalBadge: "Mode Tamu Aktif",
    loginModalBody:
      "Login akun (Google OAuth & Email Magic Link) sedang disiapkan agar progresmu dapat tersinkron lintas perangkat.",
    loginModalPoint1:
      "Koneksi cloud Supabase belum diaktifkan di lingkungan ini.",
    loginModalPoint2:
      "Kamu bisa mulai belajar penuh sekarang sebagai tamu — progres lokalmu akan digabung otomatis tanpa hilang saat login tersedia.",
    loginModalClose: "Tutup",
    sandboxEyebrow: "Coba langsung",
    sandboxTitle: "Tiga preview interaktif tanpa perlu login",
    sandboxSubtitle:
      "Semua interaksi di bawah ini berjalan terpisah dan tidak mengubah progres belajarmu.",
    sandboxBadge: "Sandbox lokal",
    demo1Title: "1. Toggle Furigana & Romaji",
    demo1Desc:
      "Nyalakan atau matikan bantuan baca sesuai tingkat kenyamananmu saat membaca kalimat N5.",
    demo1Meaning: "Setiap hari, saya belajar bahasa Jepang.",
    demo1FuriganaLabel: "Furigana",
    demo1RomajiLabel: "Romaji",
    demo2Title: "2. Urutan Goresan Kana",
    demo2Desc:
      "Animasi goresan asli berbasis SVG KanjiVG yang dapat diputar, dijeda, atau diulang.",
    demo2CharLabel: "Huruf hiragana a",
    demo2AttributionPrefix: "Data goresan:",
    demo2AttributionLink: "KanjiVG (CC BY-SA 3.0)",
    demo3Title: "3. Flashcard Active Recall",
    demo3Desc:
      "Coba balik kartu kosakata N5 dan pilih penilaian contoh seperti pada sesi review SRS.",
    demo3FrontHint: "Tebak cara baca dan artinya sebelum membuka jawaban.",
    demo3RevealCta: "Tampilkan Jawaban",
    demo3ExampleMeaning: "Setiap pagi saya makan roti.",
    demo3RatePrompt: "Seberapa mudah kamu mengingatnya?",
    demo3RatedPrefix: "Contoh selesai — kartu akan diulang lagi dalam",
    demo3RatedSuffix: "(tidak disimpan ke progres).",
    demo3ResetCta: "Coba ulang kartu",
    demo3IntervalAgain: "10 mnt",
    demo3IntervalHard: "1 hari",
    demo3IntervalGood: "3 hari",
    demo3IntervalEasy: "7 hari",
    curriculumEyebrow: "Peta kurikulum jujur",
    curriculumTitle: "Mulai dari dasar, cakupan nyata tanpa angka palsu",
    curriculumSubtitle:
      "Seluruh hitungan di bawah berasal langsung dari konten aktif di repositori. Materi lanjutan ditambahkan bertahap.",
    curriculumKanaTitle: "Tahap 1 · Hiragana & Katakana",
    curriculumKanaScope: "karakter aktif lengkap dengan urutan goresan KanjiVG.",
    curriculumN5Title: "Tahap 2 · JLPT N5 Unit 1–3",
    curriculumN5Scope: "unit terpadu berisi",
    curriculumVocabWord: "kosakata",
    curriculumExamsTitle: "Tahap 3 · Simulasi Mini",
    curriculumExamsScope: "paket aktif (JLPT N5, JFT-Basic, SSW Pengolahan Makanan) dengan total",
    curriculumOriginalItemsWord: "soal orisinal.",
    curriculumChoukaiNote: "slot choukai (audio menyusul)",
    curriculumPlannedTitle: "Tahapan Berikutnya",
    curriculumPlannedN4: "JLPT N4",
    curriculumPlannedN3: "JLPT N3",
    curriculumPlannedSsw: "Sektor SSW Lainnya",
    curriculumSoonBadge: "Segera Hadir",
    bottomCtaTitle: "Siap mulai hari ini?",
    bottomCtaBody:
      "Langsung buka beranda belajar sebagai tamu tanpa mendaftar. Kembali kapan saja ke halaman ini lewat tautan Tentang Hibi di footer.",
  },
  dashboard: {
    eyebrow: "Ruang belajar",
    title: "Beranda Belajar",
    subtitle:
      "Fokus pada satu langkah berikutnya hari ini, lalu lanjutkan Stage aktif sesuai ritmemu.",
    loadingLabel: "Memuat progres belajar...",
    errorTitle: "Progres lokal tidak dapat dibaca",
    errorBody:
      "Periksa bilah peringatan di atas atau coba muat ulang penyimpanan lokal.",
    retry: "Coba ulang",
    continueLabel: "Langkah berikutnya",
    emptyTitle: "Mulai dari Stage 0: Baca & Bunyi Dasar",
    emptyBody:
      "Belum ada progres tersimpan di perangkat ini. Ikuti panduan Stage 0 dari ritme bunyi dan kana, atau langsung lewati ke Stage 1 jika sudah bisa membaca hiragana dan katakana.",
    startStage0Cta: "Mulai Stage 0",
    skipStage0Cta: "Sudah bisa kana? Lewati ke Stage 1",
    kanaReferenceLink: "Buka Bank Referensi Kana",
    reviewDueTitle: "Ada kartu review yang jatuh tempo",
    reviewDueBody: "kartu siap diulang hari ini agar ingatan tetap kuat.",
    reviewDueCta: "Mulai Review",
    unitContinueTitle: "Lanjutkan Unit aktif",
    unitContinueBody: "menit estimasi · bebas dibuka tanpa kunci.",
    unitContinueCta: "Lanjutkan Unit",
    examsNextTitle: "Semua Unit JLPT N5 selesai",
    examsNextBody:
      "Uji kesiapanmu lewat simulasi JLPT N5, JFT-Basic, atau SSW Pengolahan Makanan.",
    examsNextCta: "Buka Simulasi Ujian",
    wrongBankHint: "Latih Bank Soal Salah",
    dailySummaryLabel: "Ringkasan harian",
    dailySummaryProgressLink: "Progres & Backup",
    streakLabel: "Streak saat ini",
    goalLabel: "Target harian",
    badgesLabel: "Badge terbuka",
    activeStageLabel: "Stage aktif",
    activeStageProgressLabel: "unit selesai",
    romajiOnDefault: "Romaji ON default",
    romajiOffDefault: "Romaji OFF default",
    openCurriculumCta: "Lihat Kurikulum JLPT N5",
    openCurriculumN4Cta: "Lihat Kurikulum JLPT N4",
    examsNextN4Title: "Semua Unit JLPT N4 selesai",
    softGuidedNote:
      "Soft-Guided Progression — semua Unit terbuka tanpa kunci; ikuti urutan yang disarankan atau lompat ke Stage yang dibutuhkan.",
    skipStage0ShortCta: "Sudah bisa kana? Lewati Stage 0",
    reviewUnitLabel: "Review Unit",
    nextUpBadge: "Berikutnya",
    unitItemsLabel: "item selesai",
    unitCompletedBadge: "Selesai",
    unitInProgressBadge: "Berjalan",
    unitOpenCta: "Buka Unit",
    unitContinueShortCta: "Lanjutkan",
    unitReviewCta: "Ulangi",
    unitMiniCheckBest: "Mini-Check terbaik",
    examsAvailableLabel: "paket tersedia",
    attemptsLoggedLabel: "percobaan tercatat",
  },
  n4: {
    eyebrow: "Track JLPT N4",
    title: "Kurikulum JLPT N4",
    subtitle:
      "Silabus JLPT N4 gratis dengan Soft-Guided Progression dan mode Scaffolding Decay beyond-n5: furigana kanji N5 otomatis disembunyikan agar kebiasaan membaca kanji asli terlatih.",
    stagesCountLabel: "Stage",
    unitsCountLabel: "Unit",
  },
  track: {
    switcherLabel: "Pilih Track JLPT",
    n5Label: "JLPT N5",
    n4Label: "JLPT N4",
    n5Short: "N5",
    n4Short: "N4",
    openFullSyllabus: "Buka silabus",
    n5EmptyTitle: "Belum ada stage JLPT N5 yang dipublikasikan.",
    n5EmptyBody:
      "Silakan kembali ke beranda belajar atau jelajahi kurikulum lain.",
    n5EmptyCtaN4: "Buka Kurikulum N4",
    n4EmptyTitle: "Stage 1 JLPT N4 sedang disiapkan",
    n4EmptyBody:
      "Rute JLPT N4 sudah aktif dan gratis, namun belum ada Stage N4 terpublikasi di bundle saat ini. Sementara itu, kamu dapat mengulas kembali materi atau Bridge Pattern N5.",
    n4EmptyCtaN5: "Buka Kurikulum JLPT N5",
    n4EmptyCtaHome: "Kembali ke Beranda Belajar",
    n4FallbackNotice:
      "Stage JLPT N4 belum terpublikasi di bundle ini — rekomendasi sementara menampilkan Track JLPT N5.",
    n4FallbackLink: "Lihat status /n4",
  },
  reference: {
    levelFilterLabel: "Level JLPT",
    levelAll: "Semua",
    emptyLevelFilter: "Belum ada entri untuk filter level ini.",
    resetLevelFilter: "Tampilkan semua level",
  },
};

const EN_MESSAGES: UiMessages = {
  nav: {
    home: "Home",
    learn: "JLPT N5 Curriculum",
    curriculum: "JLPT N5 Curriculum",
    curriculumN4: "JLPT N4 Curriculum",
    curriculumShort: "Curriculum",
    review: "SRS Review",
    reviewShort: "Review",
    wrongAnswers: "Wrong-Answer Bank",
    kana: "Kana",
    n5: "N5",
    n4: "N4",
    exams: "Mock Exams",
    examsShort: "Exams",
    kanji: "Kanji",
    vocab: "Vocabulary",
    bunpou: "Grammar",
    dokkai: "Reading",
    choukai: "Listening",
    progress: "Progress & Backup",
    more: "More",
    groupStudy: "Study",
    groupPractice: "Practice & Assessment",
    groupReference: "Reference Bank",
    groupUtilities: "Utilities",
    sidebarLabel: "Study workspace navigation",
    sidebarCollapse: "Collapse sidebar",
    sidebarExpand: "Expand sidebar",
    sidebarShortcutHint: "Shortcut: [ or Ctrl+\\",
    breadcrumbLabel: "Breadcrumb",
    moreDrawerTitle: "More navigation",
    moreDrawerClose: "Close menu",
    focusModeLabel: "Focus Mode",
    focusModeExit: "Show navigation",
    focusExitToHome: "Back to Home",
    focusExitToExams: "Back to Exams",
    badgeDueSuffix: "due cards",
    badgeWrongSuffix: "unresolved items",
    roadmap: "Roadmap",
    licenses: "Sources & Licenses",
    primaryLabel: "Primary navigation",
    mobileLabel: "Mobile navigation",
    skipToContent: "Skip to main content",
  },
  controls: {
    groupLabel: "Display and utility controls",
    utilitiesLabel: "Settings",
    utilitiesTitle: "Display & account settings",
    preferencesAndAccount: "Preferences & Account",
    readingAidsLabel: "Reading aids",
    readingAidsScopeNote:
      "Applies to Reference Bank lookup and free practice. Unit pages default to Stage Scaffolding Decay.",
    languageLabel: "Language",
    syncStatusLabel: "Storage status",
    syncLocalOnly: "Saved locally",
    syncSyncing: "Syncing...",
    syncSynced: "Synced to cloud",
    syncPending: "Pending sync",
    syncError: "Sync failed",
    syncRetry: "Retry",
    syncLastAtPrefix: "Last synced:",
    accountLabel: "Account",
    accountGuest: "Local guest mode",
    signIn: "Sign in",
    signOut: "Sign out",
    signOutTitle: "Sign out of your account?",
    signOutBody: "Your cloud session on this device will end. Choose whether to clear the local copy too.",
    signOutClearLocalLabel: "Also clear local data on this device (recommended on shared devices)",
    signOutConfirm: "Sign out",
    signOutCancel: "Cancel",
    signInCloudBadge: "Cloud Sync Available",
    signInCloudTitle: "Sign in & Save Progress",
    signInCloudBody: "Sign in without a password. Your local guest progress will merge automatically without losing cloud data.",
    signInWithGoogle: "Continue with Google",
    signInEmailLabel: "Or sign in with Email Magic Link / OTP",
    signInEmailPlaceholder: "name@email.com",
    signInEmailSubmit: "Send sign-in link",
    signInEmailSending: "Sending...",
    signInEmailSent: "Sign-in link sent. Please check your inbox or spam folder.",
    signInEmailError: "Could not send sign-in link. Please try again.",
    signInInvalidEmail: "Please enter a valid email address.",
    signInOrDivider: "or",
    manageDataLink: "Progress & Data",
    closePopover: "Close settings",
    furigana: "Furigana",
    furiganaOn: "Furigana on",
    furiganaOff: "Furigana off",
    romaji: "Romaji",
    romajiOn: "Romaji on",
    romajiOff: "Romaji off",
    theme: "Theme",
    themeLight: "Light",
    themeDark: "Dark",
    themeSystem: "System",
    switchLanguage: "Switch language to Bahasa Indonesia",
    preferencesLoading: "Loading study preferences...",
    preferencesErrorTitle: "Local progress could not be read",
    preferencesErrorBody:
      "Saved progress data in this browser is corrupted or from an incompatible schema version. Retry loading or reset local storage.",
    preferencesErrorInline:
      "Progress summary is paused until local storage is recovered using the banner above.",
    retry: "Retry",
    resetLocalData: "Reset local data",
  },
  fallback: {
    badge: "ID",
    ariaLabel: "Not yet translated to English; showing Indonesian source text.",
  },
  home: {
    heroEyebrow: "Japanese study workspace",
    heroTitle: "Steady Japanese study, day by day.",
    heroSubtitle:
      "Hiragana, Katakana, N5 to N3 foundations, stroke-order animations, and JLPT, JFT-Basic, and SSW mock exams — built for calm daily practice.",
    previewLabel: "Reading-aid preview",
    previewMeaning: "Every day, I study Japanese.",
    previewHint:
      "Use the Furigana and Romaji toggles in the top bar to gradually phase out Latin reading aids.",
    storageSummaryTitle: "Local progress on this device",
    storageLocalBadge: "No account",
    storageSummaryBody:
      "Reading preferences, mastery states, SRS review schedules, and exam history stay directly in your browser.",
    storageEmptyTitle: "No study sessions recorded yet",
    storageEmptyBody:
      "Mastery counts, SRS due reviews, and exam history will appear here once you start tracking study progress.",
    statTrackedItems: "Tracked items",
    statSrsCards: "SRS cards",
    statExamAttempts: "Exam attempts",
    statWrongBank: "Wrong bank",
    roadmapTitle: "Roadmap & Honest Coverage",
    roadmapSubtitle:
      "Content is added gradually from Kana and N5 so every entry stays accurate. No empty dead-end pages or inflated metrics.",
    groupFoundation: "Writing Foundations",
    groupJlpt: "JLPT Curriculum",
    groupExam: "Mock Exams",
    statusAvailable: "Available",
    statusInProgress: "In Progress",
    statusPlanned: "Coming Soon",
    itemCountLabel: "verified active items",
    choukaiSlotsLabel: "choukai slots (audio pending)",
    openModule: "Open module",
    noModulesAvailable: "No modules are listed under this category yet.",
  },
  kana: {
    eyebrow: "Reference Bank · Japanese Writing",
    title: "Hiragana & Katakana Charts",
    subtitle:
      "Browse the complete basic, dakuten, handakuten, and yoon charts. Select any character for its lazy-loaded KanjiVG stroke-order viewer.",
    scriptTabsLabel: "Choose writing system",
    categoryNavLabel: "Jump to kana category",
    charNavLabel: "Character navigation",
    hiraganaTab: "Hiragana",
    katakanaTab: "Katakana",
    hiraganaDesc: "Used for native Japanese words, grammatical particles, and inflections.",
    katakanaDesc: "Used for loanwords, foreign names, and typographic emphasis.",
    romajiToggleLabel: "Show romaji",
    sectionBasic: "Basic (Gojūon)",
    sectionBasicDesc: "The 46 foundational Japanese syllabary characters.",
    sectionDakuten: "Dakuten (Tenten ゛)",
    sectionDakutenDesc: "20 voiced variants (g, z, d, b) derived from basic rows.",
    sectionHandakuten: "Handakuten (Maru ゜)",
    sectionHandakutenDesc: "5 semi-voiced p variants derived from the h row.",
    sectionYoon: "Yoon (Contracted Sounds)",
    sectionYoonDesc: "33 consonant + small ゃ/ゅ/ょ combinations representing one mora.",
    rowColumnLabel: "Row",
    kanaCountLabel: "characters",
    emptySection: "No characters in this section.",
    openDetailPrefix: "Open detail and stroke order for",
    backToChart: "Back to Kana Charts",
    categoryBasic: "Basic",
    categoryDakuten: "Dakuten",
    categoryHandakuten: "Handakuten",
    categoryYoon: "Yoon",
    scriptHiragana: "Hiragana",
    scriptKatakana: "Katakana",
    strokesLabel: "strokes",
    exampleLabel: "Example word",
    noteLabel: "Pronunciation & input note",
    prevChar: "Previous",
    nextChar: "Next",
    audioLabel: "Pronunciation audio (optional)",
    audioUnavailableTitle: "Audio not prepared yet",
    audioUnavailableBody:
      "This audio slot is wired and will activate once static pronunciation files are added.",
    audioPlay: "Play pronunciation",
    viewerTitle: "Stroke Order",
    viewerLoading: "Loading character stroke data...",
    viewerEmpty: "Stroke order data is not available for this character yet.",
    viewerErrorTitle: "Failed to load stroke SVG",
    viewerErrorBody:
      "The KanjiVG file for this character could not be loaded. Check your connection and retry.",
    viewerRetry: "Retry SVG",
    viewerIdleHint: "Press Play or the → key to follow each stroke step by step.",
    viewerCompletedHint: "All strokes shown.",
    viewerStrokeProgress: "Stroke",
    play: "Play",
    pause: "Pause",
    replay: "Replay",
    prevStroke: "Previous stroke",
    nextStroke: "Next stroke",
    reset: "Reset",
    speedLabel: "Speed",
    numbersToggle: "Stroke numbers",
    numbersOn: "Numbers on",
    numbersOff: "Numbers off",
    keyboardHint: "Shortcuts: ← / → to step backward or forward.",
    reducedMotionNotice:
      "Reduced motion is active: strokes step cleanly without sweep animation.",
    attributionPrefix: "Stroke-order SVG data is third-party:",
    attributionLinkText: "KanjiVG (CC BY-SA 3.0)",
    attributionSuffix: "— kept separate from original Hibi explanations and examples.",
    previewTitle: "Quick preview",
    previewReadingLabel: "Reading",
    previewExampleLabel: "Example",
    previewStrokeLink: "Open stroke order",
    previewClose: "Close preview",
    masteryLegendLabel: "Mastery status",
    masteryTitle: "Kana mastery",
    masterySubtitle: "Track characters you have marked mastered across Hiragana and Katakana.",
    masteryLoading: "Loading Kana mastery progress...",
    masteryError:
      "Kana mastery progress could not be read right now. The chart and stroke-order viewer remain usable.",
    masteryEmptyHint:
      "No characters marked mastered yet. Select any character to view stroke order and track your progress.",
    hiraganaMasteryLabel: "Hiragana",
    katakanaMasteryLabel: "Katakana",
    basicMilestoneLabel: "Basic (gojūon)",
    learningCountLabel: "learning",
    stage0FramingTitle: "Reference Bank lookup tool",
    stage0FramingBody:
      "Use this interactive chart and KanjiVG stroke-order viewer for quick lookup and free practice. For guided practice on mora rhythm, long vowels, small っ, and contextual reading, follow the Stage 0 Units.",
    openStage0Cta: "Open Stage 0",
    openCurriculumCta: "View JLPT N5 Curriculum",
  },
  n5: {
    eyebrow: "JLPT N5 Track",
    title: "JLPT N5 Curriculum",
    subtitle:
      "Structured syllabus from Stage 0 through Stage 6 using Soft-Guided Progression: every Unit and Review Unit stays open without hard locks.",
    kanjiTitle: "N5 Kanji",
    kanjiDesc:
      "Core characters with onyomi, kunyomi, stroke counts, linked example vocabulary, and step-by-step stroke order animations.",
    vocabTitle: "N5 Vocabulary",
    vocabDesc:
      "Daily nouns, verbs, and adjectives with bilingual meanings, furigana/romaji annotated sentences, and automatic conjugation.",
    bunpouTitle: "Grammar (Bunpou)",
    bunpouDesc:
      "Core N5 sentence patterns with bilingual explanations, usage notes, and cross-linked examples.",
    dokkaiTitle: "Short Reading (Dokkai)",
    dokkaiDesc:
      "Short N5 passages with furigana/romaji toggles, vocabulary popovers, and instant comprehension quizzes.",
    choukaiTitle: "Listening Slots (Choukai)",
    choukaiDesc:
      "Honest listening slots while static audio is unavailable, complete with temporary transcripts.",
    openList: "Open list",
    openSlot: "Open choukai slots",
    comingSoon: "Coming Soon",
    audioPendingBadge: "Audio pending",
    itemCountUnit: "items",
    verifiedSummary: "verified active reference items",
    unitsTitle: "Stage 0–6 syllabus",
    unitsDesc:
      "Only your active Stage opens by default. Expand any other Stage to inspect or jump straight into a Unit.",
    openUnit: "Open Unit",
    choukaiSlotUnit: "choukai slots",
    pendingChoukaiSummary: "choukai slots (audio pending)",
    stagesCountLabel: "Stages",
    unitsCountLabel: "Units",
    softGuidedNote:
      "Soft-Guided Progression — every Unit stays open without locks; prerequisites are suggestions.",
    skipStage0Cta: "Already read kana? Skip Stage 0 →",
    activeStageBadge: "Active Stage",
    stageCompletedBadge: "Stage complete",
    stageProgressLabel: "Units completed",
    reviewUnitLabel: "Review Unit",
    romajiOnDefault: "Scaffolding Decay: Romaji ON default",
    romajiOffDefault: "Scaffolding Decay: Romaji OFF default",
    romajiOnShort: "Romaji ON",
    romajiOffShort: "Romaji OFF",
    beyondN5Default: "Furigana: beyond-n5 mode (N5 kanji hidden)",
    beyondN5Short: "Furigana beyond-n5",
    prerequisitesLabel: "Suggested before:",
    unitItemsLabel: "items completed",
    unitCompletedBadge: "Completed",
    unitInProgressBadge: "In progress",
    nextUpBadge: "Next up",
    unitContinueCta: "Continue",
    unitReviewCta: "Review",
    unitMiniCheckBest: "Best Mini-Check",
    loadingLabel: "Loading curriculum progress...",
    errorTitle: "Local progress could not be read",
    errorBody:
      "Every Unit remains open, but completion bars are paused until local storage recovers.",
    errorProgressPaused: "Progress paused",
    retry: "Retry",
  },
  unit: {
    eyebrow: "Unit · JLPT N5",
    backToHub: "Back to JLPT N5 Curriculum",
    orderLabel: "Unit",
    minutesLabel: "minutes",
    progressLabel: "Core unit progress",
    progressItemsLabel: "core items completed",
    miniCheckBestLabel: "Best Mini-Check score",
    miniCheckAttemptsLabel: "attempts",
    completedBadge: "Unit complete",
    sectionKanji: "Kanji",
    sectionKanjiDesc: "Learn the shape, core meaning, and basic readings of each character.",
    sectionVocab: "Core Vocabulary",
    sectionVocabDesc: "Study this unit's core words with meanings and readings.",
    sectionGrammar: "Grammar (Bunpou)",
    sectionGrammarDesc: "Understand the sentence patterns that connect the unit's vocabulary.",
    sectionDokkai: "Reading (Dokkai)",
    sectionDokkaiDesc: "Apply the kanji, vocabulary, and patterns to a short passage.",
    sectionMiniCheck: "Mini-Check",
    sectionMiniCheckDesc:
      "Answer short contextual questions. Score 80+ to complete this phase and unlock the unit badge.",
    markComplete: "Mark complete",
    completed: "Completed",
    openDetail: "Open detail",
    saveFailed: "Could not save progress to local storage.",
    answeredLabel: "Answered",
    submitMiniCheck: "Submit mini-check",
    retryMiniCheck: "Retry mini-check",
    miniCheckScoreLabel: "Mini-check score",
    miniCheckPassedTitle: "Mini-check passed!",
    miniCheckNotYetTitle: "Not passed yet — try again",
    miniCheckPassHint:
      "A score of 80 or higher counts as passing. Wrong answers are logged to the Wrong Answer Bank.",
    correctLabel: "Correct",
    incorrectLabel: "Not quite",
    explanationLabel: "Explanation",
    savedToWrongBank: "Logged to your local Wrong Answer Bank.",
    wrongBankError: "Could not save to local storage.",
    allUnitsTitle: "All N5 Units",
    allUnitsDesc: "Every unit opens directly with no locked sequence.",
    nextUnitTitle: "Continue learning",
    allUnitsCompleted: "All N5 units are complete. Nice work!",
    openUnit: "Open unit",
    currentUnitBadge: "Current unit",
    sourceOriginal: "Original Hibi material & Mini-Checks",
    miniCheckNeedAnswers:
      "Answer every question before submitting the Mini-Check.",
    dokkaiReadLink: "Read full passage",
    reviewUnitBadge: "Review Unit",
    targetLabel: "Can-do",
    prerequisitesLabel: "Suggested prerequisite",
    coreProgressNote: "Bonus Vocabulary is optional and excluded from core progress.",
    loadingLabel: "Loading unit progress",
    errorTitle: "Could not load local progress",
    errorBody:
      "You can still read this unit lesson. Retry to restore progress saving and Mini-Check logging.",
    retry: "Retry",
    outlineTitle: "Unit Outline",
    outlineNavLabel: "Unit Phase navigation",
    outlineButtonLabel: "Outline & Aids",
    closeOutline: "Close unit outline",
    phaseStepperLabel: "Unit study phases",
    phaseOpenerVocab: "Opener & Core Vocabulary",
    phaseOpenerVocabShort: "Vocab",
    phaseGrammar: "Grammar",
    phaseGrammarShort: "Grammar",
    phaseContext: "Contextual Practice",
    phaseContextShort: "Practice",
    phaseMiniCheck: "Mini-Check",
    phaseMiniCheckShort: "Check",
    phaseCompleteStatus: "Completed",
    phaseCurrentStatus: "Current",
    phaseIncompleteStatus: "Not completed",
    markSectionAndContinue: "Mark section complete & continue to",
    markSectionComplete: "Mark section complete",
    continueToPhase: "Continue to",
    sectionCompletedHint: "Every core item in this section is complete.",
    scaffoldingTitle: "Scaffolding Decay",
    scaffoldingStageDefault: "Stage {stage} · Default: Romaji {romaji}, Furigana {furigana}",
    scaffoldingFallbackDefault: "Default: Romaji {romaji}, Furigana {furigana}",
    scaffoldingRomajiLabel: "Romaji",
    scaffoldingFuriganaLabel: "Furigana",
    scaffoldingReset: "Reset to Stage default",
    scaffoldingOverridden: "Manual override",
    scaffoldingOn: "ON",
    scaffoldingOff: "OFF",
    siblingUnitsLabel: "Units in this Stage",
    coreVocabTitle: "Core Vocabulary",
    bonusVocabToggle: "Bonus Vocabulary (optional)",
    bonusVocabOptionalNote:
      "Extra words for lookup & SRS review — excluded from 100% core Unit completion.",
    reviewPatternTitle: "Pattern Map & Confused Pairs",
    reviewPatternDesc:
      "A quick consolidation map for every pattern in this Stage before practice.",
    grammarFormationLabel: "Formation",
    commonMistakesTitle: "Common Mistakes",
    dialogueTitle: "Contextual Dialogue",
    dialoguePolite: "Polite (です/ます)",
    dialogueCasual: "Casual (普通形)",
    choukaiTitle: "Listening Practice (Choukai)",
    choukaiDesc: "Listen to short dialogues tied directly to this unit.",
    cultureNoteTitle: "Culture & Learner Note",
    returnToCurriculum: "View JLPT N5 Curriculum",
    recommendedNextCta: "Continue to next unit",
    backToCurriculumShort: "JLPT N5 Curriculum",
    backToHubN4: "Back to JLPT N4 curriculum",
    backToCurriculumN4Short: "JLPT N4 Curriculum",
    returnToCurriculumN4: "View JLPT N4 Curriculum",
    allUnitsCompletedTrack: "All {level} units are complete. Nice work!",
    bridgePatternBadge: "Bridge Pattern (N5→N4)",
    beyondN5: {
      groupLabel: "Furigana mode (beyond-n5)",
      modeStageDefault: "Beyond N5",
      modeAll: "All",
      modeOff: "Off",
      hintBeyondN5:
        "Automatically hides N5 kanji furigana (except special readings).",
      lockedNote: "Locked by strict exam mode.",
      ruleBeyondN5: "new kanji only (beyond-n5)",
      cycleModeHint: "click to cycle mode",
    },
  },
  bunpou: {
    eyebrow: "Reference Bank · JLPT",
    title: "Grammar (Bunpou)",
    subtitle:
      "JLPT N5 & N4 sentence patterns with bilingual explanations, usage notes, and annotated examples. Select dotted-underlined words for quick meanings.",
    backToHub: "Back to Curriculum",
    backToIndex: "Back to Grammar Index",
    countLabel: "verified patterns",
    emptyList: "No grammar patterns are available yet.",
    patternLabel: "Sentence pattern",
    explanationLabel: "Explanation",
    notesLabel: "Usage notes",
    examplesLabel: "Example sentences",
    popoverHint: "Select dotted-underlined words to view quick meanings & stroke-order links.",
    prevGrammar: "Previous pattern",
    nextGrammar: "Next pattern",
    navLabel: "Grammar navigation",
    sourceOriginal: "Original Hibi explanations & examples",
  },
  dokkai: {
    eyebrow: "Reference Bank · JLPT",
    title: "Short Reading (Dokkai)",
    subtitle:
      "Practice short JLPT N5 & N4 passages with furigana/romaji toggles, inline word popovers, and comprehension quizzes that record mistakes to your Wrong Answer Bank.",
    backToHub: "Back to Curriculum",
    backToIndex: "Back to Reading Index",
    countLabel: "verified passages",
    emptyList: "No reading passages are available yet.",
    questionCountUnit: "questions",
    passageLabel: "Reading passage",
    popoverHint: "Select dotted-underlined words or kanji to open the meaning & stroke-order popover.",
    showTranslation: "Show translation",
    hideTranslation: "Hide translation",
    translationLabel: "Passage translation",
    quizTitle: "Comprehension Quiz",
    quizSubtitle: "Choose the best answer based on the passage above. Mistakes are automatically logged for later review.",
    quizEmpty: "No comprehension questions are available for this passage.",
    quizKeyboardHint: "Keyboard shortcut: press 1–4 to answer the current question.",
    correctLabel: "Correct",
    incorrectLabel: "Not quite",
    explanationLabel: "Explanation",
    savedToWrongBank: "Logged to your local Wrong Answer Bank.",
    wrongBankError: "Could not save to local storage.",
    resetQuiz: "Retry quiz",
    scoreLabel: "Current score",
    prevDokkai: "Previous passage",
    nextDokkai: "Next passage",
    navLabel: "Reading navigation",
    sourceOriginal: "Original Hibi passages & questions",
  },
  choukai: {
    eyebrow: "Reference Bank · JLPT",
    title: "Listening Practice (Choukai)",
    subtitle:
      "JLPT N5 & N4 listening scenarios with audio playback when bundled or temporary transcripts while recordings are pending.",
    backToHub: "Back to Curriculum",
    countLabel: "listening slots",
    emptyList: "No choukai slots are registered yet.",
    statusBadge: "Static audio not available yet",
    unavailableTitle: "Audio recording not available yet",
    unavailableBody:
      "Hibi does not fake audio playback. You can still study the dialogue using the temporary transcript below.",
    showTranscript: "Show temporary transcript",
    hideTranscript: "Hide temporary transcript",
    transcriptLabel: "Temporary transcript",
    translationLabel: "Dialogue meaning",
    contextLabel: "Context",
    durationLabel: "Planned duration",
  },
  crossLink: {
    closeLabel: "Close popover",
    readingLabel: "Reading",
    meaningLabel: "Quick meaning",
    openDetail: "Open detail page",
    openStrokeOrder: "View stroke order",
    strokeOrderKanjiLabel: "Kanji stroke order",
    kindKana: "Kana",
    kindKanji: "Kanji",
    kindVocab: "Vocabulary",
    kindGrammar: "Grammar",
    kindDokkai: "Reading",
  },
  kanji: {
    eyebrow: "Reference Bank · JLPT",
    title: "Kanji Index",
    subtitle:
      "Select any N5 or N4 kanji to study its onyomi/kunyomi readings, bilingual meanings, linked vocabulary examples, and lazy-loaded KanjiVG stroke order.",
    backToHub: "Back to Curriculum",
    backToIndex: "Back to Kanji Index",
    countLabel: "verified kanji",
    emptyList: "No kanji entries are available yet.",
    onyomiLabel: "Onyomi",
    kunyomiLabel: "Kunyomi",
    meaningLabel: "Meaning",
    strokesLabel: "strokes",
    examplesLabel: "Example vocabulary",
    openVocabHint: "View vocabulary detail",
    prevKanji: "Previous kanji",
    nextKanji: "Next kanji",
    navLabel: "Kanji navigation",
    sourceOriginal: "Original Hibi notes · KanjiVG SVG",
  },
  vocab: {
    eyebrow: "Reference Bank · JLPT",
    title: "Vocabulary Index",
    subtitle:
      "Filter JLPT N5 & N4 vocabulary by level or part of speech. Verb and adjective detail pages display automatic conjugation tables.",
    backToHub: "Back to Curriculum",
    backToIndex: "Back to Vocabulary Index",
    countLabel: "verified words",
    filterLabel: "Filter by part of speech",
    filterAll: "All",
    searchLabel: "Search vocabulary",
    searchPlaceholder: "Search Japanese word, kana, romaji, or meaning…",
    clearSearch: "Clear search",
    statusFilterLabel: "Study status",
    unitFilterLabel: "Filter by Unit",
    unitAll: "All Units",
    emptyFilter: "No vocabulary entries match this search or filter.",
    resetFilter: "Reset filters",
    meaningLabel: "Meaning",
    exampleLabel: "Example sentence",
    conjugationTitle: "Automatic Conjugation Table",
    conjugationSubtitle:
      "Core forms generated deterministically. Use the Furigana and Romaji toggles in the top bar to adjust reading aids.",
    conjugationExceptionBadge: "Exception / Irregular",
    conjugationFormColumn: "Form",
    conjugationResultColumn: "Inflection",
    conjugationRomajiColumn: "Romaji",
    formDictionary: "Dictionary",
    formMasu: "Masu / Polite",
    formTe: "Te",
    formNai: "Nai (Negative)",
    formTa: "Ta (Past)",
    formPotential: "Potential (可能形)",
    formVolitional: "Volitional (意向形)",
    audioLabel: "Vocabulary audio (optional)",
    prevVocab: "Previous",
    nextVocab: "Next",
    navLabel: "Vocabulary navigation",
    posLabels: {
      noun: "Noun",
      "godan-verb": "Godan verb",
      "ichidan-verb": "Ichidan verb",
      "irregular-verb": "Irregular verb",
      "i-adjective": "i-Adjective",
      "na-adjective": "na-Adjective",
      adverb: "Adverb",
      particle: "Particle",
      expression: "Expression",
      counter: "Counter",
    },
  },
  licenses: {
    backHome: "Back to Home",
    eyebrow: "Data transparency",
    title: "Sources & Licenses",
    subtitle:
      "Hibi keeps original content and application code strictly separate from open-licensed third-party reference datasets so attribution stays unambiguous.",
    originalHeading: "Original Hibi Content & Code",
    originalDesc:
      "Indonesian and English explanations, original example sentences, and all mock exam questions.",
    thirdPartyHeading: "Open-Licensed Third-Party Datasets",
    thirdPartyDesc:
      "Open reference datasets planned or used in compliance with their respective attribution and share-alike terms.",
    authorLabel: "Author",
    licenseLabel: "License",
    usageLabel: "Usage",
    visitSource: "Visit official source",
  },
  search: {
    triggerLabel: "Search",
    triggerAriaLabel: "Open global search (Ctrl+K)",
    dialogTitle: "Search Japanese study material",
    inputLabel: "Search query",
    placeholder: "Search kanji, kana, romaji, ID/EN meaning, unit, reading, or exam…",
    clearQuery: "Clear query",
    closeLabel: "Close search",
    filterGroupLabel: "Search category filters",
    filterAll: "All",
    kindKana: "Kana",
    kindKanji: "Kanji",
    kindVocab: "Vocab",
    kindGrammar: "Bunpou",
    kindUnit: "Unit",
    kindDokkai: "Dokkai",
    kindChoukai: "Choukai",
    kindExam: "Exam",
    loadingTitle: "Loading search index…",
    loadingBody: "Downloaded once on demand to keep the initial page load lightweight.",
    errorTitle: "Could not load search index",
    errorBody: "Check your connection and try loading the search index again.",
    retry: "Retry",
    idleTitle: "Search across Hibi",
    idleBody: "Type kanji (水), kana (みず), romaji (mizu), Indonesian/English meanings, or a bunpou pattern (です).",
    emptyTitle: "No matching results",
    emptyBody: "Try another keyword, romaji spelling, or switch the category filter.",
    resultsLabel: "Search results",
    resultsCountLabel: "results",
    keyboardHint: "↑↓ navigate · Enter open · Esc close",
  },
  learning: {
    statusLabel: "Study status",
    statusNew: "New",
    statusLearning: "Learning",
    statusMastered: "Mastered",
    bookmarkAdd: "Bookmark",
    bookmarkSaved: "Bookmarked",
    srsDueNow: "Due today",
    srsNextReviewPrefix: "Next review:",
    srsQueueLink: "Open Review today",
    saveError: "Could not save status to browser storage.",
  },
  review: {
    eyebrow: "Spaced Repetition (SM-2)",
    title: "Review today",
    subtitle:
      "Practice cards that are currently due using the SM-2 algorithm. All schedules stay locally in your browser with no account required.",
    backToProgress: "Back to Progress",
    dueCountLabel: "due today",
    completedCountLabel: "reviewed this session",
    loadingTitle: "Loading review queue…",
    emptyTitle: "You are all caught up",
    emptyBody:
      "No cards are due right now. Mark any Kana, Kanji, Vocabulary, or Grammar item as Learning to add it to your queue, or load a starter deck.",
    addStarterButton: "Load 12 starter cards",
    exploreN5Button: "Explore N5",
    exploreKanaButton: "Explore Kana",
    frontLabel: "Card front",
    backLabel: "Answer",
    showAnswer: "Show answer",
    openDetail: "Open detail",
    ratePrompt: "How well did you recall this card?",
    ratingAgain: "Again",
    ratingHard: "Hard",
    ratingGood: "Good",
    ratingEasy: "Easy",
    keyboardHint: "Shortcuts: Space flips the card · 1–4 submits SRS rating.",
    cardMetaRepetitions: "Rep",
    cardMetaEase: "EF",
    cardMetaLapses: "Lapses",
    kindKana: "Kana",
    kindKanji: "Kanji",
    kindVocab: "Vocab",
    kindGrammar: "Bunpou",
    filterKindLabel: "Card type",
    filterKindAll: "All",
    filterUnitLabel: "N5 Unit",
    filterUnitAll: "All units",
    directionLabel: "Front side",
    directionJpToMeaning: "JP → Meaning",
    directionMeaningToJp: "Meaning → JP",
    cramModeLabel: "Cram mode",
    cramModeHint: "Practice cards without changing SM-2 schedule.",
    cramCountLabel: "left in cram",
    undoButton: "Undo last",
    undoDoneLabel: "Last rating undone.",
    starterPreviewTitle: "Preview starter deck",
    starterPreviewBody:
      "These cards will be marked as Learning and added to your SM-2 review queue:",
    starterConfirmButton: "Add to queue",
    starterCancelButton: "Cancel",
    filteredEmptyTitle: "No cards match this filter",
    filteredEmptyBody:
      "Adjust the card type or N5 Unit filter, or enable cram mode to practice cards that aren't due yet.",
    resetFiltersButton: "Reset filters",
  },
  progress: {
    eyebrow: "Local storage",
    title: "Study Progress & Backup",
    subtitle:
      "Track Kana, Kanji, Vocabulary, and Grammar mastery, run daily SM-2 reviews, and export or import JSON backups to move between devices.",
    loadingLabel: "Loading progress and backup...",
    retry: "Retry",
    openReview: "Start Review today",
    dueTodayBadge: "due",
    statMastered: "Mastered",
    statLearning: "Learning",
    statDueToday: "Due today",
    statBookmarks: "Bookmarks",
    statWrongBank: "Wrong bank",
    statExamAttempts: "Exams",
    streakTitle: "Daily Streak",
    streakCurrentLabel: "Current streak",
    streakLongestLabel: "Longest",
    streakDaysUnit: "days",
    streakFreezeLabel: "Streak freeze left",
    streakFreezeHint:
      "Weekly allowance refills each ISO week and automatically bridges missed days when the gap fits within your remaining tokens.",
    dailyGoalTitle: "Daily Goal",
    dailyGoalSelectLabel: "Choose daily goal",
    dailyGoalMinutesUnit: "minutes",
    dailyGoalCardsUnit: "cards",
    dailyGoalMet: "Goal met",
    dailyGoalProgressLabel: "Daily goal progress",
    badgesTitle: "Unlocked Badges",
    badgesEmpty:
      "No badges unlocked yet. Finish basic Kana, complete an N5 Unit, or reach a 7-day streak.",
    bookmarksTitle: "Bookmarked Items",
    bookmarksEmpty: "No bookmarked items yet. Tap Bookmark on any study detail page.",
    removeBookmark: "Remove bookmark",
    trackedTitle: "Tracked Items",
    trackedEmpty: "No items marked as Learning or Mastered yet.",
    backupTitle: "JSON Backup & Restore",
    backupSubtitle:
      "Download your complete progress snapshot (learning states, SRS cards, wrong answers, exam history, bookmarks, and preferences) as a single JSON file.",
    exportButton: "Export JSON",
    exportSuccess: "Backup JSON file downloaded.",
    importButton: "Import JSON",
    importHelp: "Backup files are strictly validated before asking for confirmation.",
    importErrorCorrupt: "This file could not be parsed as valid JSON.",
    importErrorVersion: "Backup schema version is incompatible with this version of Hibi.",
    importErrorSchema: "Backup file structure does not match Hibi's progress schema.",
    importErrorRead: "Failed to read the selected file.",
    confirmTitle: "Confirm Backup Import",
    confirmBody: "Choose how to apply this backup to your local device storage:",
    confirmExportedAt: "Exported at",
    confirmLearning: "Learning states",
    confirmSrs: "SRS cards",
    confirmWrong: "Wrong answers",
    confirmExams: "Exam attempts",
    confirmBookmarks: "Bookmarks",
    confirmMerge: "Merge",
    confirmReplace: "Replace All",
    confirmCancel: "Cancel",
    importSuccessMerge: "Backup merged with your local progress.",
    importSuccessReplace: "Local progress replaced with backup data.",
    openDetail: "Open",
    showMore: "Show more",
    showingCountPrefix: "Showing",
    toggleToMastered: "Mark Mastered",
    toggleToLearning: "Set Learning",
    resetItemStatus: "Reset",
    orphanNoticeTitle: "Legacy ID note",
    orphanNoticeBody:
      "Some saved IDs are no longer present in the current content bundle. You can still export a backup or remove them.",
  },
  exams: {
    eyebrow: "Original Mock Exams",
    hubTitle: "JLPT, JFT-Basic & SSW Mock Exams",
    hubSubtitle:
      "Practice with two modes: untimed Practice Mode with instant feedback, and timed Exam Mode reflecting real test navigation rules.",
    emptyTitle: "No mock exam packages yet",
    emptyBody: "Mock exam packages will appear here once validated.",
    openExam: "Open Mock Exam",
    sectionsLabel: "sections",
    questionsLabel: "questions",
    scaleLabel: "Estimated scale",
    passingLabel: "Estimated pass threshold",
    modePractice: "Practice Mode",
    modePracticeDesc:
      "No forced timer, instant answer feedback and explanations, plus a temporary transcript toggle for audio-less listening items.",
    modeExam: "Exam Mode",
    modeExamDesc:
      "Timestamp-based countdown timer per section (safe across refresh), explanations hidden until submitted, and locked back navigation for JLPT.",
    withoutListeningBadge: "Without Listening Mode",
    withoutListeningNotice:
      "Listening audio is not yet available in this mini set. In Exam Mode, the listening section is automatically excluded so the estimated score stays fair.",
    lockedBackNavNotice:
      "JLPT rule: Once you move to the next section, you cannot return to the previous section.",
    romajiSuggestionTitle: "Exam Mode tip: turn off romaji",
    romajiSuggestionBody:
      "For a more realistic exam experience, consider turning off romaji aids during Exam Mode.",
    turnOffRomaji: "Turn Off Romaji",
    romajiAlreadyOff: "Romaji is already off — ready for Exam Mode.",
    startButton: "Start Now",
    timerLabel: "Section time left",
    sectionLockedLabel: "Section locked",
    questionProgress: "Question",
    keyboardHint: "Keyboard shortcuts: press 1–4 to pick an answer.",
    showTranscript: "Show temporary transcript",
    hideTranscript: "Hide temporary transcript",
    transcriptLabel: "Temporary transcript (audio unavailable)",
    audioDeferredNotice:
      "Listening audio is deferred in this mini set. Use the toggle below to read the temporary transcript while practicing.",
    correctLabel: "Correct",
    incorrectLabel: "Incorrect",
    explanationLabel: "Explanation",
    prevQuestion: "Previous",
    nextQuestion: "Next",
    reviewSection: "Review Section",
    prevSection: "Previous Section",
    nextSection: "Proceed to Next Section",
    submitExam: "Submit & View Results",
    sectionReviewTitle: "Section Summary",
    sectionReviewSubtitle: "Double-check your answered questions before proceeding.",
    lockWarningOnAdvance:
      "Note: After proceeding to the next section, you cannot return to this section.",
    answeredCount: "Answered",
    unansweredLabel: "Unanswered",
    backToQuestions: "Back to Questions",
    flagButton: "Flag",
    unflagButton: "Remove Flag",
    flagSupportedLabel: "CBT flag enabled",
    flaggedCount: "Flagged",
    jumpToFlagged: "Next Flagged",
    sectorLabel: "Sector",
    sswRoadmapTitle: "SSW Sectors (Modular)",
    sswRoadmapSubtitle:
      "Food Processing is available as the first mini set. Other sectors will be added gradually using the same modular structure.",
    comingSoonLabel: "Coming soon",
    resultTitle: "Mock Exam Results",
    resultPassed: "Estimated Pass",
    resultNotPassed: "Below Estimate",
    rawScoreLabel: "Raw Score",
    estimatedScoreLabel: "Estimated Score",
    passingThresholdLabel: "Estimated Pass Threshold",
    sectionBreakdownTitle: "Section Breakdown",
    disclaimerLabel: "Important Notice",
    reviewAllTitle: "Full Answer Review",
    yourAnswerLabel: "Your Answer",
    correctAnswerLabel: "Correct Answer",
    noAnswerLabel: "Not answered",
    savedHistoryNotice:
      "This attempt was saved to local progress history and incorrect answers were recorded in your Wrong Answer Bank.",
    saveHistoryError:
      "Failed to save exam history to local storage. Check your browser storage settings.",
    retryPractice: "Retry Practice Mode",
    retryExam: "Retry Exam Mode",
    backToHub: "Back to Mock Exams",
    historyTitle: "Local Attempt History",
    historyEmpty:
      "No mock exam attempts recorded yet. Start a JLPT N5, JFT-Basic, or SSW mini set above to save your first attempt.",
    historyModePractice: "Practice",
    historyModeExam: "Exam",
    restoringSession: "Restoring exam session…",
    questionJumperLabel: "Jump to question",
    filterReviewAll: "All",
    filterReviewWrong: "Only wrong",
    filterReviewWrongEmpty: "No wrong answers in this section.",
    openWrongBank: "Open Wrong Answer Bank",
    showMoreHistory: "Show more",
  },
  wrongBank: {
    eyebrow: "Targeted Retry Practice",
    title: "Wrong Answer Bank",
    subtitle:
      "Mistakes from dokkai quizzes and mock exams (JLPT N5, JFT-Basic, and SSW) are automatically collected here. Answer a question correctly in retry mode to clear it from your active queue.",
    filterGroupLabel: "Filter by source",
    filterAll: "All",
    filterDokkai: "Dokkai",
    filterJlpt: "JLPT",
    filterJft: "JFT-Basic",
    filterSsw: "SSW",
    filterUnit: "Unit",
    startDrill: "Start Retry Drill",
    practiceOne: "Practice",
    removeItem: "Remove",
    removeSuccess: "Question removed from Wrong Answer Bank.",
    saveError: "Failed to save changes to local storage.",
    wrongCountPrefix: "Missed",
    wrongCountSuffix: "×",
    lastWrongLabel: "Last missed",
    openSource: "Open source",
    missingQuestionTitle: "Question data not found in current catalog",
    missingQuestionBody:
      "This item may have changed or been removed from the content bundle. You can still remove it manually from the queue.",
    emptyTitle: "All clear — no active mistakes to retry",
    emptyBody:
      "Whenever you miss a question in a dokkai quiz or mock exam, it is automatically added here for focused review.",
    emptyActionDokkai: "Practice Dokkai",
    emptyActionExams: "Open Mock Exams",
    filteredEmptyTitle: "No active mistakes for this source",
    filteredEmptyBody:
      "There are no unresolved questions under the selected filter. Switch filters or view all sources.",
    showAllFilter: "Show All",
    drillTitle: "Targeted Retry Drill",
    drillProgress: "Question",
    drillKeyboardHint: "Keyboard shortcuts: press 1–4 to choose an answer · Enter for next.",
    drillExit: "Back to list",
    drillCorrectLabel: "Correct!",
    drillIncorrectLabel: "Not quite",
    drillClearedBadge: "Cleared from active queue",
    drillKeptBadge: "Kept in queue · mistake count incremented",
    drillExplanationLabel: "Explanation",
    drillNext: "Next",
    drillFinish: "Finish Session",
    drillCompleteTitle: "Retry session complete",
    drillCompleteBody:
      "Your updates have been saved locally on this device.",
    drillClearedCount: "Cleared this session",
    drillRemainingCount: "Still in active queue",
    drillBackToBank: "Back to Wrong Answer Bank",
    openBankLink: "Wrong Answer Bank",
    undoRemoveButton: "Undo",
  },
  footer: {
    disclaimer:
      "All JLPT, JFT-Basic, and SSW mock exams are original practice sets with local estimated scoring, not official materials or scores.",
    licenseLink: "Sources & Licenses",
    progressLink: "Progress & Data",
    introLink: "About Hibi",
    localFirstNote: "Local-first storage · No default tracking",
  },
  landing: {
    signIn: "Sign In",
    ctaGuest: "Try Now (Guest)",
    ctaSignIn: "Sign In & Save Progress",
    heroNote:
      "Guest progress is stored locally in this browser and can be merged into your account later.",
    loginModalTitle: "Account Sync Coming Soon",
    loginModalBadge: "Guest Mode Active",
    loginModalBody:
      "Account sign-in (Google OAuth & Email Magic Link) is being wired so your study progress syncs across devices.",
    loginModalPoint1:
      "Supabase cloud credentials are not configured in this environment yet.",
    loginModalPoint2:
      "You can start learning right away as a guest — your local progress will merge non-destructively once sign-in is enabled.",
    loginModalClose: "Close",
    sandboxEyebrow: "Try it live",
    sandboxTitle: "Three interactive previews, no sign-in required",
    sandboxSubtitle:
      "Every control below runs in an isolated sandbox and never modifies your study progress.",
    sandboxBadge: "Local sandbox",
    demo1Title: "1. Furigana & Romaji Toggles",
    demo1Desc:
      "Switch reading aids on or off on an authentic N5 sentence as your reading confidence grows.",
    demo1Meaning: "Every day, I study Japanese.",
    demo1FuriganaLabel: "Furigana",
    demo1RomajiLabel: "Romaji",
    demo2Title: "2. Kana Stroke Order",
    demo2Desc:
      "Real KanjiVG SVG stroke animation you can play, pause, or replay step by step.",
    demo2CharLabel: "Hiragana character a",
    demo2AttributionPrefix: "Stroke data:",
    demo2AttributionLink: "KanjiVG (CC BY-SA 3.0)",
    demo3Title: "3. Active Recall Flashcard",
    demo3Desc:
      "Flip an N5 vocabulary card and test the rating flow used in daily SRS reviews.",
    demo3FrontHint: "Recall the reading and meaning before flipping.",
    demo3RevealCta: "Show Answer",
    demo3ExampleMeaning: "I eat bread every morning.",
    demo3RatePrompt: "How well did you recall it?",
    demo3RatedPrefix: "Preview complete — scheduled again in",
    demo3RatedSuffix: "(not saved to progress).",
    demo3ResetCta: "Reset card",
    demo3IntervalAgain: "10 min",
    demo3IntervalHard: "1 day",
    demo3IntervalGood: "3 days",
    demo3IntervalEasy: "7 days",
    curriculumEyebrow: "Honest curriculum map",
    curriculumTitle: "Start with foundations, real counts only",
    curriculumSubtitle:
      "Every number below is computed directly from active repository content. Higher levels roll out gradually.",
    curriculumKanaTitle: "Stage 1 · Hiragana & Katakana",
    curriculumKanaScope: "active characters with KanjiVG stroke order.",
    curriculumN5Title: "Stage 2 · JLPT N5 Units 1–3",
    curriculumN5Scope: "guided units covering",
    curriculumVocabWord: "vocab",
    curriculumExamsTitle: "Stage 3 · Mini Mock Exams",
    curriculumExamsScope: "active packages (JLPT N5, JFT-Basic, SSW Food Processing) totaling",
    curriculumOriginalItemsWord: "original items.",
    curriculumChoukaiNote: "choukai slots (audio pending)",
    curriculumPlannedTitle: "Coming Next",
    curriculumPlannedN4: "JLPT N4",
    curriculumPlannedN3: "JLPT N3",
    curriculumPlannedSsw: "Other SSW Sectors",
    curriculumSoonBadge: "Coming Soon",
    bottomCtaTitle: "Ready to start today?",
    bottomCtaBody:
      "Jump straight into the learning dashboard as a guest without creating an account. Revisit this intro anytime via About Hibi in the footer.",
  },
  dashboard: {
    eyebrow: "Study workspace",
    title: "Learning Home",
    subtitle:
      "Focus on one clear next action today, then pick up inside your active Stage at your own pace.",
    loadingLabel: "Loading study progress...",
    errorTitle: "Local progress could not be read",
    errorBody:
      "Check the alert banner above or retry loading local storage.",
    retry: "Retry",
    continueLabel: "Up next",
    emptyTitle: "Start with Stage 0: Script & Basic Sounds",
    emptyBody:
      "No progress is saved on this device yet. Follow the guided Stage 0 sequence for sounds and kana, or skip straight to Stage 1 if you already read hiragana and katakana.",
    startStage0Cta: "Start Stage 0",
    skipStage0Cta: "Already read kana? Skip to Stage 1",
    kanaReferenceLink: "Open Kana Reference Bank",
    reviewDueTitle: "You have review cards due",
    reviewDueBody: "cards are ready for spaced repetition today.",
    reviewDueCta: "Start Review",
    unitContinueTitle: "Continue your active Unit",
    unitContinueBody: "estimated minutes · open freely with no hard locks.",
    unitContinueCta: "Continue Unit",
    examsNextTitle: "All JLPT N5 Units completed",
    examsNextBody:
      "Test your readiness with JLPT N5, JFT-Basic, or SSW Food Processing mock exams.",
    examsNextCta: "Open Mock Exams",
    wrongBankHint: "Review Wrong-Answer Bank",
    dailySummaryLabel: "Daily summary",
    dailySummaryProgressLink: "Progress & Backup",
    streakLabel: "Current streak",
    goalLabel: "Daily goal",
    badgesLabel: "Unlocked badges",
    activeStageLabel: "Active Stage",
    activeStageProgressLabel: "units completed",
    romajiOnDefault: "Romaji ON default",
    romajiOffDefault: "Romaji OFF default",
    openCurriculumCta: "View JLPT N5 Curriculum",
    openCurriculumN4Cta: "View JLPT N4 Curriculum",
    examsNextN4Title: "All JLPT N4 Units completed",
    softGuidedNote:
      "Soft-Guided Progression — all Units stay open with no hard locks; follow the recommended order or jump to the Stage you need.",
    skipStage0ShortCta: "Already read kana? Skip Stage 0",
    reviewUnitLabel: "Review Unit",
    nextUpBadge: "Next up",
    unitItemsLabel: "items done",
    unitCompletedBadge: "Completed",
    unitInProgressBadge: "In progress",
    unitOpenCta: "Open Unit",
    unitContinueShortCta: "Continue",
    unitReviewCta: "Review",
    unitMiniCheckBest: "Best Mini-Check",
    examsAvailableLabel: "packages available",
    attemptsLoggedLabel: "attempts logged",
  },
  n4: {
    eyebrow: "JLPT N4 Track",
    title: "JLPT N4 Curriculum",
    subtitle:
      "Free JLPT N4 syllabus using Soft-Guided Progression and beyond-n5 Scaffolding Decay: furigana on N5 kanji hides automatically to build real kanji reading fluency.",
    stagesCountLabel: "Stages",
    unitsCountLabel: "Units",
  },
  track: {
    switcherLabel: "Select JLPT Track",
    n5Label: "JLPT N5",
    n4Label: "JLPT N4",
    n5Short: "N5",
    n4Short: "N4",
    openFullSyllabus: "Open syllabus",
    n5EmptyTitle: "No JLPT N5 stages published yet.",
    n5EmptyBody:
      "Return to learning home or explore the other curriculum.",
    n5EmptyCtaN4: "Open N4 Curriculum",
    n4EmptyTitle: "JLPT N4 Stage 1 is being prepared",
    n4EmptyBody:
      "The JLPT N4 track route is live and free, with Stage 1 content not yet published in this bundle. Meanwhile, you can review N5 foundations and Bridge Patterns.",
    n4EmptyCtaN5: "Open JLPT N5 Curriculum",
    n4EmptyCtaHome: "Back to Learning Home",
    n4FallbackNotice:
      "No JLPT N4 stages are published yet — showing JLPT N5 recommendations for now.",
    n4FallbackLink: "Check /n4 status",
  },
  reference: {
    levelFilterLabel: "JLPT Level",
    levelAll: "All",
    emptyLevelFilter: "No entries are available for this level filter yet.",
    resetLevelFilter: "Show all levels",
  },
};

export function getMessages(locale: Locale): UiMessages {
  return locale === "en" ? EN_MESSAGES : ID_MESSAGES;
}

export function getBeyondN5Labels(locale: Locale): UiMessages["unit"]["beyondN5"] {
  return getMessages(locale).unit.beyondN5;
}

export interface TrackCopy {
  label: string;
  shortLabel: string;
  eyebrow: string;
  title: string;
  subtitle: string;
  stagesCountLabel: string;
  unitsCountLabel: string;
  openCurriculumCta: string;
  allUnitsCompletedTitle: string;
  emptyTitle: string;
  emptyBody: string;
  emptyFallbackCta: string;
  emptyFallbackTrack: ActiveTrack;
  emptyCtaHome: string;
}

const TRACK_COPY_GETTERS: Readonly<
  Record<ActiveTrack, (messages: UiMessages) => TrackCopy>
> = {
  "jlpt-n5": (messages) => ({
    label: messages.track.n5Label,
    shortLabel: messages.track.n5Short,
    eyebrow: messages.n5.eyebrow,
    title: messages.n5.title,
    subtitle: messages.n5.subtitle,
    stagesCountLabel: messages.n5.stagesCountLabel,
    unitsCountLabel: messages.n5.unitsCountLabel,
    openCurriculumCta: messages.dashboard.openCurriculumCta,
    allUnitsCompletedTitle: messages.dashboard.examsNextTitle,
    emptyTitle: messages.track.n5EmptyTitle,
    emptyBody: messages.track.n5EmptyBody,
    emptyFallbackCta: messages.track.n5EmptyCtaN4,
    emptyFallbackTrack: "jlpt-n4",
    emptyCtaHome: messages.track.n4EmptyCtaHome,
  }),
  "jlpt-n4": (messages) => ({
    label: messages.track.n4Label,
    shortLabel: messages.track.n4Short,
    eyebrow: messages.n4.eyebrow,
    title: messages.n4.title,
    subtitle: messages.n4.subtitle,
    stagesCountLabel: messages.n4.stagesCountLabel,
    unitsCountLabel: messages.n4.unitsCountLabel,
    openCurriculumCta: messages.dashboard.openCurriculumN4Cta,
    allUnitsCompletedTitle: messages.dashboard.examsNextN4Title,
    emptyTitle: messages.track.n4EmptyTitle,
    emptyBody: messages.track.n4EmptyBody,
    emptyFallbackCta: messages.track.n4EmptyCtaN5,
    emptyFallbackTrack: "jlpt-n5",
    emptyCtaHome: messages.track.n4EmptyCtaHome,
  }),
};

export function getTrackCopy(
  track: ActiveTrack,
  messages: UiMessages,
): TrackCopy {
  return TRACK_COPY_GETTERS[track](messages);
}

export function getUnitTrackLabels(
  level: "N5" | "N4" | "N3",
  t: UiMessages["unit"],
): {
  backToHub: string;
  backToCurriculumShort: string;
  returnToCurriculum: string;
  allUnitsCompleted: string;
} {
  if (level === "N4") {
    return {
      backToHub: t.backToHubN4,
      backToCurriculumShort: t.backToCurriculumN4Short,
      returnToCurriculum: t.returnToCurriculumN4,
      allUnitsCompleted: t.allUnitsCompletedTrack.replace("{level}", "N4"),
    };
  }
  return {
    backToHub: t.backToHub,
    backToCurriculumShort: t.backToCurriculumShort,
    returnToCurriculum: t.returnToCurriculum,
    allUnitsCompleted: t.allUnitsCompletedTrack.replace("{level}", "N5"),
  };
}
