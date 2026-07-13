import bcrypt from "bcryptjs";
import { generateToken, hashToken } from "./tokens";

const SALT_ROUNDS = 12;
export const RESET_TOKEN_TTL_MS = 60 * 60 * 1000; // 1 hour

export function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, SALT_ROUNDS);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return bcrypt.compare(password, passwordHash);
}

export function generateResetToken(): { token: string; tokenHash: string; expiresAt: Date } {
  return generateToken(RESET_TOKEN_TTL_MS);
}

export const hashResetToken = hashToken;
