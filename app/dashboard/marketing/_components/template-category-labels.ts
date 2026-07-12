import type { TemplateCategoryValue } from "../../../../lib/marketing/template.schemas";
import type { LanguageDictionary } from "../../../../utils/languages";

export function getCategoryLabels(dict: LanguageDictionary): Record<TemplateCategoryValue, string> {
  return dict.marketingCenter.shared.categoryLabels;
}
