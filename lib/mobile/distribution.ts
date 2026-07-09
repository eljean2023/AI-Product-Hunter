export interface MobileAndroidDistribution {
  url: string | null;
  channel: "google-play" | "direct-apk";
}

export interface MobileIosDistribution {
  url: string;
  channel: "app-store";
}

export interface MobileDistributionConfig {
  android: MobileAndroidDistribution;
  ios: MobileIosDistribution | null;
  version: string;
  lastUpdated: string | null;
}

// Single source of truth for where the Android/iOS apps live. MOBILE_ANDROID_DOWNLOAD_URL is the
// only thing that needs updating after a new EAS build — no component ever references an APK
// filename/URL directly. MOBILE_GOOGLE_PLAY_URL takes priority once set, so distribution can move
// to the Play Store later without touching any code or the QR code (it always points at the
// /mobile page, never at this URL directly).
export function getMobileDistributionConfig(): MobileDistributionConfig {
  const playStoreUrl = process.env.MOBILE_GOOGLE_PLAY_URL || null;
  const directApkUrl = process.env.MOBILE_ANDROID_DOWNLOAD_URL || null;
  const appStoreUrl = process.env.MOBILE_APP_STORE_URL || null;

  return {
    android: playStoreUrl
      ? { url: playStoreUrl, channel: "google-play" }
      : { url: directApkUrl, channel: "direct-apk" },
    ios: appStoreUrl ? { url: appStoreUrl, channel: "app-store" } : null,
    version: process.env.MOBILE_APP_VERSION ?? "1.0.0",
    lastUpdated: process.env.MOBILE_APP_LAST_UPDATED ?? null,
  };
}
