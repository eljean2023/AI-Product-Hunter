"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "../../utils/languages";
import { setLocaleAction } from "./actions";

// Shared by every public entry-point form (marketing landing page, register, login,
// forgot/reset password) that previously held locale in a plain useState<Locale>("en") — which
// meant a visitor's language choice never survived a navigation (e.g. landing page -> register
// -> dashboard/billing all reset to English). This persists explicit toggles via the same
// setLocaleAction/cookie the authenticated dashboard already reads (see
// lib/locale/cookie.ts's getLocale()), and additionally seeds that cookie once from the
// server's geo-derived guess (see resolveInitialLocale) so visitors who never touch the
// toggle still carry a sensible default through to checkout.
export function usePublicLocale(initialLocale: Locale, wasExplicit: boolean): [Locale, (locale: Locale) => void] {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);
  const pathname = usePathname();
  const [, startTransition] = useTransition();

  useEffect(() => {
    if (!wasExplicit) {
      startTransition(() => {
        void setLocaleAction(initialLocale, pathname);
      });
    }
    // Seed once on mount only — subsequent renders must not re-fire this.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function setLocale(next: Locale) {
    setLocaleState(next);
    startTransition(() => {
      void setLocaleAction(next, pathname);
    });
  }

  return [locale, setLocale];
}
