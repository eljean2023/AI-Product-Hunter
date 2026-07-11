import type { Metadata } from "next";
import { resolveInitialLocale } from "../../../lib/locale/detectLocale";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password — AI Sales Assistant",
};

export default async function ForgotPasswordPage() {
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();
  return <ForgotPasswordForm initialLocale={initialLocale} wasExplicitLocale={wasExplicit} />;
}
