// Universal Cross-Platform Push service worker.
// Handles Web Push (VAPID) delivery for both iOS (Safari/APNs-backed) and Android
// (Chrome/FCM-backed) — the browser and OS route the payload to the correct native
// push transport; this worker only has to react to the resulting `push` event.

const DEFAULT_TITLE = "AI Sales Assistant";
const DEFAULT_ICON = "/icons/icon-192.png";
const DEFAULT_BADGE = "/icons/badge-96.png";
// Long, repeating buzz-pause pattern so the alert is felt (not just seen) on both
// iOS and Android lock screens for a genuinely high-priority hot-lead alert.
const VIBRATION_PATTERN = [200, 100, 200, 100, 400];

self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (event) => {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("push", (event) => {
  let payload = {};
  try {
    payload = event.data ? event.data.json() : {};
  } catch {
    payload = { title: DEFAULT_TITLE, body: event.data ? event.data.text() : "" };
  }

  const title = payload.title || DEFAULT_TITLE;
  const options = {
    body: payload.body || "A lead just went hot — respond now.",
    icon: payload.icon || DEFAULT_ICON,
    badge: payload.badge || DEFAULT_BADGE,
    vibrate: VIBRATION_PATTERN,
    tag: payload.tag || "hot-lead-alert",
    renotify: true,
    requireInteraction: true,
    data: {
      url: payload.url || "/dashboard",
      leadId: payload.leadId || null,
    },
  };

  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || "/dashboard";

  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if (client.url.includes(targetUrl) && "focus" in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    }),
  );
});
