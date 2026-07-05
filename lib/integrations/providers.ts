// Static config for the Settings > Integrations cards. No OAuth/API wiring exists yet for any
// of these — this is the "architecture in place" placeholder the product plan called for, kept
// as a plain config array (rather than a DB model with fake connection state) so a real
// integration can be built provider-by-provider later without restructuring the UI.
export type IntegrationProviderId = "facebookLeadAds" | "zapier" | "hubspot" | "salesforce";

export interface IntegrationProviderConfig {
  id: IntegrationProviderId;
  // Zapier is the one provider with a genuinely working path today: its own "Webhooks by
  // Zapier" action can POST straight to our generic webhook URL, so its card links there
  // instead of showing a disabled Connect button like the other three.
  hasWorkingPath: boolean;
}

export const INTEGRATION_PROVIDERS: IntegrationProviderConfig[] = [
  { id: "facebookLeadAds", hasWorkingPath: false },
  { id: "zapier", hasWorkingPath: true },
  { id: "hubspot", hasWorkingPath: false },
  { id: "salesforce", hasWorkingPath: false },
];
