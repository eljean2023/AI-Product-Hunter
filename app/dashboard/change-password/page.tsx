import { requireSession } from "../../../lib/auth/session";
import { getLocale } from "../../../lib/locale/cookie";
import { getDictionary } from "../../../utils/languages";
import { Card } from "../../../components/ui/card";
import { ChangePasswordForm } from "./_components/change-password-form";

export default async function ChangePasswordPage() {
  await requireSession();
  const locale = await getLocale();
  const dict = getDictionary(locale);

  return (
    <div className="mx-auto max-w-md space-y-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-50">
          {dict.changePassword.title}
        </h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{dict.changePassword.subtitle}</p>
      </div>
      <Card>
        <ChangePasswordForm dict={dict} />
      </Card>
    </div>
  );
}
