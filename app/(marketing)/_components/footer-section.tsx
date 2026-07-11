import type { LanguageDictionary } from "../../../utils/languages";
import { Logo } from "../../../components/brand/logo";

export function FooterSection({ dict }: { dict: LanguageDictionary }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-3 px-6 text-center">
        <Logo variant="full" size="sm" />
        <p className="text-sm text-slate-500 dark:text-slate-400">
          © {year} {dict.nav.appName}. {dict.marketing.footer.tagline}
        </p>
      </div>
    </footer>
  );
}
