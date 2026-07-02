import { cookies } from "next/headers";

export type Theme = "dark" | "light";

export const THEME_COOKIE_NAME = "theme";

// Default to dark: it's the app's original, fully-designed look — anyone who never
// touches the toggle should see exactly what shipped before light mode existed.
export async function getTheme(): Promise<Theme> {
  const store = await cookies();
  return store.get(THEME_COOKIE_NAME)?.value === "light" ? "light" : "dark";
}
