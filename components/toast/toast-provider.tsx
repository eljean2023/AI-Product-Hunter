"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, Info, TriangleAlert, X } from "lucide-react";
import { cn } from "../../lib/cn";

type ToastVariant = "success" | "error" | "info";

interface ToastOptions {
  title: string;
  description?: string;
  variant?: ToastVariant;
}

interface ToastEntry extends ToastOptions {
  id: number;
}

interface ToastContextValue {
  toast: (options: ToastOptions) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const VARIANT_STYLES: Record<ToastVariant, string> = {
  success: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300",
  error: "border-red-500/30 bg-red-500/10 text-red-800 dark:text-red-300",
  info: "border-blue-600/30 bg-blue-600/10 text-blue-800 dark:text-blue-300",
};

const VARIANT_ICONS: Record<ToastVariant, typeof CheckCircle2> = {
  success: CheckCircle2,
  error: TriangleAlert,
  info: Info,
};

const TOAST_DURATION_MS = 4000;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastEntry[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((entry) => entry.id !== id));
  }, []);

  const toast = useCallback(
    (options: ToastOptions) => {
      const id = Date.now() + Math.random();
      setToasts((prev) => [...prev, { id, variant: "info", ...options }]);
      setTimeout(() => dismiss(id), TOAST_DURATION_MS);
    },
    [dismiss],
  );

  const value = useMemo(() => ({ toast }), [toast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      {typeof document !== "undefined" &&
        createPortal(
          <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-full max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
            {toasts.map((entry) => {
              const Icon = VARIANT_ICONS[entry.variant ?? "info"];
              return (
                <div
                  key={entry.id}
                  role="status"
                  className={cn(
                    "animate-fade-in-up pointer-events-auto flex items-start gap-3 rounded-xl border bg-white p-4 shadow-lg shadow-black/5 backdrop-blur-md dark:bg-slate-900/95 dark:shadow-black/20",
                    VARIANT_STYLES[entry.variant ?? "info"],
                  )}
                >
                  <Icon className="mt-0.5 h-5 w-5 shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium">{entry.title}</p>
                    {entry.description && <p className="mt-0.5 text-xs opacity-80">{entry.description}</p>}
                  </div>
                  <button
                    type="button"
                    onClick={() => dismiss(entry.id)}
                    aria-label="Dismiss notification"
                    className="shrink-0 rounded-md p-0.5 opacity-60 transition-opacity hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </ToastContext.Provider>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within a ToastProvider");
  return ctx;
}
