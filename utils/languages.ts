import type { ClientIntentCode, RecommendedActionCode } from "../lib/leads/scoring";

export type Locale = "en" | "es";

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

export interface LanguageDictionary {
  nav: {
    appName: string;
    overview: string;
    leads: string;
    analytics: string;
    settings: string;
    signOut: string;
    signIn: string;
  };
  common: {
    hotLeadLabel: string;
    themeLight: string;
    themeDark: string;
  };
  settingsPage: {
    title: string;
    subtitle: string;
    emailChannelTitle: string;
    emailChannelDescription: string;
    slackChannelTitle: string;
    slackChannelDescription: string;
    webhookChannelTitle: string;
    webhookChannelDescription: string;
    whatsappChannelTitle: string;
    whatsappChannelDescription: string;
    whatsappTokenLabel: string;
    whatsappTokenPlaceholder: string;
    whatsappPhoneLabel: string;
    whatsappPhonePlaceholder: string;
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
      bookDemo: string;
      login: string;
    };
    hero: {
      headline: string;
      subheadline: string;
      primaryCtaGetStarted: string;
      primaryCtaBookDemo: string;
      secondaryCtaWatchDemo: string;
      trustMicrocopy: string;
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
      button: string;
    };
    trustBadges: {
      security: string;
      gdpr: string;
      fastResponse: string;
      aiPowered: string;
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
      submitButton: string;
      submitButtonLoading: string;
      loginPrompt: string;
      loginLink: string;
      emailTakenError: string;
      passwordMismatchError: string;
      genericError: string;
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
      date: string;
    };
    filters: {
      statusLabel: string;
      allStatuses: string;
      industryLabel: string;
      allIndustries: string;
    };
    emptyTitle: string;
    emptyDescription: string;
    pagination: {
      previous: string;
      next: string;
      pageOf: string;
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
  };
  dashboardHome: {
    title: string;
    subtitle: string;
    totalLeads: string;
    hotLeads: string;
    averageLeadScore: string;
    newLeadsToday: string;
    leadsByDayChartTitle: string;
    leadsByScoreChartTitle: string;
    leadsByIndustryChartTitle: string;
    conversionTrendChartTitle: string;
    recentActivityTitle: string;
    noActivity: string;
    emptyStateTitle: string;
    emptyStateDescription: string;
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
}

export const languages: Record<Locale, LanguageDictionary> = {
  en: {
    nav: {
      appName: "AI Sales Assistant",
      overview: "Overview",
      leads: "Leads",
      analytics: "Analytics",
      settings: "Settings",
      signOut: "Sign Out",
      signIn: "Sign In",
    },
    common: {
      hotLeadLabel: "Hot Lead",
      themeLight: "Light",
      themeDark: "Dark",
    },
    settingsPage: {
      title: "Notification Settings",
      subtitle: "Choose how your team is alerted when a lead scores 80 or higher.",
      emailChannelTitle: "Email",
      emailChannelDescription: "Hot lead alerts are always sent to your workspace admin's email.",
      slackChannelTitle: "Slack",
      slackChannelDescription: "Post hot lead alerts to a Slack channel via an incoming webhook.",
      webhookChannelTitle: "Webhook",
      webhookChannelDescription: "Send a JSON payload to your own endpoint when a lead goes hot.",
      whatsappChannelTitle: "WhatsApp Integration Setup",
      whatsappChannelDescription: "Push a WhatsApp alert straight to your sales team manager when a lead goes hot.",
      whatsappTokenLabel: "WhatsApp Business API Token",
      whatsappTokenPlaceholder: "EAAG...",
      whatsappPhoneLabel: "Target Manager Phone Number",
      whatsappPhonePlaceholder: "+15552349821",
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
        bookDemo: "Book a Demo",
        login: "Log In",
      },
      hero: {
        headline: "Never Lose a Lead Again",
        subheadline: "Respond, qualify, and prioritize your prospects in under 60 seconds using AI.",
        primaryCtaGetStarted: "Get Started",
        primaryCtaBookDemo: "Book a Demo",
        secondaryCtaWatchDemo: "Watch Demo",
        trustMicrocopy: "No credit card required · Cancel anytime",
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
          "Unlimited lead scoring",
          "AI enrichment",
          "Real-time notifications",
          "Operations dashboard",
          "Priority support",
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
            answer: "No. Add our intake form to your site or connect our API — no engineering lift required.",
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
        ],
      },
      finalCta: {
        headline: "Stop losing leads to slow follow-up.",
        subheadline: "Join sales teams who respond in seconds, not hours.",
        button: "Book a Demo",
      },
      trustBadges: {
        security: "Bank-Level Security",
        gdpr: "GDPR Compliant",
        fastResponse: "< 60s Response Time",
        aiPowered: "AI-Powered",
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
        submitButton: "Create Account",
        submitButtonLoading: "Creating account...",
        loginPrompt: "Already have an account?",
        loginLink: "Log In",
        emailTakenError: "An account with this email already exists.",
        passwordMismatchError: "Passwords do not match.",
        genericError: "Something went wrong. Please try again.",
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
        date: "Date",
      },
      filters: {
        statusLabel: "Status",
        allStatuses: "All Statuses",
        industryLabel: "Industry",
        allIndustries: "All Industries",
      },
      emptyTitle: "No leads yet",
      emptyDescription: "Leads submitted through your intake form will appear here.",
      pagination: {
        previous: "Previous",
        next: "Next",
        pageOf: "Page {current} of {total}",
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
        READY_TO_BUY: "Ready to Buy",
        PRICE_EVALUATION: "Evaluating Price",
        EARLY_RESEARCH: "Early Research",
        GENERAL_INQUIRY: "General Inquiry",
      },
      actionLabels: {
        CONFIRM_APPOINTMENT: "Confirm the scheduled appointment",
        SCHEDULE_FOLLOWUP: "Schedule a follow-up call",
        NURTURE_SEQUENCE: "Add to nurture sequence",
      },
    },
    dashboardHome: {
      title: "Overview",
      subtitle: "Your pipeline at a glance.",
      totalLeads: "Total Leads",
      hotLeads: "Hot Leads",
      averageLeadScore: "Average Lead Score",
      newLeadsToday: "New Leads Today",
      leadsByDayChartTitle: "Leads by Day",
      leadsByScoreChartTitle: "Leads by Score",
      leadsByIndustryChartTitle: "Leads by Industry",
      conversionTrendChartTitle: "Conversion Trends",
      recentActivityTitle: "Recent Activity",
      noActivity: "No activity yet",
      emptyStateTitle: "No leads yet",
      emptyStateDescription: "Once leads start coming in for your company, they'll show up here.",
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
  },
  es: {
    nav: {
      appName: "Asistente de Ventas IA",
      overview: "Resumen",
      leads: "Clientes Potenciales",
      analytics: "Analítica",
      settings: "Configuración",
      signOut: "Cerrar Sesión",
      signIn: "Iniciar Sesión",
    },
    common: {
      hotLeadLabel: "Cliente Potencial Caliente",
      themeLight: "Claro",
      themeDark: "Oscuro",
    },
    settingsPage: {
      title: "Configuración de Notificaciones",
      subtitle: "Elige cómo se alerta a tu equipo cuando un cliente potencial obtiene 80 puntos o más.",
      emailChannelTitle: "Correo Electrónico",
      emailChannelDescription:
        "Las alertas de clientes potenciales calientes siempre se envían al correo del administrador del equipo.",
      slackChannelTitle: "Slack",
      slackChannelDescription: "Publica alertas en un canal de Slack mediante un webhook entrante.",
      webhookChannelTitle: "Webhook",
      webhookChannelDescription: "Envía un payload JSON a tu propio endpoint cuando un cliente potencial se caliente.",
      whatsappChannelTitle: "Configuración de Integración con WhatsApp",
      whatsappChannelDescription:
        "Envía una alerta de WhatsApp directamente al gerente de tu equipo de ventas cuando un cliente potencial se caliente.",
      whatsappTokenLabel: "Token de API de WhatsApp Business",
      whatsappTokenPlaceholder: "EAAG...",
      whatsappPhoneLabel: "Número de Teléfono del Gerente Destinatario",
      whatsappPhonePlaceholder: "+15552349821",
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
        bookDemo: "Agendar Demo",
        login: "Iniciar Sesión",
      },
      hero: {
        headline: "Nunca Pierdas un Cliente Potencial",
        subheadline: "Responde, califica y prioriza a tus prospectos en menos de 60 segundos usando IA.",
        primaryCtaGetStarted: "Comenzar",
        primaryCtaBookDemo: "Agendar Demo",
        secondaryCtaWatchDemo: "Ver Demo",
        trustMicrocopy: "No se requiere tarjeta de crédito · Cancela cuando quieras",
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
          "Calificación ilimitada de clientes potenciales",
          "Enriquecimiento con IA",
          "Notificaciones en tiempo real",
          "Panel de operaciones",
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
            answer: "No. Agrega nuestro formulario a tu sitio o conecta nuestra API — sin esfuerzo de ingeniería.",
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
        ],
      },
      finalCta: {
        headline: "Deja de perder clientes potenciales por respuestas lentas.",
        subheadline: "Únete a los equipos de ventas que responden en segundos, no en horas.",
        button: "Agendar Demo",
      },
      trustBadges: {
        security: "Seguridad de Nivel Bancario",
        gdpr: "Cumple con GDPR",
        fastResponse: "Respuesta en < 60s",
        aiPowered: "Impulsado por IA",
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
        submitButton: "Crear Cuenta",
        submitButtonLoading: "Creando cuenta...",
        loginPrompt: "¿Ya tienes una cuenta?",
        loginLink: "Iniciar Sesión",
        emailTakenError: "Ya existe una cuenta con este correo electrónico.",
        passwordMismatchError: "Las contraseñas no coinciden.",
        genericError: "Algo salió mal. Por favor intenta de nuevo.",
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
        date: "Fecha",
      },
      filters: {
        statusLabel: "Estado",
        allStatuses: "Todos los Estados",
        industryLabel: "Industria",
        allIndustries: "Todas las Industrias",
      },
      emptyTitle: "Aún no hay clientes potenciales",
      emptyDescription: "Los clientes potenciales enviados a través de tu formulario aparecerán aquí.",
      pagination: {
        previous: "Anterior",
        next: "Siguiente",
        pageOf: "Página {current} de {total}",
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
        READY_TO_BUY: "Listo para Comprar",
        PRICE_EVALUATION: "Evaluando Precio",
        EARLY_RESEARCH: "Investigación Temprana",
        GENERAL_INQUIRY: "Consulta General",
      },
      actionLabels: {
        CONFIRM_APPOINTMENT: "Confirmar la cita agendada",
        SCHEDULE_FOLLOWUP: "Agendar una llamada de seguimiento",
        NURTURE_SEQUENCE: "Agregar a secuencia de nutrición",
      },
    },
    dashboardHome: {
      title: "Resumen",
      subtitle: "Tu cartera de un vistazo.",
      totalLeads: "Clientes Potenciales Totales",
      hotLeads: "Clientes Potenciales Calientes",
      averageLeadScore: "Puntaje Promedio",
      newLeadsToday: "Nuevos Hoy",
      leadsByDayChartTitle: "Clientes Potenciales por Día",
      leadsByScoreChartTitle: "Clientes Potenciales por Puntaje",
      leadsByIndustryChartTitle: "Clientes Potenciales por Industria",
      conversionTrendChartTitle: "Tendencias de Conversión",
      recentActivityTitle: "Actividad Reciente",
      noActivity: "Aún no hay actividad",
      emptyStateTitle: "Aún no hay clientes potenciales",
      emptyStateDescription: "Cuando empiecen a llegar clientes potenciales para tu empresa, aparecerán aquí.",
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
  },
};

export function getDictionary(locale: Locale): LanguageDictionary {
  return languages[locale] ?? languages.en;
}
