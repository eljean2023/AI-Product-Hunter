"use client";

import { useEffect } from "react";
import Link from "next/link";
import { RefreshCcw, TriangleAlert } from "lucide-react";

// Root-level boundary. Next.js only lets an error.tsx catch throws from its sibling
// page/children, never from a layout in the same segment — so a throw inside e.g.
// app/dashboard/layout.tsx skips app/dashboard/error.tsx entirely and would otherwise hit
// Next's bare built-in "This page couldn't load. A server error occurred." with no way back
// except a manual URL edit. This is the nearest ancestor boundary that can catch it.
export default function RootError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[app] Unhandled error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-white p-10 text-center dark:bg-slate-950">
      <TriangleAlert className="h-8 w-8 text-red-500 dark:text-red-400" />
      <div>
        <p className="text-sm font-medium text-red-700 dark:text-red-300">Something went wrong.</p>
        <p className="mt-1 text-xs text-red-600/80 dark:text-red-400/80">
          Please try again, or return to the homepage.
        </p>
      </div>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={reset}
          className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-700 transition-colors duration-200 hover:bg-red-500/20 dark:text-red-300"
        >
          <RefreshCcw className="h-4 w-4" />
          Try Again
        </button>
        <Link
          href="/"
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-900"
        >
          Return home
        </Link>
      </div>
    </div>
  );
}
