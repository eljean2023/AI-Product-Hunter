import type { ClientIntentCode, RecommendedActionCode } from "../lib/leads/scoring";
import type { SignalCategory } from "../lib/leads/intent-phrases";
import type { SalesStatusCode, NextActionCode } from "../lib/leads/constants";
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

interface HowItWorksStep {
  title: string;
  description: string;
}

interface RoiBenefit {
  title: string;
  description: string;
}

interface WhoIsThisForItem {
  title: string;
  description: string;
}

interface AnimatedMetric {
  value: number;
  suffix: string;
  label: string;
}

interface Testimonial {
  quote: string;
  name: string;
  title: string;
  company: string;
}

interface FeatureItem {
  title: string;
  description: string;
}

interface IntegrationItem {
  name: string;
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
    leads: AIGuidePageContent;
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
    leads: string;
    myLeads: string;
    analytics: string;
    superAdmin: string;
    marketingCenter: string;
    settings: string;
    signOut: string;
    signIn: string;
    sectionWorkspace: string;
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
    hotLeadLabel: string;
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
      secondaryCtaWatchDemo: string;
      trustMicrocopy: string;
      demoComingSoon: string;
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
    howItWorks: {
      title: string;
      subtitle: string;
      steps: HowItWorksStep[];
    };
    roi: {
      title: string;
      highlight: string;
      benefits: RoiBenefit[];
    };
    whoIsThisFor: {
      title: string;
      subtitle: string;
      items: WhoIsThisForItem[];
    };
    metricsBar: {
      title: string;
      metrics: AnimatedMetric[];
    };
    dashboardPreview: {
      title: string;
      subtitle: string;
      liveLabel: string;
    };
    testimonials: {
      title: string;
      subtitle: string;
      items: Testimonial[];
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
    integrations: {
      title: string;
      subtitle: string;
      comingSoonLabel: string;
      items: IntegrationItem[];
    };
    faq: {
      title: string;
      subtitle: string;
      items: FaqItem[];
    };
    finalCta: {
      headline: string;
      subheadline: string;
      watchDemoButton: string;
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
  leads: {
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    columns: {
      name: string;
      company: string;
      email: string;
      industry: string;
      score: string;
      status: string;
      salesStatus: string;
      nextFollowUp: string;
      date: string;
      source: string;
      assignedTo: string;
      unassigned: string;
      actions: string;
    };
    filters: {
      statusLabel: string;
      allStatuses: string;
      industryLabel: string;
      allIndustries: string;
      salesStatusLabel: string;
      allSalesStatuses: string;
      assigneeLabel: string;
      assigneeAllLeads: string;
      assigneeMyLeads: string;
      assigneeUnassigned: string;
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
    hotLeadsFilter: {
      label: string;
      priorityLabel: string;
      attentionMessage: string;
      emptyTitle: string;
      emptyDescription: string;
    };
  };
  leadDetail: {
    backToLeads: string;
    leadInfoTitle: string;
    companyInfoTitle: string;
    aiAnalysisTitle: string;
    intentLabel: string;
    recommendedActionLabel: string;
    confidenceLabel: string;
    notesTitle: string;
    notesEmpty: string;
    notesPlaceholder: string;
    addNoteButton: string;
    timelineTitle: string;
    timelineEmpty: string;
    intentLabels: Record<ClientIntentCode, string>;
    actionLabels: Record<RecommendedActionCode, string>;
    aiExplanation: {
      hotTitle: string;
      warmTitle: string;
      coldTitle: string;
      positiveSignalsTitle: string;
      negativeSignalsTitle: string;
      urgencySignalsTitle: string;
      comboBonusTitle: string;
      buyingStageTitle: string;
      quotePrefix: string;
      noSignalsDetected: string;
      confidenceLevels: { high: string; medium: string; low: string };
      signalCategoryLabels: Record<SignalCategory, string>;
      comboBonusLabels: Record<string, string>;
    };
    statusUpdateLabel: string;
    deleteLeadButton: string;
    deleteLeadConfirm: string;
    assignedToLabel: string;
    assignedToUpdateLabel: string;
    assignedToUnassignedOption: string;
    assignedToUnassignedBadge: string;
  };
  followUp: {
    cardTitle: string;
    salesStatusLabel: string;
    nextActionLabel: string;
    followUpAtLabel: string;
    nextActionNone: string;
    saveButton: string;
    saveButtonLoading: string;
    salesStatusOptions: Record<SalesStatusCode, string>;
    nextActionOptions: Record<NextActionCode, string>;
    todaysFollowUpsTitle: string;
    todaysFollowUpsEmpty: string;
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
  addLead: {
    button: string;
    modalTitle: string;
    modalSubtitle: string;
    firstNameLabel: string;
    firstNamePlaceholder: string;
    lastNameLabel: string;
    lastNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    phoneLabel: string;
    phonePlaceholder: string;
    companyLabel: string;
    companyPlaceholder: string;
    industryLabel: string;
    industryOtherOption: string;
    industryOtherPlaceholder: string;
    sourceLabel: string;
    sourceOptions: {
      referral: string;
      website: string;
      coldCall: string;
      tradeShow: string;
      socialMedia: string;
      advertisement: string;
      other: string;
    };
    sourceOtherPlaceholder: string;
    notesLabel: string;
    notesPlaceholder: string;
    statusLabel: string;
    cancelButton: string;
    saveButton: string;
    saveButtonLoading: string;
    successToastTitle: string;
    successToastDescription: string;
    genericError: string;
  };
  csvImport: {
    button: string;
    modalTitle: string;
    stepUpload: string;
    stepMap: string;
    stepSummary: string;
    fileInputLabel: string;
    chooseFileButton: string;
    noFileError: string;
    parseError: string;
    missingRequiredColumnError: string;
    previewDescription: string;
    previewHeader: string;
    fieldOptions: {
      firstName: string;
      lastName: string;
      fullName: string;
      email: string;
      phone: string;
      companyName: string;
      nicho: string;
      source: string;
      message: string;
      status: string;
      ignore: string;
    };
    backButton: string;
    continueButton: string;
    importButton: string;
    importButtonLoading: string;
    summaryTitle: string;
    summaryTotal: string;
    summarySucceeded: string;
    summaryDuplicates: string;
    summaryFailed: string;
    summarySkipped: string;
    summaryErrorsHeader: string;
    doneButton: string;
    genericError: string;
  };
  leadIngestionSettings: {
    title: string;
    subtitle: string;
    onboardingTitle: string;
    onboardingStep1Title: string;
    onboardingStep1Description: string;
    onboardingStep2Title: string;
    onboardingStep2Description: string;
    onboardingStep3Title: string;
    onboardingStep3Description: string;
    copyEndpointLabel: string;
    endpointSectionTitle: string;
    apiSectionTitle: string;
    apiSectionDescription: string;
    requiredFieldsLabel: string;
    endpointLabel: string;
    headerLabel: string;
    headerDescription: string;
    curlLabel: string;
    jsLabel: string;
    noApiKeyNotice: string;
    successResponseLabel: string;
    successResponseDescription: string;
    afterSubmissionTitle: string;
    afterSubmissionSteps: string[];
    testApiTitle: string;
    testApiDescription: string;
    exampleRequestBodyLabel: string;
    copyCurlButtonLabel: string;
    copyJsonButtonLabel: string;
    successExplanationTitle: string;
    successExplanationBody: string;
    pipelineTitle: string;
    pipelineSteps: string[];
    advancedDocsTitle: string;
    apiReferenceTitle: string;
    rawApiExamplesLabel: string;
    troubleshootingSectionTitle: string;
    troubleshooting401Title: string;
    troubleshooting401Description: string;
    troubleshooting403Title: string;
    troubleshooting403Description: string;
    troubleshooting400Title: string;
    troubleshooting400Description: string;
    troubleshooting500Title: string;
    troubleshooting500Description: string;
    embedFormSectionTitle: string;
    embedFormSectionDescription: string;
    embedSnippetLabel: string;
    webhookSectionTitle: string;
    webhookSectionDescription: string;
    webhookUrlLabel: string;
    examplePayloadLabel: string;
    regenerateButton: string;
    regeneratedToast: string;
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
    hotLeadCallout: string;
  };
  leadsOnboarding: {
    title: string;
    subtitle: string;
    addManually: { title: string; description: string; cta: string };
    importCsv: { title: string; description: string; cta: string };
    connectApi: { title: string; description: string; cta: string };
    embedForm: { title: string; description: string; cta: string };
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
          "This is your daily command center. Every card and chart here reflects your pipeline in real time, scoped to the leads you can see.",
        bestPractices: [
          "Start each day by checking Today's Follow-ups before anything else.",
          "Review Hot Leads first — they're the most likely to convert.",
          "Scan Recent Activity to see what your team did while you were away.",
        ],
        important: [
          "Assigned Leads, Unassigned Leads, and Leads per Member are only visible to Admins.",
          "Every number here updates instantly — there's nothing to refresh or recalculate.",
        ],
        workflow: ["Check Today's Follow-ups", "Review Hot Leads", "Scan Recent Activity", "Act on anything overdue"],
      },
      leads: {
        explanation:
          "Every lead is scored automatically by AI the moment it arrives, then tracked through two independent stages: AI Qualification (how good the lead looks) and Sales Status (where you are in actually closing it).",
        bestPractices: [
          "Contact Hot leads within the first hour whenever possible.",
          "Keep Sales Status up to date — it powers Today's Follow-ups and Team Performance.",
          "Assign every lead to a specific salesperson so nothing falls through the cracks.",
        ],
        important: [
          "Lead Score and Status (Pending / Qualified / Appointment Scheduled) are set automatically by AI and never touched by Sales Status.",
          "Sales Status (New → Attempted Contact → ... → Won/Lost) is entirely manual — the AI never changes it for you.",
          "Only Admins can assign or reassign leads.",
        ],
        workflow: [
          "Receive Lead",
          "AI Qualification",
          "Assign Salesperson",
          "Contact Lead",
          "Schedule Follow-up",
          "Negotiation",
          "Won / Lost",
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
      appName: "AI Sales Assistant",
      overview: "Overview",
      dashboard: "Dashboard",
      leads: "Leads",
      myLeads: "My Leads",
      analytics: "Analytics",
      superAdmin: "Platform Admin",
      marketingCenter: "Marketing Center",
      settings: "Settings",
      signOut: "Sign Out",
      signIn: "Sign In",
      sectionWorkspace: "Workspace",
      sectionTeamManagement: "Team Management",
      sectionCompany: "Company",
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
      hotLeadLabel: "Hot Lead",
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
        headline: "Never Lose a Lead Again",
        subheadline: "Respond, qualify, and prioritize your prospects in under 60 seconds using AI.",
        primaryCtaGetStarted: "Get Started",
        secondaryCtaWatchDemo: "Watch Demo",
        trustMicrocopy: "No credit card required · Cancel anytime",
        demoComingSoon: "Demo video coming soon",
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
      howItWorks: {
        title: "How It Works",
        subtitle: "From form submission to a notified sales rep in seconds.",
        steps: [
          { title: "Customer submits a form", description: "A prospect fills out your bilingual intake form in seconds." },
          { title: "AI enriches company information", description: "We automatically enrich the lead with company and industry context." },
          { title: "AI scores the lead", description: "A composite score and buying-intent analysis are generated instantly." },
          { title: "Your team gets notified instantly", description: "Hot leads trigger real-time alerts so your team responds first." },
        ],
      },
      roi: {
        title: "The ROI Is Obvious",
        highlight: "If losing a single customer costs your business $5,000, AI Sales Assistant pays for itself.",
        benefits: [
          { title: "Faster response time", description: "Engage prospects in seconds, not hours, while intent is highest." },
          { title: "Higher conversion rates", description: "Prioritized, pre-qualified leads convert more often." },
          { title: "Better lead prioritization", description: "Your team spends time on the leads most likely to close." },
          { title: "Less manual work", description: "Automated scoring and routing removes manual triage entirely." },
        ],
      },
      whoIsThisFor: {
        title: "Who Is This For?",
        subtitle: "Built for any team that can't afford to let a lead go cold.",
        items: [
          { title: "Agencies", description: "Manage every client's pipeline without a single inquiry slipping through." },
          { title: "Real Estate", description: "Respond to buyer and renter inquiries before the competition does." },
          { title: "Consultants", description: "Qualify prospects automatically and spend your time on high-value calls." },
          { title: "Small Businesses", description: "Compete with bigger teams using instant, automated follow-up." },
        ],
      },
      metricsBar: {
        title: "Results teams see after switching",
        metrics: [
          { value: 10, suffix: "x", label: "Faster response" },
          { value: 3, suffix: "x", label: "More qualified leads" },
          { value: 90, suffix: "%", label: "Better follow-up" },
        ],
      },
      dashboardPreview: {
        title: "See It In Action",
        subtitle: "A live look at your dashboard — real leads, real scores, real time.",
        liveLabel: "Live",
      },
      testimonials: {
        title: "Trusted by Growing Teams",
        subtitle: "See what sales leaders are saying.",
        items: [
          {
            quote: "We stopped losing leads to slow response times. Our close rate jumped in the first month.",
            name: "Sarah Mitchell",
            title: "VP of Sales",
            company: "Northgate Realty",
          },
          {
            quote: "The lead scoring alone paid for the subscription. Our reps only chase leads worth chasing now.",
            name: "David Chen",
            title: "Director of Growth",
            company: "Chen & Associates Law",
          },
          {
            quote: "Setup took an afternoon. The instant notifications changed how fast our team follows up.",
            name: "Maria Alvarez",
            title: "Operations Manager",
            company: "Alvarez Auto Group",
          },
        ],
      },
      pricing: {
        title: "Simple, Transparent Pricing",
        subtitle: "Start free, upgrade as your pipeline grows.",
        mostPopularLabel: "Most Popular",
        plans: [
          { name: "Starter", price: "$99", priceSuffix: "/month", description: "For small teams getting started with lead automation.", cta: "Get Started", featured: false },
          { name: "Professional", price: "$299", priceSuffix: "/month", description: "For growing teams that need deeper insights and priority support.", cta: "Get Started", featured: true },
          { name: "Enterprise", price: "Custom", priceSuffix: "pricing", description: "For organizations with advanced security and integration needs.", cta: "Book a Demo", featured: false },
        ],
        features: [
          "Unlimited AI Lead Scoring",
          "Real-Time Notifications",
          "Operations Dashboard",
          "Team Management",
          "Priority Support",
        ],
      },
      features: {
        title: "Everything You Need to Convert More Leads",
        subtitle: "Purpose-built for high-value niches that can't afford slow follow-up.",
        items: [
          { title: "Instant Lead Scoring", description: "AI evaluates buying intent the moment a lead comes in, not hours later." },
          { title: "Smart Scheduling", description: "Qualified leads are automatically booked into your next open time slot." },
          { title: "Bilingual Intake", description: "Capture leads in English and Spanish with zero extra setup." },
          { title: "Real-Time Alerts", description: "Your team is notified the second a lead goes hot, on the channel they use." },
          { title: "Pipeline Analytics", description: "Track conversion trends, lead quality, and rep performance in one view." },
          { title: "Team Collaboration", description: "Notes, timelines, and activity logs keep your whole team aligned." },
        ],
      },
      integrations: {
        title: "Works With Your Existing Stack",
        subtitle: "Connect AI Sales Assistant to the tools your team already uses.",
        comingSoonLabel: "Coming Soon",
        items: [
          { name: "Slack", description: "Get hot lead alerts posted straight to your team channel." },
          { name: "HubSpot", description: "Sync qualified leads and activity into your CRM automatically." },
          { name: "Salesforce", description: "Push scored leads into your existing Salesforce pipeline." },
          { name: "Microsoft Teams", description: "Route notifications to Teams for teams that live in Microsoft 365." },
          { name: "Gmail", description: "Trigger follow-up emails the moment a lead is qualified." },
        ],
      },
      faq: {
        title: "Frequently Asked Questions",
        subtitle: "Everything you need to know before getting started.",
        items: [
          {
            question: "How fast does AI Sales Assistant respond to new leads?",
            answer: "Leads are scored and routed in under 60 seconds, so your team can respond while intent is highest.",
          },
          {
            question: "Do I need to install anything?",
            answer: "No complex installation required. Just create your account, configure your workspace, and optionally connect your website or API. Install our mobile app if you want real-time notifications on the go — you'll be up and running in just a few minutes.",
          },
          {
            question: "Is my data secure?",
            answer: "Yes. All data is encrypted in transit and at rest, and we never share or sell your leads.",
          },
          {
            question: "Can I use this in Spanish and English?",
            answer: "Yes — the entire intake experience and dashboard support both languages out of the box.",
          },
          {
            question: "What happens to leads that aren't ready to buy?",
            answer: "They're automatically added to a nurture sequence so your team can follow up at the right time.",
          },
          {
            question: "Can I cancel anytime?",
            answer: "Yes, every plan is month-to-month with no long-term contract required.",
          },
          {
            question: "What is SoftUnited AI?",
            answer: "An AI-powered sales assistant that captures, qualifies, and follows up with your leads automatically, so no opportunity slips through the cracks.",
          },
          {
            question: "How does AI follow up with my leads?",
            answer: "The assistant messages new leads instantly on their preferred channel, answers common questions, and hands off hot leads to your team the moment they're ready to buy.",
          },
          {
            question: "Can I import my existing leads?",
            answer: "Yes — bring leads in through our API, a website embed form, or webhooks from tools like Zapier and your CRM.",
          },
          {
            question: "What happens after my free trial ends?",
            answer: "You keep your data and setup — just choose a paid plan to keep leads flowing in. No surprise charges, ever.",
          },
          {
            question: "Can I change my plan later?",
            answer: "Anytime. Upgrade, downgrade, or cancel directly from your billing settings with no penalties.",
          },
          {
            question: "Do you offer integrations?",
            answer: "Yes — connect Slack, webhooks, and your favorite automation tools, with more integrations added regularly.",
          },
          {
            question: "How does SoftUnited AI work?",
            answer: "It's simple: 1) create your account, 2) import or capture leads from your website, API, or integrations, 3) our AI automatically follows up with each one, 4) you get notified instantly by email or the mobile app, 5) you manage everything from your dashboard, and 6) you convert more leads into customers.",
          },
          {
            question: "Why should I use SoftUnited AI?",
            answer: "Because every lead you don't follow up on fast enough is a lost sale. SoftUnited AI responds instantly, works 24/7, and keeps every opportunity organized — so you save time, respond faster, increase conversions, and grow your business without lifting a finger.",
          },
          {
            question: "How do notifications work?",
            answer: "You'll never miss important lead activity. SoftUnited AI sends instant alerts by email and through the mobile app, so you get real-time updates the moment a lead engages, replies, or is ready to buy.",
          },
        ],
      },
      finalCta: {
        headline: "See AI Sales Assistant in Action",
        subheadline:
          "Watch a product demo showing how AI Sales Assistant automatically qualifies new leads, identifies Hot Leads, instantly notifies your sales team, schedules follow-ups, and helps convert more leads into customers.",
        watchDemoButton: "Watch Product Demo",
      },
      trustBadges: {
        security: "Bank-Level Security",
        gdpr: "GDPR Compliant",
        fastResponse: "< 60s Response Time",
        aiPowered: "AI-Powered",
      },
      footer: {
        tagline: "AI-powered lead management and sales automation.",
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
      leadScoreLabel: "Lead Score",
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
    leads: {
      title: "Leads",
      subtitle: "Search, filter, and manage every lead in your pipeline.",
      searchPlaceholder: "Search by name, email, or company...",
      columns: {
        name: "Name",
        company: "Company",
        email: "Email",
        industry: "Industry",
        score: "Score",
        status: "Status",
        salesStatus: "Sales Status",
        nextFollowUp: "Next Follow-up",
        date: "Date",
        source: "Source",
        assignedTo: "Assigned To",
        unassigned: "Unassigned",
        actions: "Actions",
      },
      filters: {
        statusLabel: "Status",
        allStatuses: "All Statuses",
        industryLabel: "Industry",
        allIndustries: "All Industries",
        salesStatusLabel: "Sales Status",
        allSalesStatuses: "All Sales Statuses",
        assigneeLabel: "Assigned To",
        assigneeAllLeads: "All Leads",
        assigneeMyLeads: "My Leads",
        assigneeUnassigned: "Unassigned",
      },
      emptyTitle: "No leads yet",
      emptyDescription: "Leads submitted through your intake form will appear here.",
      pagination: {
        previous: "Previous",
        next: "Next",
        pageOf: "Page {current} of {total}",
      },
      member: {
        title: "My Leads",
        subtitle: "Leads assigned to you by your team, all in one place.",
        emptyTitle: "No assigned leads",
        emptyDescription: "You don't have any assigned leads yet. Once a lead is assigned to you, it'll show up here.",
      },
      hotLeadsFilter: {
        label: "Hot Leads",
        priorityLabel: "Priority Leads",
        attentionMessage: "You have {count} Hot Leads requiring attention.",
        emptyTitle: "No Hot Leads right now",
        emptyDescription: "Leads scoring 80 or higher will show up here as soon as they come in.",
      },
    },
    leadDetail: {
      backToLeads: "Back to Leads",
      leadInfoTitle: "Lead Information",
      companyInfoTitle: "Company Information",
      aiAnalysisTitle: "AI Analysis",
      intentLabel: "Client Intent",
      recommendedActionLabel: "Recommended Action",
      confidenceLabel: "Confidence",
      notesTitle: "Notes",
      notesEmpty: "No notes yet.",
      notesPlaceholder: "Add a note about this lead...",
      addNoteButton: "Add Note",
      timelineTitle: "Timeline",
      timelineEmpty: "No activity recorded yet.",
      intentLabels: {
        PURCHASING: "Purchasing",
        READY_TO_BUY: "Ready to Buy",
        DECISION_MAKER: "Decision Maker Engaged",
        PRICE_EVALUATION: "Evaluating Price",
        COMPARING_OPTIONS: "Comparing Options",
        EARLY_RESEARCH: "Early Research",
        GENERAL_INQUIRY: "General Inquiry",
      },
      actionLabels: {
        CONTACT_IMMEDIATELY: "Contact immediately",
        CONFIRM_APPOINTMENT: "Confirm the scheduled appointment",
        SCHEDULE_FOLLOWUP: "Schedule a follow-up call",
        NURTURE_SEQUENCE: "Add to nurture sequence",
      },
      aiExplanation: {
        hotTitle: "Why this lead is HOT",
        warmTitle: "Why this lead is WARM",
        coldTitle: "Why this lead still needs nurturing",
        positiveSignalsTitle: "Detected Buying Signals",
        negativeSignalsTitle: "Points of Caution",
        urgencySignalsTitle: "Urgency Signals",
        comboBonusTitle: "Combination Bonus",
        buyingStageTitle: "Buying Stage",
        quotePrefix: "Client said",
        noSignalsDetected: "No explicit buying signals detected yet — the score reflects the niche baseline.",
        confidenceLevels: { high: "High", medium: "Medium", low: "Low" },
        signalCategoryLabels: {
          GENERAL_INTEREST: "General interest",
          PRICING: "Asked about pricing",
          DEMO_REQUEST: "Requested a demo",
          COMPARISON: "Comparing options",
          BUDGET_APPROVED: "Budget approved",
          DECISION_AUTHORITY: "Is the decision maker",
          READY_TO_BUY: "Ready to buy",
          PURCHASE_IMMEDIATE: "Wants to purchase now",
          PROCUREMENT: "In procurement/contract stage",
          PURCHASE_COMMITMENT: "Committed to purchase",
          NEGATIVE: "Hesitation or objection",
        },
        comboBonusLabels: {
          budget_ready_urgent: "Budget approved + ready to buy + urgency",
          demo_ready_combo: "Requested a demo while ready to buy",
          procurement_budget_combo: "Procurement moving with approved budget",
          authority_ready_combo: "Decision maker ready to proceed",
          price_comparison_combo: "Actively comparing on price",
        },
      },
      statusUpdateLabel: "Update status",
      deleteLeadButton: "Delete lead",
      deleteLeadConfirm: "Delete this lead? This cannot be undone.",
      assignedToLabel: "Assigned To",
      assignedToUpdateLabel: "Reassign lead",
      assignedToUnassignedOption: "Unassigned",
      assignedToUnassignedBadge: "Unassigned",
    },
    followUp: {
      cardTitle: "Follow-up",
      salesStatusLabel: "Sales Status",
      nextActionLabel: "Next Action",
      followUpAtLabel: "Follow-up Date & Time",
      nextActionNone: "No action set",
      saveButton: "Save",
      saveButtonLoading: "Saving...",
      salesStatusOptions: {
        NEW: "New",
        ATTEMPTED_CONTACT: "Attempted Contact",
        CONTACTED: "Contacted",
        FOLLOW_UP_SCHEDULED: "Follow-up Scheduled",
        NEGOTIATING: "Negotiating",
        WON: "Won",
        LOST: "Lost",
      },
      nextActionOptions: {
        CALL: "Call",
        EMAIL: "Email",
        WHATSAPP: "WhatsApp",
        MEETING: "Meeting",
        DEMO: "Demo",
        PROPOSAL: "Proposal",
        OTHER: "Other",
      },
      todaysFollowUpsTitle: "Today's Follow-ups",
      todaysFollowUpsEmpty: "No follow-ups scheduled for today.",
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
      title: "Overview",
      subtitle: "Your pipeline at a glance.",
      memberSubtitle: "Your leads and follow-ups, at a glance.",
      memberTitle: "Dashboard",
      todaysSummaryTitle: "Today's Summary",
      followUpsTodayLabel: "Follow-ups Today",
      overdueLabel: "Overdue",
      totalLeads: "Total Leads",
      hotLeads: "Hot Leads",
      averageLeadScore: "Average Lead Score",
      newLeadsToday: "New Leads Today",
      assignedLeads: "Assigned Leads",
      unassignedLeads: "Unassigned Leads",
      leadsPerMemberTitle: "Leads per Member",
      leadsPerMemberEmpty: "No leads assigned yet.",
      leadsByDayChartTitle: "Leads by Day",
      leadsByScoreChartTitle: "Leads by Score",
      leadsByIndustryChartTitle: "Leads by Industry",
      conversionTrendChartTitle: "Conversion Trends",
      recentActivityTitle: "Recent Activity",
      recentActivityCountLabel: "activities",
      recentActivitySystemLabel: "System",
      noActivity: "No activity yet",
      emptyStateTitle: "No leads yet",
      emptyStateDescription: "Once leads start coming in for your company, they'll show up here.",
      myTasks: {
        title: "My Tasks",
        subtitle: "Overdue and upcoming follow-ups.",
        empty: "No tasks right now. You're all caught up.",
        statusOverdue: "Overdue",
        statusToday: "Today",
        statusTomorrow: "Tomorrow",
        statusUpcoming: "Upcoming",
      },
      myLeadsPreview: {
        title: "My Leads",
        viewAllLink: "View all leads",
      },
    },
    analyticsPage: {
      title: "Analytics",
      subtitle: "Pipeline forecasting, industry performance, and agent response speed.",
      statActivePushDevices: "Active Push Devices",
      statIosDevices: "iOS Devices",
      statAndroidDevices: "Android Devices",
      statAvgResponseTime: "Avg. Response Time (sec)",
      leadVolumeForecastTitle: "Lead Volume Forecast",
      leadVolumeNewLeadsLabel: "New Leads",
      leadVolumeCumulativeLabel: "Cumulative Leads",
      industryDominanceMatrixTitle: "Industry Dominance Matrix",
      industryDominancePipelineValueLabel: "Pipeline Value",
      agentResponseSpeedTitle: "Agent Response Speed Metrics",
      agentResponseSpeedAverageLabel: "Average",
      emptyStateTitle: "No data yet",
    },
    superAdminPage: {
      title: "Platform Admin",
      subtitle: "Cross-tenant platform activity — lead, notification, and workspace volume across every company.",
      statTotalCompanies: "Total Companies",
      statTotalUsers: "Total Users",
      statTotalLeads: "Total Leads",
      statHotLeads: "Hot Leads",
      statNotificationsSent: "Notifications Sent",
      companyTableTitle: "Companies",
      companyTableName: "Company",
      companyTableUsers: "Users",
      companyTableLeads: "Leads",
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
      statsLeadsUpdated: "Leads Updated",
      statsNotesAdded: "Notes Added",
      statsSalesStatusChanges: "Sales Status Changes",
      statsFollowUpsScheduled: "Follow-ups Scheduled",
      statsLastLogin: "Last Login",
      statsLastActivity: "Last Activity",
      never: "Never",
      futureReadyTitle: "Lead Performance",
      futureReadyNotice: "Performance across leads assigned to this member.",
      statsAssignedLeads: "Assigned Leads",
      statsWonLeads: "Won Leads",
      statsLostLeads: "Lost Leads",
      statsFollowUpsDue: "Follow-ups Due",
      statsHotLeads: "Hot Leads",
      statsNegotiating: "Negotiating",
      statsConversionRate: "Conversion Rate",
      activityTitle: "Recent Activity",
      activityEmptyState: "No activity yet.",
    },
    teamPerformance: {
      navLink: "Team Performance",
      backLink: "Back to Team",
      title: "Team Performance",
      subtitle: "See what your sales team has done, at a glance.",
      overviewTotalMembers: "Total Members",
      overviewActiveMembers: "Active Members",
      overviewAssignedLeads: "Assigned Leads",
      overviewHotLeads: "Hot Leads",
      overviewNegotiating: "Negotiating",
      overviewWon: "Won",
      overviewLost: "Lost",
      overviewFollowUpsToday: "Today's Follow-ups",
      overviewFollowUpsOverdue: "Overdue Follow-ups",
      overviewActiveToday: "Active Today",
      overviewNoActivityToday: "No Activity Today",
      sectionSnapshotTitle: "Today's Snapshot",
      sectionLeaderboardTitle: "Team Leaderboard",
      sectionNeedsAttentionTitle: "Needs Attention",
      topPerformersTitle: "Most Productive This Week",
      topPerformersEmptyState: "No activity yet this week.",
      attentionOverdueTitle: "Overdue Follow-ups",
      attentionOverdueEmptyState: "No overdue follow-ups. Nice work.",
      attentionUnassignedHotTitle: "Unassigned Hot Leads",
      attentionUnassignedHotEmptyState: "No unassigned hot leads.",
      attentionNoActivityEmptyState: "Everyone has been active today.",
      viewLeadLink: "View lead",
      tableTitle: "Team Performance",
      tableEmptyState: "No team members yet.",
      tableMember: "Member",
      tableAssignedLeads: "Assigned Leads",
      tableHot: "Hot",
      tableNegotiating: "Negotiating",
      tableWon: "Won",
      tableLost: "Lost",
      tableFollowUpsDue: "Follow-ups Due",
      tableNotesAdded: "Notes Added",
      tableStatusChanges: "Lead Progress",
      tableLastActivity: "Last Activity",
      tableLastLogin: "Last Login",
      tableConversionRate: "Conversion Rate",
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
      activityTypeLeadAssigned: "Assigned Lead",
      activityTypeLeadReassigned: "Reassigned Lead",
      activityTypeNoteAdded: "Added Note",
      activityTypeSalesStatusChanged: "Changed Sales Status",
      activityTypeLeadWon: "Lead Won",
      activityTypeLeadLost: "Lead Lost",
      activityTypeFollowupScheduled: "Scheduled Follow-up",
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
    addLead: {
      button: "+ Add Lead",
      modalTitle: "Add a Lead",
      modalSubtitle: "Manually enter a lead's details to add them to your pipeline.",
      firstNameLabel: "First Name",
      firstNamePlaceholder: "Jane",
      lastNameLabel: "Last Name",
      lastNamePlaceholder: "Doe",
      emailLabel: "Email",
      emailPlaceholder: "jane@example.com",
      phoneLabel: "Phone",
      phonePlaceholder: "+1 555 234 9821",
      companyLabel: "Company",
      companyPlaceholder: "Example Realty Group",
      industryLabel: "Industry",
      industryOtherOption: "Other",
      industryOtherPlaceholder: "Enter industry",
      sourceLabel: "Source",
      sourceOptions: {
        referral: "Referral",
        website: "Website",
        coldCall: "Cold Call",
        tradeShow: "Trade Show",
        socialMedia: "Social Media",
        advertisement: "Advertisement",
        other: "Other",
      },
      sourceOtherPlaceholder: "Enter source",
      notesLabel: "Notes",
      notesPlaceholder: "Anything useful for the sales team...",
      statusLabel: "Status",
      cancelButton: "Cancel",
      saveButton: "Save Lead",
      saveButtonLoading: "Saving...",
      successToastTitle: "Lead added",
      successToastDescription: "The lead now appears in your pipeline.",
      genericError: "Failed to save this lead. Please try again.",
    },
    csvImport: {
      button: "Import Leads",
      modalTitle: "Import Leads from CSV or Excel",
      stepUpload: "Upload",
      stepMap: "Map Columns",
      stepSummary: "Summary",
      fileInputLabel: "CSV or Excel file",
      chooseFileButton: "Choose File",
      noFileError: "Choose a CSV or Excel (.xlsx) file to continue.",
      parseError: "Couldn't read that file. Make sure it's a valid .csv or .xlsx file.",
      missingRequiredColumnError:
        "We couldn't find a Name column. Make sure your CSV has a column like \"Name\" or \"Full Name\", or separate \"First Name\"/\"Last Name\" columns.",
      previewDescription: "We automatically matched your columns. Here's a preview of the first rows before importing.",
      previewHeader: "Preview",
      fieldOptions: {
        firstName: "First Name",
        lastName: "Last Name",
        fullName: "Name",
        email: "Email",
        phone: "Phone",
        companyName: "Company",
        nicho: "Industry",
        source: "Source",
        message: "Notes",
        status: "Status",
        ignore: "Don't import",
      },
      backButton: "Back",
      continueButton: "Continue",
      importButton: "Import Leads",
      importButtonLoading: "Importing...",
      summaryTitle: "Import complete",
      summaryTotal: "Rows processed",
      summarySucceeded: "Imported",
      summaryDuplicates: "Duplicates",
      summaryFailed: "Failed",
      summarySkipped: "Skipped",
      summaryErrorsHeader: "Issues",
      doneButton: "Done",
      genericError: "Import failed. Please try again.",
    },
    leadIngestionSettings: {
      title: "Lead Ingestion",
      subtitle: "Bring real leads in from your API, website, or automations.",
      onboardingTitle: "How it works",
      onboardingStep1Title: "Generate your API key",
      onboardingStep1Description: "Create a key in the API Keys section above. You'll only see the full key once, so copy it right away.",
      onboardingStep2Title: "Send your first lead",
      onboardingStep2Description: "Use the Quick Test below to send a sample lead with cURL, or call the endpoint from your own system.",
      onboardingStep3Title: "See the AI-qualified lead inside your dashboard",
      onboardingStep3Description: "Within seconds it appears with a score, buyer intent, and a recommended next action.",
      copyEndpointLabel: "Copy endpoint URL",
      endpointSectionTitle: "Endpoint",
      apiSectionTitle: "API Access",
      apiSectionDescription: "POST JSON to create a lead using one of your API keys above.",
      requiredFieldsLabel: "Required fields: name, email, phone, nicho, message. Optional: companyName.",
      endpointLabel: "Endpoint: POST /api/v1/sales/assistant",
      headerLabel: "Required header: x-api-key",
      headerDescription:
        "Every request must include your API key in the x-api-key header. Without it, the lead is not attached to your workspace and won't appear in your Leads dashboard — it's captured under the public demo account instead.",
      curlLabel: "cURL",
      jsLabel: "JavaScript (fetch)",
      noApiKeyNotice: "Generate an API key above to see a working example.",
      successResponseLabel: "Successful response: HTTP 201 Created",
      successResponseDescription:
        "A 201 response means the lead was successfully received and stored in your workspace. The response body includes the saved lead, its id, and companyId — confirm the companyId matches your workspace before troubleshooting further.",
      afterSubmissionTitle: "What happens after a 201 response",
      afterSubmissionSteps: [
        "The lead is analyzed by AI.",
        "A lead score is calculated.",
        "Buyer intent is detected.",
        "A recommended next action is generated.",
        "The lead appears in your Leads dashboard.",
      ],
      testApiTitle: "Quick Test",
      testApiDescription:
        "Copy the example below and send it with your API key. A 201 response means it worked — the lead shows up in your dashboard right away.",
      exampleRequestBodyLabel: "Example request body",
      copyCurlButtonLabel: "Copy cURL",
      copyJsonButtonLabel: "Copy JSON",
      successExplanationTitle: "HTTP 201 Created",
      successExplanationBody:
        "Your lead was received successfully. Our AI analyzed the lead, calculated the score, detected buying intent, and added it to your sales dashboard.",
      pipelineTitle: "From submission to your dashboard",
      pipelineSteps: ["Incoming Lead", "AI Qualification", "Lead Score", "Sales Dashboard"],
      advancedDocsTitle: "Advanced Documentation",
      apiReferenceTitle: "API Reference & Examples",
      rawApiExamplesLabel: "Raw API examples",
      troubleshootingSectionTitle: "Troubleshooting",
      troubleshooting401Title: "401 Invalid API Key",
      troubleshooting401Description:
        "The x-api-key header is missing, misspelled, or the key has been revoked. Copy the key exactly as shown when it was generated, or create a new one above.",
      troubleshooting403Title: "403 Unauthorized workspace",
      troubleshooting403Description:
        "Your key is valid, but your workspace's current plan doesn't include API access, or you've reached your plan's lead limit. Upgrade your plan to continue sending live leads.",
      troubleshooting400Title: "400 Validation error",
      troubleshooting400Description:
        "The request body is missing a required field (name, email, phone, nicho, message) or a field has an invalid format. The response's error message names the exact field.",
      troubleshooting500Title: "500 Server error",
      troubleshooting500Description:
        "Something went wrong while saving the lead on our end. Retry the request — if it keeps failing, contact support with the timestamp of the failed request.",
      embedFormSectionTitle: "Website Embed Form",
      embedFormSectionDescription: "Paste this snippet into your website to capture leads directly into your pipeline.",
      embedSnippetLabel: "Embed snippet",
      webhookSectionTitle: "Webhooks",
      webhookSectionDescription: "Send a JSON payload to this URL from Zapier, your CRM, or any automation to create a lead.",
      webhookUrlLabel: "Webhook URL",
      examplePayloadLabel: "Example payload",
      regenerateButton: "Regenerate",
      regeneratedToast: "A new URL was generated. Update anywhere the old one was used.",
    },
    integrations: {
      title: "Integrations",
      subtitle: "Connect the tools you already use to send leads automatically.",
      comingSoonBadge: "Coming Soon",
      connectButton: "Connect",
      facebookLeadAds: { name: "Facebook Lead Ads", description: "Sync leads captured from your Facebook lead forms." },
      zapier: {
        name: "Zapier",
        description: "Send leads from 6000+ apps using Zapier's Webhooks action.",
        viewWebhookLink: "View webhook setup",
      },
      hubspot: { name: "HubSpot", description: "Two-way sync with your HubSpot CRM contacts." },
      salesforce: { name: "Salesforce", description: "Push qualified leads straight into Salesforce." },
    },
    mobileApp: {
      pageTitle: "AI Sales Assistant Mobile",
      pageDescription:
        "Manage leads, get hot-lead alerts, and stay on top of your pipeline from your Android phone.",
      versionLabel: "Version",
      lastUpdatedLabel: "Last updated",
      requirementsTitle: "Android requirements",
      requirements: [
        "Android 8.0 (Oreo) or higher",
        "Around 40 MB of free storage",
        "An internet connection to sync leads",
      ],
      downloadButtonLabel: "Download for Android",
      downloadUnavailableLabel: "Download coming soon",
      qrCaption: "Scan to open this page on your phone",
      installTitle: "Installation instructions",
      installSteps: [
        'Tap "Download for Android" and wait for the file to finish downloading.',
        "Open the downloaded file. If prompted, allow installs from this browser/source in Settings.",
        'Tap "Install" and wait for the app to finish installing.',
        "Open AI Sales Assistant and sign in with your existing account.",
      ],
      settingsSectionTitle: "Mobile App",
      settingsSectionSubtitle: "Share the Android app with your team using the QR code or download link below.",
      hotLeadCallout: "Install the mobile app to receive Hot Lead notifications instantly.",
    },
    leadsOnboarding: {
      title: "Get your first leads in",
      subtitle: "Choose how you'd like to start capturing real leads.",
      addManually: {
        title: "Add manually",
        description: "Enter a lead's details yourself in a couple of clicks.",
        cta: "Add a Lead",
      },
      importCsv: {
        title: "Import a CSV",
        description: "Bulk-upload leads from a spreadsheet export.",
        cta: "Import CSV",
      },
      connectApi: {
        title: "Connect your API",
        description: "POST leads from your own systems using an API key.",
        cta: "View API Docs",
      },
      embedForm: {
        title: "Embed a website form",
        description: "Drop a snippet on your site to capture visitors as leads.",
        cta: "Get Embed Code",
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
          AI_SALES_ASSISTANT: "AI Sales Assistant",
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
          "Este es tu centro de control diario. Cada tarjeta y gráfico refleja tu embudo de ventas en tiempo real, según los clientes potenciales que puedes ver.",
        bestPractices: [
          "Empieza cada día revisando los Seguimientos de Hoy antes que nada.",
          "Revisa primero los Clientes Potenciales Calientes — son los más propensos a convertir.",
          "Consulta la Actividad Reciente para ver qué hizo tu equipo mientras no estabas.",
        ],
        important: [
          "Clientes Asignados, Sin Asignar y Clientes por Miembro solo son visibles para Administradores.",
          "Cada número aquí se actualiza al instante — no hay nada que refrescar ni recalcular.",
        ],
        workflow: [
          "Revisar Seguimientos de Hoy",
          "Revisar Clientes Calientes",
          "Consultar Actividad Reciente",
          "Actuar sobre lo que esté atrasado",
        ],
      },
      leads: {
        explanation:
          "Cada cliente potencial recibe una puntuación automática de la IA en el momento en que llega, y luego se sigue en dos etapas independientes: Calificación IA (qué tan bueno se ve el cliente) y Estado de Venta (en qué punto estás para cerrarlo).",
        bestPractices: [
          "Contacta a los clientes Calientes dentro de la primera hora siempre que sea posible.",
          "Mantén el Estado de Venta actualizado — impulsa los Seguimientos de Hoy y el Rendimiento del Equipo.",
          "Asigna cada cliente potencial a un vendedor específico para que nada se pierda.",
        ],
        important: [
          "La Puntuación y el Estado (Pendiente / Calificado / Cita Agendada) los establece la IA automáticamente y nunca los modifica el Estado de Venta.",
          "El Estado de Venta (Nuevo → Contacto Intentado → ... → Ganado/Perdido) es totalmente manual — la IA nunca lo cambia por ti.",
          "Solo los Administradores pueden asignar o reasignar clientes potenciales.",
        ],
        workflow: [
          "Recibir Cliente Potencial",
          "Calificación IA",
          "Asignar Vendedor",
          "Contactar Cliente",
          "Programar Seguimiento",
          "Negociación",
          "Ganado / Perdido",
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
      appName: "Asistente de Ventas IA",
      overview: "Resumen",
      dashboard: "Panel de Control",
      leads: "Clientes Potenciales",
      myLeads: "Mis Clientes Potenciales",
      analytics: "Analítica",
      superAdmin: "Administración de Plataforma",
      marketingCenter: "Centro de Marketing",
      settings: "Configuración",
      signOut: "Cerrar Sesión",
      signIn: "Iniciar Sesión",
      sectionWorkspace: "Espacio de Trabajo",
      sectionTeamManagement: "Gestión de Equipo",
      sectionCompany: "Empresa",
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
      hotLeadLabel: "Cliente Potencial Caliente",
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
        headline: "Nunca Pierdas un Cliente Potencial",
        subheadline: "Responde, califica y prioriza a tus prospectos en menos de 60 segundos usando IA.",
        primaryCtaGetStarted: "Comenzar",
        secondaryCtaWatchDemo: "Ver Demo",
        trustMicrocopy: "No se requiere tarjeta de crédito · Cancela cuando quieras",
        demoComingSoon: "Video de demostración próximamente",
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
      howItWorks: {
        title: "Cómo Funciona",
        subtitle: "Desde el envío del formulario hasta notificar a un representante en segundos.",
        steps: [
          { title: "El cliente envía un formulario", description: "Un prospecto completa tu formulario bilingüe en segundos." },
          { title: "La IA enriquece la información de la empresa", description: "Enriquecemos automáticamente el cliente potencial con contexto de empresa e industria." },
          { title: "La IA califica al cliente potencial", description: "Se genera al instante un puntaje compuesto y un análisis de intención de compra." },
          { title: "Tu equipo recibe una notificación instantánea", description: "Los clientes potenciales calientes activan alertas en tiempo real para que tu equipo responda primero." },
        ],
      },
      roi: {
        title: "El Retorno de Inversión Es Evidente",
        highlight: "Si perder un solo cliente le cuesta a tu negocio $5,000, AI Sales Assistant se paga solo.",
        benefits: [
          { title: "Tiempo de respuesta más rápido", description: "Contacta a los prospectos en segundos, no en horas, cuando la intención es más alta." },
          { title: "Mayores tasas de conversión", description: "Los clientes potenciales priorizados y precalificados convierten más." },
          { title: "Mejor priorización de clientes potenciales", description: "Tu equipo dedica tiempo a los clientes potenciales con más probabilidad de cerrar." },
          { title: "Menos trabajo manual", description: "La calificación y enrutamiento automatizados eliminan por completo la clasificación manual." },
        ],
      },
      whoIsThisFor: {
        title: "¿Para Quién Es Esto?",
        subtitle: "Ideal para cualquier equipo que no puede darse el lujo de dejar enfriar un cliente potencial.",
        items: [
          { title: "Agencias", description: "Gestiona el pipeline de cada cliente sin que se te escape ni una sola consulta." },
          { title: "Bienes Raíces", description: "Responde a compradores e inquilinos antes que la competencia." },
          { title: "Consultores", description: "Califica prospectos automáticamente y dedica tu tiempo a las llamadas de más valor." },
          { title: "Pequeños Negocios", description: "Compite con equipos más grandes usando seguimiento instantáneo y automatizado." },
        ],
      },
      metricsBar: {
        title: "Resultados que ven los equipos al cambiar",
        metrics: [
          { value: 10, suffix: "x", label: "Respuesta más rápida" },
          { value: 3, suffix: "x", label: "Más leads calificados" },
          { value: 90, suffix: "%", label: "Mejor seguimiento" },
        ],
      },
      dashboardPreview: {
        title: "Míralo en Acción",
        subtitle: "Una vista en vivo de tu panel — leads reales, puntajes reales, en tiempo real.",
        liveLabel: "En Vivo",
      },
      testimonials: {
        title: "La Confianza de Equipos en Crecimiento",
        subtitle: "Esto dicen los líderes de ventas.",
        items: [
          {
            quote: "Dejamos de perder clientes potenciales por respuestas lentas. Nuestra tasa de cierre subió en el primer mes.",
            name: "Sarah Mitchell",
            title: "VP de Ventas",
            company: "Northgate Realty",
          },
          {
            quote: "Solo la calificación de clientes potenciales pagó la suscripción. Nuestros representantes ahora solo persiguen lo que vale la pena.",
            name: "David Chen",
            title: "Director de Crecimiento",
            company: "Chen & Associates Law",
          },
          {
            quote: "La configuración tomó una tarde. Las notificaciones instantáneas cambiaron la velocidad de seguimiento de nuestro equipo.",
            name: "Maria Alvarez",
            title: "Gerente de Operaciones",
            company: "Alvarez Auto Group",
          },
        ],
      },
      pricing: {
        title: "Precios Simples y Transparentes",
        subtitle: "Comienza gratis, mejora a medida que crece tu cartera.",
        mostPopularLabel: "Más Popular",
        plans: [
          { name: "Starter", price: "$99", priceSuffix: "/mes", description: "Para equipos pequeños que inician con la automatización de clientes potenciales.", cta: "Comenzar", featured: false },
          { name: "Professional", price: "$299", priceSuffix: "/mes", description: "Para equipos en crecimiento que necesitan más información y soporte prioritario.", cta: "Comenzar", featured: true },
          { name: "Enterprise", price: "Personalizado", priceSuffix: "", description: "Para organizaciones con necesidades avanzadas de seguridad e integración.", cta: "Agendar Demo", featured: false },
        ],
        features: [
          "Calificación ilimitada de clientes potenciales con IA",
          "Notificaciones en tiempo real",
          "Panel de operaciones",
          "Gestión de equipos",
          "Soporte prioritario",
        ],
      },
      features: {
        title: "Todo lo que Necesitas para Convertir Más Clientes",
        subtitle: "Diseñado para nichos de alto valor que no pueden permitirse un seguimiento lento.",
        items: [
          { title: "Calificación Instantánea", description: "La IA evalúa la intención de compra en el momento en que llega un cliente potencial." },
          { title: "Agenda Inteligente", description: "Los clientes potenciales calificados se agendan automáticamente en el próximo horario disponible." },
          { title: "Recepción Bilingüe", description: "Captura clientes potenciales en inglés y español sin configuración adicional." },
          { title: "Alertas en Tiempo Real", description: "Tu equipo es notificado en el momento en que un cliente potencial se pone caliente." },
          { title: "Analítica de Cartera", description: "Sigue las tendencias de conversión, calidad y desempeño del equipo en un solo lugar." },
          { title: "Colaboración en Equipo", description: "Notas, cronologías y registros de actividad mantienen a todo el equipo alineado." },
        ],
      },
      integrations: {
        title: "Funciona con tus Herramientas Actuales",
        subtitle: "Conecta AI Sales Assistant con las herramientas que tu equipo ya usa.",
        comingSoonLabel: "Próximamente",
        items: [
          { name: "Slack", description: "Recibe alertas de clientes potenciales calientes directo en tu canal de equipo." },
          { name: "HubSpot", description: "Sincroniza clientes potenciales calificados y actividad con tu CRM automáticamente." },
          { name: "Salesforce", description: "Envía clientes potenciales calificados a tu cartera existente en Salesforce." },
          { name: "Microsoft Teams", description: "Enruta notificaciones a Teams para equipos que trabajan en Microsoft 365." },
          { name: "Gmail", description: "Activa correos de seguimiento en el momento en que un cliente potencial se califica." },
        ],
      },
      faq: {
        title: "Preguntas Frecuentes",
        subtitle: "Todo lo que necesitas saber antes de comenzar.",
        items: [
          {
            question: "¿Qué tan rápido responde AI Sales Assistant a nuevos clientes potenciales?",
            answer: "Los clientes potenciales se califican y enrutan en menos de 60 segundos, para que tu equipo responda cuando la intención es más alta.",
          },
          {
            question: "¿Necesito instalar algo?",
            answer: "No se requiere una instalación compleja. Solo crea tu cuenta, configura tu espacio de trabajo y, si quieres, conecta tu sitio web o API. Instala nuestra app móvil si deseas notificaciones en tiempo real — estarás operativo en solo unos minutos.",
          },
          {
            question: "¿Mis datos están seguros?",
            answer: "Sí. Todos los datos se cifran en tránsito y en reposo, y nunca compartimos ni vendemos tus clientes potenciales.",
          },
          {
            question: "¿Puedo usarlo en español e inglés?",
            answer: "Sí — toda la experiencia de recepción y el panel de control soportan ambos idiomas de forma nativa.",
          },
          {
            question: "¿Qué pasa con los clientes potenciales que no están listos para comprar?",
            answer: "Se agregan automáticamente a una secuencia de nutrición para que tu equipo dé seguimiento en el momento adecuado.",
          },
          {
            question: "¿Puedo cancelar cuando quiera?",
            answer: "Sí, todos los planes son mes a mes sin contrato a largo plazo.",
          },
          {
            question: "¿Qué es SoftUnited AI?",
            answer: "Un asistente de ventas con IA que capta, califica y da seguimiento a tus clientes potenciales automáticamente, para que ninguna oportunidad se pierda.",
          },
          {
            question: "¿Cómo da seguimiento la IA a mis clientes potenciales?",
            answer: "El asistente contacta a los nuevos clientes potenciales al instante por su canal preferido, responde preguntas comunes y transfiere a tu equipo los que están listos para comprar.",
          },
          {
            question: "¿Puedo importar mis clientes potenciales existentes?",
            answer: "Sí — impórtalos mediante nuestra API, un formulario embebido en tu sitio o webhooks desde herramientas como Zapier y tu CRM.",
          },
          {
            question: "¿Qué pasa cuando termina mi prueba gratuita?",
            answer: "Conservas tus datos y configuración — solo elige un plan de pago para seguir recibiendo clientes potenciales. Sin cargos sorpresa.",
          },
          {
            question: "¿Puedo cambiar mi plan más adelante?",
            answer: "Cuando quieras. Sube, baja o cancela directamente desde la configuración de facturación, sin penalizaciones.",
          },
          {
            question: "¿Ofrecen integraciones?",
            answer: "Sí — conecta Slack, webhooks y tus herramientas de automatización favoritas; agregamos más integraciones continuamente.",
          },
          {
            question: "¿Cómo funciona SoftUnited AI?",
            answer: "Es simple: 1) crea tu cuenta, 2) importa o capta clientes potenciales desde tu sitio web, API o integraciones, 3) nuestra IA da seguimiento automáticamente a cada uno, 4) recibes notificaciones al instante por correo o la app móvil, 5) gestionas todo desde tu panel de control, y 6) conviertes más clientes potenciales en clientes reales.",
          },
          {
            question: "¿Por qué debería usar SoftUnited AI?",
            answer: "Porque cada cliente potencial al que no das seguimiento a tiempo es una venta perdida. SoftUnited AI responde al instante, trabaja las 24 horas y mantiene cada oportunidad organizada — así ahorras tiempo, respondes más rápido, aumentas tus conversiones y haces crecer tu negocio sin esfuerzo adicional.",
          },
          {
            question: "¿Cómo funcionan las notificaciones?",
            answer: "Nunca te perderás actividad importante de tus clientes potenciales. SoftUnited AI envía alertas instantáneas por correo electrónico y por la app móvil, para que recibas actualizaciones en tiempo real en el momento en que un cliente potencial interactúa, responde o está listo para comprar.",
          },
        ],
      },
      finalCta: {
        headline: "Mira a AI Sales Assistant en Acción",
        subheadline:
          "Mira una demo del producto que muestra cómo AI Sales Assistant califica automáticamente nuevos clientes potenciales, identifica Hot Leads, notifica al instante a tu equipo de ventas, programa seguimientos y ayuda a convertir más clientes potenciales en clientes.",
        watchDemoButton: "Ver Demo del Producto",
      },
      trustBadges: {
        security: "Seguridad de Nivel Bancario",
        gdpr: "Cumple con GDPR",
        fastResponse: "Respuesta en < 60s",
        aiPowered: "Impulsado por IA",
      },
      footer: {
        tagline: "Gestión de clientes potenciales y automatización de ventas impulsada por IA.",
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
      leadScoreLabel: "Puntaje del Cliente",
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
    leads: {
      title: "Clientes Potenciales",
      subtitle: "Busca, filtra y gestiona cada cliente potencial en tu cartera.",
      searchPlaceholder: "Buscar por nombre, correo o empresa...",
      columns: {
        name: "Nombre",
        company: "Empresa",
        email: "Correo",
        industry: "Industria",
        score: "Puntaje",
        status: "Estado",
        salesStatus: "Estado de Venta",
        nextFollowUp: "Próximo Seguimiento",
        date: "Fecha",
        source: "Origen",
        assignedTo: "Asignado A",
        unassigned: "Sin Asignar",
        actions: "Acciones",
      },
      filters: {
        statusLabel: "Estado",
        allStatuses: "Todos los Estados",
        industryLabel: "Industria",
        allIndustries: "Todas las Industrias",
        salesStatusLabel: "Estado de Venta",
        allSalesStatuses: "Todos los Estados de Venta",
        assigneeLabel: "Asignado A",
        assigneeAllLeads: "Todos los Clientes Potenciales",
        assigneeMyLeads: "Mis Clientes Potenciales",
        assigneeUnassigned: "Sin Asignar",
      },
      emptyTitle: "Aún no hay clientes potenciales",
      emptyDescription: "Los clientes potenciales enviados a través de tu formulario aparecerán aquí.",
      pagination: {
        previous: "Anterior",
        next: "Siguiente",
        pageOf: "Página {current} de {total}",
      },
      member: {
        title: "Mis Clientes Potenciales",
        subtitle: "Los clientes potenciales que te han asignado, todos en un solo lugar.",
        emptyTitle: "Sin clientes potenciales asignados",
        emptyDescription: "Aún no tienes clientes potenciales asignados. En cuanto te asignen uno, aparecerá aquí.",
      },
      hotLeadsFilter: {
        label: "Clientes Potenciales Calientes",
        priorityLabel: "Clientes Potenciales Prioritarios",
        attentionMessage: "Tienes {count} Clientes Potenciales Calientes que requieren atención.",
        emptyTitle: "No hay Clientes Potenciales Calientes por ahora",
        emptyDescription: "Los clientes potenciales con una puntuación de 80 o más aparecerán aquí en cuanto lleguen.",
      },
    },
    leadDetail: {
      backToLeads: "Volver a Clientes Potenciales",
      leadInfoTitle: "Información del Cliente",
      companyInfoTitle: "Información de la Empresa",
      aiAnalysisTitle: "Análisis de IA",
      intentLabel: "Intención del Cliente",
      recommendedActionLabel: "Acción Recomendada",
      confidenceLabel: "Confianza",
      notesTitle: "Notas",
      notesEmpty: "Aún no hay notas.",
      notesPlaceholder: "Agrega una nota sobre este cliente potencial...",
      addNoteButton: "Agregar Nota",
      timelineTitle: "Cronología",
      timelineEmpty: "Aún no hay actividad registrada.",
      intentLabels: {
        PURCHASING: "Comprando",
        READY_TO_BUY: "Listo para Comprar",
        DECISION_MAKER: "Responsable de Decisión",
        PRICE_EVALUATION: "Evaluando Precio",
        COMPARING_OPTIONS: "Comparando Opciones",
        EARLY_RESEARCH: "Investigación Temprana",
        GENERAL_INQUIRY: "Consulta General",
      },
      actionLabels: {
        CONTACT_IMMEDIATELY: "Contactar de inmediato",
        CONFIRM_APPOINTMENT: "Confirmar la cita agendada",
        SCHEDULE_FOLLOWUP: "Agendar una llamada de seguimiento",
        NURTURE_SEQUENCE: "Agregar a secuencia de nutrición",
      },
      aiExplanation: {
        hotTitle: "Por qué este cliente potencial está CALIENTE",
        warmTitle: "Por qué este cliente potencial está TIBIO",
        coldTitle: "Por qué este cliente potencial aún necesita seguimiento",
        positiveSignalsTitle: "Señales de Compra Detectadas",
        negativeSignalsTitle: "Puntos de Atención",
        urgencySignalsTitle: "Señales de Urgencia",
        comboBonusTitle: "Bono por Combinación",
        buyingStageTitle: "Etapa de Compra",
        quotePrefix: "El cliente dijo",
        noSignalsDetected: "Aún no se detectaron señales de compra explícitas — la puntuación refleja el valor base del nicho.",
        confidenceLevels: { high: "Alta", medium: "Media", low: "Baja" },
        signalCategoryLabels: {
          GENERAL_INTEREST: "Interés general",
          PRICING: "Preguntó por el precio",
          DEMO_REQUEST: "Solicitó una demo",
          COMPARISON: "Comparando opciones",
          BUDGET_APPROVED: "Presupuesto aprobado",
          DECISION_AUTHORITY: "Es quien toma la decisión",
          READY_TO_BUY: "Listo para comprar",
          PURCHASE_IMMEDIATE: "Quiere comprar ahora",
          PROCUREMENT: "En etapa de contrato/compras",
          PURCHASE_COMMITMENT: "Comprometido a comprar",
          NEGATIVE: "Duda u objeción",
        },
        comboBonusLabels: {
          budget_ready_urgent: "Presupuesto aprobado + listo para comprar + urgencia",
          demo_ready_combo: "Solicitó una demo estando listo para comprar",
          procurement_budget_combo: "Proceso de compra en marcha con presupuesto aprobado",
          authority_ready_combo: "Quien decide está listo para avanzar",
          price_comparison_combo: "Comparando precios activamente",
        },
      },
      statusUpdateLabel: "Actualizar estado",
      deleteLeadButton: "Eliminar cliente potencial",
      deleteLeadConfirm: "¿Eliminar este cliente potencial? Esta acción no se puede deshacer.",
      assignedToLabel: "Asignado A",
      assignedToUpdateLabel: "Reasignar cliente potencial",
      assignedToUnassignedOption: "Sin Asignar",
      assignedToUnassignedBadge: "Sin Asignar",
    },
    followUp: {
      cardTitle: "Seguimiento",
      salesStatusLabel: "Estado de Venta",
      nextActionLabel: "Próxima Acción",
      followUpAtLabel: "Fecha y Hora de Seguimiento",
      nextActionNone: "Sin acción definida",
      saveButton: "Guardar",
      saveButtonLoading: "Guardando...",
      salesStatusOptions: {
        NEW: "Nuevo",
        ATTEMPTED_CONTACT: "Contacto Intentado",
        CONTACTED: "Contactado",
        FOLLOW_UP_SCHEDULED: "Seguimiento Agendado",
        NEGOTIATING: "Negociando",
        WON: "Ganado",
        LOST: "Perdido",
      },
      nextActionOptions: {
        CALL: "Llamada",
        EMAIL: "Correo",
        WHATSAPP: "WhatsApp",
        MEETING: "Reunión",
        DEMO: "Demostración",
        PROPOSAL: "Propuesta",
        OTHER: "Otro",
      },
      todaysFollowUpsTitle: "Seguimientos de Hoy",
      todaysFollowUpsEmpty: "No hay seguimientos programados para hoy.",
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
      title: "Resumen",
      subtitle: "Tu cartera de un vistazo.",
      memberSubtitle: "Tus clientes potenciales y seguimientos, de un vistazo.",
      memberTitle: "Panel de Control",
      todaysSummaryTitle: "Resumen de Hoy",
      followUpsTodayLabel: "Seguimientos de Hoy",
      overdueLabel: "Atrasados",
      totalLeads: "Clientes Potenciales Totales",
      hotLeads: "Clientes Potenciales Calientes",
      averageLeadScore: "Puntaje Promedio",
      newLeadsToday: "Nuevos Hoy",
      assignedLeads: "Clientes Potenciales Asignados",
      unassignedLeads: "Clientes Potenciales Sin Asignar",
      leadsPerMemberTitle: "Clientes Potenciales por Miembro",
      leadsPerMemberEmpty: "Aún no hay clientes potenciales asignados.",
      leadsByDayChartTitle: "Clientes Potenciales por Día",
      leadsByScoreChartTitle: "Clientes Potenciales por Puntaje",
      leadsByIndustryChartTitle: "Clientes Potenciales por Industria",
      conversionTrendChartTitle: "Tendencias de Conversión",
      recentActivityTitle: "Actividad Reciente",
      recentActivityCountLabel: "actividades",
      recentActivitySystemLabel: "Sistema",
      noActivity: "Aún no hay actividad",
      emptyStateTitle: "Aún no hay clientes potenciales",
      emptyStateDescription: "Cuando empiecen a llegar clientes potenciales para tu empresa, aparecerán aquí.",
      myTasks: {
        title: "Mis Tareas",
        subtitle: "Seguimientos atrasados y próximos.",
        empty: "No tienes tareas pendientes por ahora. Estás al día.",
        statusOverdue: "Atrasado",
        statusToday: "Hoy",
        statusTomorrow: "Mañana",
        statusUpcoming: "Próximo",
      },
      myLeadsPreview: {
        title: "Mis Clientes Potenciales",
        viewAllLink: "Ver todos los clientes potenciales",
      },
    },
    analyticsPage: {
      title: "Analítica",
      subtitle: "Pronóstico de cartera, desempeño por industria y velocidad de respuesta del agente.",
      statActivePushDevices: "Dispositivos Push Activos",
      statIosDevices: "Dispositivos iOS",
      statAndroidDevices: "Dispositivos Android",
      statAvgResponseTime: "Tiempo de Respuesta Promedio (seg)",
      leadVolumeForecastTitle: "Pronóstico de Volumen de Clientes Potenciales",
      leadVolumeNewLeadsLabel: "Nuevos Clientes Potenciales",
      leadVolumeCumulativeLabel: "Clientes Potenciales Acumulados",
      industryDominanceMatrixTitle: "Matriz de Dominancia por Industria",
      industryDominancePipelineValueLabel: "Valor de Cartera",
      agentResponseSpeedTitle: "Métricas de Velocidad de Respuesta del Agente",
      agentResponseSpeedAverageLabel: "Promedio",
      emptyStateTitle: "Aún no hay datos",
    },
    superAdminPage: {
      title: "Administración de Plataforma",
      subtitle: "Actividad de la plataforma entre inquilinos: volumen de clientes potenciales, notificaciones y espacios de trabajo en todas las empresas.",
      statTotalCompanies: "Empresas Totales",
      statTotalUsers: "Usuarios Totales",
      statTotalLeads: "Clientes Potenciales Totales",
      statHotLeads: "Clientes Potenciales Calientes",
      statNotificationsSent: "Notificaciones Enviadas",
      companyTableTitle: "Empresas",
      companyTableName: "Empresa",
      companyTableUsers: "Usuarios",
      companyTableLeads: "Clientes Potenciales",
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
      statsLeadsUpdated: "Clientes Potenciales Actualizados",
      statsNotesAdded: "Notas Agregadas",
      statsSalesStatusChanges: "Cambios de Estado de Venta",
      statsFollowUpsScheduled: "Seguimientos Programados",
      statsLastLogin: "Último Inicio de Sesión",
      statsLastActivity: "Última Actividad",
      never: "Nunca",
      futureReadyTitle: "Rendimiento de Clientes Potenciales",
      futureReadyNotice: "Rendimiento en los clientes potenciales asignados a este miembro.",
      statsAssignedLeads: "Clientes Potenciales Asignados",
      statsWonLeads: "Clientes Potenciales Ganados",
      statsLostLeads: "Clientes Potenciales Perdidos",
      statsFollowUpsDue: "Seguimientos Pendientes",
      statsHotLeads: "Clientes Potenciales Calientes",
      statsNegotiating: "En Negociación",
      statsConversionRate: "Tasa de Conversión",
      activityTitle: "Actividad Reciente",
      activityEmptyState: "Aún no hay actividad.",
    },
    teamPerformance: {
      navLink: "Rendimiento del Equipo",
      backLink: "Volver al Equipo",
      title: "Rendimiento del Equipo",
      subtitle: "Observa de un vistazo lo que ha hecho tu equipo de ventas.",
      overviewTotalMembers: "Miembros Totales",
      overviewActiveMembers: "Miembros Activos",
      overviewAssignedLeads: "Clientes Potenciales Asignados",
      overviewHotLeads: "Clientes Potenciales Calientes",
      overviewNegotiating: "En Negociación",
      overviewWon: "Ganados",
      overviewLost: "Perdidos",
      overviewFollowUpsToday: "Seguimientos de Hoy",
      overviewFollowUpsOverdue: "Seguimientos Atrasados",
      overviewActiveToday: "Activos Hoy",
      overviewNoActivityToday: "Sin Actividad Hoy",
      sectionSnapshotTitle: "Resumen de Hoy",
      sectionLeaderboardTitle: "Tabla de Líderes del Equipo",
      sectionNeedsAttentionTitle: "Requiere Atención",
      topPerformersTitle: "Más Productivos Esta Semana",
      topPerformersEmptyState: "Aún no hay actividad esta semana.",
      attentionOverdueTitle: "Seguimientos Atrasados",
      attentionOverdueEmptyState: "No hay seguimientos atrasados. Buen trabajo.",
      attentionUnassignedHotTitle: "Clientes Potenciales Calientes Sin Asignar",
      attentionUnassignedHotEmptyState: "No hay clientes potenciales calientes sin asignar.",
      attentionNoActivityEmptyState: "Todos han estado activos hoy.",
      viewLeadLink: "Ver cliente potencial",
      tableTitle: "Rendimiento del Equipo",
      tableEmptyState: "Aún no hay miembros del equipo.",
      tableMember: "Miembro",
      tableAssignedLeads: "Clientes Potenciales Asignados",
      tableHot: "Calientes",
      tableNegotiating: "En Negociación",
      tableWon: "Ganados",
      tableLost: "Perdidos",
      tableFollowUpsDue: "Seguimientos Pendientes",
      tableNotesAdded: "Notas Agregadas",
      tableStatusChanges: "Progreso del Cliente",
      tableLastActivity: "Última Actividad",
      tableLastLogin: "Último Inicio de Sesión",
      tableConversionRate: "Tasa de Conversión",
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
      activityTypeLeadAssigned: "Asignó Cliente Potencial",
      activityTypeLeadReassigned: "Reasignó Cliente Potencial",
      activityTypeNoteAdded: "Agregó Nota",
      activityTypeSalesStatusChanged: "Cambió Estado de Venta",
      activityTypeLeadWon: "Cliente Potencial Ganado",
      activityTypeLeadLost: "Cliente Potencial Perdido",
      activityTypeFollowupScheduled: "Programó Seguimiento",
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
    addLead: {
      button: "+ Agregar Cliente Potencial",
      modalTitle: "Agregar Cliente Potencial",
      modalSubtitle: "Ingresa manualmente los datos de un cliente potencial para agregarlo a tu embudo.",
      firstNameLabel: "Nombre",
      firstNamePlaceholder: "Jane",
      lastNameLabel: "Apellido",
      lastNamePlaceholder: "Doe",
      emailLabel: "Correo",
      emailPlaceholder: "jane@ejemplo.com",
      phoneLabel: "Teléfono",
      phonePlaceholder: "+1 555 234 9821",
      companyLabel: "Empresa",
      companyPlaceholder: "Inmobiliaria Ejemplo",
      industryLabel: "Industria",
      industryOtherOption: "Otra",
      industryOtherPlaceholder: "Ingresa la industria",
      sourceLabel: "Origen",
      sourceOptions: {
        referral: "Referido",
        website: "Sitio Web",
        coldCall: "Llamada en Frío",
        tradeShow: "Feria Comercial",
        socialMedia: "Redes Sociales",
        advertisement: "Publicidad",
        other: "Otro",
      },
      sourceOtherPlaceholder: "Ingresa el origen",
      notesLabel: "Notas",
      notesPlaceholder: "Algo útil para el equipo de ventas...",
      statusLabel: "Estado",
      cancelButton: "Cancelar",
      saveButton: "Guardar Cliente",
      saveButtonLoading: "Guardando...",
      successToastTitle: "Cliente agregado",
      successToastDescription: "El cliente potencial ahora aparece en tu embudo.",
      genericError: "No se pudo guardar este cliente potencial. Intenta de nuevo.",
    },
    csvImport: {
      button: "Importar Clientes",
      modalTitle: "Importar Clientes desde CSV o Excel",
      stepUpload: "Subir",
      stepMap: "Mapear Columnas",
      stepSummary: "Resumen",
      fileInputLabel: "Archivo CSV o Excel",
      chooseFileButton: "Elegir Archivo",
      noFileError: "Elige un archivo CSV o Excel (.xlsx) para continuar.",
      parseError: "No pudimos leer ese archivo. Verifica que sea un archivo .csv o .xlsx válido.",
      missingRequiredColumnError:
        "No encontramos una columna de Nombre. Asegúrate de que tu CSV tenga una columna como \"Nombre\" o \"Nombre Completo\", o columnas separadas de \"Nombre\"/\"Apellido\".",
      previewDescription: "Emparejamos automáticamente tus columnas. Aquí tienes una vista previa de las primeras filas antes de importar.",
      previewHeader: "Vista previa",
      fieldOptions: {
        firstName: "Nombre",
        lastName: "Apellido",
        fullName: "Nombre",
        email: "Correo",
        phone: "Teléfono",
        companyName: "Empresa",
        nicho: "Industria",
        source: "Origen",
        message: "Notas",
        status: "Estado",
        ignore: "No importar",
      },
      backButton: "Atrás",
      continueButton: "Continuar",
      importButton: "Importar Clientes",
      importButtonLoading: "Importando...",
      summaryTitle: "Importación completa",
      summaryTotal: "Filas procesadas",
      summarySucceeded: "Importados",
      summaryDuplicates: "Duplicados",
      summaryFailed: "Fallidos",
      summarySkipped: "Omitidos",
      summaryErrorsHeader: "Incidencias",
      doneButton: "Listo",
      genericError: "Falló la importación. Intenta de nuevo.",
    },
    leadIngestionSettings: {
      title: "Ingesta de Clientes Potenciales",
      subtitle: "Trae clientes potenciales reales desde tu API, sitio web o automatizaciones.",
      onboardingTitle: "Cómo funciona",
      onboardingStep1Title: "Genera tu llave de API",
      onboardingStep1Description: "Crea una llave en la sección de Llaves de API de arriba. Solo verás la llave completa una vez, así que cópiala de inmediato.",
      onboardingStep2Title: "Envía tu primer cliente potencial",
      onboardingStep2Description: "Usa la Prueba Rápida de abajo para enviar un cliente de ejemplo con cURL, o llama al endpoint desde tu propio sistema.",
      onboardingStep3Title: "Mira al cliente potencial calificado por IA en tu panel",
      onboardingStep3Description: "En segundos aparece con un puntaje, intención de compra y una acción recomendada.",
      copyEndpointLabel: "Copiar URL del endpoint",
      endpointSectionTitle: "Endpoint",
      apiSectionTitle: "Acceso a la API",
      apiSectionDescription: "Envía un POST con JSON para crear un cliente usando una de tus llaves de API de arriba.",
      requiredFieldsLabel: "Campos requeridos: name, email, phone, nicho, message. Opcional: companyName.",
      endpointLabel: "Endpoint: POST /api/v1/sales/assistant",
      headerLabel: "Encabezado requerido: x-api-key",
      headerDescription:
        "Toda solicitud debe incluir tu llave de API en el encabezado x-api-key. Sin él, el cliente no se asocia a tu espacio de trabajo y no aparecerá en tu panel de Clientes Potenciales — se captura en la cuenta de demostración pública en su lugar.",
      curlLabel: "cURL",
      jsLabel: "JavaScript (fetch)",
      noApiKeyNotice: "Genera una llave de API arriba para ver un ejemplo funcional.",
      successResponseLabel: "Respuesta exitosa: HTTP 201 Created",
      successResponseDescription:
        "Una respuesta 201 significa que el cliente potencial se recibió y guardó correctamente en tu espacio de trabajo. El cuerpo de la respuesta incluye el cliente guardado, su id y companyId — confirma que el companyId coincide con tu espacio de trabajo antes de investigar más a fondo.",
      afterSubmissionTitle: "Qué sucede después de una respuesta 201",
      afterSubmissionSteps: [
        "El cliente potencial es analizado por IA.",
        "Se calcula un puntaje de calidad (lead score).",
        "Se detecta la intención de compra.",
        "Se genera una acción recomendada.",
        "El cliente potencial aparece en tu panel de Clientes Potenciales.",
      ],
      testApiTitle: "Prueba Rápida",
      testApiDescription:
        "Copia el ejemplo de abajo y envíalo con tu llave de API. Una respuesta 201 confirma que funcionó — el cliente aparecerá en tu panel de inmediato.",
      exampleRequestBodyLabel: "Ejemplo de cuerpo de la solicitud",
      copyCurlButtonLabel: "Copiar cURL",
      copyJsonButtonLabel: "Copiar JSON",
      successExplanationTitle: "HTTP 201 Created",
      successExplanationBody:
        "Tu cliente potencial se recibió correctamente. Nuestra IA analizó el cliente, calculó el puntaje, detectó la intención de compra y lo añadió a tu panel de ventas.",
      pipelineTitle: "Del envío a tu panel",
      pipelineSteps: ["Cliente Entrante", "Calificación por IA", "Puntaje del Cliente", "Panel de Ventas"],
      advancedDocsTitle: "Documentación avanzada",
      apiReferenceTitle: "Referencia y ejemplos de la API",
      rawApiExamplesLabel: "Ejemplos de la API en bruto",
      troubleshootingSectionTitle: "Solución de problemas",
      troubleshooting401Title: "401 Llave de API inválida",
      troubleshooting401Description:
        "Falta el encabezado x-api-key, está mal escrito, o la llave fue revocada. Copia la llave exactamente como se mostró al generarla, o crea una nueva arriba.",
      troubleshooting403Title: "403 Espacio de trabajo no autorizado",
      troubleshooting403Description:
        "Tu llave es válida, pero el plan actual de tu espacio de trabajo no incluye acceso a la API, o alcanzaste el límite de clientes potenciales de tu plan. Mejora tu plan para seguir enviando clientes reales.",
      troubleshooting400Title: "400 Error de validación",
      troubleshooting400Description:
        "Falta un campo requerido en el cuerpo de la solicitud (name, email, phone, nicho, message) o un campo tiene un formato inválido. El mensaje de error de la respuesta indica el campo exacto.",
      troubleshooting500Title: "500 Error del servidor",
      troubleshooting500Description:
        "Algo salió mal de nuestro lado al guardar el cliente potencial. Reintenta la solicitud — si sigue fallando, contacta a soporte con la hora de la solicitud fallida.",
      embedFormSectionTitle: "Formulario Embebido del Sitio Web",
      embedFormSectionDescription: "Pega este fragmento en tu sitio web para capturar clientes directamente en tu embudo.",
      embedSnippetLabel: "Fragmento embebido",
      webhookSectionTitle: "Webhooks",
      webhookSectionDescription: "Envía un JSON a esta URL desde Zapier, tu CRM o cualquier automatización para crear un cliente.",
      webhookUrlLabel: "URL del Webhook",
      examplePayloadLabel: "Ejemplo de payload",
      regenerateButton: "Regenerar",
      regeneratedToast: "Se generó una nueva URL. Actualízala donde se usaba la anterior.",
    },
    integrations: {
      title: "Integraciones",
      subtitle: "Conecta las herramientas que ya usas para enviar clientes potenciales automáticamente.",
      comingSoonBadge: "Próximamente",
      connectButton: "Conectar",
      facebookLeadAds: {
        name: "Facebook Lead Ads",
        description: "Sincroniza clientes capturados desde tus formularios de Facebook.",
      },
      zapier: {
        name: "Zapier",
        description: "Envía clientes desde más de 6000 apps usando la acción Webhooks de Zapier.",
        viewWebhookLink: "Ver configuración de webhook",
      },
      hubspot: { name: "HubSpot", description: "Sincronización bidireccional con tus contactos de HubSpot CRM." },
      salesforce: { name: "Salesforce", description: "Envía clientes calificados directamente a Salesforce." },
    },
    mobileApp: {
      pageTitle: "AI Sales Assistant Móvil",
      pageDescription:
        "Gestiona clientes potenciales, recibe alertas de clientes calientes y controla tu pipeline desde tu teléfono Android.",
      versionLabel: "Versión",
      lastUpdatedLabel: "Última actualización",
      requirementsTitle: "Requisitos de Android",
      requirements: [
        "Android 8.0 (Oreo) o superior",
        "Alrededor de 40 MB de almacenamiento libre",
        "Conexión a internet para sincronizar clientes potenciales",
      ],
      downloadButtonLabel: "Descargar para Android",
      downloadUnavailableLabel: "Descarga próximamente",
      qrCaption: "Escanea para abrir esta página en tu teléfono",
      installTitle: "Instrucciones de instalación",
      installSteps: [
        'Toca "Descargar para Android" y espera a que termine la descarga.',
        "Abre el archivo descargado. Si se te solicita, permite instalar desde este navegador/origen en Ajustes.",
        'Toca "Instalar" y espera a que termine la instalación.',
        "Abre AI Sales Assistant e inicia sesión con tu cuenta existente.",
      ],
      settingsSectionTitle: "Aplicación Móvil",
      settingsSectionSubtitle:
        "Comparte la app de Android con tu equipo usando el código QR o el enlace de descarga a continuación.",
      hotLeadCallout: "Instala la app móvil para recibir notificaciones de Cliente Potencial Caliente al instante.",
    },
    leadsOnboarding: {
      title: "Consigue tus primeros clientes potenciales",
      subtitle: "Elige cómo quieres empezar a capturar clientes potenciales reales.",
      addManually: {
        title: "Agregar manualmente",
        description: "Ingresa los datos de un cliente potencial tú mismo en un par de clics.",
        cta: "Agregar Cliente",
      },
      importCsv: {
        title: "Importar un CSV",
        description: "Sube clientes en lote desde una exportación de hoja de cálculo.",
        cta: "Importar CSV",
      },
      connectApi: {
        title: "Conecta tu API",
        description: "Envía clientes desde tus propios sistemas usando una llave de API.",
        cta: "Ver Documentación de la API",
      },
      embedForm: {
        title: "Embebe un formulario en tu sitio",
        description: "Coloca un fragmento en tu sitio para capturar visitantes como clientes potenciales.",
        cta: "Obtener Código",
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
          AI_SALES_ASSISTANT: "Asistente de Ventas IA",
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
          "Ceci est votre centre de contrôle quotidien. Chaque carte et chaque graphique reflète votre pipeline en temps réel, selon les prospects que vous pouvez voir.",
        bestPractices: [
          "Commencez chaque journée en consultant les Suivis du Jour avant toute chose.",
          "Examinez d'abord les Prospects Chauds — ce sont les plus susceptibles de convertir.",
          "Consultez l'Activité Récente pour voir ce que votre équipe a fait en votre absence.",
        ],
        important: [
          "Prospects Attribués, Non Attribués et Prospects par Membre ne sont visibles que par les Administrateurs.",
          "Chaque chiffre ici se met à jour instantanément — rien à actualiser ni à recalculer.",
        ],
        workflow: ["Vérifier les Suivis du Jour", "Examiner les Prospects Chauds", "Consulter l'Activité Récente", "Agir sur tout retard"],
      },
      leads: {
        explanation:
          "Chaque prospect reçoit automatiquement une note de l'IA dès son arrivée, puis est suivi à travers deux étapes indépendantes : la Qualification IA (à quel point le prospect semble prometteur) et le Statut de Vente (où vous en êtes réellement pour conclure).",
        bestPractices: [
          "Contactez les prospects Chauds dans l'heure qui suit chaque fois que possible.",
          "Gardez le Statut de Vente à jour — il alimente les Suivis du Jour et la Performance de l'Équipe.",
          "Attribuez chaque prospect à un vendeur précis pour que rien ne passe entre les mailles du filet.",
        ],
        important: [
          "La Note et le Statut (En Attente / Qualifié / Rendez-vous Planifié) sont définis automatiquement par l'IA et ne sont jamais modifiés par le Statut de Vente.",
          "Le Statut de Vente (Nouveau → Contact Tenté → ... → Gagné/Perdu) est entièrement manuel — l'IA ne le change jamais à votre place.",
          "Seuls les Administrateurs peuvent attribuer ou réattribuer des prospects.",
        ],
        workflow: [
          "Réception du Prospect",
          "Qualification IA",
          "Attribution au Vendeur",
          "Contact du Prospect",
          "Planification du Suivi",
          "Négociation",
          "Gagné / Perdu",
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
      appName: "Assistant de Ventes IA",
      overview: "Aperçu",
      dashboard: "Tableau de Bord",
      leads: "Prospects",
      myLeads: "Mes Prospects",
      analytics: "Analytique",
      superAdmin: "Administration de la Plateforme",
      marketingCenter: "Centre Marketing",
      settings: "Paramètres",
      signOut: "Se Déconnecter",
      signIn: "Se Connecter",
      sectionWorkspace: "Espace de Travail",
      sectionTeamManagement: "Gestion d'Équipe",
      sectionCompany: "Entreprise",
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
      hotLeadLabel: "Prospect Chaud",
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
        headline: "Ne Perdez Plus Jamais un Prospect",
        subheadline: "Répondez, qualifiez et priorisez vos prospects en moins de 60 secondes grâce à l'IA.",
        primaryCtaGetStarted: "Commencer",
        secondaryCtaWatchDemo: "Regarder la Démo",
        trustMicrocopy: "Aucune carte de crédit requise · Annulez à tout moment",
        demoComingSoon: "Vidéo de démonstration à venir",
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
      howItWorks: {
        title: "Comment Ça Fonctionne",
        subtitle: "De la soumission du formulaire à la notification d'un représentant en quelques secondes.",
        steps: [
          { title: "Le client soumet un formulaire", description: "Un prospect remplit votre formulaire de saisie bilingue en quelques secondes." },
          { title: "L'IA enrichit les informations de l'entreprise", description: "Nous enrichissons automatiquement le prospect avec le contexte de l'entreprise et du secteur." },
          { title: "L'IA évalue le prospect", description: "Un score composite et une analyse de l'intention d'achat sont générés instantanément." },
          { title: "Votre équipe est notifiée instantanément", description: "Les prospects chauds déclenchent des alertes en temps réel pour que votre équipe réponde en premier." },
        ],
      },
      roi: {
        title: "Le Retour sur Investissement Est Évident",
        highlight: "Si la perte d'un seul client coûte 5 000 $ à votre entreprise, AI Sales Assistant se rentabilise de lui-même.",
        benefits: [
          { title: "Temps de réponse plus rapide", description: "Engagez les prospects en quelques secondes, pas en heures, lorsque l'intention est la plus forte." },
          { title: "Taux de conversion plus élevés", description: "Les prospects priorisés et préqualifiés convertissent plus souvent." },
          { title: "Meilleure priorisation des prospects", description: "Votre équipe consacre du temps aux prospects les plus susceptibles de conclure." },
          { title: "Moins de travail manuel", description: "L'évaluation et l'acheminement automatisés éliminent entièrement le tri manuel." },
        ],
      },
      whoIsThisFor: {
        title: "Pour Qui Est-Ce Fait ?",
        subtitle: "Conçu pour toute équipe qui ne peut pas se permettre de laisser un prospect refroidir.",
        items: [
          { title: "Agences", description: "Gérez le pipeline de chaque client sans qu'une seule demande ne passe à travers." },
          { title: "Immobilier", description: "Répondez aux acheteurs et locataires avant la concurrence." },
          { title: "Consultants", description: "Qualifiez les prospects automatiquement et concentrez-vous sur les appels à forte valeur." },
          { title: "Petites Entreprises", description: "Rivalisez avec de plus grandes équipes grâce à un suivi instantané et automatisé." },
        ],
      },
      metricsBar: {
        title: "Résultats observés après le passage à l'IA",
        metrics: [
          { value: 10, suffix: "x", label: "Réponse plus rapide" },
          { value: 3, suffix: "x", label: "Plus de leads qualifiés" },
          { value: 90, suffix: "%", label: "Meilleur suivi" },
        ],
      },
      dashboardPreview: {
        title: "Voyez-le en Action",
        subtitle: "Un aperçu en direct de votre tableau de bord — vrais prospects, vrais scores, temps réel.",
        liveLabel: "En Direct",
      },
      testimonials: {
        title: "La Confiance d'Équipes en Croissance",
        subtitle: "Découvrez ce que disent les chefs de vente.",
        items: [
          {
            quote: "Nous avons cessé de perdre des prospects à cause de temps de réponse lents. Notre taux de conclusion a bondi dès le premier mois.",
            name: "Sarah Mitchell",
            title: "VP des Ventes",
            company: "Northgate Realty",
          },
          {
            quote: "L'évaluation des prospects à elle seule a payé l'abonnement. Nos représentants ne poursuivent maintenant que les prospects qui en valent la peine.",
            name: "David Chen",
            title: "Directeur de la Croissance",
            company: "Chen & Associates Law",
          },
          {
            quote: "La configuration a pris un après-midi. Les notifications instantanées ont changé la rapidité du suivi de notre équipe.",
            name: "Maria Alvarez",
            title: "Gestionnaire des Opérations",
            company: "Alvarez Auto Group",
          },
        ],
      },
      pricing: {
        title: "Tarification Simple et Transparente",
        subtitle: "Commencez gratuitement, évoluez à mesure que votre portefeuille grandit.",
        mostPopularLabel: "Le Plus Populaire",
        plans: [
          { name: "Starter", price: "99 $", priceSuffix: "/mois", description: "Pour les petites équipes qui débutent avec l'automatisation des prospects.", cta: "Commencer", featured: false },
          { name: "Professional", price: "299 $", priceSuffix: "/mois", description: "Pour les équipes en croissance qui ont besoin d'analyses approfondies et d'un soutien prioritaire.", cta: "Commencer", featured: true },
          { name: "Enterprise", price: "Personnalisé", priceSuffix: "", description: "Pour les organisations ayant des besoins avancés en matière de sécurité et d'intégration.", cta: "Réserver une Démo", featured: false },
        ],
        features: [
          "Évaluation illimitée des prospects par IA",
          "Notifications en temps réel",
          "Tableau de bord des opérations",
          "Gestion d'équipe",
          "Soutien prioritaire",
        ],
      },
      features: {
        title: "Tout Ce Qu'il Faut pour Convertir Plus de Prospects",
        subtitle: "Conçu pour les secteurs à forte valeur qui ne peuvent pas se permettre un suivi lent.",
        items: [
          { title: "Évaluation Instantanée des Prospects", description: "L'IA évalue l'intention d'achat dès l'arrivée d'un prospect, pas des heures plus tard." },
          { title: "Planification Intelligente", description: "Les prospects qualifiés sont automatiquement réservés au prochain créneau disponible." },
          { title: "Saisie Bilingue", description: "Capturez des prospects en anglais et en espagnol sans configuration supplémentaire." },
          { title: "Alertes en Temps Réel", description: "Votre équipe est notifiée à la seconde où un prospect devient chaud, sur le canal qu'elle utilise." },
          { title: "Analytique du Portefeuille", description: "Suivez les tendances de conversion, la qualité des prospects et la performance des représentants en un seul endroit." },
          { title: "Collaboration d'Équipe", description: "Notes, chronologies et journaux d'activité gardent toute votre équipe alignée." },
        ],
      },
      integrations: {
        title: "Fonctionne avec Vos Outils Actuels",
        subtitle: "Connectez AI Sales Assistant aux outils que votre équipe utilise déjà.",
        comingSoonLabel: "Bientôt Disponible",
        items: [
          { name: "Slack", description: "Recevez les alertes de prospects chauds directement dans le canal de votre équipe." },
          { name: "HubSpot", description: "Synchronisez automatiquement les prospects qualifiés et l'activité avec votre CRM." },
          { name: "Salesforce", description: "Envoyez les prospects évalués vers votre portefeuille Salesforce existant." },
          { name: "Microsoft Teams", description: "Acheminez les notifications vers Teams pour les équipes qui travaillent dans Microsoft 365." },
          { name: "Gmail", description: "Déclenchez des courriels de suivi dès qu'un prospect est qualifié." },
        ],
      },
      faq: {
        title: "Questions Fréquemment Posées",
        subtitle: "Tout ce que vous devez savoir avant de commencer.",
        items: [
          {
            question: "À quelle vitesse AI Sales Assistant répond-il aux nouveaux prospects?",
            answer: "Les prospects sont évalués et acheminés en moins de 60 secondes, afin que votre équipe puisse répondre lorsque l'intention est la plus forte.",
          },
          {
            question: "Dois-je installer quelque chose?",
            answer: "Aucune installation complexe n'est requise. Créez simplement votre compte, configurez votre espace de travail et connectez, si vous le souhaitez, votre site web ou votre API. Installez notre application mobile pour recevoir des notifications en temps réel — vous serez opérationnel en quelques minutes seulement.",
          },
          {
            question: "Mes données sont-elles sécurisées?",
            answer: "Oui. Toutes les données sont chiffrées en transit et au repos, et nous ne partageons ni ne vendons jamais vos prospects.",
          },
          {
            question: "Puis-je l'utiliser en français et en anglais?",
            answer: "Oui — toute l'expérience de saisie et le tableau de bord prennent en charge plusieurs langues dès le départ.",
          },
          {
            question: "Qu'advient-il des prospects qui ne sont pas prêts à acheter?",
            answer: "Ils sont automatiquement ajoutés à une séquence de maturation afin que votre équipe puisse assurer un suivi au bon moment.",
          },
          {
            question: "Puis-je annuler à tout moment?",
            answer: "Oui, chaque forfait est mensuel, sans contrat à long terme requis.",
          },
          {
            question: "Qu'est-ce que SoftUnited AI?",
            answer: "Un assistant commercial propulsé par l'IA qui capte, qualifie et relance vos prospects automatiquement, pour qu'aucune opportunité ne vous échappe.",
          },
          {
            question: "Comment l'IA relance-t-elle mes prospects?",
            answer: "L'assistant contacte instantanément les nouveaux prospects sur leur canal préféré, répond aux questions courantes et transmet à votre équipe ceux prêts à acheter.",
          },
          {
            question: "Puis-je importer mes prospects existants?",
            answer: "Oui — importez-les via notre API, un formulaire intégré à votre site, ou des webhooks depuis des outils comme Zapier et votre CRM.",
          },
          {
            question: "Que se passe-t-il après la fin de mon essai gratuit?",
            answer: "Vous conservez vos données et votre configuration — choisissez simplement un forfait payant pour continuer à recevoir des prospects. Aucun frais surprise.",
          },
          {
            question: "Puis-je changer de forfait plus tard?",
            answer: "À tout moment. Mettez à niveau, rétrogradez ou annulez directement depuis les paramètres de facturation, sans pénalité.",
          },
          {
            question: "Proposez-vous des intégrations?",
            answer: "Oui — connectez Slack, des webhooks et vos outils d'automatisation préférés; de nouvelles intégrations sont ajoutées régulièrement.",
          },
          {
            question: "Comment fonctionne SoftUnited AI?",
            answer: "C'est simple : 1) créez votre compte, 2) importez ou captez des prospects depuis votre site web, votre API ou vos intégrations, 3) notre IA relance automatiquement chacun d'eux, 4) vous êtes averti instantanément par courriel ou via l'application mobile, 5) vous gérez tout depuis votre tableau de bord, et 6) vous convertissez davantage de prospects en clients.",
          },
          {
            question: "Pourquoi utiliser SoftUnited AI?",
            answer: "Parce que chaque prospect relancé trop tard est une vente perdue. SoftUnited AI répond instantanément, fonctionne 24 h/24 et 7 j/7, et garde chaque opportunité organisée — vous gagnez du temps, répondez plus vite, augmentez vos conversions et faites croître votre entreprise sans effort supplémentaire.",
          },
          {
            question: "Comment fonctionnent les notifications?",
            answer: "Vous ne manquerez jamais une activité importante de vos prospects. SoftUnited AI envoie des alertes instantanées par courriel et via l'application mobile, afin que vous receviez des mises à jour en temps réel dès qu'un prospect interagit, répond ou est prêt à acheter.",
          },
        ],
      },
      finalCta: {
        headline: "Découvrez AI Sales Assistant en Action",
        subheadline:
          "Regardez une démo du produit montrant comment AI Sales Assistant qualifie automatiquement les nouveaux prospects, identifie les Hot Leads, avertit instantanément votre équipe de ventes, planifie les suivis et aide à convertir plus de prospects en clients.",
        watchDemoButton: "Regarder la Démo du Produit",
      },
      trustBadges: {
        security: "Sécurité de Niveau Bancaire",
        gdpr: "Conforme au RGPD",
        fastResponse: "Réponse en < 60s",
        aiPowered: "Propulsé par l'IA",
      },
      footer: {
        tagline: "Gestion des prospects et automatisation des ventes propulsées par l'IA.",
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
      leadScoreLabel: "Score du Prospect",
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
    leads: {
      title: "Prospects",
      subtitle: "Recherchez, filtrez et gérez chaque prospect de votre portefeuille.",
      searchPlaceholder: "Rechercher par nom, courriel ou entreprise...",
      columns: {
        name: "Nom",
        company: "Entreprise",
        email: "Courriel",
        industry: "Secteur",
        score: "Score",
        status: "Statut",
        salesStatus: "Statut de Vente",
        nextFollowUp: "Prochain Suivi",
        date: "Date",
        source: "Source",
        assignedTo: "Attribué À",
        unassigned: "Non Attribué",
        actions: "Actions",
      },
      filters: {
        statusLabel: "Statut",
        allStatuses: "Tous les Statuts",
        industryLabel: "Secteur",
        allIndustries: "Tous les Secteurs",
        salesStatusLabel: "Statut de Vente",
        allSalesStatuses: "Tous les Statuts de Vente",
        assigneeLabel: "Attribué À",
        assigneeAllLeads: "Tous les Prospects",
        assigneeMyLeads: "Mes Prospects",
        assigneeUnassigned: "Non Attribué",
      },
      emptyTitle: "Aucun prospect pour le moment",
      emptyDescription: "Les prospects soumis via votre formulaire de saisie apparaîtront ici.",
      pagination: {
        previous: "Précédent",
        next: "Suivant",
        pageOf: "Page {current} sur {total}",
      },
      member: {
        title: "Mes Prospects",
        subtitle: "Les prospects qui vous ont été attribués, tous au même endroit.",
        emptyTitle: "Aucun prospect attribué",
        emptyDescription: "Vous n'avez pas encore de prospect attribué. Dès qu'un prospect vous sera attribué, il apparaîtra ici.",
      },
      hotLeadsFilter: {
        label: "Prospects Chauds",
        priorityLabel: "Prospects Prioritaires",
        attentionMessage: "Vous avez {count} Prospects Chauds nécessitant votre attention.",
        emptyTitle: "Aucun Prospect Chaud pour le moment",
        emptyDescription: "Les prospects avec un score de 80 ou plus apparaîtront ici dès qu'ils arriveront.",
      },
    },
    leadDetail: {
      backToLeads: "Retour aux Prospects",
      leadInfoTitle: "Informations sur le Prospect",
      companyInfoTitle: "Informations sur l'Entreprise",
      aiAnalysisTitle: "Analyse par IA",
      intentLabel: "Intention du Client",
      recommendedActionLabel: "Action Recommandée",
      confidenceLabel: "Confiance",
      notesTitle: "Notes",
      notesEmpty: "Aucune note pour le moment.",
      notesPlaceholder: "Ajouter une note sur ce prospect...",
      addNoteButton: "Ajouter une Note",
      timelineTitle: "Chronologie",
      timelineEmpty: "Aucune activité enregistrée pour le moment.",
      intentLabels: {
        PURCHASING: "En Achat",
        READY_TO_BUY: "Prêt à Acheter",
        DECISION_MAKER: "Décideur Impliqué",
        PRICE_EVALUATION: "Évaluation du Prix",
        COMPARING_OPTIONS: "Comparaison d'Options",
        EARLY_RESEARCH: "Recherche Préliminaire",
        GENERAL_INQUIRY: "Demande Générale",
      },
      actionLabels: {
        CONTACT_IMMEDIATELY: "Contacter immédiatement",
        CONFIRM_APPOINTMENT: "Confirmer le rendez-vous fixé",
        SCHEDULE_FOLLOWUP: "Planifier un appel de suivi",
        NURTURE_SEQUENCE: "Ajouter à la séquence de maturation",
      },
      aiExplanation: {
        hotTitle: "Pourquoi ce prospect est CHAUD",
        warmTitle: "Pourquoi ce prospect est TIÈDE",
        coldTitle: "Pourquoi ce prospect a encore besoin de suivi",
        positiveSignalsTitle: "Signaux d'Achat Détectés",
        negativeSignalsTitle: "Points de Vigilance",
        urgencySignalsTitle: "Signaux d'Urgence",
        comboBonusTitle: "Bonus de Combinaison",
        buyingStageTitle: "Étape d'Achat",
        quotePrefix: "Le client a dit",
        noSignalsDetected: "Aucun signal d'achat explicite détecté pour l'instant — le score reflète la base du secteur.",
        confidenceLevels: { high: "Élevée", medium: "Moyenne", low: "Faible" },
        signalCategoryLabels: {
          GENERAL_INTEREST: "Intérêt général",
          PRICING: "A demandé le prix",
          DEMO_REQUEST: "A demandé une démo",
          COMPARISON: "Compare les options",
          BUDGET_APPROVED: "Budget approuvé",
          DECISION_AUTHORITY: "Est le décideur",
          READY_TO_BUY: "Prêt à acheter",
          PURCHASE_IMMEDIATE: "Veut acheter maintenant",
          PROCUREMENT: "En phase d'achat/contrat",
          PURCHASE_COMMITMENT: "Engagé à acheter",
          NEGATIVE: "Hésitation ou objection",
        },
        comboBonusLabels: {
          budget_ready_urgent: "Budget approuvé + prêt à acheter + urgence",
          demo_ready_combo: "A demandé une démo tout en étant prêt à acheter",
          procurement_budget_combo: "Processus d'achat en cours avec budget approuvé",
          authority_ready_combo: "Le décideur est prêt à avancer",
          price_comparison_combo: "Compare activement les prix",
        },
      },
      statusUpdateLabel: "Mettre à jour le statut",
      deleteLeadButton: "Supprimer le prospect",
      deleteLeadConfirm: "Supprimer ce prospect? Cette action est irréversible.",
      assignedToLabel: "Attribué À",
      assignedToUpdateLabel: "Réattribuer le prospect",
      assignedToUnassignedOption: "Non Attribué",
      assignedToUnassignedBadge: "Non Attribué",
    },
    followUp: {
      cardTitle: "Suivi",
      salesStatusLabel: "Statut de Vente",
      nextActionLabel: "Prochaine Action",
      followUpAtLabel: "Date et Heure de Suivi",
      nextActionNone: "Aucune action définie",
      saveButton: "Enregistrer",
      saveButtonLoading: "Enregistrement...",
      salesStatusOptions: {
        NEW: "Nouveau",
        ATTEMPTED_CONTACT: "Contact Tenté",
        CONTACTED: "Contacté",
        FOLLOW_UP_SCHEDULED: "Suivi Planifié",
        NEGOTIATING: "En Négociation",
        WON: "Gagné",
        LOST: "Perdu",
      },
      nextActionOptions: {
        CALL: "Appel",
        EMAIL: "Courriel",
        WHATSAPP: "WhatsApp",
        MEETING: "Réunion",
        DEMO: "Démonstration",
        PROPOSAL: "Proposition",
        OTHER: "Autre",
      },
      todaysFollowUpsTitle: "Suivis du Jour",
      todaysFollowUpsEmpty: "Aucun suivi prévu aujourd'hui.",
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
      title: "Aperçu",
      subtitle: "Votre portefeuille en un coup d'œil.",
      memberSubtitle: "Vos prospects et suivis, en un coup d'œil.",
      memberTitle: "Tableau de Bord",
      todaysSummaryTitle: "Résumé du Jour",
      followUpsTodayLabel: "Suivis Aujourd'hui",
      overdueLabel: "En Retard",
      totalLeads: "Prospects Totaux",
      hotLeads: "Prospects Chauds",
      averageLeadScore: "Score Moyen des Prospects",
      newLeadsToday: "Nouveaux Prospects Aujourd'hui",
      assignedLeads: "Prospects Attribués",
      unassignedLeads: "Prospects Non Attribués",
      leadsPerMemberTitle: "Prospects par Membre",
      leadsPerMemberEmpty: "Aucun prospect attribué pour le moment.",
      leadsByDayChartTitle: "Prospects par Jour",
      leadsByScoreChartTitle: "Prospects par Score",
      leadsByIndustryChartTitle: "Prospects par Secteur",
      conversionTrendChartTitle: "Tendances de Conversion",
      recentActivityTitle: "Activité Récente",
      recentActivityCountLabel: "activités",
      recentActivitySystemLabel: "Système",
      noActivity: "Aucune activité pour le moment",
      emptyStateTitle: "Aucun prospect pour le moment",
      emptyStateDescription: "Une fois que des prospects commenceront à arriver pour votre entreprise, ils apparaîtront ici.",
      myTasks: {
        title: "Mes Tâches",
        subtitle: "Suivis en retard et à venir.",
        empty: "Aucune tâche pour le moment. Vous êtes à jour.",
        statusOverdue: "En retard",
        statusToday: "Aujourd'hui",
        statusTomorrow: "Demain",
        statusUpcoming: "À venir",
      },
      myLeadsPreview: {
        title: "Mes Prospects",
        viewAllLink: "Voir tous les prospects",
      },
    },
    analyticsPage: {
      title: "Analytique",
      subtitle: "Prévision du portefeuille, performance par secteur et vitesse de réponse de l'agent.",
      statActivePushDevices: "Appareils Push Actifs",
      statIosDevices: "Appareils iOS",
      statAndroidDevices: "Appareils Android",
      statAvgResponseTime: "Temps de Réponse Moyen (sec)",
      leadVolumeForecastTitle: "Prévision du Volume de Prospects",
      leadVolumeNewLeadsLabel: "Nouveaux Prospects",
      leadVolumeCumulativeLabel: "Prospects Cumulés",
      industryDominanceMatrixTitle: "Matrice de Dominance par Secteur",
      industryDominancePipelineValueLabel: "Valeur du Portefeuille",
      agentResponseSpeedTitle: "Métriques de Vitesse de Réponse de l'Agent",
      agentResponseSpeedAverageLabel: "Moyenne",
      emptyStateTitle: "Aucune donnée pour le moment",
    },
    superAdminPage: {
      title: "Administration de la Plateforme",
      subtitle: "Activité de la plateforme entre locataires — volume de prospects, de notifications et d'espaces de travail dans toutes les entreprises.",
      statTotalCompanies: "Entreprises Totales",
      statTotalUsers: "Utilisateurs Totaux",
      statTotalLeads: "Prospects Totaux",
      statHotLeads: "Prospects Chauds",
      statNotificationsSent: "Notifications Envoyées",
      companyTableTitle: "Entreprises",
      companyTableName: "Entreprise",
      companyTableUsers: "Utilisateurs",
      companyTableLeads: "Prospects",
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
      statsLeadsUpdated: "Prospects Mis à Jour",
      statsNotesAdded: "Notes Ajoutées",
      statsSalesStatusChanges: "Changements de Statut de Vente",
      statsFollowUpsScheduled: "Suivis Planifiés",
      statsLastLogin: "Dernière Connexion",
      statsLastActivity: "Dernière Activité",
      never: "Jamais",
      futureReadyTitle: "Performance des Prospects",
      futureReadyNotice: "Performance sur les prospects attribués à ce membre.",
      statsAssignedLeads: "Prospects Attribués",
      statsWonLeads: "Prospects Gagnés",
      statsLostLeads: "Prospects Perdus",
      statsFollowUpsDue: "Suivis en Attente",
      statsHotLeads: "Prospects Chauds",
      statsNegotiating: "En Négociation",
      statsConversionRate: "Taux de Conversion",
      activityTitle: "Activité Récente",
      activityEmptyState: "Aucune activité pour le moment.",
    },
    teamPerformance: {
      navLink: "Performance de l'Équipe",
      backLink: "Retour à l'Équipe",
      title: "Performance de l'Équipe",
      subtitle: "Voyez d'un coup d'œil ce que votre équipe de vente a accompli.",
      overviewTotalMembers: "Membres Totaux",
      overviewActiveMembers: "Membres Actifs",
      overviewAssignedLeads: "Prospects Attribués",
      overviewHotLeads: "Prospects Chauds",
      overviewNegotiating: "En Négociation",
      overviewWon: "Gagnés",
      overviewLost: "Perdus",
      overviewFollowUpsToday: "Suivis du Jour",
      overviewFollowUpsOverdue: "Suivis en Retard",
      overviewActiveToday: "Actifs Aujourd'hui",
      overviewNoActivityToday: "Aucune Activité Aujourd'hui",
      sectionSnapshotTitle: "Aperçu du Jour",
      sectionLeaderboardTitle: "Classement de l'Équipe",
      sectionNeedsAttentionTitle: "Nécessite de l'Attention",
      topPerformersTitle: "Les Plus Productifs Cette Semaine",
      topPerformersEmptyState: "Aucune activité cette semaine pour l'instant.",
      attentionOverdueTitle: "Suivis en Retard",
      attentionOverdueEmptyState: "Aucun suivi en retard. Bon travail.",
      attentionUnassignedHotTitle: "Prospects Chauds Non Attribués",
      attentionUnassignedHotEmptyState: "Aucun prospect chaud non attribué.",
      attentionNoActivityEmptyState: "Tout le monde a été actif aujourd'hui.",
      viewLeadLink: "Voir le prospect",
      tableTitle: "Performance de l'Équipe",
      tableEmptyState: "Aucun membre d'équipe pour le moment.",
      tableMember: "Membre",
      tableAssignedLeads: "Prospects Attribués",
      tableHot: "Chauds",
      tableNegotiating: "En Négociation",
      tableWon: "Gagnés",
      tableLost: "Perdus",
      tableFollowUpsDue: "Suivis en Attente",
      tableNotesAdded: "Notes Ajoutées",
      tableStatusChanges: "Progression du Prospect",
      tableLastActivity: "Dernière Activité",
      tableLastLogin: "Dernière Connexion",
      tableConversionRate: "Taux de Conversion",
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
      activityTypeLeadAssigned: "Prospect Attribué",
      activityTypeLeadReassigned: "Prospect Réattribué",
      activityTypeNoteAdded: "Note Ajoutée",
      activityTypeSalesStatusChanged: "Statut de Vente Modifié",
      activityTypeLeadWon: "Prospect Gagné",
      activityTypeLeadLost: "Prospect Perdu",
      activityTypeFollowupScheduled: "Suivi Planifié",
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
    addLead: {
      button: "+ Ajouter un Prospect",
      modalTitle: "Ajouter un Prospect",
      modalSubtitle: "Saisissez manuellement les informations d'un prospect pour l'ajouter à votre pipeline.",
      firstNameLabel: "Prénom",
      firstNamePlaceholder: "Jane",
      lastNameLabel: "Nom",
      lastNamePlaceholder: "Doe",
      emailLabel: "Courriel",
      emailPlaceholder: "jane@exemple.com",
      phoneLabel: "Téléphone",
      phonePlaceholder: "+1 555 234 9821",
      companyLabel: "Entreprise",
      companyPlaceholder: "Groupe Immobilier Exemple",
      industryLabel: "Secteur",
      industryOtherOption: "Autre",
      industryOtherPlaceholder: "Saisir le secteur",
      sourceLabel: "Source",
      sourceOptions: {
        referral: "Recommandation",
        website: "Site Web",
        coldCall: "Appel à Froid",
        tradeShow: "Salon Professionnel",
        socialMedia: "Réseaux Sociaux",
        advertisement: "Publicité",
        other: "Autre",
      },
      sourceOtherPlaceholder: "Saisir la source",
      notesLabel: "Notes",
      notesPlaceholder: "Toute information utile pour l'équipe commerciale...",
      statusLabel: "Statut",
      cancelButton: "Annuler",
      saveButton: "Enregistrer le Prospect",
      saveButtonLoading: "Enregistrement...",
      successToastTitle: "Prospect ajouté",
      successToastDescription: "Le prospect apparaît maintenant dans votre pipeline.",
      genericError: "Échec de l'enregistrement de ce prospect. Veuillez réessayer.",
    },
    csvImport: {
      button: "Importer des Prospects",
      modalTitle: "Importer des Prospects depuis un CSV ou Excel",
      stepUpload: "Téléverser",
      stepMap: "Associer les Colonnes",
      stepSummary: "Résumé",
      fileInputLabel: "Fichier CSV ou Excel",
      chooseFileButton: "Choisir un Fichier",
      noFileError: "Choisissez un fichier CSV ou Excel (.xlsx) pour continuer.",
      parseError: "Impossible de lire ce fichier. Vérifiez qu'il s'agit d'un fichier .csv ou .xlsx valide.",
      missingRequiredColumnError:
        "Nous n'avons pas trouvé de colonne Nom. Assurez-vous que votre CSV comporte une colonne comme « Nom » ou « Nom Complet », ou des colonnes séparées « Prénom »/« Nom ».",
      previewDescription: "Nous avons automatiquement associé vos colonnes. Voici un aperçu des premières lignes avant l'importation.",
      previewHeader: "Aperçu",
      fieldOptions: {
        firstName: "Prénom",
        lastName: "Nom",
        fullName: "Nom",
        email: "Courriel",
        phone: "Téléphone",
        companyName: "Entreprise",
        nicho: "Secteur",
        source: "Source",
        message: "Notes",
        status: "Statut",
        ignore: "Ne pas importer",
      },
      backButton: "Retour",
      continueButton: "Continuer",
      importButton: "Importer les Prospects",
      importButtonLoading: "Importation...",
      summaryTitle: "Importation terminée",
      summaryTotal: "Lignes traitées",
      summarySucceeded: "Importés",
      summaryDuplicates: "Doublons",
      summaryFailed: "Échoués",
      summarySkipped: "Ignorés",
      summaryErrorsHeader: "Problèmes",
      doneButton: "Terminé",
      genericError: "Échec de l'importation. Veuillez réessayer.",
    },
    leadIngestionSettings: {
      title: "Ingestion de Prospects",
      subtitle: "Importez de vrais prospects depuis votre API, votre site web ou vos automatisations.",
      onboardingTitle: "Comment ça marche",
      onboardingStep1Title: "Générez votre clé API",
      onboardingStep1Description: "Créez une clé dans la section Clés API ci-dessus. Vous ne verrez la clé complète qu'une seule fois, copiez-la donc immédiatement.",
      onboardingStep2Title: "Envoyez votre premier prospect",
      onboardingStep2Description: "Utilisez le Test Rapide ci-dessous pour envoyer un prospect d'exemple avec cURL, ou appelez l'endpoint depuis votre propre système.",
      onboardingStep3Title: "Consultez le prospect qualifié par l'IA dans votre tableau de bord",
      onboardingStep3Description: "En quelques secondes, il apparaît avec un score, une intention d'achat et une action recommandée.",
      copyEndpointLabel: "Copier l'URL de l'endpoint",
      endpointSectionTitle: "Endpoint",
      apiSectionTitle: "Accès API",
      apiSectionDescription: "Envoyez un POST en JSON pour créer un prospect avec l'une de vos clés API ci-dessus.",
      requiredFieldsLabel: "Champs requis : name, email, phone, nicho, message. Optionnel : companyName.",
      endpointLabel: "Endpoint : POST /api/v1/sales/assistant",
      headerLabel: "En-tête requis : x-api-key",
      headerDescription:
        "Chaque requête doit inclure votre clé API dans l'en-tête x-api-key. Sans cela, le prospect n'est pas rattaché à votre espace de travail et n'apparaîtra pas dans votre tableau de bord des Prospects — il est capturé sous le compte de démonstration public à la place.",
      curlLabel: "cURL",
      jsLabel: "JavaScript (fetch)",
      noApiKeyNotice: "Générez une clé API ci-dessus pour voir un exemple fonctionnel.",
      successResponseLabel: "Réponse réussie : HTTP 201 Created",
      successResponseDescription:
        "Une réponse 201 signifie que le prospect a été reçu et enregistré avec succès dans votre espace de travail. Le corps de la réponse inclut le prospect enregistré, son id et son companyId — vérifiez que le companyId correspond à votre espace de travail avant d'investiguer davantage.",
      afterSubmissionTitle: "Que se passe-t-il après une réponse 201",
      afterSubmissionSteps: [
        "Le prospect est analysé par l'IA.",
        "Un score de qualité (lead score) est calculé.",
        "L'intention d'achat est détectée.",
        "Une action recommandée est générée.",
        "Le prospect apparaît dans votre tableau de bord des Prospects.",
      ],
      testApiTitle: "Test Rapide",
      testApiDescription:
        "Copiez l'exemple ci-dessous et envoyez-le avec votre clé API. Une réponse 201 confirme que ça fonctionne — le prospect apparaîtra immédiatement dans votre tableau de bord.",
      exampleRequestBodyLabel: "Exemple de corps de requête",
      copyCurlButtonLabel: "Copier cURL",
      copyJsonButtonLabel: "Copier JSON",
      successExplanationTitle: "HTTP 201 Created",
      successExplanationBody:
        "Votre prospect a été reçu avec succès. Notre IA a analysé le prospect, calculé le score, détecté l'intention d'achat et l'a ajouté à votre tableau de bord commercial.",
      pipelineTitle: "De l'envoi à votre tableau de bord",
      pipelineSteps: ["Prospect Entrant", "Qualification IA", "Score du Prospect", "Tableau de Bord"],
      advancedDocsTitle: "Documentation avancée",
      apiReferenceTitle: "Référence et exemples de l'API",
      rawApiExamplesLabel: "Exemples bruts de l'API",
      troubleshootingSectionTitle: "Dépannage",
      troubleshooting401Title: "401 Clé API invalide",
      troubleshooting401Description:
        "L'en-tête x-api-key est manquant, mal orthographié, ou la clé a été révoquée. Copiez la clé exactement telle qu'elle a été affichée lors de sa génération, ou créez-en une nouvelle ci-dessus.",
      troubleshooting403Title: "403 Espace de travail non autorisé",
      troubleshooting403Description:
        "Votre clé est valide, mais le plan actuel de votre espace de travail n'inclut pas l'accès API, ou vous avez atteint la limite de prospects de votre plan. Passez à un plan supérieur pour continuer à envoyer des prospects réels.",
      troubleshooting400Title: "400 Erreur de validation",
      troubleshooting400Description:
        "Un champ requis est manquant dans le corps de la requête (name, email, phone, nicho, message) ou un champ a un format invalide. Le message d'erreur de la réponse indique le champ exact.",
      troubleshooting500Title: "500 Erreur serveur",
      troubleshooting500Description:
        "Une erreur est survenue de notre côté lors de l'enregistrement du prospect. Réessayez la requête — si le problème persiste, contactez le support avec l'horodatage de la requête échouée.",
      embedFormSectionTitle: "Formulaire Intégré au Site Web",
      embedFormSectionDescription: "Collez cet extrait sur votre site web pour capturer des prospects directement dans votre pipeline.",
      embedSnippetLabel: "Extrait à intégrer",
      webhookSectionTitle: "Webhooks",
      webhookSectionDescription: "Envoyez un JSON à cette URL depuis Zapier, votre CRM ou toute automatisation pour créer un prospect.",
      webhookUrlLabel: "URL du Webhook",
      examplePayloadLabel: "Exemple de charge utile",
      regenerateButton: "Régénérer",
      regeneratedToast: "Une nouvelle URL a été générée. Mettez-la à jour partout où l'ancienne était utilisée.",
    },
    integrations: {
      title: "Intégrations",
      subtitle: "Connectez les outils que vous utilisez déjà pour envoyer des prospects automatiquement.",
      comingSoonBadge: "Bientôt Disponible",
      connectButton: "Connecter",
      facebookLeadAds: {
        name: "Facebook Lead Ads",
        description: "Synchronisez les prospects capturés depuis vos formulaires Facebook.",
      },
      zapier: {
        name: "Zapier",
        description: "Envoyez des prospects depuis plus de 6000 applications via l'action Webhooks de Zapier.",
        viewWebhookLink: "Voir la configuration du webhook",
      },
      hubspot: { name: "HubSpot", description: "Synchronisation bidirectionnelle avec vos contacts HubSpot CRM." },
      salesforce: { name: "Salesforce", description: "Envoyez directement les prospects qualifiés vers Salesforce." },
    },
    mobileApp: {
      pageTitle: "AI Sales Assistant Mobile",
      pageDescription:
        "Gérez vos prospects, recevez des alertes de prospects chauds et suivez votre pipeline depuis votre téléphone Android.",
      versionLabel: "Version",
      lastUpdatedLabel: "Dernière mise à jour",
      requirementsTitle: "Configuration Android requise",
      requirements: [
        "Android 8.0 (Oreo) ou supérieur",
        "Environ 40 Mo d'espace de stockage libre",
        "Une connexion internet pour synchroniser les prospects",
      ],
      downloadButtonLabel: "Télécharger pour Android",
      downloadUnavailableLabel: "Téléchargement bientôt disponible",
      qrCaption: "Scannez pour ouvrir cette page sur votre téléphone",
      installTitle: "Instructions d'installation",
      installSteps: [
        "Appuyez sur « Télécharger pour Android » et attendez la fin du téléchargement.",
        "Ouvrez le fichier téléchargé. Si demandé, autorisez l'installation depuis ce navigateur/source dans les Paramètres.",
        "Appuyez sur « Installer » et attendez la fin de l'installation.",
        "Ouvrez AI Sales Assistant et connectez-vous avec votre compte existant.",
      ],
      settingsSectionTitle: "Application Mobile",
      settingsSectionSubtitle:
        "Partagez l'application Android avec votre équipe grâce au code QR ou au lien de téléchargement ci-dessous.",
      hotLeadCallout: "Installez l'application mobile pour recevoir instantanément les notifications de Prospect Chaud.",
    },
    leadsOnboarding: {
      title: "Obtenez vos premiers prospects",
      subtitle: "Choisissez comment vous souhaitez commencer à capturer de vrais prospects.",
      addManually: {
        title: "Ajouter manuellement",
        description: "Saisissez vous-même les informations d'un prospect en quelques clics.",
        cta: "Ajouter un Prospect",
      },
      importCsv: {
        title: "Importer un CSV",
        description: "Téléversez des prospects en masse depuis un export de tableur.",
        cta: "Importer un CSV",
      },
      connectApi: {
        title: "Connectez votre API",
        description: "Envoyez des prospects depuis vos propres systèmes via une clé API.",
        cta: "Voir la Documentation API",
      },
      embedForm: {
        title: "Intégrez un formulaire sur votre site",
        description: "Placez un extrait sur votre site pour capturer les visiteurs comme prospects.",
        cta: "Obtenir le Code",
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
          AI_SALES_ASSISTANT: "Assistant de Ventes IA",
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
