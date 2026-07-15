"use client";

import { useEffect, useRef } from "react";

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
// tab's next request authenticates as). Every dashboard tab announces its own user id over a
// BroadcastChannel and, the moment it learns another tab's identity no longer matches its own,
// hard-reloads itself once.
//
// This deliberately uses window.location.reload() instead of router.refresh(). A previous version
// called router.refresh() here, which re-renders this component with a new `userId` prop -
// if that prop were a dependency, the effect would re-run and re-announce, which every *other*
// still-stale tab would read as a fresh mismatch and refresh in response to, which would
// re-announce again, and so on: with 2 tabs this happened to settle in one round trip, but with
// 3+ dashboard tabs open (easy to accumulate over a session) it became a self-sustaining refresh
// storm, and because router.refresh() is a client-side navigation to whatever URL was current
// when it was dispatched, each storm cycle could silently replace-navigate a tab back to a stale
// URL out from under a real, in-flight Link click. A full reload sidesteps both problems at once:
// it can only ever happen once per tab (guarded below), it throws away every scrap of client-side
// router/segment-cache state instead of racing to invalidate it, and - being a real navigation,
// not an in-SPA one - it cannot be "cancelled" by anything this component does, nor can it cancel
// a click the same way a replace-navigation could, since the browser itself owns the transition.
export function SessionSync({ userId }: { userId: string }) {
  const hasResyncedRef = useRef(false);
  // Read via this ref (not the `userId` param) inside the effect below, so a prop change alone
  // can never make the announce/response stale even though the effect that sends them only runs
  // once - see the comment on that effect for why it must stay a one-time setup.
  const userIdRef = useRef(userId);
  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;

    const channel = new BroadcastChannel(CHANNEL_NAME);

    function resyncOnce() {
      if (hasResyncedRef.current) return;
      hasResyncedRef.current = true;
      window.location.reload();
    }

    channel.onmessage = (event: MessageEvent<SyncMessage>) => {
      const message = event.data;
      if (message.type === "whoami-request") {
        channel.postMessage({ type: "whoami-response", userId: userIdRef.current } satisfies SyncMessage);
        return;
      }
      if (message.userId !== userIdRef.current) {
        resyncOnce();
      }
    };

    channel.postMessage({ type: "announce", userId: userIdRef.current } satisfies SyncMessage);

    // Safety net only, for a tab the browser suspended (frozen/discarded in the background) for
    // long enough to miss the live announce above. Asks other open tabs for their current
    // identity instead of reloading outright, so switching between two tabs that were never
    // actually suspended never triggers a reload from this listener.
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
    // Intentionally empty: this effect (the channel + its listener) must only ever run once per
    // real page load, never re-run in place when this component re-renders with a new userId
    // prop - see the note above. Current userId is read via userIdRef, not this closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
