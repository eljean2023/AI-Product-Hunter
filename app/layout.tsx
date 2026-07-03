import type { Metadata } from "next";
import "./globals.css";
import { getTheme } from "../lib/theme/cookie";
import { ToastProvider } from "../components/toast/toast-provider";

export const metadata: Metadata = {
  title: "AI Sales Assistant",
  description: "Bilingual lead intake and AI-driven sales operations dashboard.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme();

  return (
    <html lang="en" className={theme === "dark" ? "dark" : undefined} suppressHydrationWarning>
      <body
        className="bg-white text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100"
        suppressHydrationWarning
      >
        <ToastProvider>{children}</ToastProvider>
      </body>
    </html>
  );
}
