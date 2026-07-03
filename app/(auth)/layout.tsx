import Link from "next/link";
import { Bot } from "lucide-react";
import { getTheme } from "../../lib/theme/cookie";
import { ThemeToggle } from "../../components/theme-toggle";

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const theme = await getTheme();

  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center bg-slate-50 px-4 py-12 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      <ThemeToggle theme={theme} className="absolute right-4 top-4" />
      <Link
        href="/"
        className="mb-8 flex items-center gap-2 text-slate-600 transition-colors hover:text-emerald-500 dark:text-slate-300 dark:hover:text-emerald-300"
      >
        <Bot className="h-6 w-6 text-emerald-500" />
        <span className="text-lg font-semibold tracking-tight">AI Sales Assistant</span>
      </Link>
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 backdrop-blur-md dark:border-emerald-500/10 dark:bg-slate-950/80 dark:shadow-2xl dark:backdrop-blur-2xl">
        {children}
      </div>
    </div>
  );
}
