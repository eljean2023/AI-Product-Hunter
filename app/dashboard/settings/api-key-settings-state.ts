export interface ApiKeySettingsState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  newKey?: { rawKey: string; name: string };
}

export const INITIAL_API_KEY_SETTINGS_STATE: ApiKeySettingsState = { status: "idle" };
