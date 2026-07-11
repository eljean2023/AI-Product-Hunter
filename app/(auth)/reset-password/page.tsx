import type { Metadata } from "next";
import { resolveInitialLocale } from "../../../lib/locale/detectLocale";
import { ResetPasswordForm } from "./reset-password-form";

export const metadata: Metadata = {
  title: "Reset Password — AI Sales Assistant",
};

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const { token } = await searchParams;
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();
  return <ResetPasswordForm token={token ?? ""} initialLocale={initialLocale} wasExplicitLocale={wasExplicit} />;
}
