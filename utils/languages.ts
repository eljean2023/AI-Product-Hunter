export type Locale = "en" | "es";

export interface LanguageDictionary {
  form: {
    title: string;
    subtitle: string;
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
  };
}

export const languages: Record<Locale, LanguageDictionary> = {
  en: {
    form: {
      title: "AI Sales Assistant",
      subtitle: "Tell us about your business and we'll get back to you fast.",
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
    },
  },
  es: {
    form: {
      title: "Asistente de Ventas IA",
      subtitle: "Cuéntanos sobre tu negocio y te responderemos pronto.",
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
    },
  },
};

export function getDictionary(locale: Locale): LanguageDictionary {
  return languages[locale] ?? languages.en;
}
