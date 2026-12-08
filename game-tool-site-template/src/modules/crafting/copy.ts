import { MAX_QUANTITY, formatQuantity } from '../../lib/crafting.ts';
import type { QuantityErrorCode } from '../../lib/crafting.ts';

export const CRAFTING_COPY = {
  recipeLabel: 'Recipe',
  recipeHint: 'Switching recipes clears the material inventory fields.',
  targetLabel: 'Target output quantity',
  targetHint: (max: string) => `Whole number from 0 to ${max}. Partial batches round up.`,

  inventoryTitle: 'Materials on hand',
  inventoryNote: 'Direct materials of the selected recipe only.',
  ownedLabel: (name: string) => `Owned ${name}`,
  resetNotice: 'Recipe changed — inventory fields were cleared.',

  stationLabel: 'Station',
  emptyState: 'No recipes are available yet, so there is nothing to calculate.',

  batchesEyebrow: 'Craft batches',
  batchesSub: (outputQuantity: string, target: string) =>
    `Each batch makes ${outputQuantity} · target ${target}`,
  resultsTitle: 'Materials needed',

  summary: {
    target: 'Target output',
    produced: 'Actual output',
    surplus: 'Surplus output'
  },

  columns: {
    material: 'Material',
    perBatch: 'Per batch',
    required: 'Required',
    owned: 'Owned',
    shortage: 'Shortage'
  },

  alertTitle: 'Fix the highlighted fields to see results.',
  errors: {
    empty: (label: string) => `${label} is empty. Enter a whole number.`,
    notNumber: (label: string) => `${label} must be a number using digits only.`,
    negative: (label: string) => `${label} cannot be negative.`,
    notInteger: (label: string) => `${label} must be a whole number.`,
    tooLarge: (label: string, max: string) => `${label} must be ${max} or less.`
  },

  boundaries: {
    title: 'What this calculator does not do',
    items: [
      'It counts one layer of materials for the selected recipe. Materials that are themselves crafted are not expanded.',
      'It never crafts intermediate materials for you and does not choose a cheaper recipe combination.',
      'Batches always round up, so actual output can exceed the target; the surplus is listed.',
      'Inventory fields reset when you switch recipes and are not saved between pages or visits.'
    ]
  },

  foot: 'Original sample recipes for this template. Numbers are illustrative, not verified game data.'
} as const;

/** 上限的展示文案，供组件复用 */
export const MAX_QUANTITY_LABEL = formatQuantity(MAX_QUANTITY);

/** 把解析错误码转成可读文案，label 为字段名 */
export function quantityErrorMessage(code: QuantityErrorCode, label: string): string {
  if (code === 'tooLarge') return CRAFTING_COPY.errors.tooLarge(label, MAX_QUANTITY_LABEL);
  return CRAFTING_COPY.errors[code](label);
}
