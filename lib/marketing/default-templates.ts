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
    name: "AI Product Hunter Launch",
    language: "en",
    category: "GENERAL",
    subject: "Stop Guessing — Know a Product's Potential Before You Buy",
    message: `Hello,

Are you tired of sourcing products on Mercado Libre without knowing if they'll actually sell?

Find Winning Products Before You Invest.

AI Product Hunter analyzes demand, competition, pricing, and margin for any product idea, giving you an Opportunity Score and a clear recommendation before you spend a peso on inventory.

Start your FREE 14-day trial
No credit card required.

Getting started is simple:
• Create your free account.
• Search a product or category.
• Enter your supplier cost, selling price, competition, and demand.
• Get an instant Opportunity Score with a full explanation.
• Track every product you're evaluating in one dashboard.

Start today and discover how AI Product Hunter helps you source smarter and avoid costly guesses.

${APP_URL}`,
  },
  {
    name: "Lanzamiento AI Product Hunter",
    language: "es",
    category: "GENERAL",
    subject: "Deja de Adivinar — Conoce el Potencial de un Producto Antes de Comprarlo",
    message: `Hola,

¿Estás cansado de buscar productos para Mercado Libre sin saber si realmente se van a vender?

Encuentra Productos Ganadores Antes de Invertir.

AI Product Hunter analiza la demanda, la competencia, el precio y el margen de cualquier idea de producto, dándote un Puntaje de Oportunidad y una recomendación clara antes de gastar un peso en inventario.

Comienza tu prueba GRATUITA de 14 días
No necesitas tarjeta de crédito.

Es muy fácil comenzar:
• Crea tu cuenta gratuita.
• Busca un producto o categoría.
• Ingresa tu costo de proveedor, precio de venta, competencia y demanda.
• Obtén un Puntaje de Oportunidad instantáneo con una explicación completa.
• Monitorea todos los productos que estás evaluando desde un solo panel.

Empieza hoy y descubre cómo AI Product Hunter te ayuda a comprar de forma más inteligente y evitar errores costosos.

${APP_URL}`,
  },
];

// Prefills the Marketing Center composer on open (see EmailSenderForm) instead of starting
// blank — reuses the English platform template above rather than duplicating similar copy.
export const DEFAULT_COMPOSER_TEMPLATE: DefaultPlatformTemplate = DEFAULT_PLATFORM_TEMPLATES[0];
