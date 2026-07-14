import Link from "next/link";
import type { LanguageDictionary } from "../../../utils/languages";
import { Logo } from "../../../components/brand/logo";

export function FooterSection({ dict }: { dict: LanguageDictionary }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 text-center">
        <Logo variant="full" size="sm" />
        <nav className="flex items-center gap-4 text-sm">
          <Link
            href="/faq"
            className="text-slate-500 transition-colors duration-200 hover:text-emerald-500 dark:text-slate-400 dark:hover:text-emerald-300"
          >
            {dict.marketing.footer.faqLink}
          </Link>
        </nav>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          © {year} {dict.nav.appName}. {dict.marketing.footer.tagline}
        </p>
      </div>
    </footer>
  );
}
