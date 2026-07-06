import type { LanguageDictionary } from "../../../utils/languages";

export function FooterSection({ dict }: { dict: LanguageDictionary }) {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-slate-200 py-8 dark:border-slate-800">
      <p className="mx-auto max-w-6xl px-6 text-center text-sm text-slate-500 dark:text-slate-400">
        © {year} {dict.nav.appName}. {dict.marketing.footer.tagline}
      </p>
    </footer>
  );
}
