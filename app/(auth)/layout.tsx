import Link from "next/link";
import { Bot } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-slate-950 px-4 py-12 text-slate-100">
      <Link href="/" className="mb-8 flex items-center gap-2 text-slate-300 transition-colors hover:text-emerald-300">
        <Bot className="h-6 w-6 text-emerald-400" />
        <span className="text-lg font-semibold tracking-tight">AI Sales Assistant</span>
      </Link>
      <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900/40 p-8 backdrop-blur-md">
        {children}
      </div>
    </div>
  );
}
