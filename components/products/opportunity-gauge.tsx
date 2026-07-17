import { useId } from "react";
import { cn } from "../../lib/cn";

/**
 * Radial opportunity-score gauge — replaces the old flat "number + badge" pair on the product
 * detail pages. Arc length encodes the score (0-100); the gradient is fixed (not score-colored)
 * so a low score still reads as "a measurement," not as an error/danger state — red is reserved
 * for actual risk elsewhere in the UI, never for a low opportunity score.
 */
export function OpportunityGauge({
  score,
  label,
  size = 72,
  className,
}: {
  score: number;
  label?: string;
  size?: number;
  className?: string;
}) {
  const gradientId = useId();
  const clamped = Math.max(0, Math.min(100, score));
  const strokeWidth = size * 0.11;
  const radius = size / 2 - strokeWidth;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * (1 - clamped / 100);

  return (
    <div className={cn("flex items-center gap-3", className)}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="shrink-0 -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-stone-200 dark:text-stone-800"
        />
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f59e0b" />
            <stop offset="1" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={`url(#${gradientId})`}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          className="transition-[stroke-dashoffset] duration-700 ease-out"
        />
      </svg>
      <div>
        <p className="font-mono text-2xl font-bold tabular-nums text-stone-900 dark:text-stone-50">{Math.round(clamped)}</p>
        {label && <p className="text-xs uppercase tracking-wide text-stone-500">{label}</p>}
      </div>
    </div>
  );
}
