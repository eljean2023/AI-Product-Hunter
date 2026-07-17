"use server";

import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { requireSession } from "../../../lib/auth/session";
import { prisma } from "../../../lib/prisma";
import { signIn } from "../../../lib/auth/auth";
import { RateLimitedSignInError } from "../../../lib/auth/credentials";
import { hashPassword } from "../../../lib/auth/password";
import { changePasswordSchema } from "../../../lib/validation/auth.schemas";
import type { AuthActionState } from "../../(auth)/auth-state";

export async function changePasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const session = await requireSession();

  const parsed = changePasswordSchema.safeParse({
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) {
    const fieldErrors: Record<string, string[]> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0] ?? "form");
      (fieldErrors[field] ??= []).push(issue.message);
    }
    return { status: "error", errorCode: "VALIDATION_ERROR", fieldErrors };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { passwordHash, mustChangePassword: false },
  });

  // Re-sign-in (rather than just updating the DB row) to mint a fresh JWT cookie carrying
  // mustChangePassword: false — the edge middleware gate (lib/auth/auth.config.ts) reads that
  // claim straight off the cookie and can't re-check the DB itself, so without this the
  // redirect below would bounce right back to this page on a stale token.
  try {
    await signIn("credentials", { email: session.user.email, password: parsed.data.password, redirect: false });
  } catch (err) {
    if (err instanceof RateLimitedSignInError) {
      return { status: "error", errorCode: "RATE_LIMITED" };
    }
    if (err instanceof AuthError) {
      return { status: "error", errorCode: "GENERIC_ERROR" };
    }
    throw err;
  }

  redirect("/dashboard/products");
}
