import type { Metadata } from "next";
import { resolveInitialLocale } from "../../../lib/locale/detectLocale";
import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Log In — AI Sales Assistant",
};

export default async function LoginPage() {
  const { locale: initialLocale, wasExplicit } = await resolveInitialLocale();
  return <LoginForm initialLocale={initialLocale} wasExplicitLocale={wasExplicit} />;
}
