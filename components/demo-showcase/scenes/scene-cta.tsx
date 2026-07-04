"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { BookDemoModal } from "../../marketing/book-demo-modal";
import { ContactSalesModal } from "../../marketing/contact-sales-modal";
import { PlanPicker } from "../../billing/plan-picker";
import { usePublicPlans } from "../../../lib/plans/use-public-plans";

interface SceneCtaProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["cta"];
  dict: LanguageDictionary;
  locale: Locale;
}

export function SceneCta({ t, dict, locale }: SceneCtaProps) {
  const [bookDemoOpen, setBookDemoOpen] = useState(false);
  const [contactSalesOpen, setContactSalesOpen] = useState(false);
  const plans = usePublicPlans();

  return (
    <>
      {plans.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="mx-auto mb-8 max-w-2xl text-left"
        >
          <p className="mb-3 text-center text-xs font-semibold uppercase tracking-wider text-slate-400">
            {dict.marketing.pricing.title}
          </p>
          <PlanPicker
            plans={plans}
            locale={locale}
            renderAction={(plan) => (
              <Link
                href={`/register?plan=${plan.code}`}
                className="block w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-3 py-2 text-center text-sm font-semibold text-slate-950 transition-all duration-200 hover:brightness-110"
              >
                {dict.marketing.pricing.plans.find((p) => p.name === plan.name)?.cta ?? "Get Started"}
              </Link>
            )}
          />
        </motion.div>
      )}

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.1, delayChildren: 0.15 } } }}
        className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
      >
        <motion.div
          variants={{ hidden: { opacity: 0, y: 12, scale: 0.96 }, visible: { opacity: 1, y: 0, scale: 1 } }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full sm:w-auto"
        >
          <Link
            href="/register"
            className="block w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-center text-sm font-semibold text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.5)] transition-all duration-200 hover:scale-[1.03] hover:brightness-110 sm:w-auto"
          >
            {t.startTrial}
          </Link>
        </motion.div>
        <motion.button
          type="button"
          onClick={() => setBookDemoOpen(true)}
          variants={{ hidden: { opacity: 0, y: 12, scale: 0.96 }, visible: { opacity: 1, y: 0, scale: 1 } }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full rounded-lg border border-emerald-500/30 px-6 py-3 text-center text-sm font-semibold text-emerald-300 transition-all duration-200 hover:scale-[1.03] hover:bg-emerald-500/10 sm:w-auto"
        >
          {t.bookDemo}
        </motion.button>
        <motion.button
          type="button"
          onClick={() => setContactSalesOpen(true)}
          variants={{ hidden: { opacity: 0, y: 12, scale: 0.96 }, visible: { opacity: 1, y: 0, scale: 1 } }}
          transition={{ duration: 0.35, ease: "easeOut" }}
          className="w-full rounded-lg border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-300 transition-all duration-200 hover:scale-[1.03] hover:bg-slate-800 sm:w-auto"
        >
          {t.contactSales}
        </motion.button>
      </motion.div>

      <motion.div
        initial="hidden"
        animate="visible"
        variants={{ visible: { transition: { staggerChildren: 0.08, delayChildren: 0.55 } } }}
        className="mt-8"
      >
        <motion.p
          variants={{ hidden: { opacity: 0, y: 8 }, visible: { opacity: 1, y: 0 } }}
          transition={{ duration: 0.3 }}
          className="text-xs font-semibold uppercase tracking-wider text-slate-400"
        >
          {t.perfectForTitle}
        </motion.p>
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2.5">
          {t.perfectForItems.map((item) => (
            <motion.span
              key={item}
              variants={{ hidden: { opacity: 0, scale: 0.85 }, visible: { opacity: 1, scale: 1 } }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/5 px-3.5 py-1.5 text-xs font-medium text-emerald-200"
            >
              <Check className="h-3.5 w-3.5 text-emerald-400" />
              {item}
            </motion.span>
          ))}
        </div>
      </motion.div>

      <BookDemoModal open={bookDemoOpen} onClose={() => setBookDemoOpen(false)} dict={dict} locale={locale} />
      <ContactSalesModal open={contactSalesOpen} onClose={() => setContactSalesOpen(false)} dict={dict} locale={locale} />
    </>
  );
}
