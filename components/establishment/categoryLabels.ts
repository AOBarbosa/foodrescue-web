import { instance } from '@/instances'

/** The instance's offerer categories, in Portuguese. */
export const ESTABLISHMENT_CATEGORY_LABELS: Record<string, string> =
  instance.offerer.categoryLabels

/** Label of a category, or the code itself for one the instance does not know. */
export function categoryLabel(category: string): string {
  return ESTABLISHMENT_CATEGORY_LABELS[category] ?? category
}
