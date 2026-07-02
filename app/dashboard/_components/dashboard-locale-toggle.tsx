"use client";

import { useTransition } from "react";
import { usePathname } from "next/navigation";
import type { Locale } from "../../../utils/languages";
import { LocaleToggle } from "../../../components/locale-toggle";
import { setLocaleAction } from "../../../lib/locale/actions";

export function DashboardLocaleToggle({ locale }: { locale: Locale }) {
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  function handleChange(next: Locale) {
    startTransition(async () => {
      await setLocaleAction(next, pathname);
    });
  }

  return <LocaleToggle locale={locale} onChange={handleChange} className={isPending ? "opacity-60" : undefined} />;
}
