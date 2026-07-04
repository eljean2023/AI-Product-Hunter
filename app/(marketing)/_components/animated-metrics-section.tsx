"use client";

import { useEffect, useRef, useState } from "react";
import type { LanguageDictionary } from "../../../utils/languages";

function useCountUp(target: number, active: boolean, durationMs = 1400) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) return;
    let frame: number;
    const start = performance.now();

    function tick(now: number) {
      const progress = Math.min((now - start) / durationMs, 1);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(target * eased));
      if (progress < 1) frame = requestAnimationFrame(tick);
    }

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [active, target, durationMs]);

  return value;
}

function Metric({ value, suffix, label, active }: { value: number; suffix: string; label: string; active: boolean }) {
  const count = useCountUp(value, active);
  return (
    <div className="text-center">
      <p className="text-4xl font-semibold tracking-tight text-emerald-600 dark:text-emerald-400 sm:text-5xl">
        {count}
        {suffix}
      </p>
      <p className="mt-2 text-sm font-medium text-slate-600 dark:text-slate-400">{label}</p>
    </div>
  );
}

export function AnimatedMetricsSection({ dict }: { dict: LanguageDictionary }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);

  useEffect(() => {
    const node = sectionRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setActive(true);
          observer.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="border-y border-slate-200 bg-slate-50/60 py-16 dark:border-slate-900 dark:bg-slate-900/20"
    >
      <div className="mx-auto max-w-4xl px-6">
        <h2 className="text-center text-lg font-medium text-slate-600 dark:text-slate-400">{dict.marketing.metricsBar.title}</h2>
        <div className="mt-8 grid grid-cols-1 gap-8 sm:grid-cols-3">
          {dict.marketing.metricsBar.metrics.map((metric) => (
            <Metric key={metric.label} value={metric.value} suffix={metric.suffix} label={metric.label} active={active} />
          ))}
        </div>
      </div>
    </section>
  );
}
