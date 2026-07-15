"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

const CHANNEL_NAME = "dashboard-session-sync";

type SyncMessage = { type: "announce"; userId: string };

// Mounted once in the dashboard layout. Next.js's client-side segment cache is keyed purely by
// {pathname, search} (see next/dist/client/components/segment-cache/cache-key.js) with no notion
// of *who* a cached render belongs to, and this persistent layout itself is only ever re-executed
// on a real navigation to it - never re-run just because a sibling page segment changes. So the
// moment the shared NextAuth session cookie changes underneath a tab (another tab in the same
// browser profile logging in/out - cookies aren't tab-scoped), every prop this layout captured at
// its last real render (session.user.id/role, company name, nav visibility) is stale, and nothing
// about a plain Link click or tab switch forces Next.js to re-derive them.
//
// The BroadcastChannel announce below is a *fast path*: it lets a still-open sibling tab react the
// instant another tab's identity changes, without waiting for this tab to do anything on its own.
// But it is not sufficient by itself - it only works if a sibling tab happens to be open, un-frozen,
// and listening at that exact moment, and a tab that was suspended/discarded while backgrounded can
// simply miss the message. So it must never be the only thing standing between a stale tab and
// showing another identity's data: this component also independently re-verifies its own identity
// against /api/auth/session - the one place that always reflects whatever cookie is actually on the
// wire right now - on every client-side navigation inside the dashboard (pathname change) and every
// time the tab regains visibility. That makes correctness depend only on this tab's own next
// navigation/focus, never on another tab's cooperation; the BroadcastChannel announce just makes the
// common case (a sibling tab sitting idle) converge sooner instead of waiting for its next check.
//
// Both paths funnel into the same once-only window.location.reload() (guarded below). A previous
// version used router.refresh() here, which re-renders this component with a new `userId` prop -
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
  const pathname = usePathname();
  const hasResyncedRef = useRef(false);
  // Read via this ref (not the `userId` param) inside the effects below, so a prop change alone
  // can never make an in-flight announce/check stale even though the effect that opens the
  // channel only runs once - see the comment on that effect for why it must stay a one-time setup.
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
      if (event.data.userId !== userIdRef.current) {
        resyncOnce();
      }
    };

    channel.postMessage({ type: "announce", userId: userIdRef.current } satisfies SyncMessage);

    return () => {
      channel.close();
    };
    // Intentionally empty: this effect (the channel + its listener) must only ever run once per
    // real page load, never re-run in place when this component re-renders with a new userId
    // prop - see the note above. Current userId is read via userIdRef, not this closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The authoritative check, independent of any other tab. Re-runs on every dashboard navigation
  // (pathname changes even though this layout itself doesn't remount) and every time the tab
  // becomes visible again, so a stale tab is never more than one click or one tab-switch away from
  // correcting itself, even if it's the only dashboard tab open.
  useEffect(() => {
    let cancelled = false;

    async function verifyAgainstServer() {
      if (hasResyncedRef.current) return;
      try {
        const res = await fetch("/api/auth/session", { cache: "no-store" });
        if (cancelled || !res.ok) return;
        const data = (await res.json()) as { user?: { id?: string } };
        if (cancelled || hasResyncedRef.current) return;
        if (data.user?.id !== userIdRef.current) {
          hasResyncedRef.current = true;
          window.location.reload();
        }
      } catch {
        // Network hiccup, not a confirmed mismatch - never reload on a failed check. The next
        // navigation or visibility change tries again.
      }
    }

    void verifyAgainstServer();

    function handleVisibilityChange() {
      if (document.visibilityState === "visible") {
        void verifyAgainstServer();
      }
    }
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [pathname]);

  return null;
}
