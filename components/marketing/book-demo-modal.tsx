"use client";

import { useState } from "react";
import type { FormEvent, MouseEvent } from "react";
import { CalendarCheck2, CheckCircle2, Loader2, TriangleAlert, X } from "lucide-react";
import type { LanguageDictionary, Locale } from "../../utils/languages";
import { DemoPortal } from "../demo-tour/demo-portal";

type SubmissionState = "idle" | "loading" | "success" | "error";

interface BookDemoModalProps {
  open: boolean;
  onClose: () => void;
  dict: LanguageDictionary;
  locale: Locale;
}

const INPUT_CLASS =
  "w-full rounded-lg border border-slate-700 bg-slate-950/60 px-3 py-2 text-sm text-slate-100 placeholder-slate-500 outline-none transition-colors duration-200 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30";

export function BookDemoModal({ open, onClose, dict, locale }: BookDemoModalProps) {
  const t = dict.bookDemo;
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [phone, setPhone] = useState("");
  const [preferredDate, setPreferredDate] = useState("");
  const [preferredTime, setPreferredTime] = useState("");
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [state, setState] = useState<SubmissionState>("idle");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  function reset() {
    setName("");
    setEmail("");
    setCompanyName("");
    setPhone("");
    setPreferredDate("");
    setPreferredTime("");
    setMessage("");
    setWebsite("");
    setState("idle");
    setErrorMessage(null);
  }

  function handleClose() {
    reset();
    onClose();
  }

  const handleBackdropClick = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target === event.currentTarget) handleClose();
  };

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setState("loading");
    setErrorMessage(null);

    try {
      const response = await fetch("/api/v1/book-demo", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, companyName, phone, preferredDate, preferredTime, message, website }),
      });
      const json = await response.json();
      if (!response.ok) throw new Error(json.error ?? t.errorMessage);
      setState("success");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : t.errorMessage);
      setState("error");
    }
  }

  if (!open) return null;

  return (
    <DemoPortal>
      <div
        className="animate-modal-overlay-in fixed inset-0 z-[200] flex items-center justify-center bg-white/70 p-4 backdrop-blur-md"
        onClick={handleBackdropClick}
        role="dialog"
        aria-modal="true"
      >
        <div
          lang={locale}
          className="animate-demo-slide-in relative w-full max-w-md rounded-2xl border border-emerald-500/20 bg-slate-900 p-6 shadow-2xl"
        >
          <button
            type="button"
            onClick={handleClose}
            aria-label={t.closeLabel}
            title={t.closeLabel}
            className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-800/70 text-slate-300 transition-colors duration-200 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          <h2 className="text-lg font-semibold text-white">{t.title}</h2>
          <p className="mt-1 text-sm text-slate-400">{t.subtitle}</p>

          {state === "success" ? (
            <div className="mt-6 flex flex-col items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-6 text-center">
              <CheckCircle2 className="h-8 w-8 text-emerald-400" />
              <p className="text-sm font-medium text-emerald-200">{t.successTitle}</p>
              <p className="text-sm text-emerald-300/80">{t.successMessage}</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              {/* Honeypot — hidden from sighted and screen-reader users. */}
              <div className="absolute left-[-9999px] top-auto h-0 w-0 overflow-hidden" aria-hidden="true">
                <label htmlFor="book-demo-website">Leave this field blank</label>
                <input
                  id="book-demo-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="book-demo-name" className="mb-1.5 block text-sm font-medium text-slate-300">
                  {t.nameLabel}
                </label>
                <input
                  id="book-demo-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  className={INPUT_CLASS}
                />
              </div>

              <div>
                <label htmlFor="book-demo-email" className="mb-1.5 block text-sm font-medium text-slate-300">
                  {t.emailLabel}
                </label>
                <input
                  id="book-demo-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t.emailPlaceholder}
                  className={INPUT_CLASS}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="book-demo-company" className="mb-1.5 block text-sm font-medium text-slate-300">
                    {t.companyLabel}
                  </label>
                  <input
                    id="book-demo-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder={t.companyPlaceholder}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="book-demo-phone" className="mb-1.5 block text-sm font-medium text-slate-300">
                    {t.phoneLabel}
                  </label>
                  <input
                    id="book-demo-phone"
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder={t.phonePlaceholder}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label htmlFor="book-demo-date" className="mb-1.5 block text-sm font-medium text-slate-300">
                    {t.dateLabel}
                  </label>
                  <input
                    id="book-demo-date"
                    type="date"
                    required
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
                <div>
                  <label htmlFor="book-demo-time" className="mb-1.5 block text-sm font-medium text-slate-300">
                    {t.timeLabel}
                  </label>
                  <input
                    id="book-demo-time"
                    type="time"
                    required
                    value={preferredTime}
                    onChange={(e) => setPreferredTime(e.target.value)}
                    className={INPUT_CLASS}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="book-demo-message" className="mb-1.5 block text-sm font-medium text-slate-300">
                  {t.messageLabel}
                </label>
                <textarea
                  id="book-demo-message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t.messagePlaceholder}
                  className={`resize-none ${INPUT_CLASS}`}
                />
              </div>

              {state === "error" && errorMessage && (
                <div className="flex items-start gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-300">
                  <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <button
                type="submit"
                disabled={state === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-400 px-4 py-2.5 text-sm font-semibold text-slate-950 shadow-[0_0_18px_rgba(16,185,129,0.4)] transition-all duration-200 hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {state === "loading" ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    {t.submitButtonLoading}
                  </>
                ) : (
                  <>
                    <CalendarCheck2 className="h-4 w-4" />
                    {t.submitButton}
                  </>
                )}
              </button>
            </form>
          )}
        </div>
      </div>
    </DemoPortal>
  );
}
