import { useId } from "react";
import { cn } from "../../lib/cn";

// Radar/scan glyph: a sweeping arc over a signal dot, in the brand's orange/amber gradient —
// reads as "scanning the market for a signal," distinct from the old three-node network mark.
// useId() keeps the gradient id unique per instance so multiple logos on one page (header +
// footer + sidebar) don't fight over the same <defs>.
function LogoMark({ className }: { className?: string }) {
  const gradientId = useId();

  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="AI Product Hunter">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32">
          <stop offset="0" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#ea580c" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <path
        d="M16 24a8 8 0 1 1 8-8"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
        opacity="0.55"
      />
      <path
        d="M16 20.4a4.4 4.4 0 1 1 4.4-4.4"
        stroke="#ffffff"
        strokeWidth="2.1"
        strokeLinecap="round"
        fill="none"
      />
      <circle cx="16" cy="16" r="2.1" fill="#ffffff" />
    </svg>
  );
}

const SIZES = {
  sm: { mark: "h-6 w-6", text: "text-base" },
  md: { mark: "h-7 w-7", text: "text-lg" },
  lg: { mark: "h-9 w-9", text: "text-2xl" },
} as const;

export function Logo({
  variant = "full",
  size = "md",
  // "auto" follows the page's light/dark mode like everywhere else; "light" forces the
  // light-on-dark wordmark regardless of theme, for contexts that are permanently dark
  // (the sidebar) independent of the app's own theme toggle.
  tone = "auto",
  className,
}: {
  variant?: "full" | "icon";
  size?: keyof typeof SIZES;
  tone?: "auto" | "light";
  className?: string;
}) {
  const { mark, text } = SIZES[size];

  if (variant === "icon") {
    return <LogoMark className={cn(mark, className)} />;
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={cn(mark, "shrink-0")} />
      <span
        className={cn(
          "font-semibold tracking-tight",
          tone === "light" ? "text-stone-50" : "text-stone-900 dark:text-stone-50",
          text,
        )}
      >
        Product
        <span className={tone === "light" ? "text-orange-400" : "text-orange-600 dark:text-orange-400"}>Hunter</span>
      </span>
    </span>
  );
}
