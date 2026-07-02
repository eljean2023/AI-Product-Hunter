import type { Metadata } from "next";
import "./globals.css";
import { getTheme } from "../lib/theme/cookie";

export const metadata: Metadata = {
  title: "AI Sales Assistant",
  description: "Bilingual lead intake and AI-driven sales operations dashboard.",
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme();

  return (
    <html lang="en" className={theme === "dark" ? "dark" : undefined}>
      <body className="bg-slate-50 text-slate-900 antialiased dark:bg-slate-950 dark:text-slate-100">{children}</body>
    </html>
  );
}
