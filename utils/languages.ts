import type { ProductRecommendationCode } from "../lib/products/scoring";
import type { EvaluationStatusCode } from "../lib/products/constants";
import type { TemplateCategoryValue } from "../lib/marketing/template.schemas";
import type { EmailSenderLanguage } from "../lib/marketing/email-sender.schemas";

export type Locale = "en" | "es" | "fr";

// Single source of truth for which locales are supported — reused by cookie/detection logic
// in lib/locale/* instead of each redeclaring its own copy of this list.
export const SUPPORTED_LOCALES: Locale[] = ["en", "es", "fr"];

interface PricingPlan {
  name: string;
  price: string;
  priceSuffix: string;
  description: string;
  cta: string;
  featured: boolean;
}

interface DiscoveryWorkflowStep {
  title: string;
  description: string;
}

interface FeatureItem {
  title: string;
  description: string;
}

interface OpportunitySignal {
  title: string;
  description: string;
}

interface OpportunityRecommendation {
  label: string;
  description: string;
}

interface FaqItem {
  question: string;
  answer: string;
}

// Content for one page's AI Guide panel — mirrors components/ai-guide/types.ts's
// AIGuideContent so the dictionary shape and the component's props stay in lockstep.
interface AIGuidePageContent {
  explanation: string;
  bestPractices?: string[];
  important?: string[];
  workflow?: string[];
}

export interface LanguageDictionary {
  aiGuide: {
    common: {
      title: string;
      collapsedHint: string;
      explanationLabel: string;
      bestPracticeLabel: string;
      importantLabel: string;
      workflowLabel: string;
    };
    dashboard: AIGuidePageContent;
    products: AIGuidePageContent;
    analytics: AIGuidePageContent;
    billing: AIGuidePageContent;
    marketingCenter: AIGuidePageContent;
    teamMembers: AIGuidePageContent;
    teamPerformance: AIGuidePageContent;
    settings: AIGuidePageContent;
  };
  nav: {
    appName: string;
    overview: string;
    dashboard: string;
    products: string;
    myProducts: string;
    analytics: string;
    superAdmin: string;
    marketingCenter: string;
    settings: string;
    signOut: string;
    signIn: string;
    sectionWorkspace: string;
    sectionIntelligence: string;
    sectionTeamManagement: string;
    sectionCompany: string;
    sectionPlatformAdmin: string;
    sectionHelp: string;
  };
  contactSupport: {
    navLink: string;
    modalTitle: string;
    modalSubtitle: string;
    subjectLabel: string;
    subjectPlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    cancelButton: string;
    submitButton: string;
    submitButtonLoading: string;
    successMessage: string;
    closeButton: string;
    errorGeneric: string;
  };
  common: {
    highOpportunityLabel: string;
    themeLight: string;
    themeDark: string;
  };
  settingsPage: {
    pageTitle: string;
    pageSubtitle: string;
    notificationsSectionLabel: string;
    apiAccessSectionTitle: string;
    apiAccessSectionSubtitle: string;
    title: string;
    subtitle: string;
    emailChannelTitle: string;
    emailChannelDescription: string;
    slackChannelTitle: string;
    slackChannelDescription: string;
    webhookChannelTitle: string;
    webhookChannelDescription: string;
    enabledLabel: string;
    webhookUrlLabel: string;
    webhookUrlPlaceholder: string;
    saveButton: string;
    saveButtonLoading: string;
    savedMessage: string;
  };
  apiKeysSettings: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    generateButton: string;
    generateButtonLoading: string;
    newKeyRevealTitle: string;
    newKeyRevealDescription: string;
    copyButton: string;
    copiedMessage: string;
    tableName: string;
    tableKey: string;
    tableCreated: string;
    tableLastUsed: string;
    tableStatus: string;
    tableActions: string;
    revokeButton: string;
    statusActive: string;
    statusRevoked: string;
    neverUsed: string;
    emptyState: string;
  };
  marketing: {
    header: {
      getStarted: string;
      login: string;
    };
    hero: {
      headline: string;
      subheadline: string;
      primaryCtaGetStarted: string;
      trustMicrocopy: string;
    };
    demoModal: {
      title: string;
      closeDemoLabel: string;
      muteLabel: string;
      unmuteLabel: string;
      scenes: {
        intake: {
          title: string;
          timerLabel: string;
          manualLabel: string;
          aiLabel: string;
          leadsLostLabel: string;
          capturedLabel: string;
        };
        qualification: {
          title: string;
          nicheLabel: string;
          intentLabel: string;
          confidenceLabel: string;
          actionLabel: string;
        };
        scoring: {
          title: string;
          thresholdLabel: string;
          nurtureLabel: string;
          hotLabel: string;
        };
        broadcast: {
          title: string;
          phoneLabel: string;
          bannerLabel: string;
          smsLabel: string;
          whatsappLabel: string;
          slackLabel: string;
          sentLabel: string;
        };
        closing: {
          title: string;
          adminLabel: string;
          telemetryLabel: string;
          isolationLabel: string;
          ctaLabel: string;
        };
      };
    };
    dashboardPreview: {
      title: string;
      subtitle: string;
      liveLabel: string;
    };
    opportunityScore: {
      title: string;
      subtitle: string;
      signalsTitle: string;
      signals: OpportunitySignal[];
      recommendationsTitle: string;
      recommendations: OpportunityRecommendation[];
    };
    discoveryWorkflow: {
      title: string;
      subtitle: string;
      steps: DiscoveryWorkflowStep[];
    };
    pricing: {
      title: string;
      subtitle: string;
      mostPopularLabel: string;
      plans: PricingPlan[];
      features: string[];
    };
    features: {
      title: string;
      subtitle: string;
      items: FeatureItem[];
    };
    faq: {
      title: string;
      subtitle: string;
      items: FaqItem[];
    };
    finalCta: {
      headline: string;
      subheadline: string;
      ctaButton: string;
    };
    trustBadges: {
      security: string;
      gdpr: string;
      fastResponse: string;
      aiPowered: string;
    };
    footer: {
      tagline: string;
      faqLink: string;
    };
  };
  form: {
    title: string;
    subtitle: string;
    tryDemoButton: string;
    tryDemoButtonLoading: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    nicheLabel: string;
    nichePlaceholder: string;
    nicheOptions: {
      clinic: string;
      realEstate: string;
      insurance: string;
      lawFirm: string;
      autoDealership: string;
    };
    companyNameLabel: string;
    companyNamePlaceholder: string;
    messageLabel: string;
    messagePlaceholder: string;
    submitButton: string;
    submitButtonLoading: string;
  };
  status: {
    pending: string;
    qualified: string;
    appointmentScheduled: string;
    logAnalyzing: string;
    logScored: string;
    logSchedulingAttempt: string;
    logAppointmentConfirmed: string;
    logSyncSuccess: string;
    logSyncError: string;
    logValidationError: string;
    logWhatsAppSent: string;
    logPushSent: string;
  };
  dashboard: {
    title: string;
    subtitle: string;
    telemetryTitle: string;
    idleMessage: string;
    totalLeads: string;
    qualifiedLeads: string;
    appointmentsScheduled: string;
    averageLeadScore: string;
    recentActivity: string;
    noActivity: string;
    calendarWidgetTitle: string;
    nextAvailableSlot: string;
    intentAnalysisTitle: string;
    leadScoreLabel: string;
    appointmentConfirmedTitle: string;
    riskLevelLabel: string;
    confidenceLabel: string;
    riskHigh: string;
    riskMedium: string;
    riskLow: string;
  };
  auth: {
    login: {
      title: string;
      subtitle: string;
      emailLabel: string;
      passwordLabel: string;
      showPasswordLabel: string;
      hidePasswordLabel: string;
      submitButton: string;
      submitButtonLoading: string;
      forgotPasswordLink: string;
      registerPrompt: string;
      registerLink: string;
      invalidCredentials: string;
    };
    register: {
      title: string;
      subtitle: string;
      nameLabel: string;
      emailLabel: string;
      companyNameLabel: string;
      passwordLabel: string;
      confirmPasswordLabel: string;
      showPasswordLabel: string;
      hidePasswordLabel: string;
      submitButton: string;
      submitButtonLoading: string;
      loginPrompt: string;
      loginLink: string;
      emailTakenError: string;
      passwordMismatchError: string;
      genericError: string;
      formErrorSummary: string;
      validation: {
        nameRequired: string;
        emailRequired: string;
        emailInvalid: string;
        companyRequired: string;
        passwordMinLength: string;
        passwordUppercase: string;
        passwordLowercase: string;
        passwordNumber: string;
        passwordSpecialChar: string;
        passwordMismatch: string;
      };
    };
    forgotPassword: {
      title: string;
      subtitle: string;
      emailLabel: string;
      submitButton: string;
      submitButtonLoading: string;
      successMessage: string;
      backToLoginLink: string;
    };
    resetPassword: {
      title: string;
      subtitle: string;
      passwordLabel: string;
      confirmPasswordLabel: string;
      submitButton: string;
      submitButtonLoading: string;
      successMessage: string;
      invalidTokenError: string;
      backToLoginLink: string;
    };
    acceptInvite: {
      title: string;
      subtitle: string;
      emailLabel: string;
      nameLabel: string;
      passwordLabel: string;
      confirmPasswordLabel: string;
      submitButton: string;
      submitButtonLoading: string;
      invalidTokenError: string;
      seatLimitError: string;
      emailTakenError: string;
      genericError: string;
      backToLoginLink: string;
    };
    // Shared across login/register/forgot-password — all three are now rate-limited by IP
    // (see lib/leads/rate-limit.ts) to prevent brute-force/spam abuse.
    rateLimitedError: string;
  };
  products: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    marketScanner: {
      title: string;
      subtitle: string;
      inputPlaceholder: string;
      analyzeButton: string;
      recentHeading: string;
      recentSubtitle: string;
    };
    columns: {
      name: string;
      category: string;
      score: string;
      recommendation: string;
      evaluationStatus: string;
      nextReview: string;
      date: string;
      createdBy: string;
      actions: string;
    };
    filters: {
      evaluationStatusLabel: string;
      allEvaluationStatuses: string;
      categoryLabel: string;
      allCategories: string;
    };
    sort: {
      label: string;
      score: string;
      newest: string;
      name: string;
    };
    card: {
      marginLabel: string;
      demandLabel: string;
      competitionLabel: string;
      priceLabel: string;
      analyzedByPrefix: string;
    };
    priceBandLabels: {
      low: string;
      sweet: string;
      mid: string;
      high: string;
    };
    emptyTitle: string;
    emptyDescription: string;
    pagination: {
      previous: string;
      next: string;
      pageOf: string;
    };
    member: {
      title: string;
      subtitle: string;
      emptyTitle: string;
      emptyDescription: string;
    };
    highOpportunityFilter: {
      label: string;
      priorityLabel: string;
      attentionMessage: string;
      emptyTitle: string;
      emptyDescription: string;
    };
  };
  productDetail: {
    backToProducts: string;
    productInfoTitle: string;
    inputsTitle: string;
    aiAnalysisTitle: string;
    recommendedActionLabel: string;
    confidenceLabel: string;
    notesTitle: string;
    notesEmpty: string;
    notesPlaceholder: string;
    addNoteButton: string;
    timelineTitle: string;
    timelineEmpty: string;
    recommendationLabels: Record<ProductRecommendationCode, string>;
    aiExplanation: {
      strongTitle: string;
      worthTestingTitle: string;
      cautionTitle: string;
      riskTitle: string;
      factorsTitle: string;
      comboHighlightsTitle: string;
      noSignalsDetected: string;
      confidenceLevels: { high: string; medium: string; low: string };
    };
    statusUpdateLabel: string;
    deleteProductButton: string;
    deleteProductConfirm: string;
    createdByLabel: string;
    createdByUnknownBadge: string;
  };
  evaluation: {
    cardTitle: string;
    evaluationStatusLabel: string;
    nextStepLabel: string;
    nextStepPlaceholder: string;
    reviewAtLabel: string;
    saveButton: string;
    saveButtonLoading: string;
    evaluationStatusOptions: Record<EvaluationStatusCode, string>;
    todaysReviewsTitle: string;
    todaysReviewsEmpty: string;
  };
  billing: {
    title: string;
    subtitle: string;
    errorCheckoutFailed: string;
    errorAlreadySubscribed: string;
    paymentSuccess: string;
    currentPlanLabel: string;
    nextBillingDate: string;
    daysRemaining: string;
    trialDaysRemaining: string;
    trialExpired: string;
    plansTitle: string;
    plansSubtitleFree: string;
    plansSubtitlePaid: string;
    choosePlanButton: string;
    switchToPlanButton: string;
    switchingButton: string;
    currentPlanBadge: string;
    billingHistoryTitle: string;
    billingHistoryEmpty: string;
    billingHistoryColumns: {
      date: string;
      amount: string;
      status: string;
      transactionId: string;
      subscriptionId: string;
    };
    manageSubscriptionButton: string;
    manageSubscriptionModal: {
      title: string;
      planLabel: string;
      subscriptionIdLabel: string;
      nextBillingDateLabel: string;
      reactivateButton: string;
      reactivatingButton: string;
      cancelButton: string;
      cancelingButton: string;
    };
    simulationToast: {
      simulatedTitle: string;
      simulatedDescription: string;
      doneTitle: string;
      errorTitle: string;
      planChanged: string;
      subscriptionCanceled: string;
      subscriptionReactivated: string;
    };
    planPicker: {
      dueToday: string;
      setupFeePlusFirstMonth: string;
      thenPerMonth: string;
      perMonth: string;
      usersSuffix: string;
      unlimitedUsers: string;
      smsNotifications: string;
      whatsappNotifications: string;
      apiAccess: string;
    };
  };
  dashboardHome: {
    title: string;
    subtitle: string;
    memberSubtitle: string;
    memberTitle: string;
    todaysSummaryTitle: string;
    followUpsTodayLabel: string;
    overdueLabel: string;
    totalLeads: string;
    hotLeads: string;
    averageLeadScore: string;
    newLeadsToday: string;
    assignedLeads: string;
    unassignedLeads: string;
    leadsPerMemberTitle: string;
    leadsPerMemberEmpty: string;
    leadsByDayChartTitle: string;
    leadsByScoreChartTitle: string;
    leadsByIndustryChartTitle: string;
    conversionTrendChartTitle: string;
    recentActivityTitle: string;
    recentActivityCountLabel: string;
    recentActivitySystemLabel: string;
    noActivity: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
    analyticsSectionTitle: string;
    quickSearchPlaceholder: string;
    quickSearchButton: string;
    exploreButton: string;
    myTasks: {
      title: string;
      subtitle: string;
      empty: string;
      statusOverdue: string;
      statusToday: string;
      statusTomorrow: string;
      statusUpcoming: string;
    };
    myLeadsPreview: {
      title: string;
      viewAllLink: string;
    };
  };
  analyticsPage: {
    title: string;
    subtitle: string;
    statActivePushDevices: string;
    statIosDevices: string;
    statAndroidDevices: string;
    statAvgResponseTime: string;
    leadVolumeForecastTitle: string;
    leadVolumeNewLeadsLabel: string;
    leadVolumeCumulativeLabel: string;
    industryDominanceMatrixTitle: string;
    industryDominancePipelineValueLabel: string;
    agentResponseSpeedTitle: string;
    agentResponseSpeedAverageLabel: string;
    emptyStateTitle: string;
  };
  superAdminPage: {
    title: string;
    subtitle: string;
    statTotalCompanies: string;
    statTotalUsers: string;
    statTotalLeads: string;
    statHotLeads: string;
    statNotificationsSent: string;
    companyTableTitle: string;
    companyTableName: string;
    companyTableUsers: string;
    companyTableLeads: string;
    companyTableCreated: string;
    companyTableEmpty: string;
    activityFeedTitle: string;
    activityFeedEmpty: string;
  };
  teamSettings: {
    title: string;
    subtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    roleUser: string;
    roleAdmin: string;
    roleOwner: string;
    createButton: string;
    createButtonLoading: string;
    savePasswordTitle: string;
    savePasswordOnceNotice: string;
    modalNameLabel: string;
    modalEmailLabel: string;
    modalPasswordLabel: string;
    modalCloseButton: string;
    copyPasswordButton: string;
    tableEmail: string;
    tableRole: string;
    tableStatus: string;
    tableActions: string;
    removeButton: string;
    statusPendingPasswordChange: string;
    statusActive: string;
    statusDeactivated: string;
    emptyState: string;
    usageLabel: string;
    usageUnlimited: string;
    activityTitle: string;
    activitySubtitle: string;
    activityEmptyState: string;
    lastActiveLabel: string;
    lastActiveNever: string;
    summaryTotalMembers: string;
    summaryActiveMembers: string;
    summaryPendingPasswordChange: string;
    summaryDeactivatedMembers: string;
  };
  teamMemberDetail: {
    backLink: string;
    roleLabel: string;
    statusLabel: string;
    statsLeadsUpdated: string;
    statsNotesAdded: string;
    statsSalesStatusChanges: string;
    statsFollowUpsScheduled: string;
    statsLastLogin: string;
    statsLastActivity: string;
    never: string;
    futureReadyTitle: string;
    futureReadyNotice: string;
    statsAssignedLeads: string;
    statsWonLeads: string;
    statsLostLeads: string;
    statsFollowUpsDue: string;
    statsHotLeads: string;
    statsNegotiating: string;
    statsConversionRate: string;
    activityTitle: string;
    activityEmptyState: string;
  };
  teamPerformance: {
    navLink: string;
    backLink: string;
    title: string;
    subtitle: string;
    overviewTotalMembers: string;
    overviewActiveMembers: string;
    overviewAssignedLeads: string;
    overviewHotLeads: string;
    overviewNegotiating: string;
    overviewWon: string;
    overviewLost: string;
    overviewFollowUpsToday: string;
    overviewFollowUpsOverdue: string;
    overviewActiveToday: string;
    overviewNoActivityToday: string;
    sectionSnapshotTitle: string;
    sectionLeaderboardTitle: string;
    sectionNeedsAttentionTitle: string;
    topPerformersTitle: string;
    topPerformersEmptyState: string;
    attentionOverdueTitle: string;
    attentionOverdueEmptyState: string;
    attentionUnassignedHotTitle: string;
    attentionUnassignedHotEmptyState: string;
    attentionNoActivityEmptyState: string;
    viewLeadLink: string;
    tableTitle: string;
    tableEmptyState: string;
    tableMember: string;
    tableAssignedLeads: string;
    tableHot: string;
    tableNegotiating: string;
    tableWon: string;
    tableLost: string;
    tableFollowUpsDue: string;
    tableNotesAdded: string;
    tableStatusChanges: string;
    tableLastActivity: string;
    tableLastLogin: string;
    tableConversionRate: string;
    never: string;
    timelineTitle: string;
    timelineEmptyState: string;
    timelineCountLabel: string;
    timelineSystemLabel: string;
    filterRangeLabel: string;
    filterRangeToday: string;
    filterRangeYesterday: string;
    filterRangeWeek: string;
    filterRangeMonth: string;
    filterRangeCustom: string;
    filterFromLabel: string;
    filterToLabel: string;
    filterMemberLabel: string;
    filterMemberAll: string;
    filterTypeLabel: string;
    filterTypeAll: string;
    activityTypeLeadAssigned: string;
    activityTypeLeadReassigned: string;
    activityTypeNoteAdded: string;
    activityTypeSalesStatusChanged: string;
    activityTypeLeadWon: string;
    activityTypeLeadLost: string;
    activityTypeFollowupScheduled: string;
  };
  changePassword: {
    title: string;
    subtitle: string;
    newPasswordLabel: string;
    confirmPasswordLabel: string;
    submitButton: string;
    submitButtonLoading: string;
    formErrorSummary: string;
    genericError: string;
  };
  demoTour: {
    startButton: string;
    stepWord: string;
    ofWord: string;
    nextButton: string;
    previousButton: string;
    skipButton: string;
    finishButton: string;
    playLabel: string;
    pauseLabel: string;
    muteLabel: string;
    unmuteLabel: string;
    restartLabel: string;
    musicMuteLabel: string;
    musicUnmuteLabel: string;
    welcomeTitle: string;
    welcomeBody: string;
    welcomeMatrix: string[];
    finalTitle: string;
    finalBody: string;
    steps: {
      leadInboundCapture: { title: string; body: string };
      aiLeadScoring: { title: string; body: string };
      buyingIntentAnalysis: { title: string; body: string };
      recommendedActionsLog: { title: string; body: string };
      teamManagement: { title: string; body: string };
      omnichannelNotifications: { title: string; body: string };
      auditLogs: { title: string; body: string };
      apiIntegrations: { title: string; body: string };
      companies: { title: string; body: string };
    };
    intro: {
      problem: { title: string; subtitle: string; narration: string };
      solution: {
        title: string;
        subtitle: string;
        narration: string;
        capabilities: {
          leadCapture: string;
          aiScoring: string;
          notifications: string;
          teamCollaboration: string;
          activityTracking: string;
        };
      };
      howItWorks: {
        title: string;
        narration: string;
        steps: {
          leadArrives: string;
          aiAnalyzes: string;
          leadScored: string;
          actionGenerated: string;
          teamNotified: string;
          appointmentScheduled: string;
          leadConverts: string;
        };
      };
    };
    benefits: { title: string; narration: string; items: string[] };
    cta: {
      title: string;
      subtitle: string;
      narration: string;
      startTrial: string;
      backToHome: string;
    };
  };
  watchDemo: {
    closeLabel: string;
    playLabel: string;
    pauseLabel: string;
    replayLabel: string;
    muteLabel: string;
    unmuteLabel: string;
    skipIntroLabel: string;
    fullscreenEnterLabel: string;
    fullscreenExitLabel: string;
    speedLabel: string;
    sceneWord: string;
    ofWord: string;
    stepWord: string;
    languageLabel: string;
    estimatedTimeLabel: string;
    returnHomeLabel: string;
    musicMuteLabel: string;
    musicUnmuteLabel: string;
    musicVolumeLabel: string;
    // Persistent conversion footer shown below the player in every scene (see DemoModal) —
    // distinct from scenes.cta.startTrial, which only appears in the final scene.
    ctaFooterHeadline: string;
    ctaFooterSubtext: string;
    scenes: {
      problem: {
        title: string;
        subtitle: string;
        narration: string;
        sources: { website: string; facebook: string; email: string; whatsapp: string; referrals: string };
        missedLabel: string;
      };
      solution: {
        title: string;
        subtitle: string;
        narration: string;
        features: {
          leadCapture: string;
          aiAnalysis: string;
          leadScoring: string;
          notifications: string;
          teamCollaboration: string;
          activityTracking: string;
        };
      };
      howItWorks: {
        title: string;
        narration: string;
        steps: {
          leadCreated: string;
          aiAnalysis: string;
          leadScore: string;
          recommendedAction: string;
          teamNotification: string;
          appointmentScheduled: string;
          customerWon: string;
        };
      };
      features: {
        title: string;
        subtitle: string;
        narration: string;
        items: {
          dashboard: { title: string; blurb: string };
          companies: { title: string; blurb: string };
          teamMembers: { title: string; blurb: string };
          leads: { title: string; blurb: string };
          leadScoring: { title: string; blurb: string };
          intentAnalysis: { title: string; blurb: string };
          recommendedActions: { title: string; blurb: string };
          notifications: { title: string; blurb: string };
          activityLogs: { title: string; blurb: string };
          apiIntegrations: { title: string; blurb: string };
          settings: { title: string; blurb: string };
        };
      };
      benefits: {
        title: string;
        narration: string;
        items: string[];
        comparisonTitle: string;
        comparisonWithoutText: string;
        comparisonWithText: string;
      };
      cta: {
        title: string;
        subtitle: string;
        narration: string;
        startTrial: string;
        perfectForTitle: string;
        perfectForItems: string[];
      };
    };
  };
  demoSandbox: {
    banner: string;
    bannerCta: string;
    exitDemo: string;
    mutationToastTitle: string;
    mutationToastDescription: string;
  };
  analyzeProduct: {
    button: string;
    modalTitle: string;
    modalSubtitle: string;
    nameLabel: string;
    namePlaceholder: string;
    categoryLabel: string;
    categoryOtherOption: string;
    categoryOtherPlaceholder: string;
    optionalSectionLabel: string;
    supplierCostLabel: string;
    supplierCostPlaceholder: string;
    sellingPriceLabel: string;
    sellingPricePlaceholder: string;
    competitionLevelLabel: string;
    estimatedDemandLabel: string;
    levelOptions: { LOW: string; MEDIUM: string; HIGH: string };
    cancelButton: string;
    saveButton: string;
    saveButtonLoading: string;
    successToastTitle: string;
    successToastDescription: string;
    genericError: string;
  };
  integrations: {
    title: string;
    subtitle: string;
    comingSoonBadge: string;
    connectButton: string;
    facebookLeadAds: { name: string; description: string };
    zapier: { name: string; description: string; viewWebhookLink: string };
    hubspot: { name: string; description: string };
    salesforce: { name: string; description: string };
  };
  mobileApp: {
    pageTitle: string;
    pageDescription: string;
    versionLabel: string;
    lastUpdatedLabel: string;
    requirementsTitle: string;
    requirements: string[];
    downloadButtonLabel: string;
    downloadUnavailableLabel: string;
    qrCaption: string;
    installTitle: string;
    installSteps: string[];
    settingsSectionTitle: string;
    settingsSectionSubtitle: string;
    highOpportunityCallout: string;
  };
  productsOnboarding: {
    title: string;
    subtitle: string;
    analyzeFirst: { title: string; description: string; cta: string };
  };
  marketingCenter: {
    pageTitle: string;
    pageSubtitle: string;
    tabs: {
      compose: string;
      history: string;
      statistics: string;
    };
    shared: {
      closeLabel: string;
      cancelButton: string;
      saveButton: string;
      savingButton: string;
      languageLabels: Record<EmailSenderLanguage, string>;
      categoryLabels: Record<TemplateCategoryValue, string>;
    };
    overview: {
      sectionTitle: string;
      templatesCreated: string;
      emailsSentToday: string;
      emailsSentThisMonth: string;
      successful: string;
      failed: string;
      successRate: string;
      dailyRemaining: string;
      unlimited: string;
    };
    templateLibrary: {
      sectionTitle: string;
      newTemplateButton: string;
      searchPlaceholder: string;
      allCategoriesOption: string;
      emptyNoTemplates: string;
      emptyNoMatches: string;
    };
    templateCard: {
      editableBadge: string;
      unpinFavoriteLabel: string;
      pinFavoriteLabel: string;
      usedLabel: string;
      sentLabel: string;
      lastUsedLabel: string;
      neverLabel: string;
      createdByLabel: string;
      useButton: string;
      editLabel: string;
      duplicateLabel: string;
      deleteLabel: string;
      deleteConfirm: string;
    };
    templateSelector: {
      noTemplates: string;
      insertPlaceholder: string;
      searchPlaceholder: string;
      noMatches: string;
    };
    templateFormModal: {
      editTitle: string;
      newTitle: string;
      updatedToast: string;
      createdToast: string;
      nameLabel: string;
      namePlaceholder: string;
      categoryLabel: string;
      languageLabel: string;
      subjectLabel: string;
      messageLabel: string;
    };
    saveAsTemplateModal: {
      title: string;
      subtitle: string;
      savedToast: string;
      nameLabel: string;
      namePlaceholder: string;
      categoryLabel: string;
      languageLabel: string;
      saveButton: string;
    };
    confirmReplaceModal: {
      title: string;
      description: string;
      keepButton: string;
      replaceButton: string;
    };
    statisticsSection: {
      sectionTitle: string;
      empty: string;
      columns: {
        template: string;
        timesUsed: string;
        emailsSent: string;
        successes: string;
        failures: string;
        lastUsed: string;
        lastModified: string;
        createdBy: string;
      };
    };
    emailSenderForm: {
      campaignSectionTitle: string;
      templatesFieldLabel: string;
      subjectFieldLabel: string;
      subjectPlaceholder: string;
      copySubjectLabel: string;
      languageFieldLabel: string;
      messageFieldLabel: string;
      copyMessageLabel: string;
      generateWithAiButton: string;
      generatingButton: string;
      messagePlaceholder: string;
      previewButton: string;
      saveAsTemplateButton: string;
      recipientsSectionTitle: string;
      recipientsFieldLabel: string;
      recipientsPlaceholder: string;
      recipientsHelperText: string;
      dailyUsageText: string;
      sendButton: string;
      sendingButton: string;
      confirmSendPrompt: string;
      successToastTitle: string;
      successToastDescription: string;
      partialFailureToastTitle: string;
      partialFailureToastDescription: string;
      errorToastTitle: string;
      aiUnavailableToastTitle: string;
    };
    recentActivity: {
      sectionTitle: string;
      sentLabel: string;
      failedLabel: string;
      recipientsLabel: string;
    };
    emailHistory: {
      title: string;
      totalCountLabel: string;
      empty: string;
      columns: {
        recipient: string;
        subject: string;
        status: string;
        sent: string;
        delivered: string;
        opened: string;
        clicked: string;
        actions: string;
      };
      statusLabels: {
        pending: string;
        sent: string;
        delivered: string;
        opened: string;
        clicked: string;
        bounced: string;
        failed: string;
      };
      deleteRecordLabel: string;
      pagination: { pageOf: string; previous: string; next: string };
    };
    confirmDeleteEmailModal: {
      title: string;
      description: string;
      deleteButton: string;
      deletingButton: string;
    };
    previewEmailModal: {
      title: string;
      subtitle: string;
      subjectLabel: string;
      noSubject: string;
      noMessage: string;
    };
    errors: {
      validationError: string;
      noValidRecipients: string;
      dailyLimitReached: string;
      sendFailed: string;
      templateNotFound: string;
      aiGenerationUnavailable: string;
    };
  };
}

