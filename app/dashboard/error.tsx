"use client";

import { useEffect } from "react";
import { RefreshCcw, TriangleAlert } from "lucide-react";

export default function DashboardError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("[dashboard] Unhandled error:", error);
  }, [error]);

  return (
    <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-red-500/30 bg-red-500/10 p-10 text-center">
      <TriangleAlert className="h-8 w-8 text-red-500 dark:text-red-400" />
      <div>
        <p className="text-sm font-medium text-red-700 dark:text-red-300">Something went wrong loading this page.</p>
        <p className="mt-1 text-xs text-red-600/80 dark:text-red-400/80">Please try again, or contact support if the issue persists.</p>
      </div>
      <button
        type="button"
        onClick={reset}
        className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-2 text-sm font-medium text-red-700 transition-colors duration-200 hover:bg-red-500/20 dark:text-red-300"
      >
        <RefreshCcw className="h-4 w-4" />
        Try Again
      </button>
    </div>
  );
}
