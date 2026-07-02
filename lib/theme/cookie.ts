import { cookies } from "next/headers";

export type Theme = "dark" | "light";

export const THEME_COOKIE_NAME = "theme";

// Default to light: it's the primary, demo-facing look. Dark mode is an equally
// designed alternative, opted into via the header toggle and persisted here.
export async function getTheme(): Promise<Theme> {
  const store = await cookies();
  return store.get(THEME_COOKIE_NAME)?.value === "dark" ? "dark" : "light";
}
