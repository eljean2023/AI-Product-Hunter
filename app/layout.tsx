import type { Metadata, Viewport } from "next";
import "./globals.css";
import { getTheme } from "../lib/theme/cookie";
import { ToastProvider } from "../components/toast/toast-provider";

export const metadata: Metadata = {
  title: "AI Sales Assistant",
  description: "Bilingual lead intake and AI-driven sales operations dashboard.",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/brand/logo-icon.svg", type: "image/svg+xml" },
      { url: "/favicon.png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "AI Sales Assistant",
  },
};

export const viewport: Viewport = {
  themeColor: "#10b981",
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
