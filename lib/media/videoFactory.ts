import type { Locale } from "../../utils/languages";

/**
 * Scaffold for the autonomous AI-video factory pipeline.
 *
 * Intended production flow (not yet wired to a live provider):
 *   1. synthesizeNarrationAudio  -> OpenAI Audio API (text-to-speech) using a premium female voice
 *   2. mixAmbientTrack           -> layer the narration over a looping lo-fi ambient bed
 *   3. renderMatrixAnimation     -> render the 4-block product matrix animation with burned-in captions
 *   4. generateDemoVideo         -> orchestrates the three stages above into a final asset per locale
 */

export type VideoFactoryVoice = "nova" | "shimmer";

export type MatrixBlockId =
  | "form-submission"
  | "ai-enrichment"
  | "lead-score"
  | "cross-platform-push"
  | "pricing-close";

export interface VideoFactoryScriptBlock {
  id: MatrixBlockId;
  narration: string;
  durationSeconds: number;
}

export interface VideoFactoryRenderJob {
  locale: Locale;
  voice: VideoFactoryVoice;
  ambientTrack: string;
  blocks: VideoFactoryScriptBlock[];
  outputPath: string;
}

export const STARTING_MONTHLY_PRICE_USD = 99;

export const AMBIENT_LOFI_TRACK = "/media/audio/ambient-lofi-loop.mp3";

const DEFAULT_VOICE: VideoFactoryVoice = "nova";

/** Pre-rendered, production-ready video paths, one per supported language track. */
export const DEMO_VIDEO_ASSET_MAP: Record<Locale, string> = {
  en: process.env.NEXT_PUBLIC_DEMO_VIDEO_URL_EN ?? "/media/demo/demo-en.mp4",
  es: process.env.NEXT_PUBLIC_DEMO_VIDEO_URL_ES ?? "/media/demo/demo-es.mp4",
  fr: process.env.NEXT_PUBLIC_DEMO_VIDEO_URL_FR ?? "/media/demo/demo-fr.mp4",
};

/** Premium female-voice narration tracks, one per supported language track. */
export const NARRATION_AUDIO_ASSET_MAP: Record<Locale, string> = {
  en: process.env.NEXT_PUBLIC_DEMO_NARRATION_URL_EN ?? "/media/audio/narration-en.mp3",
  es: process.env.NEXT_PUBLIC_DEMO_NARRATION_URL_ES ?? "/media/audio/narration-es.mp3",
  fr: process.env.NEXT_PUBLIC_DEMO_NARRATION_URL_FR ?? "/media/audio/narration-fr.mp3",
};

/**
 * Narration scripts walking through the 5 product matrix blocks, per locale.
 * These are the exact technical, educational scripts read aloud (and typed out
 * on-screen) during the inline product tour — each one maps directly to a
 * workflow trigger in the real backend (intake webhook, enrichment worker,
 * scoring engine threshold, omnichannel dispatcher, multi-tenant isolation).
 */
