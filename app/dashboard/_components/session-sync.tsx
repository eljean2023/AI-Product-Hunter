"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

const CHANNEL_NAME = "dashboard-session-sync";

type SyncMessage =
  | { type: "announce"; userId: string }
  | { type: "whoami-request" }
  | { type: "whoami-response"; userId: string };

// Mounted once in the dashboard layout. Next.js's client-side segment cache is keyed purely by
// {pathname, search} (see next/dist/client/components/segment-cache/cache-key.js) with no notion
// of *who* a cached render belongs to, so it has no way to notice that two tabs sharing one
// browser profile also share one NextAuth session cookie and can silently swap identities out
// from under each other (logging in as a different account in one tab changes what every other
// tab's next request authenticates as). This restores that missing signal: every dashboard tab
// announces its own user id over a BroadcastChannel and refreshes itself the moment it learns
// another tab's identity no longer matches its own - i.e. the shared cookie changed since this
// tab last rendered - instead of refreshing blindly on a timer or on every tab focus.
export function SessionSync({ userId }: { userId: string }) {
  const router = useRouter();

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel(CHANNEL_NAME);

    channel.onmessage = (event: MessageEvent<SyncMessage>) => {
      const message = event.data;
      if (message.type === "whoami-request") {
        channel.postMessage({ type: "whoami-response", userId } satisfies SyncMessage);
        return;
      }
      if (message.userId !== userId) {
        router.refresh();
      }
    };

    channel.postMessage({ type: "announce", userId } satisfies SyncMessage);

    // Safety net only, for a tab the browser suspended (frozen/discarded in the background) for
    // long enough to miss the live announce/refresh above. Asks other open tabs for their current
    // identity instead of refreshing outright, so switching between two tabs that were never
    // actually suspended never triggers a refresh from this listener.
    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        channel.postMessage({ type: "whoami-request" } satisfies SyncMessage);
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      channel.close();
    };
  }, [userId, router]);

  return null;
}
