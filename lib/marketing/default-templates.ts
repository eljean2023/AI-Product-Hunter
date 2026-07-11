import type { EmailSenderLanguage } from "./email-sender.schemas";
import type { TemplateCategory } from "../../generated/prisma/client";
import { APP_URL } from "../constants";

export interface DefaultPlatformTemplate {
  name: string;
  language: EmailSenderLanguage;
  category: TemplateCategory;
  subject: string;
  message: string;
}

// Seed data for the two built-in SUPER_ADMIN templates (Marketing Center > Quick Outreach
// Templates). Copied into the EmailTemplate table by ensurePlatformTemplatesSeeded() and, from
// there, into each company's own collection by ensureCompanyTemplates() — see
// lib/marketing/templates.ts. Editable afterward from the UI (stored in the DB), so this array
// is only ever read once per template, on first seed.
export const DEFAULT_PLATFORM_TEMPLATES: DefaultPlatformTemplate[] = [
  {
    name: "AI Sales Assistant Launch",
    language: "en",
    category: "AI_SALES_ASSISTANT",
    subject: "Never Lose a Lead Again — Start Closing More Customers with AI",
    message: `Hello,

Are you losing potential customers because your team can't respond fast enough?

Never Lose a Lead Again.

AI Sales Assistant automatically follows up with your leads, keeps your pipeline organized, and helps your business convert more opportunities into paying customers.

Start your FREE 14-day trial
No credit card required.

Getting started is simple:
• Create your free account.
• Import your leads:
   - Manually
   - CSV file
   - Supported integrations
• Let AI automatically engage with your leads.
• Receive instant notifications by Email, Slack, or directly on your phone using our mobile app.
• Track everything from your dashboard.

Start today and discover how AI Sales Assistant can help you save time, respond faster, and grow your business.

${APP_URL}`,
  },
  {
    name: "Lanzamiento AI Sales Assistant",
    language: "es",
    category: "AI_SALES_ASSISTANT",
    subject: "Nunca Pierdas un Cliente Potencial — Empieza a Vender Más con Inteligencia Artificial",
    message: `Hola,

¿Estás perdiendo clientes potenciales porque tu equipo no puede responder lo suficientemente rápido?

Nunca Pierdas un Cliente Potencial.

AI Sales Assistant automatiza el seguimiento de tus prospectos, mantiene organizado tu proceso comercial y te ayuda a convertir más oportunidades en clientes reales.

Comienza tu prueba GRATUITA de 14 días
No necesitas tarjeta de crédito.

Es muy fácil comenzar:
• Crea tu cuenta gratuita.
• Agrega tus prospectos:
   - Manualmente
   - Mediante un archivo CSV
   - Desde integraciones compatibles
• Deja que la Inteligencia Artificial haga el seguimiento automáticamente.
• Recibe notificaciones en tiempo real por correo electrónico, Slack o directamente en tu teléfono mediante nuestra aplicación móvil.
• Monitorea todos tus resultados desde el panel de control.

Empieza hoy y descubre cómo AI Sales Assistant puede ayudarte a ahorrar tiempo, responder más rápido y aumentar tus ventas.

${APP_URL}`,
  },
];

// Prefills the Marketing Center composer on open (see EmailSenderForm) instead of starting
// blank — reuses the English platform template above rather than duplicating similar copy.
export const DEFAULT_COMPOSER_TEMPLATE: DefaultPlatformTemplate = DEFAULT_PLATFORM_TEMPLATES[0];
