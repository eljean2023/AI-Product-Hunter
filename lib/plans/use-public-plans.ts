"use client";

import { useEffect, useState } from "react";
import type { PlanPickerPlan } from "../../components/billing/plan-picker";

// Fetches the same public Starter/Professional pricing shown on the landing page and register
// flow, for client components (demo CTA scenes) that render both pre-login and inside the
// dashboard and can't rely on a single server-rendered ancestor to hand plans down as a prop.
export function usePublicPlans(): PlanPickerPlan[] {
  const [plans, setPlans] = useState<PlanPickerPlan[]>([]);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/public/plans")
      .then((res) => (res.ok ? res.json() : []))
      .then((data: PlanPickerPlan[]) => {
        if (!cancelled) setPlans(data);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  return plans;
}
