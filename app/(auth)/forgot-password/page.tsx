import type { Metadata } from "next";
import { ForgotPasswordForm } from "./forgot-password-form";

export const metadata: Metadata = {
  title: "Forgot Password — AI Sales Assistant",
};

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />;
}
