"use client";

import { useEffect } from "react";

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = atob(base64);
  return Uint8Array.from([...rawData].map((char) => char.charCodeAt(0)));
}

function detectPlatform(): "IOS" | "ANDROID" | null {
  const ua = navigator.userAgent;
  if (/iPhone|iPad|iPod/.test(ua)) return "IOS";
  if (/Android/.test(ua)) return "ANDROID";
  return null;
}

// Silent background registration: on mount, registers the service worker and (if the
// visitor is on iOS or Android and grants permission) subscribes it to Web Push so
// notifyHotLead's universal push broadcast has a device to reach. No UI of its own —
// mount it once near the root of an authenticated layout.
export function PushRegistration() {
  useEffect(() => {
    const publicKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
    if (!publicKey || !("serviceWorker" in navigator) || !("PushManager" in window)) return;

    const platformType = detectPlatform();
    if (!platformType) return;

    let cancelled = false;

    async function register() {
      try {
        const registration = await navigator.serviceWorker.register("/sw.js");
        const permission = await Notification.requestPermission();
        if (permission !== "granted" || cancelled) return;

        const existingSubscription = await registration.pushManager.getSubscription();
        const subscription =
          existingSubscription ??
          (await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey as string) as BufferSource,
          }));

        const json = subscription.toJSON();
        await fetch("/api/push/subscribe", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ endpoint: json.endpoint, keys: json.keys, platformType }),
        });
      } catch (err) {
        console.error("[push] registration failed:", err);
      }
    }

    void register();
    return () => {
      cancelled = true;
    };
  }, []);

  return null;
}
