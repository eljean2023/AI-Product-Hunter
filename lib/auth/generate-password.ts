import { randomInt } from "crypto";

// Server-side, CSPRNG-backed temporary password generator — policy-compliant with
// passwordField in lib/validation/auth.schemas.ts (min 8, upper/lower/digit/special).
// Mirrors the char-class shape the old client-side "Generate" button used, but with
// crypto.randomInt instead of Math.random() since this now runs server-side.
export function generateTempPassword(): string {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const special = "!@#$%";
  const pick = (chars: string) => chars[randomInt(chars.length)];

  const required = [pick(upper), pick(lower), pick(digits), pick(special)];
  const rest = Array.from({ length: 6 }, () => pick(upper + lower + digits + special));
  const all = [...required, ...rest];

  for (let i = all.length - 1; i > 0; i -= 1) {
    const j = randomInt(i + 1);
    [all[i], all[j]] = [all[j], all[i]];
  }
  return all.join("");
}
