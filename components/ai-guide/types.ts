// Content shape for one page's AI Guide — mirrors AIGuidePageContent in utils/languages.ts
// (kept as a separate type here so this component doesn't need to import the whole
// LanguageDictionary just to describe its own props).
export interface AIGuideContent {
  explanation: string;
  bestPractices?: string[];
  important?: string[];
  workflow?: string[];
}

// Shared, page-independent chrome labels — sourced once from dict.aiGuide.common.
export interface AIGuideLabels {
  title: string;
  collapsedHint: string;
  explanationLabel: string;
  bestPracticeLabel: string;
  importantLabel: string;
  workflowLabel: string;
}
