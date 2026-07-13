import { z } from "zod";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Messages below are stable codes, not display text — callers translate them via the
// active locale dictionary (see auth/register-form.tsx's VALIDATION_MESSAGES map) rather
// than showing raw zod output, since this schema has no knowledge of the current locale.
const emailField = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "email_required")
  .max(200)
  .regex(EMAIL_REGEX, "email_invalid");

const passwordField = z
  .string()
  .min(8, "password_min")
  .max(200)
  .regex(/[A-Z]/, "password_uppercase")
  .regex(/[a-z]/, "password_lowercase")
  .regex(/[0-9]/, "password_number")
  .regex(/[^A-Za-z0-9]/, "password_special");

export const loginSchema = z.object({
  email: emailField,
  password: z.string().min(1, "password_required"),
});

export type LoginPayload = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z.string().trim().min(1, "name_required").max(200),
    email: emailField,
    companyName: z.string().trim().min(1, "company_required").max(200),
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "password_mismatch",
    path: ["confirmPassword"],
  });

export type RegisterPayload = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: emailField,
});

export type ForgotPasswordPayload = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, "Reset token is missing."),
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export type ResetPasswordPayload = z.infer<typeof resetPasswordSchema>;

export const changePasswordSchema = z
  .object({
    password: passwordField,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "password_mismatch",
    path: ["confirmPassword"],
  });

export type ChangePasswordPayload = z.infer<typeof changePasswordSchema>;

export const createTeamMemberSchema = z.object({
  name: z.string().trim().min(1, "name_required").max(200),
  email: emailField,
  password: passwordField,
});

export type CreateTeamMemberPayload = z.infer<typeof createTeamMemberSchema>;
