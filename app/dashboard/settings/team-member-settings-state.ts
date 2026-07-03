export interface TeamMemberSettingsState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
}

export const INITIAL_TEAM_MEMBER_SETTINGS_STATE: TeamMemberSettingsState = { status: "idle" };
