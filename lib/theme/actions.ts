"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import type { Theme } from "./cookie";
import { THEME_COOKIE_NAME } from "./cookie";

const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

export async function setThemeAction(theme: Theme, pathname: string): Promise<void> {
  const store = await cookies();
  store.set(THEME_COOKIE_NAME, theme, { path: "/", maxAge: ONE_YEAR_SECONDS });
  revalidatePath(pathname);
}