const NARRATION_SCRIPTS: Record<Locale, VideoFactoryScriptBlock[]> = {
  en: [
    {
      id: "form-submission",
      narration:
        "Businesses lose up to 80% of their inbound leads if they take more than 5 minutes to reply. Our agile, real-time AI Sales Assistant solves this problem by capturing and initializing the qualification pipeline at second zero—the exact moment the prospect submits the form.",
      durationSeconds: 13,
    },
    {
      id: "ai-enrichment",
      narration:
        "The client doesn't need to configure anything. In milliseconds, our multi-tenant backend autonomously queries public business logs, instantly enriching the profile with estimated company revenue, employee count, and geographic location variables.",
      durationSeconds: 12,
    },
    {
      id: "lead-score",
      narration:
        "Our multi-agent AI engine acts as a master qualified screener, evaluating buying intent from 0 to 100. If a lead scores below 80, it is stored silently for email nurturing. But if the Lead Score hits 80 or higher, it triggers our instant omni-channel high-priority emergency broadcast workflow.",
      durationSeconds: 14,
    },
    {
      id: "cross-platform-push",
      narration:
        "In under 3 seconds, our centralized Twilio SMS gateway and Meta Cloud API send automated text alerts to your sales team, while executing server-side web-push triggers that vibrate and light up your team's iPhone or Android devices natively for zero latency.",
      durationSeconds: 13,
    },
    {
      id: "pricing-close",
      narration: `An enterprise-grade, cyber-secure multi-tenant infrastructure where data is 100% isolated by company records. Maximize your North American pipeline conversion and scale your team with total comfort for a subscription starting at just $${STARTING_MONTHLY_PRICE_USD}/month.`,
      durationSeconds: 12,
    },
  ],
  es: [
    {
      id: "form-submission",
      narration:
        "Las empresas pierden hasta el 80% de sus clientes potenciales entrantes si tardan más de 5 minutos en responder. Nuestro ágil Asistente de Ventas IA en tiempo real resuelve este problema capturando e iniciando el pipeline de calificación en el segundo cero, el instante exacto en que el prospecto envía el formulario.",
      durationSeconds: 13,
    },
    {
      id: "ai-enrichment",
      narration:
        "El cliente no necesita configurar nada. En milisegundos, nuestro backend multi-inquilino consulta de forma autónoma registros públicos de empresas, enriqueciendo al instante el perfil con variables de ingresos estimados, número de empleados y ubicación geográfica.",
      durationSeconds: 12,
    },
    {
      id: "lead-score",
      narration:
        "Nuestro motor de IA multiagente actúa como un evaluador maestro de calificación, midiendo la intención de compra de 0 a 100. Si un lead obtiene menos de 80 puntos, se almacena silenciosamente para nutrición por correo. Pero si el Puntaje del Lead alcanza 80 o más, activa nuestro flujo de difusión de emergencia omnicanal de alta prioridad instantánea.",
      durationSeconds: 14,
    },
    {
      id: "cross-platform-push",
      narration:
        "En menos de 3 segundos, nuestra pasarela centralizada de SMS de Twilio y la API de Meta Cloud envían alertas de texto automatizadas a tu equipo de ventas, mientras ejecutamos disparadores push del lado del servidor que hacen vibrar y encienden de forma nativa los dispositivos iPhone o Android de tu equipo, con latencia cero.",
      durationSeconds: 13,
    },
    {
      id: "pricing-close",
      narration: `Una infraestructura multi-inquilino de nivel empresarial y ciberseguridad avanzada, donde los datos están 100% aislados por registro de empresa. Maximiza la conversión de tu pipeline en Norteamérica y escala a tu equipo con total comodidad por una suscripción desde solo $${STARTING_MONTHLY_PRICE_USD}/mes.`,
      durationSeconds: 12,
    },
  ],
  fr: [
    {
      id: "form-submission",
      narration:
        "Les entreprises perdent jusqu'à 80 % de leurs prospects entrants si elles mettent plus de 5 minutes à répondre. Notre Assistant de Vente IA agile, en temps réel, résout ce problème en capturant et en initialisant le pipeline de qualification à la seconde zéro, soit l'instant exact où le prospect soumet le formulaire.",
      durationSeconds: 13,
    },
    {
      id: "ai-enrichment",
      narration:
        "Le client n'a besoin de rien configurer. En quelques millisecondes, notre backend multi-locataire interroge de façon autonome des registres d'entreprises publics, enrichissant instantanément le profil avec des variables de revenu estimé, d'effectif et de localisation géographique.",
      durationSeconds: 12,
    },
    {
      id: "lead-score",
      narration:
        "Notre moteur d'IA multi-agents agit comme un évaluateur maître de qualification, mesurant l'intention d'achat de 0 à 100. Si un prospect obtient un score inférieur à 80, il est stocké silencieusement pour un lead nurturing par courriel. Mais si le Score du Prospect atteint 80 ou plus, il déclenche notre flux de diffusion d'urgence omnicanal instantané à haute priorité.",
      durationSeconds: 14,
    },
    {
      id: "cross-platform-push",
      narration:
        "En moins de 3 secondes, notre passerelle centralisée SMS Twilio et l'API Meta Cloud envoient des alertes texte automatisées à votre équipe de vente, tandis que des déclencheurs push côté serveur font vibrer et s'allumer nativement les appareils iPhone ou Android de votre équipe, avec une latence nulle.",
      durationSeconds: 13,
    },
    {
      id: "pricing-close",
      narration: `Une infrastructure multi-locataire de niveau entreprise et cyber-sécurisée, où les données sont isolées à 100 % par fiche d'entreprise. Maximisez la conversion de votre pipeline en Amérique du Nord et faites évoluer votre équipe en toute tranquillité pour un abonnement à partir de seulement ${STARTING_MONTHLY_PRICE_USD} $/mois.`,
      durationSeconds: 12,
    },
  ],
};

export function getDemoVideoUrl(locale: Locale): string {
  return DEMO_VIDEO_ASSET_MAP[locale];
}

export function getNarrationAudioUrl(locale: Locale): string {
  return NARRATION_AUDIO_ASSET_MAP[locale];
}

export function getAmbientTrackUrl(): string {
  return AMBIENT_LOFI_TRACK;
}

export function buildNarrationScript(locale: Locale): VideoFactoryScriptBlock[] {
  return NARRATION_SCRIPTS[locale];
}

export function createRenderJob(locale: Locale, voice: VideoFactoryVoice = DEFAULT_VOICE): VideoFactoryRenderJob {
  return {
    locale,
    voice,
    ambientTrack: AMBIENT_LOFI_TRACK,
    blocks: buildNarrationScript(locale),
    outputPath: DEMO_VIDEO_ASSET_MAP[locale],
  };
}

/** Stage 1 (placeholder): OpenAI Audio API text-to-speech with a premium female voice token. */
export async function synthesizeNarrationAudio(job: VideoFactoryRenderJob): Promise<string> {
  throw new Error(
    `synthesizeNarrationAudio() is a pipeline placeholder — wire this to the OpenAI Audio API (voice: "${job.voice}") for locale "${job.locale}".`,
  );
}

/** Stage 2 (placeholder): layer narration over the looping lo-fi ambient bed. */
export async function mixAmbientTrack(narrationAudioPath: string, ambientTrack: string = AMBIENT_LOFI_TRACK): Promise<string> {
  throw new Error(
    `mixAmbientTrack() is a pipeline placeholder — mix "${narrationAudioPath}" with ambient bed "${ambientTrack}".`,
  );
}

/** Stage 3 (placeholder): render the 4-block matrix animation (form -> enrichment -> score -> push/WhatsApp/SMS). */
export async function renderMatrixAnimation(job: VideoFactoryRenderJob): Promise<string> {
  throw new Error(
    `renderMatrixAnimation() is a pipeline placeholder — render ${job.blocks.length} matrix blocks to "${job.outputPath}".`,
  );
}

/** Stage 4: orchestrates the full pipeline into a single locale-specific demo asset. */
export async function generateDemoVideo(locale: Locale, voice: VideoFactoryVoice = DEFAULT_VOICE): Promise<string> {
  const job = createRenderJob(locale, voice);
  const narrationAudioPath = await synthesizeNarrationAudio(job);
  const mixedAudioPath = await mixAmbientTrack(narrationAudioPath, job.ambientTrack);
  void mixedAudioPath;
  return renderMatrixAnimation(job);
}
