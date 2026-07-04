"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import type { LanguageDictionary, Locale } from "../../../utils/languages";
import { BookDemoModal } from "../../marketing/book-demo-modal";
import { ContactSalesModal } from "../../marketing/contact-sales-modal";

interface SceneCtaProps {
  t: LanguageDictionary["watchDemo"]["scenes"]["cta"];
  dict: LanguageDictionary;
  locale: Locale;
}

export function SceneCta({ t, dict, locale }: SceneCtaProps) {
  const [bookDemoOpen, setBookDemoOpen] = useState(false);
  const [contactSalesOpen, setContactSalesOpen] = useState(false);

  return (
    <>
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.15 }}
        className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
      >
        <Link
          href="/register"
          className="w-full rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-6 py-3 text-center text-sm font-semibold text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.5)] transition-all duration-200 hover:brightness-110 sm:w-auto"
        >
          {t.startTrial}
        </Link>
        <button
          type="button"
          onClick={() => setBookDemoOpen(true)}
          className="w-full rounded-lg border border-emerald-500/30 px-6 py-3 text-center text-sm font-semibold text-emerald-300 transition-colors duration-200 hover:bg-emerald-500/10 sm:w-auto"
        >
          {t.bookDemo}
        </button>
        <button
          type="button"
          onClick={() => setContactSalesOpen(true)}
          className="w-full rounded-lg border border-slate-700 px-6 py-3 text-center text-sm font-semibold text-slate-300 transition-colors duration-200 hover:bg-slate-800 sm:w-auto"
        >
          {t.contactSales}
        </button>
      </motion.div>

      <BookDemoModal open={bookDemoOpen} onClose={() => setBookDemoOpen(false)} dict={dict} locale={locale} />
      <ContactSalesModal open={contactSalesOpen} onClose={() => setContactSalesOpen(false)} dict={dict} locale={locale} />
    </>
  );
}
