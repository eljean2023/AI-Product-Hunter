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

/** Narration scripts walking through the 4 product matrix blocks, per locale. */
const NARRATION_SCRIPTS: Record<Locale, VideoFactoryScriptBlock[]> = {
  en: [
    {
      id: "form-submission",
      narration: "It all starts the moment a lead submits your intake form.",
      durationSeconds: 6,
    },
    {
      id: "ai-enrichment",
      narration: "Our AI instantly enriches that lead with intent and firmographic signal.",
      durationSeconds: 7,
    },
    {
      id: "lead-score",
      narration: "The moment the AI Lead Score crosses 80, the lead is flagged hot.",
      durationSeconds: 6,
    },
    {
      id: "cross-platform-push",
      narration: "Your team gets an instant push notification, plus WhatsApp and SMS — all at once, so nobody misses a hot lead.",
      durationSeconds: 8,
    },
    {
      id: "pricing-close",
      narration: `That's the entire pipeline, running for you around the clock — incredibly easy to adopt, for a comfortable subscription starting at just $${STARTING_MONTHLY_PRICE_USD}/month.`,
      durationSeconds: 7,
    },
  ],
  es: [
    {
      id: "form-submission",
      narration: "Todo comienza en el momento en que un cliente potencial envía tu formulario.",
      durationSeconds: 6,
    },
    {
      id: "ai-enrichment",
      narration: "Nuestra IA enriquece al instante ese lead con señales de intención y datos firmográficos.",
      durationSeconds: 7,
    },
    {
      id: "lead-score",
      narration: "En el momento en que el puntaje IA supera 80, el lead se marca como caliente.",
      durationSeconds: 6,
    },
    {
      id: "cross-platform-push",
      narration: "Tu equipo recibe una notificación push, WhatsApp y SMS al instante — todo a la vez, para que nadie pierda un lead caliente.",
      durationSeconds: 8,
    },
    {
      id: "pricing-close",
      narration: `Así de simple funciona todo el proceso, las 24 horas del día — increíblemente fácil de adoptar, con una suscripción cómoda desde solo $${STARTING_MONTHLY_PRICE_USD}/mes.`,
      durationSeconds: 7,
    },
  ],
  fr: [
    {
      id: "form-submission",
      narration: "Tout commence dès qu'un prospect soumet votre formulaire.",
      durationSeconds: 6,
    },
    {
      id: "ai-enrichment",
      narration: "Notre IA enrichit instantanément ce prospect avec des signaux d'intention et firmographiques.",
      durationSeconds: 7,
    },
    {
      id: "lead-score",
      narration: "Dès que le score IA dépasse 80, le prospect est marqué comme chaud.",
      durationSeconds: 6,
    },
    {
      id: "cross-platform-push",
      narration: "Votre équipe reçoit instantanément une notification push, WhatsApp et SMS — tout en même temps, pour ne jamais manquer un prospect chaud.",
      durationSeconds: 8,
    },
    {
      id: "pricing-close",
      narration: `C'est tout le pipeline, actif pour vous 24 heures sur 24 — incroyablement facile à adopter, pour un abonnement confortable à partir de seulement $${STARTING_MONTHLY_PRICE_USD}/mois.`,
      durationSeconds: 7,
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
