export interface NotificationSettingsState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_NOTIFICATION_SETTINGS_STATE: NotificationSettingsState = { status: "idle" };
