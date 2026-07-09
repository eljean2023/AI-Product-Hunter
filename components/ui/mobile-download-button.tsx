import { Download } from "lucide-react";
import { cn } from "../../lib/cn";

export function MobileDownloadButton({
  url,
  label,
  unavailableLabel,
  size = "default",
  className,
}: {
  url: string | null;
  label: string;
  unavailableLabel: string;
  size?: "default" | "large";
  className?: string;
}) {
  const sizeClasses = size === "large" ? "px-8 py-4 text-base" : "px-4 py-2.5 text-sm";

  if (!url) {
    return (
      <button
        type="button"
        disabled
        className={cn(
          "inline-flex cursor-not-allowed items-center justify-center gap-2 rounded-lg bg-slate-200 font-medium text-slate-400 dark:bg-slate-800 dark:text-slate-600",
          sizeClasses,
          className,
        )}
      >
        <Download className="h-5 w-5" />
        {unavailableLabel}
      </button>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-500 font-medium text-white shadow-sm shadow-emerald-500/20 transition-colors duration-200 hover:bg-emerald-600",
        sizeClasses,
        className,
      )}
    >
      <Download className="h-5 w-5" />
      {label}
    </a>
  );
}