export const languages: Record<Locale, LanguageDictionary> = {
  en: {
    aiGuide: {
      common: {
        title: "AI Guide",
        collapsedHint: "Learn how this page works",
        explanationLabel: "How It Works",
        bestPracticeLabel: "Best Practice",
        importantLabel: "Important",
        workflowLabel: "Recommended Workflow",
      },
      dashboard: {
        explanation:
          "This is your daily command center. Every card and chart here reflects your product research in real time, scoped to the products you can see.",
        bestPractices: [
          "Start each day by checking Today's Reviews before anything else.",
          "Review High Opportunity products first — they're the most promising.",
          "Scan Recent Activity to see what your team did while you were away.",
        ],
        important: [
          "Products Analyzed and Products per Member are only visible to Admins.",
          "Every number here updates instantly — there's nothing to refresh or recalculate.",
        ],
        workflow: ["Check Today's Reviews", "Review High Opportunity Products", "Scan Recent Activity", "Act on anything overdue"],
      },
      products: {
        explanation:
          "Every product is scored automatically the moment you analyze it, using the cost, price, competition, and demand you provide. The Opportunity Score is separate from the Evaluation Pipeline (where you are in actually deciding to source it).",
        bestPractices: [
          "Review High Opportunity products first — they're the most promising.",
          "Keep the Evaluation Pipeline status up to date — it powers Today's Reviews and Team Performance.",
          "Fill in supplier cost, selling price, competition, and demand for the most reliable score.",
        ],
        important: [
          "Opportunity Score and Recommendation are set automatically and never touched by the Evaluation Pipeline.",
          "Evaluation Status (New → Researching → Validated/Rejected/Sourcing) is entirely manual — scoring never changes it for you.",
        ],
        workflow: [
          "Search a Product",
          "Enter Cost, Price, Competition, Demand",
          "Review Opportunity Score",
          "Research Further",
          "Validate or Reject",
          "Source",
        ],
      },
      analytics: {
        explanation:
          "Analytics shows how your pipeline is trending over time — lead volume, which industries are performing best, and how fast your team responds to new leads.",
        bestPractices: [
          "Use the Industry Dominance Matrix to see which niches deserve more of your attention.",
          "Watch Agent Response Speed — faster notification delivery means faster follow-up.",
        ],
        important: [
          "Lead Volume Forecast shows historical accumulation over time, not a predictive projection.",
          "Pipeline Value is a proxy based on lead scores, not actual deal revenue.",
        ],
      },
      billing: {
        explanation:
          "This is where you manage your subscription — see your current plan, usage, and billing history, and upgrade or downgrade whenever your team's needs change.",
        bestPractices: [
          "Watch your lead and team member usage bars — they show exactly how close you are to your plan's limit.",
          "Upgrade before you hit a limit to avoid interrupting your team's workflow.",
        ],
        important: [
          "Starter caps you at 100 leads and 5 team members; Professional is unlimited on both.",
          "Switching between paid plans is prorated automatically — you're only charged the difference.",
          "Your trial includes full features and up to 100 leads, no credit card required.",
        ],
        workflow: ["Compare Plans", "Choose a Plan", "Complete Checkout", "Manage or Change Plan Anytime"],
      },
      marketingCenter: {
        explanation:
          "Marketing Center is your email campaign tool — build templates, send bulk emails to your leads, and track delivery performance.",
        bestPractices: [
          "Save your best-performing emails as templates so you can reuse them.",
          "Check your Success Rate and Failed count after every send.",
        ],
        important: [
          "This page only sends email campaigns. Connecting forms, webhooks, and API keys to capture new leads is done on the Settings page under Lead Ingestion.",
        ],
        workflow: ["Create a Template", "Send a Campaign", "Review Delivery Stats", "Refine and Reuse"],
      },
      teamMembers: {
        explanation:
          "Add collaborators to your workspace and control what they can do. Admins manage the whole team and every lead; Members only see and work leads assigned to them.",
        bestPractices: [
          "Assign every new collaborator their first lead right away so they can get started.",
          "Review this page regularly to keep roles and access up to date.",
        ],
        important: [
          "Temporary passwords are generated automatically and shown only once.",
          "If the password is lost before the collaborator's first login, delete the collaborator and create a new one — there's no way to view or resend it.",
          "New collaborators must set their own password the first time they sign in.",
          "Only Admins can assign leads or add and remove team members.",
        ],
        workflow: [
          "Add Collaborator (Name + Email)",
          "Share the Temporary Password",
          "Collaborator Signs In and Sets a New Password",
          "Assign Their First Lead",
        ],
      },
      teamPerformance: {
        explanation:
          "Team Performance turns your Activity Log into a clear picture of what your sales team has actually done — assignments, notes, status changes, and results — all in one place.",
        bestPractices: [
          "Review Team Performance weekly to spot trends before they become problems.",
          "Use the Activity Timeline filters to focus on one salesperson or one type of action.",
        ],
        important: [
          "Every statistic here is calculated live from real activity — assigned leads, notes, status changes, and follow-ups.",
          "The purpose is to improve teamwork and spot coaching opportunities, not to monitor employees unnecessarily.",
          "Only Admins and the workspace Owner can see this page.",
        ],
        workflow: ["Check the Overview Cards", "Scan the Performance Table", "Filter the Activity Timeline", "Identify Coaching Opportunities"],
      },
      settings: {
        explanation:
          "Settings is where you configure how your workspace runs — hot lead alerts, API keys for capturing real leads, integrations, and mobile app access.",
        bestPractices: [
          "Turn on Email and Slack alerts together so hot leads never go unnoticed.",
          "Use the Lead Ingestion section to connect your website form, webhook, or API and start capturing real leads.",
        ],
        important: [
          "Your workspace timezone controls when follow-ups count as due today, when reminder emails are sent, and how dashboard reports are bucketed by day.",
          "Regenerating a webhook URL immediately invalidates the old one.",
        ],
      },
    },
    nav: {
      appName: "AI Product Hunter",
      overview: "Overview",
      dashboard: "Dashboard",
      products: "Product Explorer",
      myProducts: "My Products",
      analytics: "Market Analytics",
      superAdmin: "Platform Admin",
      marketingCenter: "Marketing Center",
      settings: "Settings",
      signOut: "Sign Out",
      signIn: "Sign In",
      sectionWorkspace: "Market Scanner",
      sectionIntelligence: "Intelligence",
      sectionTeamManagement: "Team",
      sectionCompany: "Workspace",
      sectionPlatformAdmin: "Platform Admin",
      sectionHelp: "Help",
    },
    contactSupport: {
      navLink: "Contact Support",
      modalTitle: "Support Request",
      modalSubtitle: "Need Help? Send us a message and we'll get back to you as soon as possible.",
      subjectLabel: "Subject",
      subjectPlaceholder: "What do you need help with?",
      messageLabel: "Message",
      messagePlaceholder: "Describe your issue or question in detail...",
      cancelButton: "Cancel",
      submitButton: "Send Request",
      submitButtonLoading: "Sending...",
      successMessage: "Your support request has been received successfully. Our team will review it and get back to you as soon as possible.",
      closeButton: "Close",
      errorGeneric: "We couldn't send your request. Please try again in a moment.",
    },
    common: {
      highOpportunityLabel: "High Opportunity",
      themeLight: "Light",
      themeDark: "Dark",
    },
    settingsPage: {
      pageTitle: "Settings",
      pageSubtitle: "Control how you hear about new leads, connect the tools you rely on, and manage mobile access for your team.",
      notificationsSectionLabel: "Notifications",
      apiAccessSectionTitle: "API Access",
      apiAccessSectionSubtitle: "Generate keys, send a test lead, and connect integrations.",
      title: "Notification Settings",
      subtitle: "Choose how your team is alerted when a lead scores 80 or higher.",
      emailChannelTitle: "Email",
      emailChannelDescription: "Hot lead alerts are always sent to your workspace admin's email.",
      slackChannelTitle: "Slack",
      slackChannelDescription: "Post hot lead alerts to a Slack channel via an incoming webhook.",
      webhookChannelTitle: "Webhook",
      webhookChannelDescription: "Send a JSON payload to your own endpoint when a lead goes hot.",
      enabledLabel: "Enabled",
      webhookUrlLabel: "Webhook URL",
      webhookUrlPlaceholder: "https://hooks.example.com/...",
      saveButton: "Save Settings",
      saveButtonLoading: "Saving...",
      savedMessage: "Settings saved.",
    },
    apiKeysSettings: {
      title: "Live Lead Ingestion API Keys",
      subtitle:
        "Generate a key to submit real leads to this workspace via the intake API. The first real lead submitted with a key automatically clears the 5 sample leads seeded for onboarding.",
      nameLabel: "Key name",
      namePlaceholder: "e.g. Production Website",
      generateButton: "Generate New Key",
      generateButtonLoading: "Generating...",
      newKeyRevealTitle: "Copy your new API key now",
      newKeyRevealDescription: "This key is shown only once. Store it securely — you won't be able to view it again.",
      copyButton: "Copy",
      copiedMessage: "Copied!",
      tableName: "Name",
      tableKey: "Key",
      tableCreated: "Created",
      tableLastUsed: "Last Used",
      tableStatus: "Status",
      tableActions: "Actions",
      revokeButton: "Revoke",
      statusActive: "Active",
      statusRevoked: "Revoked",
      neverUsed: "Never",
      emptyState: "No API keys yet.",
    },
    marketing: {
      header: {
        getStarted: "Get Started",
        login: "Log In",
      },
      hero: {
        headline: "Discover Profitable Products Before Everyone Else",
        subheadline:
          "AI Product Hunter scores every product idea for margin, demand, and competition — so you know exactly what's worth listing before you spend a single dollar on inventory.",
        primaryCtaGetStarted: "Start Hunting Products",
        trustMicrocopy: "No credit card required · Cancel anytime",
      },
      demoModal: {
        title: "Watch the AI Sales Assistant in Action",
        closeDemoLabel: "Close Demo",
        muteLabel: "Mute narration",
        unmuteLabel: "Unmute narration",
        scenes: {
          intake: {
            title: "1. The Inbound Revenue Leak",
            timerLabel: "Response Timer",
            manualLabel: "Manual Response",
            aiLabel: "AI Sales Assistant",
            leadsLostLabel: "80% of Leads Lost",
            capturedLabel: "Captured at Second Zero",
          },
          qualification: {
            title: "2. Instant Lead Qualification",
            nicheLabel: "Industry Match",
            intentLabel: "Buying Intent",
            confidenceLabel: "Confidence Score",
            actionLabel: "Recommended Action",
          },
          scoring: {
            title: "3. The Critical Threshold Trigger",
            thresholdLabel: "Threshold ≥ 80",
            nurtureLabel: "Stored for Email Nurturing",
            hotLabel: "Emergency Broadcast Triggered",
          },
          broadcast: {
            title: "4. Omnichannel Emergency Dispatch",
            phoneLabel: "Sales Rep Device",
            bannerLabel: "Hot Lead Alert",
            smsLabel: "Twilio SMS",
            whatsappLabel: "Meta Cloud API",
            slackLabel: "Slack Ping",
            sentLabel: "Delivered",
          },
          closing: {
            title: "5. Isolated Scaling & Comfortable Pricing",
            adminLabel: "Admin CRUD Panel",
            telemetryLabel: "Super Admin Telemetry",
            isolationLabel: "100% Company Data Isolation",
            ctaLabel: "Starting at $99/month",
          },
        },
      },
      dashboardPreview: {
        title: "Your Product Research Command Center",
        subtitle: "One dashboard for every product you're evaluating — opportunity scores, market signals, and competitive data in real time.",
        liveLabel: "Live",
      },
      opportunityScore: {
        title: "One Score. Four Signals. Zero Guesswork.",
        subtitle:
          "Every product you evaluate gets a single 0–100 Opportunity Score built from four weighted market signals, plus a plain-language recommendation you can act on immediately.",
        signalsTitle: "What drives the score",
        signals: [
          { title: "Margin Health", description: "Your selling price vs. supplier cost — the foundation of whether a product can actually be profitable." },
          { title: "Demand Level", description: "How strong buyer interest is in this category right now." },
          { title: "Competition Level", description: "How crowded the field already is — low competition with strong demand is where opportunity lives." },
          { title: "Price Positioning", description: "Where your price sits in the category, and whether that band converts." },
        ],
        recommendationsTitle: "What the score tells you to do",
        recommendations: [
          { label: "Strong Opportunity", description: "Every signal lines up. This is the product worth moving on first." },
          { label: "Worth Testing", description: "Solid fundamentals with some uncertainty — worth a small test order before scaling." },
          { label: "Proceed with Caution", description: "At least one weak signal. Dig deeper before committing real inventory budget." },
          { label: "High Risk", description: "The math doesn't work yet — margin, demand, or competition is working against you." },
        ],
      },
      discoveryWorkflow: {
        title: "From Idea to Inventory Decision in Minutes",
        subtitle: "A simple, repeatable workflow for evaluating any product before you commit budget to it.",
        steps: [
          { title: "Enter a product idea", description: "Add a product name, category, supplier cost, and selling price — no spreadsheets required." },
          { title: "AI scores the opportunity", description: "Our scoring engine instantly weighs margin, demand, competition, and price positioning into one 0–100 score." },
          { title: "Review the recommendation", description: "Get a clear Strong Opportunity, Worth Testing, Proceed with Caution, or High Risk verdict — with the reasoning behind it." },
          { title: "Track it on your watchlist", description: "Add promising products to a watchlist and revisit them as market signals shift." },
        ],
      },
      pricing: {
        title: "Simple Pricing for Serious Sellers",
        subtitle: "Start free, upgrade when you're ready to track more products.",
        mostPopularLabel: "Most Popular",
        plans: [
          { name: "Starter", price: "$99", priceSuffix: "/month", description: "For sellers testing their first few product ideas.", cta: "Get Started", featured: false },
          { name: "Professional", price: "$299", priceSuffix: "/month", description: "For sellers actively building a pipeline of validated products.", cta: "Get Started", featured: true },
          { name: "Enterprise", price: "Custom", priceSuffix: "pricing", description: "For teams and agencies managing product research at scale.", cta: "Get Started", featured: false },
        ],
        features: [
          "Unlimited Opportunity Scoring",
          "Real-Time Market Signals",
          "Product Watchlists",
          "Competitive Analysis Tools",
          "Priority Support",
        ],
      },
      features: {
        title: "Everything You Need to Spot the Next Winning Product",
        subtitle: "Four ways AI Product Hunter helps you find, validate, and beat competitors to profitable products.",
        items: [
          { title: "Opportunity Scoring", description: "Every product gets a 0–100 score built from margin health, demand strength, competition level, and price positioning — not a gut feeling." },
          { title: "Market Intelligence", description: "Surface the signals that separate a fad from a real opportunity, so you stop guessing and start deciding with data." },
          { title: "Competitive Analysis", description: "See how crowded a category really is before you commit inventory dollars to it." },
          { title: "Margin & Pricing Insight", description: "Model supplier cost against selling price instantly to know your real margin before you order a single unit." },
          { title: "Product Watchlists", description: "Track promising products over time and get notified the moment their opportunity score shifts." },
          { title: "Explainable Recommendations", description: "Every score comes with a plain-language breakdown of exactly why it's a Strong Opportunity, Worth Testing, or High Risk." },
        ],
      },
      faq: {
        title: "Frequently Asked Questions",
        subtitle: "Everything you need to know before your first product evaluation.",
        items: [
          {
            question: "What is AI Product Hunter?",
            answer: "AI Product Hunter analyzes product ideas — margin, demand, competition, and pricing — and turns them into a single Opportunity Score, so you know what's worth listing before you spend on inventory.",
          },
          {
            question: "How is the Opportunity Score calculated?",
            answer: "We combine four weighted signals — margin health, demand level, competition level, and price positioning — into a single 0–100 score, along with a Strong Opportunity, Worth Testing, Proceed with Caution, or High Risk recommendation.",
          },
          {
            question: "Do I need Mercado Libre seller data to use this?",
            answer: "No — you provide your own cost, price, category, and market observations, and our scoring engine turns them into a structured opportunity analysis. Live marketplace data integration is coming in a later phase.",
          },
          {
            question: "Can I track multiple products at once?",
            answer: "Yes — add any product to a watchlist and revisit it as market signals shift over time.",
          },
          {
            question: "Is my product data private?",
            answer: "Yes. Every account's data is fully isolated, encrypted in transit and at rest, and never shared or sold.",
          },
          {
            question: "What if a product scores low?",
            answer: "A low score isn't a dead end — it tells you exactly which signal (margin, demand, competition, or price) is working against you, so you can adjust before committing budget.",
          },
          {
            question: "Can I cancel anytime?",
            answer: "Yes, every plan is month-to-month with no long-term contract required.",
          },
          {
            question: "Can I change my plan later?",
            answer: "Anytime. Upgrade, downgrade, or cancel directly from your billing settings with no penalties.",
          },
          {
            question: "Can I use this in Spanish and English?",
            answer: "Yes — the entire product research experience and dashboard support English, Spanish, and French out of the box.",
          },
          {
            question: "What is SoftUnited AI?",
            answer: "SoftUnited AI is the company behind AI Product Hunter — building focused AI tools for online sellers, starting with product opportunity discovery.",
          },
        ],
      },
      finalCta: {
        headline: "Stop Guessing. Start Scoring Your Next Product.",
        subheadline: "Join AI Product Hunter free and get an Opportunity Score for your first product idea in under two minutes.",
        ctaButton: "Start Discovering Products",
      },
      trustBadges: {
        security: "Bank-Level Security",
        gdpr: "GDPR Compliant",
        fastResponse: "Instant Opportunity Scoring",
        aiPowered: "AI-Powered",
      },
      footer: {
        tagline: "AI-powered product research and market intelligence for online sellers.",
        faqLink: "Frequently Asked Questions",
      },
    },
    form: {
      title: "AI Sales Assistant",
      subtitle: "Tell us about your business and we'll get back to you fast.",
      tryDemoButton: "Try Demo",
      tryDemoButtonLoading: "Loading Demo...",
      nameLabel: "Full Name",
      namePlaceholder: "John Doe",
      emailLabel: "Email Address",
      emailPlaceholder: "john@company.com",
      phoneLabel: "Phone Number",
      phonePlaceholder: "+1 (555) 000-0000",
      nicheLabel: "Industry / Niche",
      nichePlaceholder: "Select your industry",
      nicheOptions: {
        clinic: "Clinic",
        realEstate: "Real Estate",
        insurance: "Insurance",
        lawFirm: "Law Firm",
        autoDealership: "Auto Dealership",
      },
      companyNameLabel: "Company Name (optional)",
      companyNamePlaceholder: "Acme Inc.",
      messageLabel: "Message",
      messagePlaceholder: "Tell us what you're looking for...",
      submitButton: "Submit",
      submitButtonLoading: "Submitting...",
    },
    status: {
      pending: "Pending",
      qualified: "Qualified",
      appointmentScheduled: "Appointment Scheduled",
      logAnalyzing: "Analyzing lead intent...",
      logScored: "Lead scored successfully",
      logSchedulingAttempt: "Requesting next available time slot...",
      logAppointmentConfirmed: "Appointment confirmed",
      logSyncSuccess: "Record synchronized with database",
      logSyncError: "Database synchronization failed",
      logValidationError: "Please check the submitted fields",
      logWhatsAppSent: "NotificationAgent: High-priority WhatsApp alert pushed to sales team manager... Done.",
      logPushSent:
        "NotificationAgent: Universal mobile push network triggered. High-priority alert dispatched to iOS and Android devices... Done.",
    },
    dashboard: {
      title: "Operations Dashboard",
      subtitle: "Real-time lead intelligence and scheduling overview",
      telemetryTitle: "Agent Telemetry",
      idleMessage: "Waiting for form entry. Submit a lead to start the analysis pipeline.",
      totalLeads: "Total Leads",
      qualifiedLeads: "Qualified Leads",
      appointmentsScheduled: "Appointments Scheduled",
      averageLeadScore: "Average Lead Score",
      recentActivity: "Recent Activity",
      noActivity: "No activity yet",
      calendarWidgetTitle: "Calendar",
      nextAvailableSlot: "Next Available Slot",
      intentAnalysisTitle: "Intent Analysis",
      leadScoreLabel: "Opportunity Score",
      appointmentConfirmedTitle: "Appointment Confirmed",
      riskLevelLabel: "Follow-Up Urgency",
      confidenceLabel: "AI Confidence",
      riskHigh: "High — act now",
      riskMedium: "Medium",
      riskLow: "Low",
    },
    auth: {
      login: {
        title: "Welcome Back",
        subtitle: "Log in to your operations dashboard.",
        emailLabel: "Email Address",
        passwordLabel: "Password",
        showPasswordLabel: "Show password",
        hidePasswordLabel: "Hide password",
        submitButton: "Log In",
        submitButtonLoading: "Logging in...",
        forgotPasswordLink: "Forgot your password?",
        registerPrompt: "Don't have an account?",
        registerLink: "Register",
        invalidCredentials: "Invalid email or password.",
      },
      register: {
        title: "Create Your Account",
        subtitle: "Start capturing and qualifying leads in minutes.",
        nameLabel: "Full Name",
        emailLabel: "Email Address",
        companyNameLabel: "Company Name",
        passwordLabel: "Password",
        confirmPasswordLabel: "Confirm Password",
        showPasswordLabel: "Show password",
        hidePasswordLabel: "Hide password",
        submitButton: "Create Account",
        submitButtonLoading: "Creating account...",
        loginPrompt: "Already have an account?",
        loginLink: "Log In",
        emailTakenError: "An account with this email already exists.",
        passwordMismatchError: "Passwords do not match.",
        genericError: "Something went wrong. Please try again.",
        formErrorSummary: "Some fields need your attention. Please correct the highlighted fields below.",
        validation: {
          nameRequired: "Full name is required.",
          emailRequired: "Email is required.",
          emailInvalid: "Please enter a valid email address.",
          companyRequired: "Company name is required.",
          passwordMinLength: "At least 8 characters",
          passwordUppercase: "One uppercase letter",
          passwordLowercase: "One lowercase letter",
          passwordNumber: "One number",
          passwordSpecialChar: "One special character",
          passwordMismatch: "Passwords do not match.",
        },
      },
      forgotPassword: {
        title: "Reset Your Password",
        subtitle: "Enter your email and we'll send you a reset link.",
        emailLabel: "Email Address",
        submitButton: "Send Reset Link",
        submitButtonLoading: "Sending...",
        successMessage: "If an account exists for that email, a reset link has been sent.",
        backToLoginLink: "Back to Log In",
      },
      resetPassword: {
        title: "Set a New Password",
        subtitle: "Choose a new password for your account.",
        passwordLabel: "New Password",
        confirmPasswordLabel: "Confirm New Password",
        submitButton: "Reset Password",
        submitButtonLoading: "Resetting...",
        successMessage: "Your password has been reset. You can now log in.",
        invalidTokenError: "This reset link is invalid or has expired.",
        backToLoginLink: "Back to Log In",
      },
      acceptInvite: {
        title: "Join Your Team",
        subtitle: "Set up your account to start collaborating on leads.",
        emailLabel: "Email Address",
        nameLabel: "Full Name",
        passwordLabel: "Password",
        confirmPasswordLabel: "Confirm Password",
        submitButton: "Join Workspace",
        submitButtonLoading: "Joining...",
        invalidTokenError: "This invite link is invalid or has expired. Ask your admin to send a new one.",
        seatLimitError: "This workspace has reached its team member limit. Ask your admin to upgrade the plan.",
        emailTakenError: "An account with this email already exists.",
        genericError: "Something went wrong. Please try again.",
        backToLoginLink: "Back to Log In",
      },
      rateLimitedError: "Too many attempts. Please wait a minute and try again.",
    },
    products: {
      title: "Products",
      subtitle: "Search, filter, and manage every product opportunity you've analyzed.",
      searchPlaceholder: "Search by name or category...",
      marketScanner: {
        title: "Market Scanner",
        subtitle: "Type a product idea and get an instant opportunity score.",
        inputPlaceholder: "e.g. Collagen powder, weighted blanket, phone tripod...",
        analyzeButton: "Analyze Opportunity",
        recentHeading: "Recent analyzed opportunities",
        recentSubtitle: "Your analysis history and watchlist.",
      },
      columns: {
        name: "Name",
        category: "Category",
        score: "Score",
        recommendation: "Recommendation",
        evaluationStatus: "Status",
        nextReview: "Next Review",
        date: "Date",
        createdBy: "Analyzed By",
        actions: "Actions",
      },
      filters: {
        evaluationStatusLabel: "Status",
        allEvaluationStatuses: "All Statuses",
        categoryLabel: "Category",
        allCategories: "All Categories",
      },
      sort: {
        label: "Sort by",
        score: "Best Score",
        newest: "Newest",
        name: "Name",
      },
      card: {
        marginLabel: "Margin",
        demandLabel: "Demand",
        competitionLabel: "Competition",
        priceLabel: "Price",
        analyzedByPrefix: "by",
      },
      priceBandLabels: {
        low: "Low price",
        sweet: "Sweet spot",
        mid: "Mid-range",
        high: "High price",
      },
      emptyTitle: "No products yet",
      emptyDescription: "Products you analyze will appear here.",
      pagination: {
        previous: "Previous",
        next: "Next",
        pageOf: "Page {current} of {total}",
      },
      member: {
        title: "My Products",
        subtitle: "Products you've analyzed, all in one place.",
        emptyTitle: "No products yet",
        emptyDescription: "You haven't analyzed any products yet. Use the Market Scanner above to get started.",
      },
      highOpportunityFilter: {
        label: "High Opportunity",
        priorityLabel: "Priority Products",
        attentionMessage: "You have {count} High Opportunity products worth a closer look.",
        emptyTitle: "No High Opportunity products right now",
        emptyDescription: "Products scoring 75 or higher will show up here as soon as you analyze them.",
      },
    },
    productDetail: {
      backToProducts: "Back to Products",
      productInfoTitle: "Product Information",
      inputsTitle: "Your Inputs",
      aiAnalysisTitle: "Opportunity Analysis",
      recommendedActionLabel: "Recommendation",
      confidenceLabel: "Confidence",
      notesTitle: "Notes",
      notesEmpty: "No notes yet.",
      notesPlaceholder: "Add a note about this product...",
      addNoteButton: "Add Note",
      timelineTitle: "Timeline",
      timelineEmpty: "No activity recorded yet.",
      recommendationLabels: {
        STRONG_OPPORTUNITY: "Strong Opportunity",
        WORTH_TESTING: "Worth Testing",
        PROCEED_WITH_CAUTION: "Proceed with Caution",
        HIGH_RISK: "High Risk",
      },
      aiExplanation: {
        strongTitle: "Why this is a Strong Opportunity",
        worthTestingTitle: "Why this is Worth Testing",
        cautionTitle: "Why to Proceed with Caution",
        riskTitle: "Why this is High Risk",
        factorsTitle: "Scoring Factors",
        comboHighlightsTitle: "Combination Highlights",
        noSignalsDetected: "Not enough inputs yet to detect any strong signals — add cost, price, competition, and demand for a fuller picture.",
        confidenceLevels: { high: "High", medium: "Medium", low: "Low" },
      },
      statusUpdateLabel: "Update status",
      deleteProductButton: "Delete product",
      deleteProductConfirm: "Delete this product? This cannot be undone.",
      createdByLabel: "Analyzed By",
      createdByUnknownBadge: "Unknown",
    },
    evaluation: {
      cardTitle: "Evaluation Pipeline",
      evaluationStatusLabel: "Status",
      nextStepLabel: "Next Step",
      nextStepPlaceholder: "e.g. Order a sample, check supplier MOQ...",
      reviewAtLabel: "Review Date & Time",
      saveButton: "Save",
      saveButtonLoading: "Saving...",
      evaluationStatusOptions: {
        NEW: "New",
        RESEARCHING: "Researching",
        VALIDATED: "Validated",
        SOURCING: "Sourcing",
        REJECTED: "Rejected",
      },
      todaysReviewsTitle: "Today's Reviews",
      todaysReviewsEmpty: "No reviews scheduled for today.",
    },
    billing: {
      title: "Billing",
      subtitle: "Manage your subscription plan.",
      errorCheckoutFailed: "Something went wrong starting checkout. Please try again.",
      errorAlreadySubscribed:
        'You already have an active subscription. Use "Manage Subscription" below to change plans instead of checking out again.',
      paymentSuccess: "Payment successful. Your {plan} subscription is now active.",
      currentPlanLabel: "Current plan",
      nextBillingDate: "Next billing date: {date}",
      daysRemaining: "{days} day(s) remaining",
      trialDaysRemaining:
        "{days} day(s) left in your free trial — no credit card required. Full access to all features, up to 100 leads.",
      trialExpired: "Your free trial has ended. Subscribe below to keep using premium features.",
      plansTitle: "Plans",
      plansSubtitleFree: "Choose a plan to unlock real leads, notifications, team access, and API keys.",
      plansSubtitlePaid: "Switch between Starter and Professional at any time.",
      choosePlanButton: "Choose {plan}",
      switchToPlanButton: "Switch to {plan}",
      switchingButton: "Switching…",
      currentPlanBadge: "Current plan",
      billingHistoryTitle: "Billing history",
      billingHistoryEmpty: "No payments yet.",
      billingHistoryColumns: {
        date: "Payment Date",
        amount: "Amount",
        status: "Status",
        transactionId: "Transaction ID",
        subscriptionId: "Subscription ID",
      },
      manageSubscriptionButton: "Manage Subscription",
      manageSubscriptionModal: {
        title: "Manage Subscription",
        planLabel: "Plan",
        subscriptionIdLabel: "Subscription ID",
        nextBillingDateLabel: "Next Billing Date",
        reactivateButton: "Reactivate Subscription",
        reactivatingButton: "Reactivating…",
        cancelButton: "Cancel Subscription",
        cancelingButton: "Canceling…",
      },
      simulationToast: {
        simulatedTitle: "Simulated in sandbox",
        simulatedDescription: "Stripe wasn't reachable, so this was applied locally only — no real Stripe changes were made.",
        doneTitle: "Done",
        errorTitle: "Something went wrong",
        planChanged: "Plan changed.",
        subscriptionCanceled: "Subscription canceled.",
        subscriptionReactivated: "Subscription reactivated.",
      },
      planPicker: {
        dueToday: "due today",
        setupFeePlusFirstMonth: "{setupFee} setup fee + {monthlyPrice} first month",
        thenPerMonth: "Then {price}/month",
        perMonth: "/mo",
        usersSuffix: "{count} users",
        unlimitedUsers: "Unlimited users",
        smsNotifications: "SMS notifications",
        whatsappNotifications: "WhatsApp notifications",
        apiAccess: "API access",
      },
    },
    dashboardHome: {
      title: "Find Profitable Products",
      subtitle: "Your product intelligence command center — opportunity scores, market signals, and recommendations at a glance.",
      memberSubtitle: "Your products and reviews, at a glance.",
      memberTitle: "Dashboard",
      todaysSummaryTitle: "Today's Summary",
      followUpsTodayLabel: "Reviews Today",
      overdueLabel: "Overdue",
      totalLeads: "Products Tracked",
      hotLeads: "High Opportunity",
      averageLeadScore: "Average Opportunity Score",
      newLeadsToday: "New Discoveries Today",
      assignedLeads: "Products Analyzed",
      unassignedLeads: "Pending Review",
      leadsPerMemberTitle: "Team Coverage",
      leadsPerMemberEmpty: "No products analyzed yet.",
      leadsByDayChartTitle: "Discoveries by Day",
      leadsByScoreChartTitle: "Score Distribution",
      leadsByIndustryChartTitle: "Category Opportunity Map",
      conversionTrendChartTitle: "Validation Trends",
      recentActivityTitle: "Market Feed",
      recentActivityCountLabel: "activities",
      recentActivitySystemLabel: "System",
      noActivity: "No activity yet",
      emptyStateTitle: "No products yet",
      emptyStateDescription: "Once you start analyzing products, they'll show up here.",
      analyticsSectionTitle: "Analytics",
      quickSearchPlaceholder: "Search products to analyze...",
      quickSearchButton: "Search",
      exploreButton: "Open Product Explorer",
      myTasks: {
        title: "My Tasks",
        subtitle: "Overdue and upcoming reviews.",
        empty: "No tasks right now. You're all caught up.",
        statusOverdue: "Overdue",
        statusToday: "Today",
        statusTomorrow: "Tomorrow",
        statusUpcoming: "Upcoming",
      },
      myLeadsPreview: {
        title: "My Products",
        viewAllLink: "View all products",
      },
    },
    analyticsPage: {
      title: "Analytics",
      subtitle: "Opportunity forecasting, category performance, and alert response speed.",
      statActivePushDevices: "Active Push Devices",
      statIosDevices: "iOS Devices",
      statAndroidDevices: "Android Devices",
      statAvgResponseTime: "Avg. Response Time (sec)",
      leadVolumeForecastTitle: "Product Volume Forecast",
      leadVolumeNewLeadsLabel: "New Products",
      leadVolumeCumulativeLabel: "Cumulative Products",
      industryDominanceMatrixTitle: "Category Opportunity Matrix",
      industryDominancePipelineValueLabel: "Opportunity Value",
      agentResponseSpeedTitle: "Alert Response Speed Metrics",
      agentResponseSpeedAverageLabel: "Average",
      emptyStateTitle: "No data yet",
    },
    superAdminPage: {
      title: "Platform Admin",
      subtitle: "Cross-tenant platform activity — product, notification, and workspace volume across every company.",
      statTotalCompanies: "Total Companies",
      statTotalUsers: "Total Users",
      statTotalLeads: "Total Products",
      statHotLeads: "High Opportunity",
      statNotificationsSent: "Notifications Sent",
      companyTableTitle: "Companies",
      companyTableName: "Company",
      companyTableUsers: "Users",
      companyTableLeads: "Products",
      companyTableCreated: "Created",
      companyTableEmpty: "No companies yet.",
      activityFeedTitle: "Global Activity",
      activityFeedEmpty: "No activity recorded yet.",
    },
    teamSettings: {
      title: "Team Members",
      subtitle: "Add teammates and manage their access to this workspace.",
      nameLabel: "Name",
      namePlaceholder: "John Smith",
      emailLabel: "Email address",
      emailPlaceholder: "teammate@company.com",
      roleUser: "Member",
      roleAdmin: "Admin",
      roleOwner: "Owner",
      createButton: "Add Member",
      createButtonLoading: "Adding...",
      savePasswordTitle: "Member created successfully",
      savePasswordOnceNotice: "This password will only be shown once. Please save it now.",
      modalNameLabel: "Name",
      modalEmailLabel: "Email",
      modalPasswordLabel: "Temporary Password",
      modalCloseButton: "Done",
      copyPasswordButton: "Copy password",
      tableEmail: "Email",
      tableRole: "Role",
      tableStatus: "Status",
      tableActions: "Actions",
      removeButton: "Remove",
      statusPendingPasswordChange: "Pending Password Change",
      statusActive: "Active",
      statusDeactivated: "Deactivated",
      emptyState: "No team members yet.",
      usageLabel: "{count} / {limit} team members used",
      usageUnlimited: "{count} team members — unlimited on your plan",
      activityTitle: "Team Activity",
      activitySubtitle: "See what your team has been doing across your leads.",
      activityEmptyState: "No team activity yet.",
      lastActiveLabel: "Last active",
      lastActiveNever: "Never",
      summaryTotalMembers: "Total Members",
      summaryActiveMembers: "Active Members",
      summaryPendingPasswordChange: "Pending Password Change",
      summaryDeactivatedMembers: "Deactivated Members",
    },
    teamMemberDetail: {
      backLink: "Back to Team",
      roleLabel: "Role",
      statusLabel: "Status",
      statsLeadsUpdated: "Products Analyzed",
      statsNotesAdded: "Notes Added",
      statsSalesStatusChanges: "Status Changes",
      statsFollowUpsScheduled: "Reviews Scheduled",
      statsLastLogin: "Last Login",
      statsLastActivity: "Last Activity",
      never: "Never",
      futureReadyTitle: "Product Performance",
      futureReadyNotice: "Performance across products analyzed by this member.",
      statsAssignedLeads: "Products Analyzed",
      statsWonLeads: "Validated",
      statsLostLeads: "Rejected",
      statsFollowUpsDue: "Reviews Due",
      statsHotLeads: "High Opportunity",
      statsNegotiating: "Researching",
      statsConversionRate: "Validation Rate",
      activityTitle: "Recent Activity",
      activityEmptyState: "No activity yet.",
    },
    teamPerformance: {
      navLink: "Research Performance",
      backLink: "Back to Team",
      title: "Team Performance",
      subtitle: "See what your team has analyzed, at a glance.",
      overviewTotalMembers: "Total Members",
      overviewActiveMembers: "Active Members",
      overviewAssignedLeads: "Products Analyzed",
      overviewHotLeads: "High Opportunity",
      overviewNegotiating: "Researching",
      overviewWon: "Validated",
      overviewLost: "Rejected",
      overviewFollowUpsToday: "Today's Reviews",
      overviewFollowUpsOverdue: "Overdue Reviews",
      overviewActiveToday: "Active Today",
      overviewNoActivityToday: "No Activity Today",
      sectionSnapshotTitle: "Today's Snapshot",
      sectionLeaderboardTitle: "Team Leaderboard",
      sectionNeedsAttentionTitle: "Needs Attention",
      topPerformersTitle: "Most Productive This Week",
      topPerformersEmptyState: "No activity yet this week.",
      attentionOverdueTitle: "Overdue Reviews",
      attentionOverdueEmptyState: "No overdue reviews. Nice work.",
      attentionUnassignedHotTitle: "High Opportunity, Not Yet Started",
      attentionUnassignedHotEmptyState: "No unstarted high-opportunity products.",
      attentionNoActivityEmptyState: "Everyone has been active today.",
      viewLeadLink: "View product",
      tableTitle: "Team Performance",
      tableEmptyState: "No team members yet.",
      tableMember: "Member",
      tableAssignedLeads: "Products Analyzed",
      tableHot: "High Opp.",
      tableNegotiating: "Researching",
      tableWon: "Validated",
      tableLost: "Rejected",
      tableFollowUpsDue: "Reviews Due",
      tableNotesAdded: "Notes Added",
      tableStatusChanges: "Product Progress",
      tableLastActivity: "Last Activity",
      tableLastLogin: "Last Login",
      tableConversionRate: "Validation Rate",
      never: "Never",
      timelineTitle: "Activity Timeline",
      timelineEmptyState: "No activity in this range.",
      timelineCountLabel: "activities",
      timelineSystemLabel: "System",
      filterRangeLabel: "Date range",
      filterRangeToday: "Today",
      filterRangeYesterday: "Yesterday",
      filterRangeWeek: "This Week",
      filterRangeMonth: "This Month",
      filterRangeCustom: "Custom Range",
      filterFromLabel: "From",
      filterToLabel: "To",
      filterMemberLabel: "Member",
      filterMemberAll: "All Members",
      filterTypeLabel: "Activity Type",
      filterTypeAll: "All Activity",
      activityTypeLeadAssigned: "Product Watchlisted",
      activityTypeLeadReassigned: "Product Analyzed",
      activityTypeNoteAdded: "Added Note",
      activityTypeSalesStatusChanged: "Changed Status",
      activityTypeLeadWon: "Product Validated",
      activityTypeLeadLost: "Product Rejected",
      activityTypeFollowupScheduled: "Product Created",
    },
    changePassword: {
      title: "Set a new password",
      subtitle: "For security, set your own password before continuing to your workspace.",
      newPasswordLabel: "New password",
      confirmPasswordLabel: "Confirm new password",
      submitButton: "Set password & continue",
      submitButtonLoading: "Saving...",
      formErrorSummary: "Please fix the errors below.",
      genericError: "Something went wrong. Please try again.",
    },
    demoTour: {
      startButton: "Start Product Demo",
      stepWord: "Step",
      ofWord: "of",
      nextButton: "Next",
      previousButton: "Previous",
      skipButton: "Skip Tour",
      finishButton: "Finish",
      playLabel: "Play narration",
      pauseLabel: "Pause narration",
      muteLabel: "Mute narration",
      unmuteLabel: "Unmute narration",
      restartLabel: "Restart narration",
      musicMuteLabel: "Mute background music",
      musicUnmuteLabel: "Unmute background music",
      welcomeTitle: "Welcome to AI Sales Assistant",
      welcomeBody: "Never lose a lead again.",
      welcomeMatrix: [
        "Unified Company & User Infrastructure",
        "Tiered Granular Authorization — USER and ADMIN Privilege Boundaries",
        "Real-Time Lead Lifecycle Inbound Management",
        "Advanced AI Lead Scoring & Semantic Buying Intent Analysis",
        "Step-by-Step AI Recommended Actions Log",
        "Complete Forensic Activity Audit Logs & Internal Team Notes",
        "Omnichannel Automated Routing Alerts — Email, Push, Slack, Webhook, WhatsApp & SMS",
        "Isolated Workspace Member Settings (CRUD)",
        "Secure Tenant API Key Generation for External Syncs",
      ],
      finalTitle: "You're All Set",
      finalBody: "Your sales team is now ready to close more deals with AI.",
      steps: {
        leadInboundCapture: {
          title: "Lead Inbound Capture",
          body: "Every inbound form submission flows into a real-time, zero-second intake pipeline, capturing leads the instant they raise their hand. Manual entry and delayed follow-up are the biggest reasons deals go cold — automatic capture means no lead ever slips through the cracks, saving your team hours of data entry every week and protecting revenue that would otherwise be lost.",
        },
        aiLeadScoring: {
          title: "AI Lead Scoring (Threshold 80)",
          body: "Our semantic qualification engine analyzes every lead against an 80-point hot-lead threshold, surfacing your best opportunities the moment they qualify. Instead of your reps guessing who to call first, scoring tells them exactly where to spend their time — so effort goes toward the leads most likely to close, increasing conversion rates without adding headcount.",
        },
        buyingIntentAnalysis: {
          title: "Buying Intent Analysis",
          body: "Deep evaluation of every message's context and language reveals true buying intent, so your team knows exactly who's ready to talk. Reaching out with the right message at the right moment — instead of a generic follow-up — shortens sales cycles and turns more conversations into signed deals.",
        },
        recommendedActionsLog: {
          title: "AI Recommended Actions",
          body: "Every lead comes with a step-by-step AI recommended action, guiding your reps on exactly what to do to close the deal. New and experienced reps alike follow a proven playbook instead of improvising, cutting ramp-up time and making your whole team perform like your best seller.",
        },
        teamManagement: {
          title: "Multi-Tenant Team Settings",
          body: "Manage your team inside a fully isolated company workspace — invite, update, and remove members with complete tenant separation. Centralized team administration means less time spent on account admin and fewer access mistakes, keeping your data secure as your team grows.",
        },
        omnichannelNotifications: {
          title: "Omnichannel Emergency Broadcast",
          body: "The moment a lead goes hot, alerts broadcast instantly across email, push, Slack, webhook, WhatsApp, and Twilio SMS — all from one omnichannel hub. Instant alerts mean your team responds in minutes instead of hours, and speed-to-lead is one of the strongest predictors of whether a deal closes.",
        },
        auditLogs: {
          title: "Corporate Activity History Logs",
          body: "Every action — plus your team's internal notes — is recorded in a full forensic audit trail, giving you complete visibility into your team's activity history. Full accountability helps you coach reps, resolve disputes, and prove compliance, without spending time piecing together what happened after the fact.",
        },
        apiIntegrations: {
          title: "Secure ApiKey Gateways",
          body: "Generate secure API key gateways to sync leads and data with your favorite external CRM platforms and tools. Connecting your existing stack means no duplicate data entry and no siloed information, so every team works from the same up-to-date picture of the customer.",
        },
        companies: {
          title: "Companies",
          body: "Oversee every tenant workspace on the platform from one place — monitor company growth, user counts, and lead volume across your entire customer base, so you can spot expansion opportunities and support needs at a glance.",
        },
      },
      intro: {
        problem: {
          title: "Are you losing potential customers?",
          subtitle:
            "Most businesses receive leads from forms, emails, social media, and referrals, but many of those opportunities are never followed up.",
          narration: "Every missed follow-up is a lost sale.",
        },
        solution: {
          title: "Meet AI Sales Assistant",
          subtitle:
            "An intelligent CRM that captures, organizes, scores, and tracks your leads automatically.",
          narration:
            "AI Sales Assistant helps your team focus on the leads that are most likely to become customers.",
          capabilities: {
            leadCapture: "Lead Capture",
            aiScoring: "AI Scoring",
            notifications: "Notifications",
            teamCollaboration: "Team Collaboration",
            activityTracking: "Activity Tracking",
          },
        },
        howItWorks: {
          title: "How It Works",
          narration: "The system guides your sales team through every step of the sales process.",
          steps: {
            leadArrives: "Lead arrives",
            aiAnalyzes: "AI analyzes the lead",
            leadScored: "Lead gets a score",
            actionGenerated: "Recommended action is generated",
            teamNotified: "Team is notified",
            appointmentScheduled: "Appointment is scheduled",
            leadConverts: "Lead becomes a customer",
          },
        },
      },
      benefits: {
        title: "Why businesses use AI Sales Assistant",
        narration:
          "Businesses choose AI Sales Assistant to never lose a lead, respond faster, and close more deals.",
        items: [
          "Never lose a lead",
          "Faster follow-ups",
          "Better team collaboration",
          "Prioritize high-value opportunities",
          "Increase conversions",
          "Full activity tracking",
          "Centralize customer information",
        ],
      },
      cta: {
        title: "Ready to close more deals?",
        subtitle:
          "AI Sales Assistant helps businesses turn more leads into customers through automation and intelligent lead management.",
        narration:
          "Ready to close more deals? Start your free trial or talk to our sales team today.",
        startTrial: "Start Free Trial",
        backToHome: "Back to Home",
      },
    },
    watchDemo: {
      closeLabel: "Close",
      playLabel: "Play",
      pauseLabel: "Pause",
      replayLabel: "Replay",
      muteLabel: "Mute",
      unmuteLabel: "Unmute",
      skipIntroLabel: "Skip Intro",
      fullscreenEnterLabel: "Fullscreen",
      fullscreenExitLabel: "Exit Fullscreen",
      speedLabel: "Speed",
      sceneWord: "Scene",
      ofWord: "of",
      stepWord: "Step",
      languageLabel: "Language",
      estimatedTimeLabel: "2 min demo",
      returnHomeLabel: "Return to Homepage",
      musicMuteLabel: "Mute Music",
      musicUnmuteLabel: "Unmute Music",
      musicVolumeLabel: "Music volume",
      ctaFooterHeadline: "Start your Free Trial",
      ctaFooterSubtext: "No Credit Card Required.",
      scenes: {
        problem: {
          title: "Every business loses potential customers.",
          subtitle: "Missed leads = Lost revenue.",
          narration: "Most businesses lose leads because they respond too late or forget to follow up.",
          sources: {
            website: "Website",
            facebook: "Facebook",
            email: "Email",
            whatsapp: "WhatsApp",
            referrals: "Referrals",
          },
          missedLabel: "Missed",
        },
        solution: {
          title: "Meet AI Sales Assistant",
          subtitle: "An intelligent CRM that helps businesses capture, prioritize, and convert more leads.",
          narration:
            "AI Sales Assistant keeps every opportunity organized and helps your team focus on the leads that matter most.",
          features: {
            leadCapture: "Lead Capture",
            aiAnalysis: "AI Analysis",
            leadScoring: "Lead Scoring",
            notifications: "Notifications",
            teamCollaboration: "Team Collaboration",
            activityTracking: "Activity Tracking",
          },
        },
        howItWorks: {
          title: "How It Works",
          narration: "From the first lead to the final sale, AI Sales Assistant helps your team every step of the way.",
          steps: {
            leadCreated: "Lead Created",
            aiAnalysis: "AI Analysis",
            leadScore: "Lead Score",
            recommendedAction: "Recommended Action",
            teamNotification: "Team Notification",
            appointmentScheduled: "Appointment Scheduled",
            customerWon: "Customer Won",
          },
        },
        features: {
          title: "Everything your sales team needs",
          subtitle: "One platform, from first contact to closed deal.",
          narration:
            "From your dashboard to leads, scoring, and notifications — every tool you need to manage the full sales journey lives in one place, saving your team time and helping you close more revenue.",
          items: {
            dashboard: {
              title: "Dashboard",
              blurb:
                "See every lead, score, and next action in one real-time view — so nothing gets missed and nothing gets lost.",
            },
            companies: {
              title: "Companies",
              blurb: "Manage every tenant workspace from one place — spot growth and support needs at a glance.",
            },
            teamMembers: {
              title: "Team Members",
              blurb:
                "Invite, manage, and remove teammates in an isolated workspace — less admin, fewer access mistakes.",
            },
            leads: {
              title: "Leads",
              blurb: "Every inbound lead is captured the instant it arrives — no manual entry, no cold leads.",
            },
            leadScoring: {
              title: "Lead Scoring",
              blurb: "AI ranks leads by an 80-point hot-lead threshold, so reps always call the best opportunity first.",
            },
            intentAnalysis: {
              title: "Intent Analysis",
              blurb: "AI reads the intent behind every message, so your team knows exactly who's ready to buy.",
            },
            recommendedActions: {
              title: "Recommended Actions",
              blurb: "Each lead comes with a next-best action — reps follow a proven playbook instead of guessing.",
            },
            notifications: {
              title: "Notifications",
              blurb:
                "Hot leads trigger instant alerts across email, Slack, WhatsApp, SMS, and more — respond in minutes, not hours.",
            },
            activityLogs: {
              title: "Activity Logs",
              blurb:
                "Every action is logged automatically, giving you full visibility to coach reps and resolve disputes fast.",
            },
            apiIntegrations: {
              title: "API Integrations",
              blurb: "Secure API keys sync leads with the tools you already use — no duplicate data entry.",
            },
            settings: {
              title: "Settings",
              blurb: "Fine-tune notification channels and workspace preferences in a few clicks — configured your way.",
            },
          },
        },
        benefits: {
          title: "Why businesses use AI Sales Assistant",
          narration:
            "Businesses choose AI Sales Assistant to never lose a lead, respond faster, and close more deals.",
          items: [
            "Never lose a lead",
            "Faster follow-ups",
            "Better team collaboration",
            "Prioritize high-value opportunities",
            "Centralize customer information",
            "Increase conversions",
            "Track every activity",
          ],
          comparisonTitle: "Follow-up rate, before and after",
          comparisonWithoutText: "Without AI Sales Assistant: 100 leads → only 20 followed up",
          comparisonWithText: "With AI Sales Assistant: 100 leads → 95 followed up",
        },
        cta: {
          title: "Ready to close more deals?",
          subtitle: "Turn more leads into customers with intelligent lead management.",
          narration: "Ready to close more deals? Start your free trial, book a demo, or talk to our sales team today.",
          startTrial: "Start Free Trial",
          perfectForTitle: "Perfect for:",
          perfectForItems: ["Agencies", "Real Estate", "Consultants", "Small Businesses", "Service Companies"],
        },
      },
    },
    demoSandbox: {
      banner: "You're viewing a live interactive demo — no signup required.",
      bannerCta: "Sign Up Free",
      exitDemo: "Exit Demo",
      mutationToastTitle: "This is a live demo",
      mutationToastDescription: "Sign up free to save changes like this.",
    },
    analyzeProduct: {
      button: "+ Scan Opportunity",
      modalTitle: "Scan a Product Opportunity",
      modalSubtitle: "Just a name and category gets you a score. Add more to sharpen it.",
      nameLabel: "Product Name",
      namePlaceholder: "Wireless Earbuds Pro",
      categoryLabel: "Category",
      categoryOtherOption: "Other",
      categoryOtherPlaceholder: "Enter category",
      optionalSectionLabel: "Optional — sharpens the score",
      supplierCostLabel: "Supplier Cost",
      supplierCostPlaceholder: "8.50",
      sellingPriceLabel: "Selling Price",
      sellingPricePlaceholder: "29.99",
      competitionLevelLabel: "Competition Level",
      estimatedDemandLabel: "Estimated Demand",
      levelOptions: { LOW: "Low", MEDIUM: "Medium", HIGH: "High" },
      cancelButton: "Cancel",
      saveButton: "Scan Opportunity",
      saveButtonLoading: "Scanning...",
      successToastTitle: "Opportunity scanned",
      successToastDescription: "The product now appears in your list.",
      genericError: "Failed to analyze this product. Please try again.",
    },
    integrations: {
      title: "Integrations",
      subtitle: "Connect the tools you already use.",
      comingSoonBadge: "Coming Soon",
      connectButton: "Connect",
      facebookLeadAds: { name: "Facebook Lead Ads", description: "Sync leads captured from your Facebook lead forms." },
      zapier: {
        name: "Zapier",
        description: "Automate workflows with 6000+ apps using Zapier's Webhooks action.",
        viewWebhookLink: "View webhook setup",
      },
      hubspot: { name: "HubSpot", description: "Two-way sync with your HubSpot CRM contacts." },
      salesforce: { name: "Salesforce", description: "Push validated products straight into Salesforce." },
    },
    mobileApp: {
      pageTitle: "AI Product Hunter Mobile",
      pageDescription:
        "Analyze products, get high-opportunity alerts, and stay on top of your research from your Android phone.",
      versionLabel: "Version",
      lastUpdatedLabel: "Last updated",
      requirementsTitle: "Android requirements",
      requirements: [
        "Android 8.0 (Oreo) or higher",
        "Around 40 MB of free storage",
        "An internet connection to sync products",
      ],
      downloadButtonLabel: "Download for Android",
      downloadUnavailableLabel: "Download coming soon",
      qrCaption: "Scan to open this page on your phone",
      installTitle: "Installation instructions",
      installSteps: [
        'Tap "Download for Android" and wait for the file to finish downloading.',
        "Open the downloaded file. If prompted, allow installs from this browser/source in Settings.",
        'Tap "Install" and wait for the app to finish installing.',
        "Open AI Product Hunter and sign in with your existing account.",
      ],
      settingsSectionTitle: "Mobile App",
      settingsSectionSubtitle: "Share the Android app with your team using the QR code or download link below.",
      highOpportunityCallout: "Install the mobile app to receive High Opportunity notifications instantly.",
    },
    productsOnboarding: {
      title: "Analyze your first product",
      subtitle: "Search a product or category to get an opportunity score.",
      analyzeFirst: {
        title: "Analyze a product",
        description: "Enter a product's details to get a score in seconds.",
        cta: "Analyze a Product",
      },
    },
    marketingCenter: {
      pageTitle: "Marketing Center",
      pageSubtitle: "Create campaigns, manage templates, send bulk emails, and monitor your marketing activity.",
      tabs: {
        compose: "Compose",
        history: "History",
        statistics: "Statistics",
      },
      shared: {
        closeLabel: "Close",
        cancelButton: "Cancel",
        saveButton: "Save",
        savingButton: "Saving…",
        languageLabels: { en: "English", es: "Spanish" },
        categoryLabels: {
          GENERAL: "General",
          SALES: "Sales",
          PROMOTION: "Promotion",
          FOLLOW_UP: "Follow-up",
          WELCOME: "Welcome",
          CUSTOM: "Custom",
        },
      },
      overview: {
        sectionTitle: "Overview",
        templatesCreated: "Templates Created",
        emailsSentToday: "Emails Sent Today",
        emailsSentThisMonth: "Emails Sent This Month",
        successful: "Successful",
        failed: "Failed",
        successRate: "Success Rate",
        dailyRemaining: "Daily Remaining",
        unlimited: "Unlimited",
      },
      templateLibrary: {
        sectionTitle: "Quick Outreach Templates",
        newTemplateButton: "New Template",
        searchPlaceholder: "Search templates…",
        allCategoriesOption: "All categories",
        emptyNoTemplates: "No templates yet — create your first one.",
        emptyNoMatches: "No templates match your search.",
      },
      templateCard: {
        editableBadge: "Editable",
        unpinFavoriteLabel: "Unpin favorite",
        pinFavoriteLabel: "Pin as favorite",
        usedLabel: "Used {count}×",
        sentLabel: "Sent {count}",
        lastUsedLabel: "Last used {date}",
        neverLabel: "Never",
        createdByLabel: "Created by {name} · Updated {date}",
        useButton: "Use",
        editLabel: "Edit template",
        duplicateLabel: "Duplicate template",
        deleteLabel: "Delete template",
        deleteConfirm: "Delete this template? This cannot be undone.",
      },
      templateSelector: {
        noTemplates: "No templates yet",
        insertPlaceholder: "Insert from template…",
        searchPlaceholder: "Search…",
        noMatches: "No matches.",
      },
      templateFormModal: {
        editTitle: "Edit Template",
        newTitle: "New Template",
        updatedToast: "Template updated.",
        createdToast: "Template created.",
        nameLabel: "Name",
        namePlaceholder: "Roofing Campaign",
        categoryLabel: "Category",
        languageLabel: "Language",
        subjectLabel: "Subject",
        messageLabel: "Message",
      },
      saveAsTemplateModal: {
        title: "Save as Template",
        subtitle: "Saves the current subject and message as a reusable template.",
        savedToast: "Template saved.",
        nameLabel: "Template Name",
        namePlaceholder: "e.g. Roofing Campaign",
        categoryLabel: "Category",
        languageLabel: "Language",
        saveButton: "Save Template",
      },
      confirmReplaceModal: {
        title: "Replace current content?",
        description:
          "Your email already has a subject or message. Choose whether to keep it or replace it with the new content.",
        keepButton: "Keep current content",
        replaceButton: "Replace content",
      },
      statisticsSection: {
        sectionTitle: "Statistics",
        empty: "No templates yet — create one to start tracking usage.",
        columns: {
          template: "Template",
          timesUsed: "Times Used",
          emailsSent: "Emails Sent",
          successes: "Successes",
          failures: "Failures",
          lastUsed: "Last Used",
          lastModified: "Last Modified",
          createdBy: "Created By",
        },
      },
      emailSenderForm: {
        campaignSectionTitle: "Campaign",
        templatesFieldLabel: "Templates",
        subjectFieldLabel: "Subject",
        subjectPlaceholder: "Did you know AI can increase your sales?",
        copySubjectLabel: "Copy subject",
        languageFieldLabel: "Language",
        messageFieldLabel: "Email Message",
        copyMessageLabel: "Copy message",
        generateWithAiButton: "Generate with AI",
        generatingButton: "Generating…",
        messagePlaceholder: "Write your message here…",
        previewButton: "Preview Email",
        saveAsTemplateButton: "Save as Template",
        recipientsSectionTitle: "Recipients",
        recipientsFieldLabel: "Recipients",
        recipientsPlaceholder: "info@company1.com\ncontact@company2.com\nsales@company3.com",
        recipientsHelperText: "One email per line, or comma separated. Valid emails: {valid} · Invalid emails: {invalid}",
        dailyUsageText: "{count} / {limit} emails sent today.",
        sendButton: "Send Emails",
        sendingButton: "Sending…",
        confirmSendPrompt: "You are about to send {count} emails.\nContinue?",
        successToastTitle: "Emails sent successfully.",
        successToastDescription: "{count} email(s) delivered.",
        partialFailureToastTitle: "Some emails could not be sent.",
        partialFailureToastDescription: "Check the email history.",
        errorToastTitle: "Emails could not be sent.",
        aiUnavailableToastTitle: "AI generation unavailable",
      },
      recentActivity: {
        sectionTitle: "Recent Activity",
        sentLabel: "{count} sent",
        failedLabel: "{count} failed",
        recipientsLabel: "{count} recipient(s)",
      },
      emailHistory: {
        title: "Email History",
        totalCountLabel: "{count} total",
        empty: "No emails sent yet.",
        columns: {
          recipient: "Recipient",
          subject: "Subject",
          status: "Status",
          sent: "Sent",
          delivered: "Delivered",
          opened: "Opened",
          clicked: "Clicked",
          actions: "Actions",
        },
        statusLabels: {
          pending: "Pending",
          sent: "Sent",
          delivered: "Delivered ✅",
          opened: "Opened 👁️",
          clicked: "Clicked 🖱️",
          bounced: "Bounced ⚠️",
          failed: "Failed ❌",
        },
        deleteRecordLabel: "Delete email record",
        pagination: { pageOf: "Page {current} of {total}", previous: "Previous", next: "Next" },
      },
      confirmDeleteEmailModal: {
        title: "Delete this email record?",
        description: "The send history for {recipient} will be permanently removed. This cannot be undone.",
        deleteButton: "Delete",
        deletingButton: "Deleting…",
      },
      previewEmailModal: {
        title: "Preview Email",
        subtitle: "Exactly what each recipient will receive.",
        subjectLabel: "Subject",
        noSubject: "(no subject)",
        noMessage: "(no message)",
      },
      errors: {
        validationError: "Please check the form and try again.",
        noValidRecipients: "Add at least one valid recipient email.",
        dailyLimitReached: "Daily email limit reached. Upgrade your plan to send more emails.",
        sendFailed: "Some emails could not be sent. Check the email history.",
        templateNotFound: "Template not found.",
        aiGenerationUnavailable: "AI generation is coming soon. Please write your message manually for now.",
      },
    },
  },
  es: {
    aiGuide: {
      common: {
        title: "Guía IA",
        collapsedHint: "Aprende cómo funciona esta página",
        explanationLabel: "Cómo Funciona",
        bestPracticeLabel: "Buena Práctica",
        importantLabel: "Importante",
        workflowLabel: "Flujo Recomendado",
      },
      dashboard: {
        explanation:
          "Este es tu centro de control diario. Cada tarjeta y gráfico refleja tu investigación de productos en tiempo real, según los productos que puedes ver.",
        bestPractices: [
          "Empieza cada día revisando las Revisiones de Hoy antes que nada.",
          "Revisa primero los productos de Alta Oportunidad — son los más prometedores.",
          "Consulta la Actividad Reciente para ver qué hizo tu equipo mientras no estabas.",
        ],
        important: [
          "Productos Analizados y Productos por Miembro solo son visibles para Administradores.",
          "Cada número aquí se actualiza al instante — no hay nada que refrescar ni recalcular.",
        ],
        workflow: [
          "Revisar las Revisiones de Hoy",
          "Revisar Productos de Alta Oportunidad",
          "Consultar Actividad Reciente",
          "Actuar sobre lo que esté atrasado",
        ],
      },
      products: {
        explanation:
          "Cada producto recibe una puntuación automática en el momento en que lo analizas, usando el costo, precio, competencia y demanda que proporciones. El Puntaje de Oportunidad es independiente del Pipeline de Evaluación (en qué punto estás para decidir abastecerlo).",
        bestPractices: [
          "Revisa primero los productos de Alta Oportunidad — son los más prometedores.",
          "Mantén el estado del Pipeline de Evaluación actualizado — impulsa las Revisiones de Hoy y el Rendimiento del Equipo.",
          "Completa costo del proveedor, precio de venta, competencia y demanda para obtener el puntaje más confiable.",
        ],
        important: [
          "El Puntaje de Oportunidad y la Recomendación se calculan automáticamente y nunca los modifica el Pipeline de Evaluación.",
          "El Estado de Evaluación (Nuevo → Investigando → Validado/Rechazado/Abasteciendo) es totalmente manual — la puntuación nunca lo cambia por ti.",
        ],
        workflow: [
          "Buscar un Producto",
          "Ingresar Costo, Precio, Competencia, Demanda",
          "Revisar el Puntaje de Oportunidad",
          "Investigar Más",
          "Validar o Rechazar",
          "Abastecer",
        ],
      },
      analytics: {
        explanation:
          "Analytics muestra cómo evoluciona tu embudo de ventas con el tiempo — volumen de clientes potenciales, qué industrias rinden mejor y qué tan rápido responde tu equipo a nuevos clientes.",
        bestPractices: [
          "Usa la Matriz de Dominancia por Industria para ver qué nichos merecen más atención.",
          "Vigila la Velocidad de Respuesta del Agente — una notificación más rápida significa un seguimiento más rápido.",
        ],
        important: [
          "El Pronóstico de Volumen de Clientes muestra acumulación histórica en el tiempo, no una proyección predictiva.",
          "El Valor del Embudo es una aproximación basada en las puntuaciones de los clientes, no en ingresos reales del trato.",
        ],
      },
      billing: {
        explanation:
          "Aquí administras tu suscripción — consulta tu plan actual, tu uso y tu historial de facturación, y sube o baja de plan cuando cambien las necesidades de tu equipo.",
        bestPractices: [
          "Vigila tus barras de uso de clientes potenciales y miembros del equipo — muestran exactamente qué tan cerca estás del límite de tu plan.",
          "Mejora tu plan antes de alcanzar un límite para no interrumpir el trabajo de tu equipo.",
        ],
        important: [
          "Starter limita a 100 clientes potenciales y 5 miembros del equipo; Professional es ilimitado en ambos.",
          "Cambiar entre planes pagos se prorratea automáticamente — solo se te cobra la diferencia.",
          "Tu prueba gratuita incluye todas las funciones y hasta 100 clientes potenciales, sin tarjeta de crédito.",
        ],
        workflow: ["Comparar Planes", "Elegir un Plan", "Completar el Pago", "Administrar o Cambiar de Plan en Cualquier Momento"],
      },
      marketingCenter: {
        explanation:
          "Marketing Center es tu herramienta de campañas de correo — crea plantillas, envía correos masivos a tus clientes potenciales y da seguimiento al rendimiento de entrega.",
        bestPractices: [
          "Guarda tus correos de mejor rendimiento como plantillas para reutilizarlos.",
          "Revisa tu Tasa de Éxito y el número de Fallidos después de cada envío.",
        ],
        important: [
          "Esta página solo envía campañas de correo. Conectar formularios, webhooks y claves API para captar nuevos clientes potenciales se hace en la página de Configuración, en Ingesta de Clientes Potenciales.",
        ],
        workflow: ["Crear una Plantilla", "Enviar una Campaña", "Revisar Estadísticas de Entrega", "Ajustar y Reutilizar"],
      },
      teamMembers: {
        explanation:
          "Agrega colaboradores a tu espacio de trabajo y controla lo que pueden hacer. Los Administradores gestionan todo el equipo y cada cliente potencial; los Miembros solo ven y trabajan los clientes que se les asignan.",
        bestPractices: [
          "Asigna a cada nuevo colaborador su primer cliente potencial de inmediato para que pueda empezar.",
          "Revisa esta página con regularidad para mantener actualizados los roles y accesos.",
        ],
        important: [
          "Las contraseñas temporales se generan automáticamente y se muestran solo una vez.",
          "Si se pierde la contraseña antes del primer inicio de sesión del colaborador, elimínalo y crea uno nuevo — no hay forma de verla o reenviarla.",
          "Los nuevos colaboradores deben establecer su propia contraseña la primera vez que inician sesión.",
          "Solo los Administradores pueden asignar clientes potenciales o agregar y quitar miembros del equipo.",
        ],
        workflow: [
          "Agregar Colaborador (Nombre + Correo)",
          "Compartir la Contraseña Temporal",
          "El Colaborador Inicia Sesión y Establece una Nueva Contraseña",
          "Asignarle su Primer Cliente Potencial",
        ],
      },
      teamPerformance: {
        explanation:
          "Rendimiento del Equipo convierte tu Registro de Actividad en una imagen clara de lo que tu equipo de ventas ha hecho realmente — asignaciones, notas, cambios de estado y resultados — todo en un solo lugar.",
        bestPractices: [
          "Revisa el Rendimiento del Equipo semanalmente para detectar tendencias antes de que se conviertan en problemas.",
          "Usa los filtros de la Línea de Tiempo de Actividad para enfocarte en un vendedor o un tipo de acción.",
        ],
        important: [
          "Cada estadística aquí se calcula en vivo a partir de actividad real — clientes asignados, notas, cambios de estado y seguimientos.",
          "El propósito es mejorar el trabajo en equipo y detectar oportunidades de coaching, no vigilar innecesariamente a los empleados.",
          "Solo los Administradores y el Propietario del espacio de trabajo pueden ver esta página.",
        ],
        workflow: [
          "Revisar las Tarjetas de Resumen",
          "Consultar la Tabla de Rendimiento",
          "Filtrar la Línea de Tiempo de Actividad",
          "Identificar Oportunidades de Coaching",
        ],
      },
      settings: {
        explanation:
          "Configuración es donde ajustas cómo funciona tu espacio de trabajo — alertas de clientes potenciales calientes, claves API para captar clientes reales, integraciones y acceso a la app móvil.",
        bestPractices: [
          "Activa las alertas por Correo y Slack juntas para que ningún cliente caliente pase desapercibido.",
          "Usa la sección de Ingesta de Clientes Potenciales para conectar tu formulario web, webhook o API y empezar a captar clientes reales.",
        ],
        important: [
          "La zona horaria de tu espacio de trabajo controla cuándo un seguimiento cuenta como vencido hoy, cuándo se envían los recordatorios por correo y cómo se agrupan los reportes del panel por día.",
          "Regenerar una URL de webhook invalida la anterior de inmediato.",
        ],
      },
    },
    nav: {
      appName: "AI Product Hunter",
      overview: "Resumen",
      dashboard: "Panel de Control",
      products: "Explorador de Productos",
      myProducts: "Mis Productos",
      analytics: "Analítica de Mercado",
      superAdmin: "Administración de Plataforma",
      marketingCenter: "Centro de Marketing",
      settings: "Configuración",
      signOut: "Cerrar Sesión",
      signIn: "Iniciar Sesión",
      sectionWorkspace: "Escáner de Mercado",
      sectionIntelligence: "Inteligencia",
      sectionTeamManagement: "Equipo",
      sectionCompany: "Espacio de Trabajo",
      sectionPlatformAdmin: "Administración de Plataforma",
      sectionHelp: "Ayuda",
    },
    contactSupport: {
      navLink: "Contactar Soporte",
      modalTitle: "Solicitud de Soporte",
      modalSubtitle: "¿Necesitas Ayuda? Envíanos un mensaje y te responderemos lo antes posible.",
      subjectLabel: "Asunto",
      subjectPlaceholder: "¿En qué necesitas ayuda?",
      messageLabel: "Mensaje",
      messagePlaceholder: "Describe tu problema o pregunta con detalle...",
      cancelButton: "Cancelar",
      submitButton: "Enviar Solicitud",
      submitButtonLoading: "Enviando...",
      successMessage: "Tu solicitud de soporte se ha recibido correctamente. Nuestro equipo la revisará y te responderá lo antes posible.",
      closeButton: "Cerrar",
      errorGeneric: "No pudimos enviar tu solicitud. Inténtalo de nuevo en un momento.",
    },
    common: {
      highOpportunityLabel: "Alta Oportunidad",
      themeLight: "Claro",
      themeDark: "Oscuro",
    },
    settingsPage: {
      pageTitle: "Configuración",
      pageSubtitle: "Controla cómo te enteras de nuevos clientes potenciales, conecta las herramientas que ya usas y gestiona el acceso móvil de tu equipo.",
      notificationsSectionLabel: "Notificaciones",
      apiAccessSectionTitle: "Acceso a la API",
      apiAccessSectionSubtitle: "Genera claves, envía un cliente potencial de prueba y conecta integraciones.",
      title: "Configuración de Notificaciones",
      subtitle: "Elige cómo se alerta a tu equipo cuando un cliente potencial obtiene 80 puntos o más.",
      emailChannelTitle: "Correo Electrónico",
      emailChannelDescription:
        "Las alertas de clientes potenciales calientes siempre se envían al correo del administrador del equipo.",
      slackChannelTitle: "Slack",
      slackChannelDescription: "Publica alertas en un canal de Slack mediante un webhook entrante.",
      webhookChannelTitle: "Webhook",
      webhookChannelDescription: "Envía un payload JSON a tu propio endpoint cuando un cliente potencial se caliente.",
      enabledLabel: "Habilitado",
      webhookUrlLabel: "URL del Webhook",
      webhookUrlPlaceholder: "https://hooks.ejemplo.com/...",
      saveButton: "Guardar Configuración",
      saveButtonLoading: "Guardando...",
      savedMessage: "Configuración guardada.",
    },
    apiKeysSettings: {
      title: "Claves API de Ingesta de Clientes en Vivo",
      subtitle:
        "Genera una clave para enviar clientes potenciales reales a este espacio de trabajo mediante la API. El primer cliente real enviado con una clave elimina automáticamente los 5 clientes de muestra creados para la incorporación.",
      nameLabel: "Nombre de la clave",
      namePlaceholder: "ej. Sitio Web de Producción",
      generateButton: "Generar Nueva Clave",
      generateButtonLoading: "Generando...",
      newKeyRevealTitle: "Copia tu nueva clave API ahora",
      newKeyRevealDescription: "Esta clave se muestra solo una vez. Guárdala de forma segura — no podrás verla de nuevo.",
      copyButton: "Copiar",
      copiedMessage: "¡Copiado!",
      tableName: "Nombre",
      tableKey: "Clave",
      tableCreated: "Creada",
      tableLastUsed: "Último Uso",
      tableStatus: "Estado",
      tableActions: "Acciones",
      revokeButton: "Revocar",
      statusActive: "Activa",
      statusRevoked: "Revocada",
      neverUsed: "Nunca",
      emptyState: "Aún no hay claves API.",
    },
    marketing: {
      header: {
        getStarted: "Comenzar",
        login: "Iniciar Sesión",
      },
      hero: {
        headline: "Descubre Productos Rentables Antes que Todos los Demás",
        subheadline:
          "AI Product Hunter califica cada idea de producto según margen, demanda y competencia — para que sepas qué vale la pena publicar antes de gastar un solo dólar en inventario.",
        primaryCtaGetStarted: "Empezar a Buscar Productos",
        trustMicrocopy: "No se requiere tarjeta de crédito · Cancela cuando quieras",
      },
      demoModal: {
        title: "Mira al Asistente de Ventas IA en Acción",
        closeDemoLabel: "Cerrar Demo",
        muteLabel: "Silenciar narración",
        unmuteLabel: "Activar narración",
        scenes: {
          intake: {
            title: "1. La Fuga de Ingresos Entrantes",
            timerLabel: "Cronómetro de Respuesta",
            manualLabel: "Respuesta Manual",
            aiLabel: "Asistente de Ventas IA",
            leadsLostLabel: "80% de Leads Perdidos",
            capturedLabel: "Capturado en el Segundo Cero",
          },
          qualification: {
            title: "2. Calificación Instantánea de Clientes Potenciales",
            nicheLabel: "Coincidencia de Sector",
            intentLabel: "Intención de Compra",
            confidenceLabel: "Puntuación de Confianza",
            actionLabel: "Acción Recomendada",
          },
          scoring: {
            title: "3. El Disparador de Umbral Crítico",
            thresholdLabel: "Umbral ≥ 80",
            nurtureLabel: "Almacenado para Nutrición por Correo",
            hotLabel: "Difusión de Emergencia Activada",
          },
          broadcast: {
            title: "4. Despacho de Emergencia Omnicanal",
            phoneLabel: "Dispositivo del Vendedor",
            bannerLabel: "Alerta de Lead Caliente",
            smsLabel: "SMS de Twilio",
            whatsappLabel: "API de Meta Cloud",
            slackLabel: "Aviso en Slack",
            sentLabel: "Entregado",
          },
          closing: {
            title: "5. Escalamiento Aislado y Precio Cómodo",
            adminLabel: "Panel CRUD de Admin",
            telemetryLabel: "Telemetría del Super Admin",
            isolationLabel: "Aislamiento de Datos 100% por Empresa",
            ctaLabel: "Desde $99/mes",
          },
        },
      },
      dashboardPreview: {
        title: "Tu Centro de Investigación de Productos",
        subtitle: "Un solo panel para cada producto que estás evaluando — puntajes de oportunidad, señales de mercado y datos de competencia en tiempo real.",
        liveLabel: "En Vivo",
      },
      opportunityScore: {
        title: "Un Puntaje. Cuatro Señales. Cero Suposiciones.",
        subtitle:
          "Cada producto que evalúas recibe un único Puntaje de Oportunidad de 0 a 100, construido a partir de cuatro señales de mercado ponderadas, más una recomendación clara que puedes aplicar de inmediato.",
        signalsTitle: "Qué determina el puntaje",
        signals: [
          { title: "Salud del Margen", description: "Tu precio de venta frente al costo del proveedor — la base de si un producto puede ser realmente rentable." },
          { title: "Nivel de Demanda", description: "Qué tan fuerte es el interés de los compradores en esta categoría ahora mismo." },
          { title: "Nivel de Competencia", description: "Qué tan saturado está el mercado — poca competencia con alta demanda es donde vive la oportunidad." },
          { title: "Posicionamiento de Precio", description: "Dónde se ubica tu precio dentro de la categoría, y si esa franja realmente convierte." },
        ],
        recommendationsTitle: "Qué te dice hacer el puntaje",
        recommendations: [
          { label: "Oportunidad Fuerte", description: "Todas las señales coinciden. Este es el producto que vale la pena mover primero." },
          { label: "Vale la Pena Probar", description: "Fundamentos sólidos con algo de incertidumbre — vale la pena un pedido de prueba pequeño antes de escalar." },
          { label: "Proceder con Cautela", description: "Al menos una señal débil. Investiga más antes de comprometer presupuesto real de inventario." },
          { label: "Alto Riesgo", description: "Los números aún no funcionan — el margen, la demanda o la competencia están en tu contra." },
        ],
      },
      discoveryWorkflow: {
        title: "De la Idea a la Decisión de Inventario en Minutos",
        subtitle: "Un flujo de trabajo simple y repetible para evaluar cualquier producto antes de comprometer presupuesto.",
        steps: [
          { title: "Ingresa una idea de producto", description: "Agrega nombre, categoría, costo de proveedor y precio de venta — sin hojas de cálculo." },
          { title: "La IA califica la oportunidad", description: "Nuestro motor de puntuación pondera al instante margen, demanda, competencia y posicionamiento de precio en un solo puntaje de 0 a 100." },
          { title: "Revisa la recomendación", description: "Obtén un veredicto claro — Oportunidad Fuerte, Vale la Pena Probar, Proceder con Cautela o Alto Riesgo — con el razonamiento detrás." },
          { title: "Agrégalo a tu lista de seguimiento", description: "Guarda los productos prometedores y revísalos a medida que cambian las señales de mercado." },
        ],
      },
      pricing: {
        title: "Precios Simples para Vendedores Serios",
        subtitle: "Comienza gratis, mejora cuando estés listo para seguir más productos.",
        mostPopularLabel: "Más Popular",
        plans: [
          { name: "Starter", price: "$99", priceSuffix: "/mes", description: "Para vendedores que están probando sus primeras ideas de producto.", cta: "Comenzar", featured: false },
          { name: "Professional", price: "$299", priceSuffix: "/mes", description: "Para vendedores que construyen activamente una cartera de productos validados.", cta: "Comenzar", featured: true },
          { name: "Enterprise", price: "Personalizado", priceSuffix: "", description: "Para equipos y agencias que gestionan investigación de productos a gran escala.", cta: "Comenzar", featured: false },
        ],
        features: [
          "Puntuación de Oportunidad Ilimitada",
          "Señales de Mercado en Tiempo Real",
          "Listas de Seguimiento de Productos",
          "Herramientas de Análisis Competitivo",
          "Soporte Prioritario",
        ],
      },
      features: {
        title: "Todo lo que Necesitas para Detectar el Próximo Producto Ganador",
        subtitle: "Cuatro formas en que AI Product Hunter te ayuda a encontrar, validar y adelantarte a la competencia en productos rentables.",
        items: [
          { title: "Puntuación de Oportunidad", description: "Cada producto recibe un puntaje de 0 a 100 basado en salud del margen, fuerza de la demanda, nivel de competencia y posicionamiento de precio — no una corazonada." },
          { title: "Inteligencia de Mercado", description: "Detecta las señales que separan una moda pasajera de una oportunidad real, para que dejes de adivinar y decidas con datos." },
          { title: "Análisis Competitivo", description: "Descubre qué tan saturada está realmente una categoría antes de comprometer dólares de inventario." },
          { title: "Inteligencia de Margen y Precio", description: "Modela el costo del proveedor frente al precio de venta al instante para conocer tu margen real antes de pedir una sola unidad." },
          { title: "Listas de Seguimiento", description: "Sigue productos prometedores a lo largo del tiempo y recibe una notificación en cuanto cambie su puntaje de oportunidad." },
          { title: "Recomendaciones Explicables", description: "Cada puntaje viene con un desglose en lenguaje claro de por qué es una Oportunidad Fuerte, Vale la Pena Probar o Alto Riesgo." },
        ],
      },
      faq: {
        title: "Preguntas Frecuentes",
        subtitle: "Todo lo que necesitas saber antes de tu primera evaluación de producto.",
        items: [
          {
            question: "¿Qué es AI Product Hunter?",
            answer: "AI Product Hunter analiza ideas de producto — margen, demanda, competencia y precio — y las convierte en un único Puntaje de Oportunidad, para que sepas qué vale la pena publicar antes de invertir en inventario.",
          },
          {
            question: "¿Cómo se calcula el Puntaje de Oportunidad?",
            answer: "Combinamos cuatro señales ponderadas — salud del margen, nivel de demanda, nivel de competencia y posicionamiento de precio — en un solo puntaje de 0 a 100, junto con una recomendación de Oportunidad Fuerte, Vale la Pena Probar, Proceder con Cautela o Alto Riesgo.",
          },
          {
            question: "¿Necesito datos de vendedor de Mercado Libre para usar esto?",
            answer: "No — tú proporcionas tu propio costo, precio, categoría y observaciones de mercado, y nuestro motor de puntuación las convierte en un análisis de oportunidad estructurado. La integración con datos de mercado en vivo llega en una fase posterior.",
          },
          {
            question: "¿Puedo seguir varios productos a la vez?",
            answer: "Sí — agrega cualquier producto a una lista de seguimiento y revísalo a medida que cambian las señales de mercado.",
          },
          {
            question: "¿Mis datos de producto son privados?",
            answer: "Sí. Los datos de cada cuenta están completamente aislados, cifrados en tránsito y en reposo, y nunca se comparten ni se venden.",
          },
          {
            question: "¿Qué pasa si un producto obtiene un puntaje bajo?",
            answer: "Un puntaje bajo no es un callejón sin salida — te dice exactamente qué señal (margen, demanda, competencia o precio) está en tu contra, para que ajustes antes de comprometer presupuesto.",
          },
          {
            question: "¿Puedo cancelar cuando quiera?",
            answer: "Sí, todos los planes son mes a mes sin contrato a largo plazo.",
          },
          {
            question: "¿Puedo cambiar mi plan más adelante?",
            answer: "Cuando quieras. Sube, baja o cancela directamente desde la configuración de facturación, sin penalizaciones.",
          },
          {
            question: "¿Puedo usarlo en español e inglés?",
            answer: "Sí — toda la experiencia de investigación de productos y el panel de control soportan inglés, español y francés de forma nativa.",
          },
          {
            question: "¿Qué es SoftUnited AI?",
            answer: "SoftUnited AI es la empresa detrás de AI Product Hunter — creamos herramientas de IA enfocadas para vendedores en línea, comenzando con el descubrimiento de oportunidades de producto.",
          },
        ],
      },
      finalCta: {
        headline: "Deja de Adivinar. Empieza a Puntuar tu Próximo Producto.",
        subheadline: "Únete a AI Product Hunter gratis y obtén un Puntaje de Oportunidad para tu primera idea de producto en menos de dos minutos.",
        ctaButton: "Empezar a Descubrir Productos",
      },
      trustBadges: {
        security: "Seguridad de Nivel Bancario",
        gdpr: "Cumple con GDPR",
        fastResponse: "Puntuación Instantánea",
        aiPowered: "Impulsado por IA",
      },
      footer: {
        tagline: "Investigación de productos e inteligencia de mercado impulsada por IA para vendedores en línea.",
        faqLink: "FAQ",
      },
    },
    form: {
      title: "Asistente de Ventas IA",
      subtitle: "Cuéntanos sobre tu negocio y te responderemos pronto.",
      tryDemoButton: "Probar Demo",
      tryDemoButtonLoading: "Cargando Demo...",
      nameLabel: "Nombre Completo",
      namePlaceholder: "Juan Pérez",
      emailLabel: "Correo Electrónico",
      emailPlaceholder: "juan@empresa.com",
      phoneLabel: "Número de Teléfono",
      phonePlaceholder: "+1 (555) 000-0000",
      nicheLabel: "Industria / Nicho",
      nichePlaceholder: "Selecciona tu industria",
      nicheOptions: {
        clinic: "Clínica",
        realEstate: "Bienes Raíces",
        insurance: "Seguros",
        lawFirm: "Bufete de Abogados",
        autoDealership: "Concesionario de Autos",
      },
      companyNameLabel: "Nombre de la Empresa (opcional)",
      companyNamePlaceholder: "Acme Inc.",
      messageLabel: "Mensaje",
      messagePlaceholder: "Cuéntanos qué estás buscando...",
      submitButton: "Enviar",
      submitButtonLoading: "Enviando...",
    },
    status: {
      pending: "Pendiente",
      qualified: "Calificado",
      appointmentScheduled: "Cita Agendada",
      logAnalyzing: "Analizando intención del cliente...",
      logScored: "Cliente potencial calificado con éxito",
      logSchedulingAttempt: "Solicitando el próximo horario disponible...",
      logAppointmentConfirmed: "Cita confirmada",
      logSyncSuccess: "Registro sincronizado con la base de datos",
      logSyncError: "Error al sincronizar con la base de datos",
      logValidationError: "Por favor revisa los campos enviados",
      logWhatsAppSent: "NotificationAgent: Alerta de WhatsApp de alta prioridad enviada al gerente de ventas... Listo.",
      logPushSent:
        "NotificationAgent: Red de notificaciones push universal activada. Alerta de alta prioridad enviada a dispositivos iOS y Android... Listo.",
    },
    dashboard: {
      title: "Panel de Operaciones",
      subtitle: "Inteligencia de clientes potenciales y agenda en tiempo real",
      telemetryTitle: "Telemetría del Agente",
      idleMessage: "Esperando datos del formulario. Envía un cliente potencial para iniciar el análisis.",
      totalLeads: "Clientes Potenciales Totales",
      qualifiedLeads: "Clientes Potenciales Calificados",
      appointmentsScheduled: "Citas Agendadas",
      averageLeadScore: "Puntaje Promedio",
      recentActivity: "Actividad Reciente",
      noActivity: "Aún no hay actividad",
      calendarWidgetTitle: "Calendario",
      nextAvailableSlot: "Próximo Horario Disponible",
      intentAnalysisTitle: "Análisis de Intención",
      leadScoreLabel: "Puntaje de Oportunidad",
      appointmentConfirmedTitle: "Cita Confirmada",
      riskLevelLabel: "Urgencia de Seguimiento",
      confidenceLabel: "Confianza de la IA",
      riskHigh: "Alta — actuar ahora",
      riskMedium: "Media",
      riskLow: "Baja",
    },
    auth: {
      login: {
        title: "Bienvenido de Nuevo",
        subtitle: "Inicia sesión en tu panel de operaciones.",
        emailLabel: "Correo Electrónico",
        passwordLabel: "Contraseña",
        showPasswordLabel: "Mostrar contraseña",
        hidePasswordLabel: "Ocultar contraseña",
        submitButton: "Iniciar Sesión",
        submitButtonLoading: "Iniciando sesión...",
        forgotPasswordLink: "¿Olvidaste tu contraseña?",
        registerPrompt: "¿No tienes una cuenta?",
        registerLink: "Regístrate",
        invalidCredentials: "Correo electrónico o contraseña inválidos.",
      },
      register: {
        title: "Crea Tu Cuenta",
        subtitle: "Comienza a capturar y calificar clientes potenciales en minutos.",
        nameLabel: "Nombre Completo",
        emailLabel: "Correo Electrónico",
        companyNameLabel: "Nombre de la Empresa",
        passwordLabel: "Contraseña",
        confirmPasswordLabel: "Confirmar Contraseña",
        showPasswordLabel: "Mostrar contraseña",
        hidePasswordLabel: "Ocultar contraseña",
        submitButton: "Crear Cuenta",
        submitButtonLoading: "Creando cuenta...",
        loginPrompt: "¿Ya tienes una cuenta?",
        loginLink: "Iniciar Sesión",
        emailTakenError: "Ya existe una cuenta con este correo electrónico.",
        passwordMismatchError: "Las contraseñas no coinciden.",
        genericError: "Algo salió mal. Por favor intenta de nuevo.",
        formErrorSummary: "Algunos campos necesitan tu atención. Corrige los campos resaltados a continuación.",
        validation: {
          nameRequired: "El nombre completo es obligatorio.",
          emailRequired: "El correo electrónico es obligatorio.",
          emailInvalid: "Por favor ingresa un correo electrónico válido.",
          companyRequired: "El nombre de la empresa es obligatorio.",
          passwordMinLength: "Al menos 8 caracteres",
          passwordUppercase: "Una letra mayúscula",
          passwordLowercase: "Una letra minúscula",
          passwordNumber: "Un número",
          passwordSpecialChar: "Un carácter especial",
          passwordMismatch: "Las contraseñas no coinciden.",
        },
      },
      forgotPassword: {
        title: "Restablece Tu Contraseña",
        subtitle: "Ingresa tu correo y te enviaremos un enlace de restablecimiento.",
        emailLabel: "Correo Electrónico",
        submitButton: "Enviar Enlace",
        submitButtonLoading: "Enviando...",
        successMessage: "Si existe una cuenta con ese correo, se ha enviado un enlace de restablecimiento.",
        backToLoginLink: "Volver a Iniciar Sesión",
      },
      resetPassword: {
        title: "Establece una Nueva Contraseña",
        subtitle: "Elige una nueva contraseña para tu cuenta.",
        passwordLabel: "Nueva Contraseña",
        confirmPasswordLabel: "Confirmar Nueva Contraseña",
        submitButton: "Restablecer Contraseña",
        submitButtonLoading: "Restableciendo...",
        successMessage: "Tu contraseña ha sido restablecida. Ya puedes iniciar sesión.",
        invalidTokenError: "Este enlace de restablecimiento no es válido o ha expirado.",
        backToLoginLink: "Volver a Iniciar Sesión",
      },
      acceptInvite: {
        title: "Únete a tu Equipo",
        subtitle: "Configura tu cuenta para empezar a colaborar en los clientes potenciales.",
        emailLabel: "Correo Electrónico",
        nameLabel: "Nombre Completo",
        passwordLabel: "Contraseña",
        confirmPasswordLabel: "Confirmar Contraseña",
        submitButton: "Unirse al Espacio de Trabajo",
        submitButtonLoading: "Uniéndose...",
        invalidTokenError: "Este enlace de invitación no es válido o ha expirado. Pide a tu administrador que envíe uno nuevo.",
        seatLimitError: "Este espacio de trabajo alcanzó su límite de miembros. Pide a tu administrador que mejore el plan.",
        emailTakenError: "Ya existe una cuenta con este correo electrónico.",
        genericError: "Algo salió mal. Por favor, inténtalo de nuevo.",
        backToLoginLink: "Volver a Iniciar Sesión",
      },
      rateLimitedError: "Demasiados intentos. Espera un minuto e inténtalo de nuevo.",
    },
    products: {
      title: "Productos",
      subtitle: "Busca, filtra y gestiona cada oportunidad de producto que has analizado.",
      searchPlaceholder: "Buscar por nombre o categoría...",
      marketScanner: {
        title: "Escáner de Mercado",
        subtitle: "Escribe una idea de producto y obtén un puntaje de oportunidad al instante.",
        inputPlaceholder: "ej. Colágeno en polvo, manta con peso, trípode para celular...",
        analyzeButton: "Analizar Oportunidad",
        recentHeading: "Oportunidades analizadas recientemente",
        recentSubtitle: "Tu historial de análisis y lista de seguimiento.",
      },
      columns: {
        name: "Nombre",
        category: "Categoría",
        score: "Puntaje",
        recommendation: "Recomendación",
        evaluationStatus: "Estado",
        nextReview: "Próxima Revisión",
        date: "Fecha",
        createdBy: "Analizado Por",
        actions: "Acciones",
      },
      filters: {
        evaluationStatusLabel: "Estado",
        allEvaluationStatuses: "Todos los Estados",
        categoryLabel: "Categoría",
        allCategories: "Todas las Categorías",
      },
      sort: {
        label: "Ordenar por",
        score: "Mejor Puntaje",
        newest: "Más Recientes",
        name: "Nombre",
      },
      card: {
        marginLabel: "Margen",
        demandLabel: "Demanda",
        competitionLabel: "Competencia",
        priceLabel: "Precio",
        analyzedByPrefix: "por",
      },
      priceBandLabels: {
        low: "Precio bajo",
        sweet: "Rango ideal",
        mid: "Rango medio",
        high: "Precio alto",
      },
      emptyTitle: "Aún no hay productos",
      emptyDescription: "Los productos que analices aparecerán aquí.",
      pagination: {
        previous: "Anterior",
        next: "Siguiente",
        pageOf: "Página {current} de {total}",
      },
      member: {
        title: "Mis Productos",
        subtitle: "Los productos que has analizado, todos en un solo lugar.",
        emptyTitle: "Aún no hay productos",
        emptyDescription: "Aún no has analizado ningún producto. Usa el Escáner de Mercado de arriba para comenzar.",
      },
      highOpportunityFilter: {
        label: "Alta Oportunidad",
        priorityLabel: "Productos Prioritarios",
        attentionMessage: "Tienes {count} productos de Alta Oportunidad que merecen atención.",
        emptyTitle: "No hay productos de Alta Oportunidad por ahora",
        emptyDescription: "Los productos con un puntaje de 75 o más aparecerán aquí en cuanto los analices.",
      },
    },
    productDetail: {
      backToProducts: "Volver a Productos",
      productInfoTitle: "Información del Producto",
      inputsTitle: "Tus Datos",
      aiAnalysisTitle: "Análisis de Oportunidad",
      recommendedActionLabel: "Recomendación",
      confidenceLabel: "Confianza",
      notesTitle: "Notas",
      notesEmpty: "Aún no hay notas.",
      notesPlaceholder: "Agrega una nota sobre este producto...",
      addNoteButton: "Agregar Nota",
      timelineTitle: "Cronología",
      timelineEmpty: "Aún no hay actividad registrada.",
      recommendationLabels: {
        STRONG_OPPORTUNITY: "Oportunidad Fuerte",
        WORTH_TESTING: "Vale la Pena Probar",
        PROCEED_WITH_CAUTION: "Proceder con Cautela",
        HIGH_RISK: "Alto Riesgo",
      },
      aiExplanation: {
        strongTitle: "Por qué es una Oportunidad Fuerte",
        worthTestingTitle: "Por qué Vale la Pena Probar",
        cautionTitle: "Por qué Proceder con Cautela",
        riskTitle: "Por qué es de Alto Riesgo",
        factorsTitle: "Factores de Puntuación",
        comboHighlightsTitle: "Combinaciones Destacadas",
        noSignalsDetected: "Aún no hay suficientes datos para detectar señales fuertes — agrega costo, precio, competencia y demanda para un panorama más completo.",
        confidenceLevels: { high: "Alta", medium: "Media", low: "Baja" },
      },
      statusUpdateLabel: "Actualizar estado",
      deleteProductButton: "Eliminar producto",
      deleteProductConfirm: "¿Eliminar este producto? Esta acción no se puede deshacer.",
      createdByLabel: "Analizado Por",
      createdByUnknownBadge: "Desconocido",
    },
    evaluation: {
      cardTitle: "Pipeline de Evaluación",
      evaluationStatusLabel: "Estado",
      nextStepLabel: "Próximo Paso",
      nextStepPlaceholder: "Ej. Pedir una muestra, verificar cantidad mínima del proveedor...",
      reviewAtLabel: "Fecha y Hora de Revisión",
      saveButton: "Guardar",
      saveButtonLoading: "Guardando...",
      evaluationStatusOptions: {
        NEW: "Nuevo",
        RESEARCHING: "Investigando",
        VALIDATED: "Validado",
        SOURCING: "Abasteciendo",
        REJECTED: "Rechazado",
      },
      todaysReviewsTitle: "Revisiones de Hoy",
      todaysReviewsEmpty: "No hay revisiones programadas para hoy.",
    },
    billing: {
      title: "Facturación",
      subtitle: "Administra tu plan de suscripción.",
      errorCheckoutFailed: "Ocurrió un error al iniciar el pago. Inténtalo de nuevo.",
      errorAlreadySubscribed:
        'Ya tienes una suscripción activa. Usa "Administrar Suscripción" abajo para cambiar de plan en lugar de pagar de nuevo.',
      paymentSuccess: "Pago exitoso. Tu suscripción {plan} ya está activa.",
      currentPlanLabel: "Plan actual",
      nextBillingDate: "Próxima fecha de cobro: {date}",
      daysRemaining: "{days} día(s) restante(s)",
      trialDaysRemaining:
        "Te quedan {days} día(s) de tu prueba gratuita — no se requiere tarjeta de crédito. Acceso completo a todas las funciones, hasta 100 clientes potenciales.",
      trialExpired: "Tu prueba gratuita ha terminado. Suscríbete abajo para seguir usando las funciones premium.",
      plansTitle: "Planes",
      plansSubtitleFree: "Elige un plan para desbloquear clientes potenciales reales, notificaciones, acceso de equipo y claves API.",
      plansSubtitlePaid: "Cambia entre Starter y Professional en cualquier momento.",
      choosePlanButton: "Elegir {plan}",
      switchToPlanButton: "Cambiar a {plan}",
      switchingButton: "Cambiando…",
      currentPlanBadge: "Plan actual",
      billingHistoryTitle: "Historial de facturación",
      billingHistoryEmpty: "Aún no hay pagos.",
      billingHistoryColumns: {
        date: "Fecha de Pago",
        amount: "Monto",
        status: "Estado",
        transactionId: "ID de Transacción",
        subscriptionId: "ID de Suscripción",
      },
      manageSubscriptionButton: "Administrar Suscripción",
      manageSubscriptionModal: {
        title: "Administrar Suscripción",
        planLabel: "Plan",
        subscriptionIdLabel: "ID de Suscripción",
        nextBillingDateLabel: "Próxima Fecha de Cobro",
        reactivateButton: "Reactivar Suscripción",
        reactivatingButton: "Reactivando…",
        cancelButton: "Cancelar Suscripción",
        cancelingButton: "Cancelando…",
      },
      simulationToast: {
        simulatedTitle: "Simulado en entorno de pruebas",
        simulatedDescription: "No se pudo contactar a Stripe, así que esto se aplicó solo localmente — no se hicieron cambios reales en Stripe.",
        doneTitle: "Listo",
        errorTitle: "Algo salió mal",
        planChanged: "Plan cambiado.",
        subscriptionCanceled: "Suscripción cancelada.",
        subscriptionReactivated: "Suscripción reactivada.",
      },
      planPicker: {
        dueToday: "a pagar hoy",
        setupFeePlusFirstMonth: "{setupFee} de cuota de instalación + {monthlyPrice} del primer mes",
        thenPerMonth: "Luego {price}/mes",
        perMonth: "/mes",
        usersSuffix: "{count} usuarios",
        unlimitedUsers: "Usuarios ilimitados",
        smsNotifications: "Notificaciones por SMS",
        whatsappNotifications: "Notificaciones por WhatsApp",
        apiAccess: "Acceso a la API",
      },
    },
    dashboardHome: {
      title: "Encuentra Productos Rentables",
      subtitle: "Tu centro de inteligencia de productos — puntajes de oportunidad, señales de mercado y recomendaciones de un vistazo.",
      memberSubtitle: "Tus productos y revisiones, de un vistazo.",
      memberTitle: "Panel de Control",
      todaysSummaryTitle: "Resumen de Hoy",
      followUpsTodayLabel: "Revisiones de Hoy",
      overdueLabel: "Atrasadas",
      totalLeads: "Productos Rastreados",
      hotLeads: "Alta Oportunidad",
      averageLeadScore: "Puntaje Promedio de Oportunidad",
      newLeadsToday: "Nuevos Descubrimientos Hoy",
      assignedLeads: "Productos Analizados",
      unassignedLeads: "Pendientes de Revisión",
      leadsPerMemberTitle: "Cobertura del Equipo",
      leadsPerMemberEmpty: "Aún no hay productos analizados.",
      leadsByDayChartTitle: "Descubrimientos por Día",
      leadsByScoreChartTitle: "Distribución de Puntaje",
      leadsByIndustryChartTitle: "Mapa de Oportunidad por Categoría",
      conversionTrendChartTitle: "Tendencias de Validación",
      recentActivityTitle: "Feed del Mercado",
      recentActivityCountLabel: "actividades",
      recentActivitySystemLabel: "Sistema",
      noActivity: "Aún no hay actividad",
      emptyStateTitle: "Aún no hay productos",
      emptyStateDescription: "Cuando empieces a analizar productos, aparecerán aquí.",
      analyticsSectionTitle: "Analítica",
      quickSearchPlaceholder: "Busca productos para analizar...",
      quickSearchButton: "Buscar",
      exploreButton: "Abrir Explorador de Productos",
      myTasks: {
        title: "Mis Tareas",
        subtitle: "Revisiones atrasadas y próximas.",
        empty: "No tienes tareas pendientes por ahora. Estás al día.",
        statusOverdue: "Atrasada",
        statusToday: "Hoy",
        statusTomorrow: "Mañana",
        statusUpcoming: "Próxima",
      },
      myLeadsPreview: {
        title: "Mis Productos",
        viewAllLink: "Ver todos los productos",
      },
    },
    analyticsPage: {
      title: "Analítica",
      subtitle: "Pronóstico de oportunidades, desempeño por categoría y velocidad de respuesta de alertas.",
      statActivePushDevices: "Dispositivos Push Activos",
      statIosDevices: "Dispositivos iOS",
      statAndroidDevices: "Dispositivos Android",
      statAvgResponseTime: "Tiempo de Respuesta Promedio (seg)",
      leadVolumeForecastTitle: "Pronóstico de Volumen de Productos",
      leadVolumeNewLeadsLabel: "Nuevos Productos",
      leadVolumeCumulativeLabel: "Productos Acumulados",
      industryDominanceMatrixTitle: "Matriz de Oportunidad por Categoría",
      industryDominancePipelineValueLabel: "Valor de Oportunidad",
      agentResponseSpeedTitle: "Métricas de Velocidad de Respuesta de Alertas",
      agentResponseSpeedAverageLabel: "Promedio",
      emptyStateTitle: "Aún no hay datos",
    },
    superAdminPage: {
      title: "Administración de Plataforma",
      subtitle: "Actividad de la plataforma entre inquilinos: volumen de productos, notificaciones y espacios de trabajo en todas las empresas.",
      statTotalCompanies: "Empresas Totales",
      statTotalUsers: "Usuarios Totales",
      statTotalLeads: "Productos Totales",
      statHotLeads: "Alta Oportunidad",
      statNotificationsSent: "Notificaciones Enviadas",
      companyTableTitle: "Empresas",
      companyTableName: "Empresa",
      companyTableUsers: "Usuarios",
      companyTableLeads: "Productos",
      companyTableCreated: "Creada",
      companyTableEmpty: "Aún no hay empresas.",
      activityFeedTitle: "Actividad Global",
      activityFeedEmpty: "Aún no hay actividad registrada.",
    },
    teamSettings: {
      title: "Miembros del Equipo",
      subtitle: "Agrega compañeros y administra su acceso a este espacio de trabajo.",
      nameLabel: "Nombre",
      namePlaceholder: "John Smith",
      emailLabel: "Correo electrónico",
      emailPlaceholder: "compañero@empresa.com",
      roleUser: "Miembro",
      roleAdmin: "Administrador",
      roleOwner: "Propietario",
      createButton: "Agregar Miembro",
      createButtonLoading: "Agregando...",
      savePasswordTitle: "Miembro creado con éxito",
      savePasswordOnceNotice: "Esta contraseña solo se mostrará una vez. Guárdala ahora.",
      modalNameLabel: "Nombre",
      modalEmailLabel: "Correo electrónico",
      modalPasswordLabel: "Contraseña Temporal",
      modalCloseButton: "Listo",
      copyPasswordButton: "Copiar contraseña",
      tableEmail: "Correo Electrónico",
      tableRole: "Rol",
      tableStatus: "Estado",
      tableActions: "Acciones",
      removeButton: "Eliminar",
      statusPendingPasswordChange: "Cambio de Contraseña Pendiente",
      statusActive: "Activo",
      statusDeactivated: "Desactivado",
      emptyState: "Aún no hay miembros del equipo.",
      usageLabel: "{count} / {limit} miembros del equipo usados",
      usageUnlimited: "{count} miembros del equipo — ilimitado en tu plan",
      activityTitle: "Actividad del Equipo",
      activitySubtitle: "Consulta lo que tu equipo ha estado haciendo en tus clientes potenciales.",
      activityEmptyState: "Aún no hay actividad del equipo.",
      lastActiveLabel: "Última actividad",
      lastActiveNever: "Nunca",
      summaryTotalMembers: "Miembros Totales",
      summaryActiveMembers: "Miembros Activos",
      summaryPendingPasswordChange: "Cambio de Contraseña Pendiente",
      summaryDeactivatedMembers: "Miembros Desactivados",
    },
    teamMemberDetail: {
      backLink: "Volver al Equipo",
      roleLabel: "Rol",
      statusLabel: "Estado",
      statsLeadsUpdated: "Productos Analizados",
      statsNotesAdded: "Notas Agregadas",
      statsSalesStatusChanges: "Cambios de Estado",
      statsFollowUpsScheduled: "Revisiones Programadas",
      statsLastLogin: "Último Inicio de Sesión",
      statsLastActivity: "Última Actividad",
      never: "Nunca",
      futureReadyTitle: "Rendimiento de Productos",
      futureReadyNotice: "Rendimiento en los productos analizados por este miembro.",
      statsAssignedLeads: "Productos Analizados",
      statsWonLeads: "Validados",
      statsLostLeads: "Rechazados",
      statsFollowUpsDue: "Revisiones Pendientes",
      statsHotLeads: "Alta Oportunidad",
      statsNegotiating: "Investigando",
      statsConversionRate: "Tasa de Validación",
      activityTitle: "Actividad Reciente",
      activityEmptyState: "Aún no hay actividad.",
    },
    teamPerformance: {
      navLink: "Rendimiento de Investigación",
      backLink: "Volver al Equipo",
      title: "Rendimiento del Equipo",
      subtitle: "Observa de un vistazo lo que ha analizado tu equipo.",
      overviewTotalMembers: "Miembros Totales",
      overviewActiveMembers: "Miembros Activos",
      overviewAssignedLeads: "Productos Analizados",
      overviewHotLeads: "Alta Oportunidad",
      overviewNegotiating: "Investigando",
      overviewWon: "Validados",
      overviewLost: "Rechazados",
      overviewFollowUpsToday: "Revisiones de Hoy",
      overviewFollowUpsOverdue: "Revisiones Atrasadas",
      overviewActiveToday: "Activos Hoy",
      overviewNoActivityToday: "Sin Actividad Hoy",
      sectionSnapshotTitle: "Resumen de Hoy",
      sectionLeaderboardTitle: "Tabla de Líderes del Equipo",
      sectionNeedsAttentionTitle: "Requiere Atención",
      topPerformersTitle: "Más Productivos Esta Semana",
      topPerformersEmptyState: "Aún no hay actividad esta semana.",
      attentionOverdueTitle: "Revisiones Atrasadas",
      attentionOverdueEmptyState: "No hay revisiones atrasadas. Buen trabajo.",
      attentionUnassignedHotTitle: "Alta Oportunidad Sin Iniciar",
      attentionUnassignedHotEmptyState: "No hay productos de alta oportunidad sin iniciar.",
      attentionNoActivityEmptyState: "Todos han estado activos hoy.",
      viewLeadLink: "Ver producto",
      tableTitle: "Rendimiento del Equipo",
      tableEmptyState: "Aún no hay miembros del equipo.",
      tableMember: "Miembro",
      tableAssignedLeads: "Productos Analizados",
      tableHot: "Alta Op.",
      tableNegotiating: "Investigando",
      tableWon: "Validados",
      tableLost: "Rechazados",
      tableFollowUpsDue: "Revisiones Pendientes",
      tableNotesAdded: "Notas Agregadas",
      tableStatusChanges: "Progreso del Producto",
      tableLastActivity: "Última Actividad",
      tableLastLogin: "Último Inicio de Sesión",
      tableConversionRate: "Tasa de Validación",
      never: "Nunca",
      timelineTitle: "Línea de Tiempo de Actividad",
      timelineEmptyState: "No hay actividad en este rango.",
      timelineCountLabel: "actividades",
      timelineSystemLabel: "Sistema",
      filterRangeLabel: "Rango de fechas",
      filterRangeToday: "Hoy",
      filterRangeYesterday: "Ayer",
      filterRangeWeek: "Esta Semana",
      filterRangeMonth: "Este Mes",
      filterRangeCustom: "Rango Personalizado",
      filterFromLabel: "Desde",
      filterToLabel: "Hasta",
      filterMemberLabel: "Miembro",
      filterMemberAll: "Todos los Miembros",
      filterTypeLabel: "Tipo de Actividad",
      filterTypeAll: "Toda la Actividad",
      activityTypeLeadAssigned: "Producto en Lista de Seguimiento",
      activityTypeLeadReassigned: "Producto Analizado",
      activityTypeNoteAdded: "Agregó Nota",
      activityTypeSalesStatusChanged: "Cambió Estado",
      activityTypeLeadWon: "Producto Validado",
      activityTypeLeadLost: "Producto Rechazado",
      activityTypeFollowupScheduled: "Producto Creado",
    },
    changePassword: {
      title: "Establece una nueva contraseña",
      subtitle: "Por seguridad, establece tu propia contraseña antes de continuar a tu espacio de trabajo.",
      newPasswordLabel: "Nueva contraseña",
      confirmPasswordLabel: "Confirmar nueva contraseña",
      submitButton: "Establecer contraseña y continuar",
      submitButtonLoading: "Guardando...",
      formErrorSummary: "Corrige los errores a continuación.",
      genericError: "Algo salió mal. Inténtalo de nuevo.",
    },
    demoTour: {
      startButton: "Iniciar Demo del Producto",
      stepWord: "Paso",
      ofWord: "de",
      nextButton: "Siguiente",
      previousButton: "Anterior",
      skipButton: "Omitir Tour",
      finishButton: "Finalizar",
      playLabel: "Reproducir narración",
      pauseLabel: "Pausar narración",
      muteLabel: "Silenciar narración",
      unmuteLabel: "Activar narración",
      restartLabel: "Reiniciar narración",
      musicMuteLabel: "Silenciar música de fondo",
      musicUnmuteLabel: "Activar música de fondo",
      welcomeTitle: "Bienvenido a AI Sales Assistant",
      welcomeBody: "Nunca vuelvas a perder un cliente potencial.",
      welcomeMatrix: [
        "Infraestructura Unificada de Empresas y Usuarios",
        "Autorización Granular por Niveles — Límites de Privilegios USER y ADMIN",
        "Gestión del Ciclo de Vida de Clientes Potenciales en Tiempo Real",
        "Puntuación de Clientes Potenciales con IA y Análisis Semántico de Intención de Compra",
        "Registro de Acciones Recomendadas por IA Paso a Paso",
        "Registros de Auditoría Forense Completos y Notas Internas del Equipo",
        "Alertas de Enrutamiento Automatizado Omnicanal — Correo, Push, Slack, Webhook, WhatsApp y SMS",
        "Configuración Aislada de Miembros del Espacio de Trabajo (CRUD)",
        "Generación Segura de Claves API del Inquilino para Sincronizaciones Externas",
      ],
      finalTitle: "Todo Listo",
      finalBody: "Tu equipo de ventas ya está listo para cerrar más negocios con IA.",
      steps: {
        leadInboundCapture: {
          title: "Captura de Clientes Potenciales Entrantes",
          body: "Cada formulario enviado fluye hacia una canalización de captura en tiempo real y de cero segundos, registrando al cliente potencial en el instante en que levanta la mano. La entrada manual y el seguimiento tardío son las principales razones por las que se pierden negocios — la captura automática garantiza que ningún cliente potencial se escape, ahorrando horas de trabajo administrativo cada semana y protegiendo ingresos que de otro modo se perderían.",
        },
        aiLeadScoring: {
          title: "Puntuación de Clientes Potenciales con IA (Umbral 80)",
          body: "Nuestro motor de calificación semántica analiza cada cliente potencial frente a un umbral de 80 puntos para destacar tus mejores oportunidades en el momento en que califican. En lugar de que tus representantes adivinen a quién llamar primero, la puntuación les indica exactamente dónde invertir su tiempo — así el esfuerzo se dirige a los clientes potenciales con más probabilidades de cerrar, aumentando las conversiones sin contratar más personal.",
        },
        buyingIntentAnalysis: {
          title: "Análisis de Intención de Compra",
          body: "La evaluación profunda del contexto y el lenguaje de cada mensaje revela la verdadera intención de compra, para que tu equipo sepa exactamente quién está listo para hablar. Contactar con el mensaje correcto en el momento correcto — en lugar de un seguimiento genérico — acorta los ciclos de venta y convierte más conversaciones en contratos firmados.",
        },
        recommendedActionsLog: {
          title: "Acciones Recomendadas por IA",
          body: "Cada cliente potencial incluye una acción recomendada por IA paso a paso, guiando a tus representantes sobre exactamente qué hacer para cerrar el trato. Tanto los representantes nuevos como los experimentados siguen un guion probado en lugar de improvisar, reduciendo el tiempo de adaptación y haciendo que todo tu equipo rinda como tu mejor vendedor.",
        },
        teamManagement: {
          title: "Configuración de Equipo Multiempresa",
          body: "Administra tu equipo dentro de un espacio de trabajo totalmente aislado — invita, actualiza y elimina miembros con completa separación entre empresas. La administración centralizada del equipo significa menos tiempo dedicado a tareas administrativas y menos errores de acceso, manteniendo tus datos seguros a medida que tu equipo crece.",
        },
        omnichannelNotifications: {
          title: "Difusión de Emergencia Omnicanal",
          body: "En el momento en que un cliente potencial se vuelve caliente, las alertas se transmiten al instante por correo, push, Slack, webhook, WhatsApp y SMS de Twilio — todo desde un solo centro omnicanal. Las alertas instantáneas hacen que tu equipo responda en minutos en lugar de horas, y la velocidad de respuesta es uno de los predictores más fuertes de si un negocio se cierra.",
        },
        auditLogs: {
          title: "Registros del Historial de Actividad Corporativa",
          body: "Cada acción — junto con las notas internas de tu equipo — queda registrada en un historial de auditoría forense completo, dándote visibilidad total del historial de actividad de tu equipo. La responsabilidad total te ayuda a capacitar representantes, resolver disputas y demostrar cumplimiento, sin perder tiempo reconstruyendo lo ocurrido después de los hechos.",
        },
        apiIntegrations: {
          title: "Puertas de Enlace Seguras de ApiKey",
          body: "Genera puertas de enlace de claves API seguras para sincronizar clientes potenciales y datos con tus plataformas CRM externas favoritas. Conectar tu stack existente elimina la doble captura de datos y la información aislada, para que todos los equipos trabajen con la misma imagen actualizada del cliente.",
        },
        companies: {
          title: "Empresas",
          body: "Supervisa todos los espacios de trabajo de cada empresa en la plataforma desde un solo lugar — monitorea el crecimiento de las empresas, el número de usuarios y el volumen de clientes potenciales en toda tu base de clientes, para detectar oportunidades de expansión y necesidades de soporte de un vistazo.",
        },
      },
      intro: {
        problem: {
          title: "¿Estás perdiendo clientes potenciales?",
          subtitle:
            "La mayoría de las empresas reciben clientes potenciales de formularios, correos electrónicos, redes sociales y referencias, pero muchas de esas oportunidades nunca reciben seguimiento.",
          narration: "Cada seguimiento perdido es una venta perdida.",
        },
        solution: {
          title: "Conoce AI Sales Assistant",
          subtitle:
            "Un CRM inteligente que captura, organiza, puntúa y da seguimiento a tus clientes potenciales automáticamente.",
          narration:
            "AI Sales Assistant ayuda a tu equipo a enfocarse en los clientes potenciales con más probabilidades de convertirse en clientes.",
          capabilities: {
            leadCapture: "Captura de Clientes Potenciales",
            aiScoring: "Puntuación con IA",
            notifications: "Notificaciones",
            teamCollaboration: "Colaboración en Equipo",
            activityTracking: "Seguimiento de Actividad",
          },
        },
        howItWorks: {
          title: "Cómo Funciona",
          narration: "El sistema guía a tu equipo de ventas a través de cada paso del proceso de ventas.",
          steps: {
            leadArrives: "Llega un cliente potencial",
            aiAnalyzes: "La IA analiza al cliente potencial",
            leadScored: "El cliente potencial recibe una puntuación",
            actionGenerated: "Se genera una acción recomendada",
            teamNotified: "Se notifica al equipo",
            appointmentScheduled: "Se agenda una cita",
            leadConverts: "El cliente potencial se convierte en cliente",
          },
        },
      },
      benefits: {
        title: "Por qué las empresas usan AI Sales Assistant",
        narration:
          "Las empresas eligen AI Sales Assistant para no perder nunca un cliente potencial, responder más rápido y cerrar más negocios.",
        items: [
          "Nunca pierdas un cliente potencial",
          "Seguimientos más rápidos",
          "Mejor colaboración en equipo",
          "Prioriza las oportunidades de alto valor",
          "Aumenta las conversiones",
          "Seguimiento completo de actividad",
          "Centraliza la información de tus clientes",
        ],
      },
      cta: {
        title: "¿Listo para cerrar más negocios?",
        subtitle:
          "AI Sales Assistant ayuda a las empresas a convertir más clientes potenciales en clientes mediante automatización y gestión inteligente de clientes potenciales.",
        narration:
          "¿Listo para cerrar más negocios? Comienza tu prueba gratuita o habla hoy con nuestro equipo de ventas.",
        startTrial: "Iniciar Prueba Gratuita",
        backToHome: "Volver al Inicio",
      },
    },
    watchDemo: {
      closeLabel: "Cerrar",
      playLabel: "Reproducir",
      pauseLabel: "Pausar",
      replayLabel: "Repetir",
      muteLabel: "Silenciar",
      unmuteLabel: "Activar sonido",
      skipIntroLabel: "Omitir Introducción",
      fullscreenEnterLabel: "Pantalla Completa",
      fullscreenExitLabel: "Salir de Pantalla Completa",
      speedLabel: "Velocidad",
      sceneWord: "Escena",
      ofWord: "de",
      stepWord: "Paso",
      languageLabel: "Idioma",
      estimatedTimeLabel: "Demo de 2 min",
      returnHomeLabel: "Volver al Inicio",
      musicMuteLabel: "Silenciar Música",
      musicUnmuteLabel: "Activar Música",
      musicVolumeLabel: "Volumen de la música",
      ctaFooterHeadline: "Comienza tu Prueba Gratuita",
      ctaFooterSubtext: "No se requiere tarjeta de crédito.",
      scenes: {
        problem: {
          title: "Cada empresa pierde clientes potenciales.",
          subtitle: "Clientes perdidos = Ingresos perdidos.",
          narration: "La mayoría de las empresas pierden clientes potenciales porque responden demasiado tarde o se olvidan de dar seguimiento.",
          sources: {
            website: "Sitio Web",
            facebook: "Facebook",
            email: "Correo Electrónico",
            whatsapp: "WhatsApp",
            referrals: "Referencias",
          },
          missedLabel: "Perdido",
        },
        solution: {
          title: "Conoce AI Sales Assistant",
          subtitle: "Un CRM inteligente que ayuda a las empresas a captar, priorizar y convertir más clientes potenciales.",
          narration:
            "AI Sales Assistant mantiene cada oportunidad organizada y ayuda a tu equipo a enfocarse en los clientes potenciales que más importan.",
          features: {
            leadCapture: "Captura de Clientes",
            aiAnalysis: "Análisis con IA",
            leadScoring: "Puntuación de Clientes",
            notifications: "Notificaciones",
            teamCollaboration: "Colaboración en Equipo",
            activityTracking: "Seguimiento de Actividad",
          },
        },
        howItWorks: {
          title: "Cómo Funciona",
          narration: "Desde el primer cliente potencial hasta la venta final, AI Sales Assistant ayuda a tu equipo en cada paso del camino.",
          steps: {
            leadCreated: "Cliente Potencial Creado",
            aiAnalysis: "Análisis con IA",
            leadScore: "Puntuación del Cliente",
            recommendedAction: "Acción Recomendada",
            teamNotification: "Notificación al Equipo",
            appointmentScheduled: "Cita Agendada",
            customerWon: "Cliente Ganado",
          },
        },
        features: {
          title: "Todo lo que tu equipo de ventas necesita",
          subtitle: "Una sola plataforma, desde el primer contacto hasta el cierre del negocio.",
          narration:
            "Desde tu panel de control hasta los clientes potenciales, la puntuación y las notificaciones — cada herramienta que necesitas para gestionar todo el proceso de ventas vive en un solo lugar, ahorrando tiempo a tu equipo y ayudándote a generar más ingresos.",
          items: {
            dashboard: {
              title: "Panel de Control",
              blurb:
                "Ve cada cliente potencial, su puntuación y la próxima acción en una sola vista en tiempo real — para que nada se pierda.",
            },
            companies: {
              title: "Empresas",
              blurb: "Supervisa cada espacio de trabajo desde un solo lugar — detecta oportunidades de crecimiento y soporte de un vistazo.",
            },
            teamMembers: {
              title: "Miembros del Equipo",
              blurb:
                "Invita, gestiona y elimina miembros del equipo en un espacio aislado — menos administración, menos errores de acceso.",
            },
            leads: {
              title: "Clientes Potenciales",
              blurb: "Cada cliente potencial se captura al instante en que llega — sin entrada manual, sin clientes fríos.",
            },
            leadScoring: {
              title: "Puntuación de Clientes",
              blurb: "La IA clasifica a los clientes potenciales con un umbral de 80 puntos, para que los representantes llamen primero a la mejor oportunidad.",
            },
            intentAnalysis: {
              title: "Análisis de Intención",
              blurb: "La IA interpreta la intención detrás de cada mensaje, para que tu equipo sepa quién está listo para comprar.",
            },
            recommendedActions: {
              title: "Acciones Recomendadas",
              blurb: "Cada cliente potencial trae la próxima mejor acción — los representantes siguen un guion probado en lugar de adivinar.",
            },
            notifications: {
              title: "Notificaciones",
              blurb:
                "Los clientes potenciales calientes activan alertas instantáneas por correo, Slack, WhatsApp, SMS y más — responde en minutos, no en horas.",
            },
            activityLogs: {
              title: "Registros de Actividad",
              blurb:
                "Cada acción queda registrada automáticamente, dándote visibilidad total para capacitar al equipo y resolver disputas rápido.",
            },
            apiIntegrations: {
              title: "Integraciones API",
              blurb: "Claves API seguras sincronizan tus clientes potenciales con las herramientas que ya usas — sin doble captura de datos.",
            },
            settings: {
              title: "Configuración",
              blurb: "Ajusta los canales de notificación y las preferencias del espacio de trabajo en unos clics — configurado a tu manera.",
            },
          },
        },
        benefits: {
          title: "Por qué las empresas usan AI Sales Assistant",
          narration:
            "Las empresas eligen AI Sales Assistant para no perder nunca un cliente potencial, responder más rápido y cerrar más negocios.",
          items: [
            "Nunca pierdas un cliente potencial",
            "Seguimientos más rápidos",
            "Mejor colaboración en equipo",
            "Prioriza las oportunidades de alto valor",
            "Centraliza la información de tus clientes",
            "Aumenta las conversiones",
            "Registra cada actividad",
          ],
          comparisonTitle: "Tasa de seguimiento, antes y después",
          comparisonWithoutText: "Sin AI Sales Assistant: 100 clientes potenciales → solo 20 con seguimiento",
          comparisonWithText: "Con AI Sales Assistant: 100 clientes potenciales → 95 con seguimiento",
        },
        cta: {
          title: "¿Listo para cerrar más negocios?",
          subtitle: "Convierte más clientes potenciales en clientes con una gestión inteligente de clientes potenciales.",
          narration: "¿Listo para cerrar más negocios? Inicia tu prueba gratuita, agenda una demo o habla hoy con nuestro equipo de ventas.",
          startTrial: "Iniciar Prueba Gratuita",
          perfectForTitle: "Ideal para:",
          perfectForItems: ["Agencias", "Bienes Raíces", "Consultores", "Pequeñas Empresas", "Empresas de Servicios"],
        },
      },
    },
    demoSandbox: {
      banner: "Estás viendo una demo interactiva en vivo — no se requiere registro.",
      bannerCta: "Regístrate Gratis",
      exitDemo: "Salir de la Demo",
      mutationToastTitle: "Esta es una demo en vivo",
      mutationToastDescription: "Regístrate gratis para guardar cambios como este.",
    },
    analyzeProduct: {
      button: "+ Escanear Oportunidad",
      modalTitle: "Escanea una Oportunidad de Producto",
      modalSubtitle: "Con el nombre y la categoría ya obtienes un puntaje. Agrega más datos para afinarlo.",
      nameLabel: "Nombre del Producto",
      namePlaceholder: "Audífonos Inalámbricos Pro",
      categoryLabel: "Categoría",
      categoryOtherOption: "Otra",
      categoryOtherPlaceholder: "Ingresa la categoría",
      optionalSectionLabel: "Opcional — afina el puntaje",
      supplierCostLabel: "Costo del Proveedor",
      supplierCostPlaceholder: "8.50",
      sellingPriceLabel: "Precio de Venta",
      sellingPricePlaceholder: "29.99",
      competitionLevelLabel: "Nivel de Competencia",
      estimatedDemandLabel: "Demanda Estimada",
      levelOptions: { LOW: "Baja", MEDIUM: "Media", HIGH: "Alta" },
      cancelButton: "Cancelar",
      saveButton: "Escanear Oportunidad",
      saveButtonLoading: "Escaneando...",
      successToastTitle: "Oportunidad escaneada",
      successToastDescription: "El producto ahora aparece en tu lista.",
      genericError: "No se pudo analizar este producto. Intenta de nuevo.",
    },
    integrations: {
      title: "Integraciones",
      subtitle: "Conecta las herramientas que ya usas.",
      comingSoonBadge: "Próximamente",
      connectButton: "Conectar",
      facebookLeadAds: {
        name: "Facebook Lead Ads",
        description: "Sincroniza clientes capturados desde tus formularios de Facebook.",
      },
      zapier: {
        name: "Zapier",
        description: "Automatiza flujos con más de 6000 apps usando la acción Webhooks de Zapier.",
        viewWebhookLink: "Ver configuración de webhook",
      },
      hubspot: { name: "HubSpot", description: "Sincronización bidireccional con tus contactos de HubSpot CRM." },
      salesforce: { name: "Salesforce", description: "Envía productos validados directamente a Salesforce." },
    },
    mobileApp: {
      pageTitle: "AI Product Hunter Móvil",
      pageDescription:
        "Analiza productos, recibe alertas de alta oportunidad y controla tu investigación desde tu teléfono Android.",
      versionLabel: "Versión",
      lastUpdatedLabel: "Última actualización",
      requirementsTitle: "Requisitos de Android",
      requirements: [
        "Android 8.0 (Oreo) o superior",
        "Alrededor de 40 MB de almacenamiento libre",
        "Conexión a internet para sincronizar productos",
      ],
      downloadButtonLabel: "Descargar para Android",
      downloadUnavailableLabel: "Descarga próximamente",
      qrCaption: "Escanea para abrir esta página en tu teléfono",
      installTitle: "Instrucciones de instalación",
      installSteps: [
        'Toca "Descargar para Android" y espera a que termine la descarga.',
        "Abre el archivo descargado. Si se te solicita, permite instalar desde este navegador/origen en Ajustes.",
        'Toca "Instalar" y espera a que termine la instalación.',
        "Abre AI Product Hunter e inicia sesión con tu cuenta existente.",
      ],
      settingsSectionTitle: "Aplicación Móvil",
      settingsSectionSubtitle:
        "Comparte la app de Android con tu equipo usando el código QR o el enlace de descarga a continuación.",
      highOpportunityCallout: "Instala la app móvil para recibir notificaciones de Alta Oportunidad al instante.",
    },
    productsOnboarding: {
      title: "Analiza tu primer producto",
      subtitle: "Busca un producto o categoría para obtener un puntaje de oportunidad.",
      analyzeFirst: {
        title: "Analizar un producto",
        description: "Ingresa los datos de un producto para obtener un puntaje en segundos.",
        cta: "Analizar un Producto",
      },
    },
    marketingCenter: {
      pageTitle: "Centro de Marketing",
      pageSubtitle: "Crea campañas, gestiona plantillas, envía correos masivos y supervisa tu actividad de marketing.",
      tabs: {
        compose: "Redactar",
        history: "Historial",
        statistics: "Estadísticas",
      },
      shared: {
        closeLabel: "Cerrar",
        cancelButton: "Cancelar",
        saveButton: "Guardar",
        savingButton: "Guardando…",
        languageLabels: { en: "Inglés", es: "Español" },
        categoryLabels: {
          GENERAL: "General",
          SALES: "Ventas",
          PROMOTION: "Promoción",
          FOLLOW_UP: "Seguimiento",
          WELCOME: "Bienvenida",
          CUSTOM: "Personalizado",
        },
      },
      overview: {
        sectionTitle: "Resumen",
        templatesCreated: "Plantillas Creadas",
        emailsSentToday: "Correos Enviados Hoy",
        emailsSentThisMonth: "Correos Enviados Este Mes",
        successful: "Exitosos",
        failed: "Fallidos",
        successRate: "Tasa de Éxito",
        dailyRemaining: "Restante Diario",
        unlimited: "Ilimitado",
      },
      templateLibrary: {
        sectionTitle: "Plantillas Rápidas de Contacto",
        newTemplateButton: "Nueva Plantilla",
        searchPlaceholder: "Buscar plantillas…",
        allCategoriesOption: "Todas las categorías",
        emptyNoTemplates: "Aún no hay plantillas — crea la primera.",
        emptyNoMatches: "Ninguna plantilla coincide con tu búsqueda.",
      },
      templateCard: {
        editableBadge: "Editable",
        unpinFavoriteLabel: "Quitar de favoritos",
        pinFavoriteLabel: "Marcar como favorito",
        usedLabel: "Usada {count} veces",
        sentLabel: "Enviados {count}",
        lastUsedLabel: "Último uso {date}",
        neverLabel: "Nunca",
        createdByLabel: "Creada por {name} · Actualizada {date}",
        useButton: "Usar",
        editLabel: "Editar plantilla",
        duplicateLabel: "Duplicar plantilla",
        deleteLabel: "Eliminar plantilla",
        deleteConfirm: "¿Eliminar esta plantilla? Esta acción no se puede deshacer.",
      },
      templateSelector: {
        noTemplates: "Aún no hay plantillas",
        insertPlaceholder: "Insertar desde plantilla…",
        searchPlaceholder: "Buscar…",
        noMatches: "Sin resultados.",
      },
      templateFormModal: {
        editTitle: "Editar Plantilla",
        newTitle: "Nueva Plantilla",
        updatedToast: "Plantilla actualizada.",
        createdToast: "Plantilla creada.",
        nameLabel: "Nombre",
        namePlaceholder: "Campaña de Techado",
        categoryLabel: "Categoría",
        languageLabel: "Idioma",
        subjectLabel: "Asunto",
        messageLabel: "Mensaje",
      },
      saveAsTemplateModal: {
        title: "Guardar como Plantilla",
        subtitle: "Guarda el asunto y mensaje actuales como una plantilla reutilizable.",
        savedToast: "Plantilla guardada.",
        nameLabel: "Nombre de la Plantilla",
        namePlaceholder: "ej. Campaña de Techado",
        categoryLabel: "Categoría",
        languageLabel: "Idioma",
        saveButton: "Guardar Plantilla",
      },
      confirmReplaceModal: {
        title: "¿Reemplazar el contenido actual?",
        description:
          "Tu correo ya tiene un asunto o mensaje. Elige si deseas conservarlo o reemplazarlo con el nuevo contenido.",
        keepButton: "Conservar contenido actual",
        replaceButton: "Reemplazar contenido",
      },
      statisticsSection: {
        sectionTitle: "Estadísticas",
        empty: "Aún no hay plantillas — crea una para empezar a rastrear su uso.",
        columns: {
          template: "Plantilla",
          timesUsed: "Veces Usada",
          emailsSent: "Correos Enviados",
          successes: "Éxitos",
          failures: "Fallos",
          lastUsed: "Último Uso",
          lastModified: "Última Modificación",
          createdBy: "Creada Por",
        },
      },
      emailSenderForm: {
        campaignSectionTitle: "Campaña",
        templatesFieldLabel: "Plantillas",
        subjectFieldLabel: "Asunto",
        subjectPlaceholder: "¿Sabías que la IA puede aumentar tus ventas?",
        copySubjectLabel: "Copiar asunto",
        languageFieldLabel: "Idioma",
        messageFieldLabel: "Mensaje del Correo",
        copyMessageLabel: "Copiar mensaje",
        generateWithAiButton: "Generar con IA",
        generatingButton: "Generando…",
        messagePlaceholder: "Escribe tu mensaje aquí…",
        previewButton: "Vista Previa del Correo",
        saveAsTemplateButton: "Guardar como Plantilla",
        recipientsSectionTitle: "Destinatarios",
        recipientsFieldLabel: "Destinatarios",
        recipientsPlaceholder: "info@empresa1.com\ncontacto@empresa2.com\nventas@empresa3.com",
        recipientsHelperText: "Un correo por línea, o separados por comas. Correos válidos: {valid} · Correos inválidos: {invalid}",
        dailyUsageText: "{count} / {limit} correos enviados hoy.",
        sendButton: "Enviar Correos",
        sendingButton: "Enviando…",
        confirmSendPrompt: "Estás a punto de enviar {count} correos.\n¿Continuar?",
        successToastTitle: "Correos enviados con éxito.",
        successToastDescription: "{count} correo(s) entregado(s).",
        partialFailureToastTitle: "Algunos correos no se pudieron enviar.",
        partialFailureToastDescription: "Revisa el historial de correos.",
        errorToastTitle: "Los correos no se pudieron enviar.",
        aiUnavailableToastTitle: "Generación con IA no disponible",
      },
      recentActivity: {
        sectionTitle: "Actividad Reciente",
        sentLabel: "{count} enviados",
        failedLabel: "{count} fallidos",
        recipientsLabel: "{count} destinatario(s)",
      },
      emailHistory: {
        title: "Historial de Correos",
        totalCountLabel: "{count} en total",
        empty: "Aún no se han enviado correos.",
        columns: {
          recipient: "Destinatario",
          subject: "Asunto",
          status: "Estado",
          sent: "Enviado",
          delivered: "Entregado",
          opened: "Abierto",
          clicked: "Clic",
          actions: "Acciones",
        },
        statusLabels: {
          pending: "Pendiente",
          sent: "Enviado",
          delivered: "Entregado ✅",
          opened: "Abierto 👁️",
          clicked: "Clic 🖱️",
          bounced: "Rebotado ⚠️",
          failed: "Fallido ❌",
        },
        deleteRecordLabel: "Eliminar registro de correo",
        pagination: { pageOf: "Página {current} de {total}", previous: "Anterior", next: "Siguiente" },
      },
      confirmDeleteEmailModal: {
        title: "¿Eliminar este registro de correo?",
        description: "El historial de envío para {recipient} se eliminará permanentemente. Esta acción no se puede deshacer.",
        deleteButton: "Eliminar",
        deletingButton: "Eliminando…",
      },
      previewEmailModal: {
        title: "Vista Previa del Correo",
        subtitle: "Exactamente lo que recibirá cada destinatario.",
        subjectLabel: "Asunto",
        noSubject: "(sin asunto)",
        noMessage: "(sin mensaje)",
      },
      errors: {
        validationError: "Revisa el formulario e inténtalo de nuevo.",
        noValidRecipients: "Agrega al menos un correo de destinatario válido.",
        dailyLimitReached: "Se alcanzó el límite diario de correos. Actualiza tu plan para enviar más correos.",
        sendFailed: "Algunos correos no se pudieron enviar. Revisa el historial de correos.",
        templateNotFound: "Plantilla no encontrada.",
        aiGenerationUnavailable: "La generación con IA estará disponible pronto. Por ahora, escribe tu mensaje manualmente.",
      },
    },
  },
  fr: {
    aiGuide: {
      common: {
        title: "Guide IA",
        collapsedHint: "Découvrez comment fonctionne cette page",
        explanationLabel: "Comment ça Marche",
        bestPracticeLabel: "Bonne Pratique",
        importantLabel: "Important",
        workflowLabel: "Flux Recommandé",
      },
      dashboard: {
        explanation:
          "Ceci est votre centre de contrôle quotidien. Chaque carte et chaque graphique reflète vos recherches de produits en temps réel, selon les produits que vous pouvez voir.",
        bestPractices: [
          "Commencez chaque journée en consultant les Révisions du Jour avant toute chose.",
          "Examinez d'abord les produits à Haute Opportunité — ce sont les plus prometteurs.",
          "Consultez l'Activité Récente pour voir ce que votre équipe a fait en votre absence.",
        ],
        important: [
          "Produits Analysés et Produits par Membre ne sont visibles que par les Administrateurs.",
          "Chaque chiffre ici se met à jour instantanément — rien à actualiser ni à recalculer.",
        ],
        workflow: ["Vérifier les Révisions du Jour", "Examiner les Produits à Haute Opportunité", "Consulter l'Activité Récente", "Agir sur tout retard"],
      },
      products: {
        explanation:
          "Chaque produit reçoit automatiquement un score dès que vous l'analysez, à partir du coût, du prix, de la concurrence et de la demande que vous fournissez. Le Score d'Opportunité est indépendant du Pipeline d'Évaluation (où vous en êtes pour décider de l'approvisionner).",
        bestPractices: [
          "Examinez d'abord les produits à Haute Opportunité — ce sont les plus prometteurs.",
          "Gardez le statut du Pipeline d'Évaluation à jour — il alimente les Révisions du Jour et la Performance de l'Équipe.",
          "Renseignez le coût fournisseur, le prix de vente, la concurrence et la demande pour un score plus fiable.",
        ],
        important: [
          "Le Score d'Opportunité et la Recommandation sont calculés automatiquement et ne sont jamais modifiés par le Pipeline d'Évaluation.",
          "Le Statut d'Évaluation (Nouveau → En Recherche → Validé/Rejeté/Approvisionnement) est entièrement manuel — le score ne le change jamais à votre place.",
        ],
        workflow: [
          "Rechercher un Produit",
          "Saisir Coût, Prix, Concurrence, Demande",
          "Examiner le Score d'Opportunité",
          "Approfondir la Recherche",
          "Valider ou Rejeter",
          "Approvisionner",
        ],
      },
      analytics: {
        explanation:
          "Analytics montre l'évolution de votre pipeline dans le temps — volume de prospects, quelles industries performent le mieux, et la rapidité de réponse de votre équipe aux nouveaux prospects.",
        bestPractices: [
          "Utilisez la Matrice de Dominance par Industrie pour voir quels secteurs méritent plus d'attention.",
          "Surveillez la Vitesse de Réponse de l'Agent — une notification plus rapide signifie un suivi plus rapide.",
        ],
        important: [
          "Les Prévisions de Volume de Prospects montrent une accumulation historique dans le temps, pas une projection prédictive.",
          "La Valeur du Pipeline est une approximation basée sur les notes des prospects, pas sur le revenu réel des transactions.",
        ],
      },
      billing: {
        explanation:
          "C'est ici que vous gérez votre abonnement — consultez votre forfait actuel, votre utilisation et votre historique de facturation, et changez de forfait selon les besoins de votre équipe.",
        bestPractices: [
          "Surveillez vos barres d'utilisation de prospects et de membres d'équipe — elles montrent exactement à quel point vous approchez de la limite de votre forfait.",
          "Passez à un forfait supérieur avant d'atteindre une limite pour ne pas interrompre le travail de votre équipe.",
        ],
        important: [
          "Starter limite à 100 prospects et 5 membres d'équipe ; Professional est illimité sur les deux.",
          "Le changement entre forfaits payants est automatiquement proratisé — vous ne payez que la différence.",
          "Votre essai gratuit inclut toutes les fonctionnalités et jusqu'à 100 prospects, sans carte de crédit.",
        ],
        workflow: ["Comparer les Forfaits", "Choisir un Forfait", "Finaliser le Paiement", "Gérer ou Changer de Forfait à Tout Moment"],
      },
      marketingCenter: {
        explanation:
          "Marketing Center est votre outil de campagnes courriel — créez des modèles, envoyez des courriels groupés à vos prospects et suivez la performance de livraison.",
        bestPractices: [
          "Enregistrez vos courriels les plus performants comme modèles pour les réutiliser.",
          "Vérifiez votre Taux de Réussite et le nombre d'Échecs après chaque envoi.",
        ],
        important: [
          "Cette page ne fait qu'envoyer des campagnes courriel. La connexion des formulaires, webhooks et clés API pour capter de nouveaux prospects se fait dans la page Paramètres, sous Ingestion de Prospects.",
        ],
        workflow: ["Créer un Modèle", "Envoyer une Campagne", "Consulter les Statistiques de Livraison", "Ajuster et Réutiliser"],
      },
      teamMembers: {
        explanation:
          "Ajoutez des collaborateurs à votre espace de travail et contrôlez ce qu'ils peuvent faire. Les Administrateurs gèrent toute l'équipe et chaque prospect ; les Membres ne voient et ne travaillent que les prospects qui leur sont attribués.",
        bestPractices: [
          "Attribuez immédiatement un premier prospect à chaque nouveau collaborateur pour qu'il puisse commencer.",
          "Consultez cette page régulièrement pour garder les rôles et accès à jour.",
        ],
        important: [
          "Les mots de passe temporaires sont générés automatiquement et affichés une seule fois.",
          "Si le mot de passe est perdu avant la première connexion du collaborateur, supprimez-le et créez-en un nouveau — il n'y a aucun moyen de le revoir ou de le renvoyer.",
          "Les nouveaux collaborateurs doivent définir leur propre mot de passe dès leur première connexion.",
          "Seuls les Administrateurs peuvent attribuer des prospects ou ajouter et retirer des membres de l'équipe.",
        ],
        workflow: [
          "Ajouter un Collaborateur (Nom + Courriel)",
          "Partager le Mot de Passe Temporaire",
          "Le Collaborateur se Connecte et Définit un Nouveau Mot de Passe",
          "Lui Attribuer son Premier Prospect",
        ],
      },
      teamPerformance: {
        explanation:
          "Performance de l'Équipe transforme votre Journal d'Activité en une image claire de ce que votre équipe de vente a réellement accompli — attributions, notes, changements de statut et résultats — le tout au même endroit.",
        bestPractices: [
          "Consultez la Performance de l'Équipe chaque semaine pour repérer les tendances avant qu'elles ne deviennent des problèmes.",
          "Utilisez les filtres de la Chronologie d'Activité pour vous concentrer sur un vendeur ou un type d'action.",
        ],
        important: [
          "Chaque statistique ici est calculée en direct à partir de l'activité réelle — prospects attribués, notes, changements de statut et suivis.",
          "L'objectif est d'améliorer le travail d'équipe et de repérer des opportunités de coaching, pas de surveiller inutilement les employés.",
          "Seuls les Administrateurs et le Propriétaire de l'espace de travail peuvent voir cette page.",
        ],
        workflow: [
          "Consulter les Cartes de Résumé",
          "Examiner le Tableau de Performance",
          "Filtrer la Chronologie d'Activité",
          "Identifier des Opportunités de Coaching",
        ],
      },
      settings: {
        explanation:
          "Paramètres est l'endroit où vous configurez le fonctionnement de votre espace de travail — alertes de prospects chauds, clés API pour capter de vrais prospects, intégrations et accès à l'application mobile.",
        bestPractices: [
          "Activez les alertes Courriel et Slack ensemble pour qu'aucun prospect chaud ne passe inaperçu.",
          "Utilisez la section Ingestion de Prospects pour connecter votre formulaire web, webhook ou API et commencer à capter de vrais prospects.",
        ],
        important: [
          "Le fuseau horaire de votre espace de travail détermine quand un suivi est considéré comme dû aujourd'hui, quand les courriels de rappel sont envoyés, et comment les rapports du tableau de bord sont regroupés par jour.",
          "Régénérer une URL de webhook invalide immédiatement l'ancienne.",
        ],
      },
    },
    nav: {
      appName: "AI Product Hunter",
      overview: "Aperçu",
      dashboard: "Tableau de Bord",
      products: "Explorateur de Produits",
      myProducts: "Mes Produits",
      analytics: "Analytique de Marché",
      superAdmin: "Administration de la Plateforme",
      marketingCenter: "Centre Marketing",
      settings: "Paramètres",
      signOut: "Se Déconnecter",
      signIn: "Se Connecter",
      sectionWorkspace: "Scanner de Marché",
      sectionIntelligence: "Intelligence",
      sectionTeamManagement: "Équipe",
      sectionCompany: "Espace de Travail",
      sectionPlatformAdmin: "Administration de la Plateforme",
      sectionHelp: "Aide",
    },
    contactSupport: {
      navLink: "Contacter le Support",
      modalTitle: "Demande de Support",
      modalSubtitle: "Besoin d'Aide ? Envoyez-nous un message et nous vous répondrons dès que possible.",
      subjectLabel: "Objet",
      subjectPlaceholder: "En quoi pouvons-nous vous aider ?",
      messageLabel: "Message",
      messagePlaceholder: "Décrivez votre problème ou question en détail...",
      cancelButton: "Annuler",
      submitButton: "Envoyer la Demande",
      submitButtonLoading: "Envoi en cours...",
      successMessage: "Votre demande de support a été reçue avec succès. Notre équipe l'examinera et vous répondra dès que possible.",
      closeButton: "Fermer",
      errorGeneric: "Nous n'avons pas pu envoyer votre demande. Veuillez réessayer dans un instant.",
    },
    common: {
      highOpportunityLabel: "Haute Opportunité",
      themeLight: "Clair",
      themeDark: "Sombre",
    },
    settingsPage: {
      pageTitle: "Paramètres",
      pageSubtitle: "Choisissez comment être informé des nouveaux prospects, connectez les outils que vous utilisez déjà et gérez l'accès mobile de votre équipe.",
      notificationsSectionLabel: "Notifications",
      apiAccessSectionTitle: "Accès API",
      apiAccessSectionSubtitle: "Générez des clés, envoyez un prospect de test et connectez des intégrations.",
      title: "Paramètres de Notification",
      subtitle: "Choisissez comment votre équipe est alertée lorsqu'un prospect atteint un score de 80 ou plus.",
      emailChannelTitle: "Courriel",
      emailChannelDescription: "Les alertes de prospects chauds sont toujours envoyées au courriel de l'administrateur de l'espace de travail.",
      slackChannelTitle: "Slack",
      slackChannelDescription: "Publiez les alertes de prospects chauds dans un canal Slack via un webhook entrant.",
      webhookChannelTitle: "Webhook",
      webhookChannelDescription: "Envoyez une charge JSON à votre propre point de terminaison lorsqu'un prospect devient chaud.",
      enabledLabel: "Activé",
      webhookUrlLabel: "URL du Webhook",
      webhookUrlPlaceholder: "https://hooks.exemple.com/...",
      saveButton: "Enregistrer les Paramètres",
      saveButtonLoading: "Enregistrement...",
      savedMessage: "Paramètres enregistrés.",
    },
    apiKeysSettings: {
      title: "Clés API d'Ingestion de Prospects en Direct",
      subtitle:
        "Générez une clé pour soumettre de vrais prospects à cet espace de travail via l'API d'ingestion. Le premier prospect réel soumis avec une clé efface automatiquement les 5 prospects d'exemple créés pour l'intégration.",
      nameLabel: "Nom de la clé",
      namePlaceholder: "p. ex. Site Web de Production",
      generateButton: "Générer une Nouvelle Clé",
      generateButtonLoading: "Génération...",
      newKeyRevealTitle: "Copiez votre nouvelle clé API maintenant",
      newKeyRevealDescription: "Cette clé n'est affichée qu'une seule fois. Conservez-la en lieu sûr — vous ne pourrez plus la revoir.",
      copyButton: "Copier",
      copiedMessage: "Copié!",
      tableName: "Nom",
      tableKey: "Clé",
      tableCreated: "Créée",
      tableLastUsed: "Dernière Utilisation",
      tableStatus: "Statut",
      tableActions: "Actions",
      revokeButton: "Révoquer",
      statusActive: "Active",
      statusRevoked: "Révoquée",
      neverUsed: "Jamais",
      emptyState: "Aucune clé API pour le moment.",
    },
    marketing: {
      header: {
        getStarted: "Commencer",
        login: "Se Connecter",
      },
      hero: {
        headline: "Découvrez des Produits Rentables Avant Tout le Monde",
        subheadline:
          "AI Product Hunter évalue chaque idée de produit selon la marge, la demande et la concurrence — pour que vous sachiez ce qui vaut la peine d'être vendu avant de dépenser un seul dollar en inventaire.",
        primaryCtaGetStarted: "Commencer la Recherche",
        trustMicrocopy: "Aucune carte de crédit requise · Annulez à tout moment",
      },
      demoModal: {
        title: "Découvrez l'Assistant de Vente IA en Action",
        closeDemoLabel: "Fermer la Démo",
        muteLabel: "Couper la narration",
        unmuteLabel: "Activer la narration",
        scenes: {
          intake: {
            title: "1. La Fuite de Revenus Entrants",
            timerLabel: "Chronomètre de Réponse",
            manualLabel: "Réponse Manuelle",
            aiLabel: "Assistant de Vente IA",
            leadsLostLabel: "80 % des Prospects Perdus",
            capturedLabel: "Capturé à la Seconde Zéro",
          },
          qualification: {
            title: "2. Qualification Instantanée des Prospects",
            nicheLabel: "Correspondance Sectorielle",
            intentLabel: "Intention d'Achat",
            confidenceLabel: "Score de Confiance",
            actionLabel: "Action Recommandée",
          },
          scoring: {
            title: "3. Le Déclencheur de Seuil Critique",
            thresholdLabel: "Seuil ≥ 80",
            nurtureLabel: "Stocké pour le Lead Nurturing",
            hotLabel: "Diffusion d'Urgence Déclenchée",
          },
          broadcast: {
            title: "4. Diffusion d'Urgence Omnicanal",
            phoneLabel: "Appareil du Représentant",
            bannerLabel: "Alerte Prospect Chaud",
            smsLabel: "SMS Twilio",
            whatsappLabel: "API Meta Cloud",
            slackLabel: "Notification Slack",
            sentLabel: "Livré",
          },
          closing: {
            title: "5. Mise à l'Échelle Isolée et Prix Confortable",
            adminLabel: "Panneau CRUD Admin",
            telemetryLabel: "Télémétrie Super Admin",
            isolationLabel: "Isolation des Données à 100 % par Entreprise",
            ctaLabel: "À partir de 99 $/mois",
          },
        },
      },
      dashboardPreview: {
        title: "Votre Centre de Recherche de Produits",
        subtitle: "Un seul tableau de bord pour chaque produit que vous évaluez — scores d'opportunité, signaux de marché et données concurrentielles en temps réel.",
        liveLabel: "En Direct",
      },
      opportunityScore: {
        title: "Un Score. Quatre Signaux. Zéro Supposition.",
        subtitle:
          "Chaque produit que vous évaluez reçoit un score d'opportunité unique de 0 à 100, construit à partir de quatre signaux de marché pondérés, ainsi qu'une recommandation claire que vous pouvez appliquer immédiatement.",
        signalsTitle: "Ce qui détermine le score",
        signals: [
          { title: "Santé de la Marge", description: "Votre prix de vente par rapport au coût du fournisseur — le fondement de la rentabilité réelle d'un produit." },
          { title: "Niveau de Demande", description: "La force de l'intérêt des acheteurs pour cette catégorie en ce moment." },
          { title: "Niveau de Concurrence", description: "À quel point le marché est déjà saturé — peu de concurrence avec une forte demande, c'est là que se trouve l'opportunité." },
          { title: "Positionnement du Prix", description: "Où se situe votre prix dans la catégorie, et si cette fourchette convertit réellement." },
        ],
        recommendationsTitle: "Ce que le score vous dit de faire",
        recommendations: [
          { label: "Opportunité Forte", description: "Tous les signaux concordent. C'est le produit à privilégier en premier." },
          { label: "Vaut la Peine d'Essayer", description: "Des fondamentaux solides avec un peu d'incertitude — une petite commande test avant de passer à l'échelle." },
          { label: "Procéder avec Prudence", description: "Au moins un signal faible. Approfondissez avant d'engager un vrai budget d'inventaire." },
          { label: "Risque Élevé", description: "Les chiffres ne fonctionnent pas encore — la marge, la demande ou la concurrence jouent contre vous." },
        ],
      },
      discoveryWorkflow: {
        title: "De l'Idée à la Décision d'Inventaire en Quelques Minutes",
        subtitle: "Un flux de travail simple et répétable pour évaluer n'importe quel produit avant d'y engager un budget.",
        steps: [
          { title: "Entrez une idée de produit", description: "Ajoutez un nom de produit, une catégorie, un coût fournisseur et un prix de vente — sans tableur." },
          { title: "L'IA évalue l'opportunité", description: "Notre moteur de scoring pondère instantanément la marge, la demande, la concurrence et le positionnement du prix en un seul score de 0 à 100." },
          { title: "Consultez la recommandation", description: "Obtenez un verdict clair — Opportunité Forte, Vaut la Peine d'Essayer, Procéder avec Prudence ou Risque Élevé — avec le raisonnement derrière." },
          { title: "Suivez-le dans votre liste de surveillance", description: "Ajoutez les produits prometteurs à une liste de surveillance et revisitez-les à mesure que les signaux de marché évoluent." },
        ],
      },
      pricing: {
        title: "Tarification Simple pour Vendeurs Sérieux",
        subtitle: "Commencez gratuitement, évoluez quand vous êtes prêt à suivre plus de produits.",
        mostPopularLabel: "Le Plus Populaire",
        plans: [
          { name: "Starter", price: "99 $", priceSuffix: "/mois", description: "Pour les vendeurs qui testent leurs premières idées de produits.", cta: "Commencer", featured: false },
          { name: "Professional", price: "299 $", priceSuffix: "/mois", description: "Pour les vendeurs qui bâtissent activement un portefeuille de produits validés.", cta: "Commencer", featured: true },
          { name: "Enterprise", price: "Personnalisé", priceSuffix: "", description: "Pour les équipes et agences qui gèrent la recherche de produits à grande échelle.", cta: "Commencer", featured: false },
        ],
        features: [
          "Scoring d'Opportunité Illimité",
          "Signaux de Marché en Temps Réel",
          "Listes de Surveillance de Produits",
          "Outils d'Analyse Concurrentielle",
          "Soutien Prioritaire",
        ],
      },
      features: {
        title: "Tout Ce Qu'il Faut pour Repérer le Prochain Produit Gagnant",
        subtitle: "Quatre façons dont AI Product Hunter vous aide à trouver, valider et devancer la concurrence sur des produits rentables.",
        items: [
          { title: "Scoring d'Opportunité", description: "Chaque produit reçoit un score de 0 à 100 basé sur la santé de la marge, la force de la demande, le niveau de concurrence et le positionnement du prix — pas une intuition." },
          { title: "Intelligence de Marché", description: "Repérez les signaux qui distinguent une mode passagère d'une réelle opportunité, pour arrêter de deviner et décider avec des données." },
          { title: "Analyse Concurrentielle", description: "Découvrez à quel point une catégorie est réellement saturée avant d'y engager des dollars d'inventaire." },
          { title: "Intelligence de Marge et de Prix", description: "Modélisez instantanément le coût fournisseur par rapport au prix de vente pour connaître votre marge réelle avant de commander une seule unité." },
          { title: "Listes de Surveillance", description: "Suivez les produits prometteurs dans le temps et soyez averti dès que leur score d'opportunité change." },
          { title: "Recommandations Explicables", description: "Chaque score s'accompagne d'une explication en langage clair de la raison pour laquelle il s'agit d'une Opportunité Forte, d'un produit à Tester ou d'un Risque Élevé." },
        ],
      },
      faq: {
        title: "Questions Fréquemment Posées",
        subtitle: "Tout ce que vous devez savoir avant votre première évaluation de produit.",
        items: [
          {
            question: "Qu'est-ce qu'AI Product Hunter?",
            answer: "AI Product Hunter analyse les idées de produits — marge, demande, concurrence et prix — et les transforme en un score d'opportunité unique, pour que vous sachiez ce qui vaut la peine d'être vendu avant d'investir dans l'inventaire.",
          },
          {
            question: "Comment le score d'opportunité est-il calculé?",
            answer: "Nous combinons quatre signaux pondérés — santé de la marge, niveau de demande, niveau de concurrence et positionnement du prix — en un seul score de 0 à 100, accompagné d'une recommandation Opportunité Forte, Vaut la Peine d'Essayer, Procéder avec Prudence ou Risque Élevé.",
          },
          {
            question: "Ai-je besoin de données vendeur Mercado Libre pour utiliser ceci?",
            answer: "Non — vous fournissez votre propre coût, prix, catégorie et observations de marché, et notre moteur de scoring les transforme en une analyse d'opportunité structurée. L'intégration de données de marché en direct arrive dans une phase ultérieure.",
          },
          {
            question: "Puis-je suivre plusieurs produits à la fois?",
            answer: "Oui — ajoutez n'importe quel produit à une liste de surveillance et revisitez-le à mesure que les signaux de marché évoluent.",
          },
          {
            question: "Mes données produit sont-elles privées?",
            answer: "Oui. Les données de chaque compte sont entièrement isolées, chiffrées en transit et au repos, et jamais partagées ni vendues.",
          },
          {
            question: "Que se passe-t-il si un produit obtient un score faible?",
            answer: "Un score faible n'est pas une impasse — il vous indique exactement quel signal (marge, demande, concurrence ou prix) joue contre vous, afin que vous puissiez ajuster avant d'engager un budget.",
          },
          {
            question: "Puis-je annuler à tout moment?",
            answer: "Oui, chaque forfait est mensuel, sans contrat à long terme requis.",
          },
          {
            question: "Puis-je changer de forfait plus tard?",
            answer: "À tout moment. Mettez à niveau, rétrogradez ou annulez directement depuis les paramètres de facturation, sans pénalité.",
          },
          {
            question: "Puis-je l'utiliser en français et en anglais?",
            answer: "Oui — toute l'expérience de recherche de produits et le tableau de bord prennent en charge l'anglais, l'espagnol et le français dès le départ.",
          },
          {
            question: "Qu'est-ce que SoftUnited AI?",
            answer: "SoftUnited AI est l'entreprise derrière AI Product Hunter — nous créons des outils d'IA ciblés pour les vendeurs en ligne, en commençant par la découverte d'opportunités de produits.",
          },
        ],
      },
      finalCta: {
        headline: "Arrêtez de Deviner. Commencez à Évaluer Votre Prochain Produit.",
        subheadline: "Rejoignez AI Product Hunter gratuitement et obtenez un score d'opportunité pour votre première idée de produit en moins de deux minutes.",
        ctaButton: "Commencer à Découvrir des Produits",
      },
      trustBadges: {
        security: "Sécurité de Niveau Bancaire",
        gdpr: "Conforme au RGPD",
        fastResponse: "Scoring Instantané",
        aiPowered: "Propulsé par l'IA",
      },
      footer: {
        tagline: "Recherche de produits et intelligence de marché propulsées par l'IA pour les vendeurs en ligne.",
        faqLink: "FAQ",
      },
    },
    form: {
      title: "Assistant de Ventes IA",
      subtitle: "Parlez-nous de votre entreprise et nous vous répondrons rapidement.",
      tryDemoButton: "Essayer la Démo",
      tryDemoButtonLoading: "Chargement de la Démo...",
      nameLabel: "Nom Complet",
      namePlaceholder: "Jean Tremblay",
      emailLabel: "Adresse Courriel",
      emailPlaceholder: "jean@entreprise.com",
      phoneLabel: "Numéro de Téléphone",
      phonePlaceholder: "+1 (514) 555-0123",
      nicheLabel: "Secteur / Créneau",
      nichePlaceholder: "Sélectionnez votre secteur",
      nicheOptions: {
        clinic: "Clinique",
        realEstate: "Immobilier",
        insurance: "Assurance",
        lawFirm: "Cabinet d'Avocats",
        autoDealership: "Concessionnaire Automobile",
      },
      companyNameLabel: "Nom de l'Entreprise (facultatif)",
      companyNamePlaceholder: "Acme Inc.",
      messageLabel: "Message",
      messagePlaceholder: "Dites-nous ce que vous recherchez...",
      submitButton: "Envoyer",
      submitButtonLoading: "Envoi en cours...",
    },
    status: {
      pending: "En Attente",
      qualified: "Qualifié",
      appointmentScheduled: "Rendez-vous Fixé",
      logAnalyzing: "Analyse de l'intention du prospect...",
      logScored: "Prospect évalué avec succès",
      logSchedulingAttempt: "Demande du prochain créneau disponible...",
      logAppointmentConfirmed: "Rendez-vous confirmé",
      logSyncSuccess: "Enregistrement synchronisé avec la base de données",
      logSyncError: "Échec de la synchronisation avec la base de données",
      logValidationError: "Veuillez vérifier les champs soumis",
      logWhatsAppSent: "NotificationAgent : Alerte WhatsApp à haute priorité envoyée au gestionnaire de l'équipe de ventes... Terminé.",
      logPushSent:
        "NotificationAgent : Réseau de notifications push universel déclenché. Alerte à haute priorité envoyée aux appareils iOS et Android... Terminé.",
    },
    dashboard: {
      title: "Tableau de Bord des Opérations",
      subtitle: "Intelligence des prospects et aperçu de la planification en temps réel",
      telemetryTitle: "Télémétrie de l'Agent",
      idleMessage: "En attente de la saisie du formulaire. Soumettez un prospect pour démarrer l'analyse.",
      totalLeads: "Prospects Totaux",
      qualifiedLeads: "Prospects Qualifiés",
      appointmentsScheduled: "Rendez-vous Fixés",
      averageLeadScore: "Score Moyen des Prospects",
      recentActivity: "Activité Récente",
      noActivity: "Aucune activité pour le moment",
      calendarWidgetTitle: "Calendrier",
      nextAvailableSlot: "Prochain Créneau Disponible",
      intentAnalysisTitle: "Analyse de l'Intention",
      leadScoreLabel: "Score d'Opportunité",
      appointmentConfirmedTitle: "Rendez-vous Confirmé",
      riskLevelLabel: "Urgence de Suivi",
      confidenceLabel: "Confiance de l'IA",
      riskHigh: "Élevée — agir maintenant",
      riskMedium: "Moyenne",
      riskLow: "Faible",
    },
    auth: {
      login: {
        title: "Content de Vous Revoir",
        subtitle: "Connectez-vous à votre tableau de bord des opérations.",
        emailLabel: "Adresse Courriel",
        passwordLabel: "Mot de Passe",
        showPasswordLabel: "Afficher le mot de passe",
        hidePasswordLabel: "Masquer le mot de passe",
        submitButton: "Se Connecter",
        submitButtonLoading: "Connexion...",
        forgotPasswordLink: "Mot de passe oublié?",
        registerPrompt: "Vous n'avez pas de compte?",
        registerLink: "S'inscrire",
        invalidCredentials: "Courriel ou mot de passe invalide.",
      },
      register: {
        title: "Créez Votre Compte",
        subtitle: "Commencez à capturer et à qualifier des prospects en quelques minutes.",
        nameLabel: "Nom Complet",
        emailLabel: "Adresse Courriel",
        companyNameLabel: "Nom de l'Entreprise",
        passwordLabel: "Mot de Passe",
        confirmPasswordLabel: "Confirmer le Mot de Passe",
        showPasswordLabel: "Afficher le mot de passe",
        hidePasswordLabel: "Masquer le mot de passe",
        submitButton: "Créer un Compte",
        submitButtonLoading: "Création du compte...",
        loginPrompt: "Vous avez déjà un compte?",
        loginLink: "Se Connecter",
        emailTakenError: "Un compte avec ce courriel existe déjà.",
        passwordMismatchError: "Les mots de passe ne correspondent pas.",
        genericError: "Une erreur s'est produite. Veuillez réessayer.",
        formErrorSummary: "Certains champs nécessitent votre attention. Veuillez corriger les champs en surbrillance ci-dessous.",
        validation: {
          nameRequired: "Le nom complet est requis.",
          emailRequired: "L'adresse courriel est requise.",
          emailInvalid: "Veuillez saisir une adresse courriel valide.",
          companyRequired: "Le nom de l'entreprise est requis.",
          passwordMinLength: "Au moins 8 caractères",
          passwordUppercase: "Une lettre majuscule",
          passwordLowercase: "Une lettre minuscule",
          passwordNumber: "Un chiffre",
          passwordSpecialChar: "Un caractère spécial",
          passwordMismatch: "Les mots de passe ne correspondent pas.",
        },
      },
      forgotPassword: {
        title: "Réinitialisez Votre Mot de Passe",
        subtitle: "Entrez votre courriel et nous vous enverrons un lien de réinitialisation.",
        emailLabel: "Adresse Courriel",
        submitButton: "Envoyer le Lien",
        submitButtonLoading: "Envoi en cours...",
        successMessage: "Si un compte existe pour ce courriel, un lien de réinitialisation a été envoyé.",
        backToLoginLink: "Retour à la Connexion",
      },
      resetPassword: {
        title: "Définir un Nouveau Mot de Passe",
        subtitle: "Choisissez un nouveau mot de passe pour votre compte.",
        passwordLabel: "Nouveau Mot de Passe",
        confirmPasswordLabel: "Confirmer le Nouveau Mot de Passe",
        submitButton: "Réinitialiser le Mot de Passe",
        submitButtonLoading: "Réinitialisation...",
        successMessage: "Votre mot de passe a été réinitialisé. Vous pouvez maintenant vous connecter.",
        invalidTokenError: "Ce lien de réinitialisation est invalide ou a expiré.",
        backToLoginLink: "Retour à la Connexion",
      },
      acceptInvite: {
        title: "Rejoignez Votre Équipe",
        subtitle: "Configurez votre compte pour commencer à collaborer sur les prospects.",
        emailLabel: "Adresse E-mail",
        nameLabel: "Nom Complet",
        passwordLabel: "Mot de Passe",
        confirmPasswordLabel: "Confirmer le Mot de Passe",
        submitButton: "Rejoindre l'Espace de Travail",
        submitButtonLoading: "Connexion en cours...",
        invalidTokenError: "Ce lien d'invitation est invalide ou a expiré. Demandez à votre administrateur d'en envoyer un nouveau.",
        seatLimitError: "Cet espace de travail a atteint sa limite de membres. Demandez à votre administrateur de mettre à niveau le forfait.",
        emailTakenError: "Un compte avec cette adresse e-mail existe déjà.",
        genericError: "Une erreur s'est produite. Veuillez réessayer.",
        backToLoginLink: "Retour à la Connexion",
      },
      rateLimitedError: "Trop de tentatives. Veuillez patienter une minute puis réessayer.",
    },
    products: {
      title: "Produits",
      subtitle: "Recherchez, filtrez et gérez chaque opportunité de produit analysée.",
      searchPlaceholder: "Rechercher par nom ou catégorie...",
      marketScanner: {
        title: "Scanner de Marché",
        subtitle: "Saisissez une idée de produit et obtenez un score d'opportunité instantané.",
        inputPlaceholder: "ex. Collagène en poudre, couverture lestée, trépied pour téléphone...",
        analyzeButton: "Analyser l'Opportunité",
        recentHeading: "Opportunités analysées récemment",
        recentSubtitle: "Votre historique d'analyse et liste de suivi.",
      },
      columns: {
        name: "Nom",
        category: "Catégorie",
        score: "Score",
        recommendation: "Recommandation",
        evaluationStatus: "Statut",
        nextReview: "Prochaine Révision",
        date: "Date",
        createdBy: "Analysé Par",
        actions: "Actions",
      },
      filters: {
        evaluationStatusLabel: "Statut",
        allEvaluationStatuses: "Tous les Statuts",
        categoryLabel: "Catégorie",
        allCategories: "Toutes les Catégories",
      },
      sort: {
        label: "Trier par",
        score: "Meilleur Score",
        newest: "Plus Récents",
        name: "Nom",
      },
      card: {
        marginLabel: "Marge",
        demandLabel: "Demande",
        competitionLabel: "Concurrence",
        priceLabel: "Prix",
        analyzedByPrefix: "par",
      },
      priceBandLabels: {
        low: "Prix bas",
        sweet: "Zone idéale",
        mid: "Gamme moyenne",
        high: "Prix élevé",
      },
      emptyTitle: "Aucun produit pour le moment",
      emptyDescription: "Les produits que vous analysez apparaîtront ici.",
      pagination: {
        previous: "Précédent",
        next: "Suivant",
        pageOf: "Page {current} sur {total}",
      },
      member: {
        title: "Mes Produits",
        subtitle: "Les produits que vous avez analysés, tous au même endroit.",
        emptyTitle: "Aucun produit pour le moment",
        emptyDescription: "Vous n'avez pas encore analysé de produit. Utilisez le Scanner de Marché ci-dessus pour commencer.",
      },
      highOpportunityFilter: {
        label: "Haute Opportunité",
        priorityLabel: "Produits Prioritaires",
        attentionMessage: "Vous avez {count} produits à Haute Opportunité méritant votre attention.",
        emptyTitle: "Aucun produit à Haute Opportunité pour le moment",
        emptyDescription: "Les produits avec un score de 75 ou plus apparaîtront ici dès que vous les analyserez.",
      },
    },
    productDetail: {
      backToProducts: "Retour aux Produits",
      productInfoTitle: "Informations sur le Produit",
      inputsTitle: "Vos Données",
      aiAnalysisTitle: "Analyse d'Opportunité",
      recommendedActionLabel: "Recommandation",
      confidenceLabel: "Confiance",
      notesTitle: "Notes",
      notesEmpty: "Aucune note pour le moment.",
      notesPlaceholder: "Ajouter une note sur ce produit...",
      addNoteButton: "Ajouter une Note",
      timelineTitle: "Chronologie",
      timelineEmpty: "Aucune activité enregistrée pour le moment.",
      recommendationLabels: {
        STRONG_OPPORTUNITY: "Forte Opportunité",
        WORTH_TESTING: "Vaut la Peine d'Essayer",
        PROCEED_WITH_CAUTION: "Procéder avec Prudence",
        HIGH_RISK: "Risque Élevé",
      },
      aiExplanation: {
        strongTitle: "Pourquoi c'est une Forte Opportunité",
        worthTestingTitle: "Pourquoi ça Vaut la Peine d'Essayer",
        cautionTitle: "Pourquoi Procéder avec Prudence",
        riskTitle: "Pourquoi le Risque est Élevé",
        factorsTitle: "Facteurs de Score",
        comboHighlightsTitle: "Combinaisons Notables",
        noSignalsDetected: "Pas encore assez de données pour détecter des signaux forts — ajoutez le coût, le prix, la concurrence et la demande pour une image plus complète.",
        confidenceLevels: { high: "Élevée", medium: "Moyenne", low: "Faible" },
      },
      statusUpdateLabel: "Mettre à jour le statut",
      deleteProductButton: "Supprimer le produit",
      deleteProductConfirm: "Supprimer ce produit? Cette action est irréversible.",
      createdByLabel: "Analysé Par",
      createdByUnknownBadge: "Inconnu",
    },
    evaluation: {
      cardTitle: "Pipeline d'Évaluation",
      evaluationStatusLabel: "Statut",
      nextStepLabel: "Prochaine Étape",
      nextStepPlaceholder: "Ex. Commander un échantillon, vérifier la quantité minimale du fournisseur...",
      reviewAtLabel: "Date et Heure de Révision",
      saveButton: "Enregistrer",
      saveButtonLoading: "Enregistrement...",
      evaluationStatusOptions: {
        NEW: "Nouveau",
        RESEARCHING: "En Recherche",
        VALIDATED: "Validé",
        SOURCING: "Approvisionnement",
        REJECTED: "Rejeté",
      },
      todaysReviewsTitle: "Révisions du Jour",
      todaysReviewsEmpty: "Aucune révision prévue aujourd'hui.",
    },
    billing: {
      title: "Facturation",
      subtitle: "Gérez votre abonnement.",
      errorCheckoutFailed: "Une erreur s'est produite lors du paiement. Veuillez réessayer.",
      errorAlreadySubscribed:
        "Vous avez déjà un abonnement actif. Utilisez « Gérer l'abonnement » ci-dessous pour changer de plan au lieu de payer à nouveau.",
      paymentSuccess: "Paiement réussi. Votre abonnement {plan} est maintenant actif.",
      currentPlanLabel: "Plan actuel",
      nextBillingDate: "Prochaine date de facturation : {date}",
      daysRemaining: "{days} jour(s) restant(s)",
      trialDaysRemaining:
        "Il vous reste {days} jour(s) d'essai gratuit — aucune carte de crédit requise. Accès complet à toutes les fonctionnalités, jusqu'à 100 prospects.",
      trialExpired: "Votre essai gratuit est terminé. Abonnez-vous ci-dessous pour continuer à utiliser les fonctionnalités premium.",
      plansTitle: "Plans",
      plansSubtitleFree: "Choisissez un plan pour débloquer de vrais prospects, les notifications, l'accès d'équipe et les clés API.",
      plansSubtitlePaid: "Passez de Starter à Professional à tout moment.",
      choosePlanButton: "Choisir {plan}",
      switchToPlanButton: "Passer à {plan}",
      switchingButton: "Changement…",
      currentPlanBadge: "Plan actuel",
      billingHistoryTitle: "Historique de facturation",
      billingHistoryEmpty: "Aucun paiement pour le moment.",
      billingHistoryColumns: {
        date: "Date de Paiement",
        amount: "Montant",
        status: "Statut",
        transactionId: "ID de Transaction",
        subscriptionId: "ID d'Abonnement",
      },
      manageSubscriptionButton: "Gérer l'Abonnement",
      manageSubscriptionModal: {
        title: "Gérer l'Abonnement",
        planLabel: "Plan",
        subscriptionIdLabel: "ID d'Abonnement",
        nextBillingDateLabel: "Prochaine Date de Facturation",
        reactivateButton: "Réactiver l'Abonnement",
        reactivatingButton: "Réactivation…",
        cancelButton: "Annuler l'Abonnement",
        cancelingButton: "Annulation…",
      },
      simulationToast: {
        simulatedTitle: "Simulé en bac à sable",
        simulatedDescription: "Stripe était injoignable, donc ceci a été appliqué localement uniquement — aucun changement réel n'a été effectué sur Stripe.",
        doneTitle: "Terminé",
        errorTitle: "Une erreur s'est produite",
        planChanged: "Plan changé.",
        subscriptionCanceled: "Abonnement annulé.",
        subscriptionReactivated: "Abonnement réactivé.",
      },
      planPicker: {
        dueToday: "dû aujourd'hui",
        setupFeePlusFirstMonth: "{setupFee} de frais d'installation + {monthlyPrice} pour le premier mois",
        thenPerMonth: "Puis {price}/mois",
        perMonth: "/mois",
        usersSuffix: "{count} utilisateurs",
        unlimitedUsers: "Utilisateurs illimités",
        smsNotifications: "Notifications SMS",
        whatsappNotifications: "Notifications WhatsApp",
        apiAccess: "Accès API",
      },
    },
    dashboardHome: {
      title: "Trouvez des Produits Rentables",
      subtitle: "Votre centre d'intelligence produit — scores d'opportunité, signaux de marché et recommandations en un coup d'œil.",
      memberSubtitle: "Vos produits et révisions, en un coup d'œil.",
      memberTitle: "Tableau de Bord",
      todaysSummaryTitle: "Résumé du Jour",
      followUpsTodayLabel: "Révisions Aujourd'hui",
      overdueLabel: "En Retard",
      totalLeads: "Produits Suivis",
      hotLeads: "Haute Opportunité",
      averageLeadScore: "Score d'Opportunité Moyen",
      newLeadsToday: "Nouvelles Découvertes Aujourd'hui",
      assignedLeads: "Produits Analysés",
      unassignedLeads: "En Attente de Révision",
      leadsPerMemberTitle: "Couverture de l'Équipe",
      leadsPerMemberEmpty: "Aucun produit analysé pour le moment.",
      leadsByDayChartTitle: "Découvertes par Jour",
      leadsByScoreChartTitle: "Répartition des Scores",
      leadsByIndustryChartTitle: "Carte d'Opportunité par Catégorie",
      conversionTrendChartTitle: "Tendances de Validation",
      recentActivityTitle: "Flux du Marché",
      recentActivityCountLabel: "activités",
      recentActivitySystemLabel: "Système",
      noActivity: "Aucune activité pour le moment",
      emptyStateTitle: "Aucun produit pour le moment",
      emptyStateDescription: "Dès que vous commencerez à analyser des produits, ils apparaîtront ici.",
      analyticsSectionTitle: "Analytique",
      quickSearchPlaceholder: "Rechercher des produits à analyser...",
      quickSearchButton: "Rechercher",
      exploreButton: "Ouvrir l'Explorateur de Produits",
      myTasks: {
        title: "Mes Tâches",
        subtitle: "Révisions en retard et à venir.",
        empty: "Aucune tâche pour le moment. Vous êtes à jour.",
        statusOverdue: "En retard",
        statusToday: "Aujourd'hui",
        statusTomorrow: "Demain",
        statusUpcoming: "À venir",
      },
      myLeadsPreview: {
        title: "Mes Produits",
        viewAllLink: "Voir tous les produits",
      },
    },
    analyticsPage: {
      title: "Analytique",
      subtitle: "Prévision d'opportunités, performance par catégorie et vitesse de réponse des alertes.",
      statActivePushDevices: "Appareils Push Actifs",
      statIosDevices: "Appareils iOS",
      statAndroidDevices: "Appareils Android",
      statAvgResponseTime: "Temps de Réponse Moyen (sec)",
      leadVolumeForecastTitle: "Prévision du Volume de Produits",
      leadVolumeNewLeadsLabel: "Nouveaux Produits",
      leadVolumeCumulativeLabel: "Produits Cumulés",
      industryDominanceMatrixTitle: "Matrice d'Opportunité par Catégorie",
      industryDominancePipelineValueLabel: "Valeur d'Opportunité",
      agentResponseSpeedTitle: "Métriques de Vitesse de Réponse des Alertes",
      agentResponseSpeedAverageLabel: "Moyenne",
      emptyStateTitle: "Aucune donnée pour le moment",
    },
    superAdminPage: {
      title: "Administration de la Plateforme",
      subtitle: "Activité de la plateforme entre locataires — volume de produits, de notifications et d'espaces de travail dans toutes les entreprises.",
      statTotalCompanies: "Entreprises Totales",
      statTotalUsers: "Utilisateurs Totaux",
      statTotalLeads: "Produits Totaux",
      statHotLeads: "Haute Opportunité",
      statNotificationsSent: "Notifications Envoyées",
      companyTableTitle: "Entreprises",
      companyTableName: "Entreprise",
      companyTableUsers: "Utilisateurs",
      companyTableLeads: "Produits",
      companyTableCreated: "Créée",
      companyTableEmpty: "Aucune entreprise pour le moment.",
      activityFeedTitle: "Activité Globale",
      activityFeedEmpty: "Aucune activité enregistrée pour le moment.",
    },
    teamSettings: {
      title: "Membres de l'Équipe",
      subtitle: "Ajoutez des coéquipiers et gérez leur accès à cet espace de travail.",
      nameLabel: "Nom",
      namePlaceholder: "John Smith",
      emailLabel: "Adresse courriel",
      emailPlaceholder: "coequipier@entreprise.com",
      roleUser: "Membre",
      roleAdmin: "Administrateur",
      roleOwner: "Propriétaire",
      createButton: "Ajouter un Membre",
      createButtonLoading: "Ajout en cours...",
      savePasswordTitle: "Membre créé avec succès",
      savePasswordOnceNotice: "Ce mot de passe ne sera affiché qu'une seule fois. Enregistrez-le maintenant.",
      modalNameLabel: "Nom",
      modalEmailLabel: "Courriel",
      modalPasswordLabel: "Mot de Passe Temporaire",
      modalCloseButton: "Terminé",
      copyPasswordButton: "Copier le mot de passe",
      tableEmail: "Courriel",
      tableRole: "Rôle",
      tableStatus: "Statut",
      tableActions: "Actions",
      removeButton: "Retirer",
      statusPendingPasswordChange: "Changement de Mot de Passe en Attente",
      statusActive: "Actif",
      statusDeactivated: "Désactivé",
      emptyState: "Aucun membre d'équipe pour le moment.",
      usageLabel: "{count} / {limit} membres d'équipe utilisés",
      usageUnlimited: "{count} membres d'équipe — illimité sur votre forfait",
      activityTitle: "Activité de l'Équipe",
      activitySubtitle: "Consultez ce que votre équipe a fait sur vos prospects.",
      activityEmptyState: "Aucune activité d'équipe pour le moment.",
      lastActiveLabel: "Dernière activité",
      lastActiveNever: "Jamais",
      summaryTotalMembers: "Membres Totaux",
      summaryActiveMembers: "Membres Actifs",
      summaryPendingPasswordChange: "Changement de Mot de Passe en Attente",
      summaryDeactivatedMembers: "Membres Désactivés",
    },
    teamMemberDetail: {
      backLink: "Retour à l'Équipe",
      roleLabel: "Rôle",
      statusLabel: "Statut",
      statsLeadsUpdated: "Produits Analysés",
      statsNotesAdded: "Notes Ajoutées",
      statsSalesStatusChanges: "Changements de Statut",
      statsFollowUpsScheduled: "Révisions Planifiées",
      statsLastLogin: "Dernière Connexion",
      statsLastActivity: "Dernière Activité",
      never: "Jamais",
      futureReadyTitle: "Performance des Produits",
      futureReadyNotice: "Performance sur les produits analysés par ce membre.",
      statsAssignedLeads: "Produits Analysés",
      statsWonLeads: "Validés",
      statsLostLeads: "Rejetés",
      statsFollowUpsDue: "Révisions en Attente",
      statsHotLeads: "Haute Opportunité",
      statsNegotiating: "En Recherche",
      statsConversionRate: "Taux de Validation",
      activityTitle: "Activité Récente",
      activityEmptyState: "Aucune activité pour le moment.",
    },
    teamPerformance: {
      navLink: "Performance de Recherche",
      backLink: "Retour à l'Équipe",
      title: "Performance de l'Équipe",
      subtitle: "Voyez d'un coup d'œil ce que votre équipe a analysé.",
      overviewTotalMembers: "Membres Totaux",
      overviewActiveMembers: "Membres Actifs",
      overviewAssignedLeads: "Produits Analysés",
      overviewHotLeads: "Haute Opportunité",
      overviewNegotiating: "En Recherche",
      overviewWon: "Validés",
      overviewLost: "Rejetés",
      overviewFollowUpsToday: "Révisions du Jour",
      overviewFollowUpsOverdue: "Révisions en Retard",
      overviewActiveToday: "Actifs Aujourd'hui",
      overviewNoActivityToday: "Aucune Activité Aujourd'hui",
      sectionSnapshotTitle: "Aperçu du Jour",
      sectionLeaderboardTitle: "Classement de l'Équipe",
      sectionNeedsAttentionTitle: "Nécessite de l'Attention",
      topPerformersTitle: "Les Plus Productifs Cette Semaine",
      topPerformersEmptyState: "Aucune activité cette semaine pour l'instant.",
      attentionOverdueTitle: "Révisions en Retard",
      attentionOverdueEmptyState: "Aucune révision en retard. Bon travail.",
      attentionUnassignedHotTitle: "Haute Opportunité Non Démarrée",
      attentionUnassignedHotEmptyState: "Aucun produit à haute opportunité non démarré.",
      attentionNoActivityEmptyState: "Tout le monde a été actif aujourd'hui.",
      viewLeadLink: "Voir le produit",
      tableTitle: "Performance de l'Équipe",
      tableEmptyState: "Aucun membre d'équipe pour le moment.",
      tableMember: "Membre",
      tableAssignedLeads: "Produits Analysés",
      tableHot: "Haute Opp.",
      tableNegotiating: "En Recherche",
      tableWon: "Validés",
      tableLost: "Rejetés",
      tableFollowUpsDue: "Révisions en Attente",
      tableNotesAdded: "Notes Ajoutées",
      tableStatusChanges: "Progression du Produit",
      tableLastActivity: "Dernière Activité",
      tableLastLogin: "Dernière Connexion",
      tableConversionRate: "Taux de Validation",
      never: "Jamais",
      timelineTitle: "Chronologie d'Activité",
      timelineEmptyState: "Aucune activité dans cette période.",
      timelineCountLabel: "activités",
      timelineSystemLabel: "Système",
      filterRangeLabel: "Période",
      filterRangeToday: "Aujourd'hui",
      filterRangeYesterday: "Hier",
      filterRangeWeek: "Cette Semaine",
      filterRangeMonth: "Ce Mois-ci",
      filterRangeCustom: "Période Personnalisée",
      filterFromLabel: "Du",
      filterToLabel: "Au",
      filterMemberLabel: "Membre",
      filterMemberAll: "Tous les Membres",
      filterTypeLabel: "Type d'Activité",
      filterTypeAll: "Toute l'Activité",
      activityTypeLeadAssigned: "Produit en Liste de Suivi",
      activityTypeLeadReassigned: "Produit Analysé",
      activityTypeNoteAdded: "Note Ajoutée",
      activityTypeSalesStatusChanged: "Statut Modifié",
      activityTypeLeadWon: "Produit Validé",
      activityTypeLeadLost: "Produit Rejeté",
      activityTypeFollowupScheduled: "Produit Créé",
    },
    changePassword: {
      title: "Définissez un nouveau mot de passe",
      subtitle: "Pour votre sécurité, définissez votre propre mot de passe avant de continuer vers votre espace de travail.",
      newPasswordLabel: "Nouveau mot de passe",
      confirmPasswordLabel: "Confirmer le nouveau mot de passe",
      submitButton: "Définir le mot de passe et continuer",
      submitButtonLoading: "Enregistrement...",
      formErrorSummary: "Veuillez corriger les erreurs ci-dessous.",
      genericError: "Une erreur s'est produite. Veuillez réessayer.",
    },
    demoTour: {
      startButton: "Démarrer la Démo du Produit",
      stepWord: "Étape",
      ofWord: "sur",
      nextButton: "Suivant",
      previousButton: "Précédent",
      skipButton: "Passer la Visite",
      finishButton: "Terminer",
      playLabel: "Lire la narration",
      pauseLabel: "Mettre en pause la narration",
      muteLabel: "Couper la narration",
      unmuteLabel: "Activer la narration",
      restartLabel: "Redémarrer la narration",
      musicMuteLabel: "Couper la musique de fond",
      musicUnmuteLabel: "Activer la musique de fond",
      welcomeTitle: "Bienvenue sur AI Sales Assistant",
      welcomeBody: "Ne perdez plus jamais un prospect.",
      welcomeMatrix: [
        "Infrastructure Unifiée des Entreprises et des Utilisateurs",
        "Autorisation Granulaire à Niveaux — Limites de Privilèges USER et ADMIN",
        "Gestion du Cycle de Vie des Prospects Entrants en Temps Réel",
        "Notation des Prospects par IA et Analyse Sémantique de l'Intention d'Achat",
        "Journal des Actions Recommandées par IA, Étape par Étape",
        "Journaux d'Audit Forensique Complets et Notes Internes de l'Équipe",
        "Alertes de Routage Automatisé Omnicanal — Courriel, Push, Slack, Webhook, WhatsApp et SMS",
        "Paramètres Isolés des Membres de l'Espace de Travail (CRUD)",
        "Génération Sécurisée de Clés API Locataire pour Synchronisations Externes",
      ],
      finalTitle: "Vous Êtes Prêt",
      finalBody: "Votre équipe commerciale est maintenant prête à conclure plus de ventes grâce à l'IA.",
      steps: {
        leadInboundCapture: {
          title: "Capture des Prospects Entrants",
          body: "Chaque formulaire soumis alimente un pipeline de capture en temps réel et à zéro seconde, enregistrant le prospect dès qu'il se manifeste. La saisie manuelle et le suivi tardif sont les principales raisons pour lesquelles des ventes sont perdues — la capture automatique garantit qu'aucun prospect ne passe entre les mailles du filet, ce qui économise des heures de saisie chaque semaine et protège un chiffre d'affaires qui serait autrement perdu.",
        },
        aiLeadScoring: {
          title: "Notation des Prospects par IA (Seuil 80)",
          body: "Notre moteur de qualification sémantique analyse chaque prospect par rapport à un seuil de 80 points pour faire ressortir vos meilleures opportunités dès qu'elles se qualifient. Plutôt que de laisser vos commerciaux deviner qui appeler en premier, la notation leur indique exactement où investir leur temps — l'effort se porte ainsi sur les prospects les plus susceptibles de conclure, augmentant les conversions sans augmenter les effectifs.",
        },
        buyingIntentAnalysis: {
          title: "Analyse de l'Intention d'Achat",
          body: "L'évaluation approfondie du contexte et du langage de chaque message révèle la véritable intention d'achat, afin que votre équipe sache exactement qui est prêt à échanger. Contacter le bon prospect avec le bon message au bon moment — plutôt qu'un suivi générique — raccourcit les cycles de vente et transforme davantage de conversations en contrats signés.",
        },
        recommendedActionsLog: {
          title: "Actions Recommandées par IA",
          body: "Chaque prospect est accompagné d'une action recommandée par IA, étape par étape, guidant vos représentants sur exactement ce qu'il faut faire pour conclure la vente. Les commerciaux nouveaux comme expérimentés suivent un plan éprouvé plutôt que d'improviser, ce qui réduit le temps de montée en compétence et fait performer toute l'équipe comme votre meilleur vendeur.",
        },
        teamManagement: {
          title: "Paramètres d'Équipe Multi-Locataire",
          body: "Gérez votre équipe dans un espace de travail entièrement isolé — invitez, modifiez et retirez des membres avec une séparation complète entre entreprises. Une administration d'équipe centralisée signifie moins de temps consacré à l'administration des comptes et moins d'erreurs d'accès, gardant vos données sécurisées à mesure que votre équipe grandit.",
        },
        omnichannelNotifications: {
          title: "Diffusion d'Urgence Omnicanale",
          body: "Dès qu'un prospect devient chaud, les alertes se diffusent instantanément par courriel, push, Slack, webhook, WhatsApp et SMS Twilio — le tout depuis un seul centre omnicanal. Des alertes instantanées permettent à votre équipe de répondre en minutes plutôt qu'en heures, et la rapidité de réponse est l'un des meilleurs indicateurs de la conclusion d'une vente.",
        },
        auditLogs: {
          title: "Journaux de l'Historique d'Activité de l'Entreprise",
          body: "Chaque action — ainsi que les notes internes de votre équipe — est enregistrée dans un historique d'audit forensique complet, vous offrant une visibilité totale sur l'historique d'activité de votre équipe. Cette responsabilisation totale vous aide à coacher vos commerciaux, résoudre des litiges et prouver votre conformité, sans perdre de temps à reconstituer les faits après coup.",
        },
        apiIntegrations: {
          title: "Passerelles ApiKey Sécurisées",
          body: "Générez des passerelles de clés API sécurisées pour synchroniser vos prospects et données avec vos plateformes CRM externes préférées. Connecter votre pile technologique existante élimine la double saisie de données et les silos d'information, afin que chaque équipe travaille à partir de la même vision actualisée du client.",
        },
        companies: {
          title: "Entreprises",
          body: "Supervisez tous les espaces de travail des entreprises de la plateforme depuis un seul endroit — suivez la croissance des entreprises, le nombre d'utilisateurs et le volume de prospects sur l'ensemble de votre clientèle, afin de repérer d'un coup d'œil les opportunités d'expansion et les besoins de support.",
        },
      },
      intro: {
        problem: {
          title: "Perdez-vous des clients potentiels ?",
          subtitle:
            "La plupart des entreprises reçoivent des prospects via des formulaires, des e-mails, les réseaux sociaux et des recommandations, mais beaucoup de ces opportunités ne font jamais l'objet d'un suivi.",
          narration: "Chaque suivi manqué est une vente perdue.",
        },
        solution: {
          title: "Découvrez AI Sales Assistant",
          subtitle:
            "Un CRM intelligent qui capture, organise, note et suit vos prospects automatiquement.",
          narration:
            "AI Sales Assistant aide votre équipe à se concentrer sur les prospects les plus susceptibles de devenir clients.",
          capabilities: {
            leadCapture: "Capture de Prospects",
            aiScoring: "Notation par IA",
            notifications: "Notifications",
            teamCollaboration: "Collaboration d'Équipe",
            activityTracking: "Suivi d'Activité",
          },
        },
        howItWorks: {
          title: "Comment Ça Marche",
          narration: "Le système guide votre équipe commerciale à travers chaque étape du processus de vente.",
          steps: {
            leadArrives: "Un prospect arrive",
            aiAnalyzes: "L'IA analyse le prospect",
            leadScored: "Le prospect reçoit une note",
            actionGenerated: "Une action recommandée est générée",
            teamNotified: "L'équipe est notifiée",
            appointmentScheduled: "Un rendez-vous est planifié",
            leadConverts: "Le prospect devient client",
          },
        },
      },
      benefits: {
        title: "Pourquoi les entreprises utilisent AI Sales Assistant",
        narration:
          "Les entreprises choisissent AI Sales Assistant pour ne jamais perdre un prospect, répondre plus vite et conclure plus de ventes.",
        items: [
          "Ne perdez plus jamais un prospect",
          "Suivis plus rapides",
          "Meilleure collaboration d'équipe",
          "Priorisez les opportunités à forte valeur",
          "Augmentez les conversions",
          "Suivi complet de l'activité",
          "Centralisez les informations clients",
        ],
      },
      cta: {
        title: "Prêt à conclure plus de ventes ?",
        subtitle:
          "AI Sales Assistant aide les entreprises à convertir plus de prospects en clients grâce à l'automatisation et à une gestion intelligente des prospects.",
        narration:
          "Prêt à conclure plus de ventes ? Commencez votre essai gratuit ou parlez dès aujourd'hui à notre équipe commerciale.",
        startTrial: "Démarrer l'Essai Gratuit",
        backToHome: "Retour à l'Accueil",
      },
    },
    watchDemo: {
      closeLabel: "Fermer",
      playLabel: "Lire",
      pauseLabel: "Pause",
      replayLabel: "Revoir",
      muteLabel: "Couper le son",
      unmuteLabel: "Activer le son",
      skipIntroLabel: "Passer l'Introduction",
      fullscreenEnterLabel: "Plein Écran",
      fullscreenExitLabel: "Quitter le Plein Écran",
      speedLabel: "Vitesse",
      sceneWord: "Scène",
      ofWord: "sur",
      stepWord: "Étape",
      languageLabel: "Langue",
      estimatedTimeLabel: "Démo de 2 min",
      returnHomeLabel: "Retour à l'Accueil",
      musicMuteLabel: "Couper la Musique",
      musicUnmuteLabel: "Activer la Musique",
      musicVolumeLabel: "Volume de la musique",
      ctaFooterHeadline: "Commencez votre Essai Gratuit",
      ctaFooterSubtext: "Aucune carte de crédit requise.",
      scenes: {
        problem: {
          title: "Chaque entreprise perd des clients potentiels.",
          subtitle: "Prospects manqués = Revenus perdus.",
          narration: "La plupart des entreprises perdent des prospects parce qu'elles répondent trop tard ou oublient de faire un suivi.",
          sources: {
            website: "Site Web",
            facebook: "Facebook",
            email: "Courriel",
            whatsapp: "WhatsApp",
            referrals: "Recommandations",
          },
          missedLabel: "Manqué",
        },
        solution: {
          title: "Découvrez AI Sales Assistant",
          subtitle: "Un CRM intelligent qui aide les entreprises à capturer, prioriser et convertir plus de prospects.",
          narration:
            "AI Sales Assistant garde chaque opportunité organisée et aide votre équipe à se concentrer sur les prospects qui comptent le plus.",
          features: {
            leadCapture: "Capture de Prospects",
            aiAnalysis: "Analyse par IA",
            leadScoring: "Notation des Prospects",
            notifications: "Notifications",
            teamCollaboration: "Collaboration d'Équipe",
            activityTracking: "Suivi d'Activité",
          },
        },
        howItWorks: {
          title: "Comment Ça Marche",
          narration: "Du premier prospect jusqu'à la vente finale, AI Sales Assistant accompagne votre équipe à chaque étape.",
          steps: {
            leadCreated: "Prospect Créé",
            aiAnalysis: "Analyse par IA",
            leadScore: "Note du Prospect",
            recommendedAction: "Action Recommandée",
            teamNotification: "Notification de l'Équipe",
            appointmentScheduled: "Rendez-vous Planifié",
            customerWon: "Client Gagné",
          },
        },
        features: {
          title: "Tout ce dont votre équipe commerciale a besoin",
          subtitle: "Une seule plateforme, du premier contact jusqu'à la vente conclue.",
          narration:
            "De votre tableau de bord aux prospects, en passant par la notation et les notifications — chaque outil nécessaire pour gérer tout le parcours de vente se trouve au même endroit, faisant gagner du temps à votre équipe et vous aidant à générer plus de revenus.",
          items: {
            dashboard: {
              title: "Tableau de Bord",
              blurb:
                "Visualisez chaque prospect, sa note et la prochaine action en une seule vue en temps réel — pour que rien ne vous échappe.",
            },
            companies: {
              title: "Entreprises",
              blurb: "Supervisez chaque espace de travail depuis un seul endroit — repérez les opportunités de croissance et les besoins de support en un coup d'œil.",
            },
            teamMembers: {
              title: "Membres de l'Équipe",
              blurb:
                "Invitez, gérez et retirez des membres dans un espace isolé — moins d'administration, moins d'erreurs d'accès.",
            },
            leads: {
              title: "Prospects",
              blurb: "Chaque prospect est capturé dès son arrivée — sans saisie manuelle, sans prospect froid.",
            },
            leadScoring: {
              title: "Notation des Prospects",
              blurb: "L'IA classe les prospects selon un seuil de 80 points, pour que vos commerciaux appellent d'abord la meilleure opportunité.",
            },
            intentAnalysis: {
              title: "Analyse d'Intention",
              blurb: "L'IA analyse l'intention derrière chaque message, pour que votre équipe sache qui est prêt à acheter.",
            },
            recommendedActions: {
              title: "Actions Recommandées",
              blurb: "Chaque prospect est accompagné de sa prochaine meilleure action — vos commerciaux suivent un plan éprouvé plutôt que d'improviser.",
            },
            notifications: {
              title: "Notifications",
              blurb:
                "Un prospect chaud déclenche des alertes instantanées par courriel, Slack, WhatsApp, SMS et plus — répondez en minutes, pas en heures.",
            },
            activityLogs: {
              title: "Journaux d'Activité",
              blurb:
                "Chaque action est enregistrée automatiquement, vous donnant une visibilité totale pour coacher l'équipe et résoudre les litiges rapidement.",
            },
            apiIntegrations: {
              title: "Intégrations API",
              blurb: "Des clés API sécurisées synchronisent vos prospects avec les outils que vous utilisez déjà — sans double saisie.",
            },
            settings: {
              title: "Paramètres",
              blurb: "Ajustez les canaux de notification et les préférences de l'espace de travail en quelques clics — configuré à votre façon.",
            },
          },
        },
        benefits: {
          title: "Pourquoi les entreprises utilisent AI Sales Assistant",
          narration:
            "Les entreprises choisissent AI Sales Assistant pour ne jamais perdre un prospect, répondre plus vite et conclure plus de ventes.",
          items: [
            "Ne perdez plus jamais un prospect",
            "Suivis plus rapides",
            "Meilleure collaboration d'équipe",
            "Priorisez les opportunités à forte valeur",
            "Centralisez les informations clients",
            "Augmentez les conversions",
            "Suivez chaque activité",
          ],
          comparisonTitle: "Taux de suivi, avant et après",
          comparisonWithoutText: "Sans AI Sales Assistant : 100 prospects → seulement 20 suivis",
          comparisonWithText: "Avec AI Sales Assistant : 100 prospects → 95 suivis",
        },
        cta: {
          title: "Prêt à conclure plus de ventes ?",
          subtitle: "Convertissez plus de prospects en clients grâce à une gestion intelligente des prospects.",
          narration: "Prêt à conclure plus de ventes ? Démarrez votre essai gratuit, réservez une démo ou parlez dès aujourd'hui à notre équipe commerciale.",
          startTrial: "Démarrer l'Essai Gratuit",
          perfectForTitle: "Idéal pour :",
          perfectForItems: ["Agences", "Immobilier", "Consultants", "Petites Entreprises", "Entreprises de Services"],
        },
      },
    },
    demoSandbox: {
      banner: "Vous consultez une démo interactive en direct — aucune inscription requise.",
      bannerCta: "Inscription Gratuite",
      exitDemo: "Quitter la Démo",
      mutationToastTitle: "Ceci est une démo en direct",
      mutationToastDescription: "Inscrivez-vous gratuitement pour enregistrer ce type de modification.",
    },
    analyzeProduct: {
      button: "+ Scanner une Opportunité",
      modalTitle: "Scanner une Opportunité de Produit",
      modalSubtitle: "Un nom et une catégorie suffisent pour obtenir un score. Ajoutez plus de détails pour l'affiner.",
      nameLabel: "Nom du Produit",
      namePlaceholder: "Écouteurs Sans Fil Pro",
      categoryLabel: "Catégorie",
      categoryOtherOption: "Autre",
      categoryOtherPlaceholder: "Saisir la catégorie",
      optionalSectionLabel: "Optionnel — affine le score",
      supplierCostLabel: "Coût Fournisseur",
      supplierCostPlaceholder: "8.50",
      sellingPriceLabel: "Prix de Vente",
      sellingPricePlaceholder: "29.99",
      competitionLevelLabel: "Niveau de Concurrence",
      estimatedDemandLabel: "Demande Estimée",
      levelOptions: { LOW: "Faible", MEDIUM: "Moyenne", HIGH: "Élevée" },
      cancelButton: "Annuler",
      saveButton: "Scanner l'Opportunité",
      saveButtonLoading: "Analyse en cours...",
      successToastTitle: "Opportunité scannée",
      successToastDescription: "Le produit apparaît maintenant dans votre liste.",
      genericError: "Échec de l'analyse de ce produit. Veuillez réessayer.",
    },
    integrations: {
      title: "Intégrations",
      subtitle: "Connectez les outils que vous utilisez déjà.",
      comingSoonBadge: "Bientôt Disponible",
      connectButton: "Connecter",
      facebookLeadAds: {
        name: "Facebook Lead Ads",
        description: "Synchronisez les prospects capturés depuis vos formulaires Facebook.",
      },
      zapier: {
        name: "Zapier",
        description: "Automatisez des workflows avec plus de 6000 applications via l'action Webhooks de Zapier.",
        viewWebhookLink: "Voir la configuration du webhook",
      },
      hubspot: { name: "HubSpot", description: "Synchronisation bidirectionnelle avec vos contacts HubSpot CRM." },
      salesforce: { name: "Salesforce", description: "Envoyez directement les produits validés vers Salesforce." },
    },
    mobileApp: {
      pageTitle: "AI Product Hunter Mobile",
      pageDescription:
        "Analysez des produits, recevez des alertes de haute opportunité et suivez vos recherches depuis votre téléphone Android.",
      versionLabel: "Version",
      lastUpdatedLabel: "Dernière mise à jour",
      requirementsTitle: "Configuration Android requise",
      requirements: [
        "Android 8.0 (Oreo) ou supérieur",
        "Environ 40 Mo d'espace de stockage libre",
        "Une connexion internet pour synchroniser les produits",
      ],
      downloadButtonLabel: "Télécharger pour Android",
      downloadUnavailableLabel: "Téléchargement bientôt disponible",
      qrCaption: "Scannez pour ouvrir cette page sur votre téléphone",
      installTitle: "Instructions d'installation",
      installSteps: [
        "Appuyez sur « Télécharger pour Android » et attendez la fin du téléchargement.",
        "Ouvrez le fichier téléchargé. Si demandé, autorisez l'installation depuis ce navigateur/source dans les Paramètres.",
        "Appuyez sur « Installer » et attendez la fin de l'installation.",
        "Ouvrez AI Product Hunter et connectez-vous avec votre compte existant.",
      ],
      settingsSectionTitle: "Application Mobile",
      settingsSectionSubtitle:
        "Partagez l'application Android avec votre équipe grâce au code QR ou au lien de téléchargement ci-dessous.",
      highOpportunityCallout: "Installez l'application mobile pour recevoir instantanément les notifications de Haute Opportunité.",
    },
    productsOnboarding: {
      title: "Analysez votre premier produit",
      subtitle: "Recherchez un produit ou une catégorie pour obtenir un score d'opportunité.",
      analyzeFirst: {
        title: "Analyser un produit",
        description: "Saisissez les informations d'un produit pour obtenir un score en quelques secondes.",
        cta: "Analyser un Produit",
      },
    },
    marketingCenter: {
      pageTitle: "Centre Marketing",
      pageSubtitle: "Créez des campagnes, gérez des modèles, envoyez des e-mails groupés et suivez votre activité marketing.",
      tabs: {
        compose: "Rédiger",
        history: "Historique",
        statistics: "Statistiques",
      },
      shared: {
        closeLabel: "Fermer",
        cancelButton: "Annuler",
        saveButton: "Enregistrer",
        savingButton: "Enregistrement…",
        languageLabels: { en: "Anglais", es: "Espagnol" },
        categoryLabels: {
          GENERAL: "Général",
          SALES: "Ventes",
          PROMOTION: "Promotion",
          FOLLOW_UP: "Suivi",
          WELCOME: "Bienvenue",
          CUSTOM: "Personnalisé",
        },
      },
      overview: {
        sectionTitle: "Aperçu",
        templatesCreated: "Modèles Créés",
        emailsSentToday: "E-mails Envoyés Aujourd'hui",
        emailsSentThisMonth: "E-mails Envoyés Ce Mois-ci",
        successful: "Réussis",
        failed: "Échoués",
        successRate: "Taux de Réussite",
        dailyRemaining: "Restant Quotidien",
        unlimited: "Illimité",
      },
      templateLibrary: {
        sectionTitle: "Modèles de Prospection Rapide",
        newTemplateButton: "Nouveau Modèle",
        searchPlaceholder: "Rechercher des modèles…",
        allCategoriesOption: "Toutes les catégories",
        emptyNoTemplates: "Aucun modèle pour l'instant — créez le premier.",
        emptyNoMatches: "Aucun modèle ne correspond à votre recherche.",
      },
      templateCard: {
        editableBadge: "Modifiable",
        unpinFavoriteLabel: "Retirer des favoris",
        pinFavoriteLabel: "Épingler comme favori",
        usedLabel: "Utilisé {count} fois",
        sentLabel: "Envoyés {count}",
        lastUsedLabel: "Dernière utilisation {date}",
        neverLabel: "Jamais",
        createdByLabel: "Créé par {name} · Mis à jour {date}",
        useButton: "Utiliser",
        editLabel: "Modifier le modèle",
        duplicateLabel: "Dupliquer le modèle",
        deleteLabel: "Supprimer le modèle",
        deleteConfirm: "Supprimer ce modèle ? Cette action est irréversible.",
      },
      templateSelector: {
        noTemplates: "Aucun modèle pour l'instant",
        insertPlaceholder: "Insérer depuis un modèle…",
        searchPlaceholder: "Rechercher…",
        noMatches: "Aucun résultat.",
      },
      templateFormModal: {
        editTitle: "Modifier le Modèle",
        newTitle: "Nouveau Modèle",
        updatedToast: "Modèle mis à jour.",
        createdToast: "Modèle créé.",
        nameLabel: "Nom",
        namePlaceholder: "Campagne de Toiture",
        categoryLabel: "Catégorie",
        languageLabel: "Langue",
        subjectLabel: "Objet",
        messageLabel: "Message",
      },
      saveAsTemplateModal: {
        title: "Enregistrer comme Modèle",
        subtitle: "Enregistre l'objet et le message actuels comme modèle réutilisable.",
        savedToast: "Modèle enregistré.",
        nameLabel: "Nom du Modèle",
        namePlaceholder: "p. ex. Campagne de Toiture",
        categoryLabel: "Catégorie",
        languageLabel: "Langue",
        saveButton: "Enregistrer le Modèle",
      },
      confirmReplaceModal: {
        title: "Remplacer le contenu actuel ?",
        description:
          "Votre e-mail contient déjà un objet ou un message. Choisissez de le conserver ou de le remplacer par le nouveau contenu.",
        keepButton: "Conserver le contenu actuel",
        replaceButton: "Remplacer le contenu",
      },
      statisticsSection: {
        sectionTitle: "Statistiques",
        empty: "Aucun modèle pour l'instant — créez-en un pour commencer à suivre son utilisation.",
        columns: {
          template: "Modèle",
          timesUsed: "Nombre d'Utilisations",
          emailsSent: "E-mails Envoyés",
          successes: "Réussites",
          failures: "Échecs",
          lastUsed: "Dernière Utilisation",
          lastModified: "Dernière Modification",
          createdBy: "Créé Par",
        },
      },
      emailSenderForm: {
        campaignSectionTitle: "Campagne",
        templatesFieldLabel: "Modèles",
        subjectFieldLabel: "Objet",
        subjectPlaceholder: "Saviez-vous que l'IA peut augmenter vos ventes ?",
        copySubjectLabel: "Copier l'objet",
        languageFieldLabel: "Langue",
        messageFieldLabel: "Message de l'E-mail",
        copyMessageLabel: "Copier le message",
        generateWithAiButton: "Générer avec l'IA",
        generatingButton: "Génération…",
        messagePlaceholder: "Écrivez votre message ici…",
        previewButton: "Aperçu de l'E-mail",
        saveAsTemplateButton: "Enregistrer comme Modèle",
        recipientsSectionTitle: "Destinataires",
        recipientsFieldLabel: "Destinataires",
        recipientsPlaceholder: "info@entreprise1.com\ncontact@entreprise2.com\nventes@entreprise3.com",
        recipientsHelperText: "Un e-mail par ligne, ou séparés par des virgules. E-mails valides : {valid} · E-mails invalides : {invalid}",
        dailyUsageText: "{count} / {limit} e-mails envoyés aujourd'hui.",
        sendButton: "Envoyer les E-mails",
        sendingButton: "Envoi en cours…",
        confirmSendPrompt: "Vous êtes sur le point d'envoyer {count} e-mails.\nContinuer ?",
        successToastTitle: "E-mails envoyés avec succès.",
        successToastDescription: "{count} e-mail(s) livré(s).",
        partialFailureToastTitle: "Certains e-mails n'ont pas pu être envoyés.",
        partialFailureToastDescription: "Consultez l'historique des e-mails.",
        errorToastTitle: "Les e-mails n'ont pas pu être envoyés.",
        aiUnavailableToastTitle: "Génération IA indisponible",
      },
      recentActivity: {
        sectionTitle: "Activité Récente",
        sentLabel: "{count} envoyés",
        failedLabel: "{count} échoués",
        recipientsLabel: "{count} destinataire(s)",
      },
      emailHistory: {
        title: "Historique des E-mails",
        totalCountLabel: "{count} au total",
        empty: "Aucun e-mail envoyé pour l'instant.",
        columns: {
          recipient: "Destinataire",
          subject: "Objet",
          status: "Statut",
          sent: "Envoyé",
          delivered: "Livré",
          opened: "Ouvert",
          clicked: "Cliqué",
          actions: "Actions",
        },
        statusLabels: {
          pending: "En attente",
          sent: "Envoyé",
          delivered: "Livré ✅",
          opened: "Ouvert 👁️",
          clicked: "Cliqué 🖱️",
          bounced: "Rejeté ⚠️",
          failed: "Échoué ❌",
        },
        deleteRecordLabel: "Supprimer l'enregistrement de l'e-mail",
        pagination: { pageOf: "Page {current} sur {total}", previous: "Précédent", next: "Suivant" },
      },
      confirmDeleteEmailModal: {
        title: "Supprimer cet enregistrement d'e-mail ?",
        description: "L'historique d'envoi de {recipient} sera définitivement supprimé. Cette action est irréversible.",
        deleteButton: "Supprimer",
        deletingButton: "Suppression…",
      },
      previewEmailModal: {
        title: "Aperçu de l'E-mail",
        subtitle: "Exactement ce que chaque destinataire recevra.",
        subjectLabel: "Objet",
        noSubject: "(sans objet)",
        noMessage: "(sans message)",
      },
      errors: {
        validationError: "Veuillez vérifier le formulaire et réessayer.",
        noValidRecipients: "Ajoutez au moins une adresse e-mail de destinataire valide.",
        dailyLimitReached: "Limite quotidienne d'e-mails atteinte. Mettez à niveau votre forfait pour envoyer plus d'e-mails.",
        sendFailed: "Certains e-mails n'ont pas pu être envoyés. Consultez l'historique des e-mails.",
        templateNotFound: "Modèle introuvable.",
        aiGenerationUnavailable: "La génération par IA arrive bientôt. Veuillez rédiger votre message manuellement pour l'instant.",
      },
    },
  },
};

export function getDictionary(locale: Locale): LanguageDictionary {
  return languages[locale] ?? languages.en;
}
