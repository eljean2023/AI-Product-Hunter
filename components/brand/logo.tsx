import { useId } from "react";
import { cn } from "../../lib/cn";

// Compact AI/network glyph: three connected nodes inside a rounded square badge, in the
// app's existing emerald brand color. useId() keeps the gradient id unique per instance so
// multiple logos on one page (header + footer + sidebar) don't fight over the same <defs>.
function LogoMark({ className }: { className?: string }) {
  const gradientId = useId();

  return (
    <svg viewBox="0 0 32 32" className={className} role="img" aria-label="SoftUnited AI">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="32" y2="32">
          <stop offset="0" stopColor="#10b981" />
          <stop offset="1" stopColor="#0d9488" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill={`url(#${gradientId})`} />
      <circle cx="11" cy="20" r="2.4" fill="#ffffff" />
      <circle cx="21" cy="20" r="2.4" fill="#ffffff" />
      <circle cx="16" cy="11" r="2.6" fill="#ffffff" />
      <path d="M12.6 18.4 15 12.9M19.4 18.4 17 12.9M13.4 20h5.2" stroke="#ffffff" strokeWidth="1.4" strokeLinecap="round" />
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
  className,
}: {
  variant?: "full" | "icon";
  size?: keyof typeof SIZES;
  className?: string;
}) {
  const { mark, text } = SIZES[size];

  if (variant === "icon") {
    return <LogoMark className={cn(mark, className)} />;
  }

  return (
    <span className={cn("inline-flex items-center gap-2", className)}>
      <LogoMark className={cn(mark, "shrink-0")} />
      <span className={cn("font-semibold tracking-tight text-slate-900 dark:text-slate-50", text)}>
        Soft<span className="text-emerald-500">United</span> <span className="font-normal text-slate-500 dark:text-slate-400">AI</span>
      </span>
    </span>
  );
}
