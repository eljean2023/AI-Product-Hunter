export interface TeamMemberSettingsState {
  status: "idle" | "error" | "success";
  errorMessage?: string;
  // Only set right after a successful creation — the one-time "save this password" dialog
  // (the admin's fallback if the welcome email never arrives).
  tempPassword?: string;
  memberEmail?: string;
  memberName?: string;
}

export const INITIAL_TEAM_MEMBER_SETTINGS_STATE: TeamMemberSettingsState = { status: "idle" };
