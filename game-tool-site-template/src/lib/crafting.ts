/** 配方 —— 与组件 Props、集合投影共用的最小结构 */
export interface Recipe {
  id: string;
  name: string;
  /** 单批产出的成品数量（正整数，>1 表示一次制作批量产出） */
  outputQuantity: number;
  ingredients: { id: string; name: string; quantity: number }[];
}

/** 配方里的单种材料 */
export interface RecipeIngredient {
  id: string;
  name: string;
  quantity: number;
}

/** 单种材料的计算结果 */
export interface MaterialRequirement {
  id: string;
  name: string;
  /** 需求 = 批次数 × 单批用量 */
  required: number;
  /** 已有库存，缺省 0 */
  owned: number;
  /** 缺口 = max(需求 - 已有, 0) */
  shortage: number;
}

export interface MaterialsResult {
  /** 批次数 = ceil(目标 / 单批产出)，不足一批也按一批算 */
  batches: number;
  /** 实际产出 = 批次数 × 单批产出 */
  produced: number;
  /** 剩余产物 = 实际产出 - 目标 */
  surplus: number;
  materials: MaterialRequirement[];
}

/** 目标数量与库存的取值上限（0..1e6），超出一律报错而不是溢出 */
export const MAX_QUANTITY = 1_000_000;

export type QuantityErrorCode = 'empty' | 'notNumber' | 'negative' | 'notInteger' | 'tooLarge';

export type ParsedQuantity = { ok: true; value: number } | { ok: false; error: QuantityErrorCode };

export function parseQuantity(raw: string): ParsedQuantity {
  const text = String(raw ?? '').trim();
  if (text === '') return { ok: false, error: 'empty' };
  if (!/^[+-]?\d+(\.\d+)?$/.test(text)) return { ok: false, error: 'notNumber' };
  if (text.startsWith('-')) return { ok: false, error: 'negative' };

  const value = Number(text);
  if (!Number.isFinite(value) || value > MAX_QUANTITY) return { ok: false, error: 'tooLarge' };
  if (!Number.isInteger(value)) return { ok: false, error: 'notInteger' };
  return { ok: true, value };
}

/** 展示用数字：千分位，非有限值兜底成占位符，避免出现 NaN / Infinity */
export function formatQuantity(value: number): string {
  if (!Number.isFinite(value)) return '—';
  return value.toLocaleString('en-US', { maximumFractionDigits: 0 });
}

function assertNonEmptyString(value: unknown, label: string): asserts value is string {
  if (typeof value !== 'string' || value.trim() === '') {
    throw new TypeError(`${label} must be a non-empty string`);
  }
}

function assertPositiveInteger(value: unknown, label: string): asserts value is number {
  if (!Number.isSafeInteger(value) || (value as number) <= 0) {
    throw new RangeError(`${label} must be a positive safe integer`);
  }
}

/** 0..MAX_QUANTITY 的安全整数 */
function assertCount(value: unknown, label: string): asserts value is number {
  if (!Number.isSafeInteger(value) || (value as number) < 0 || (value as number) > MAX_QUANTITY) {
    throw new RangeError(`${label} must be a safe integer between 0 and ${MAX_QUANTITY}`);
  }
}

/** 校验单个配方：标识、产出正整数、材料非空且用量正整数、材料 id 不重复 */
export function assertRecipe(recipe: Recipe): void {
  if (!recipe || typeof recipe !== 'object') throw new TypeError('recipe must be an object');
  assertNonEmptyString(recipe.id, 'recipe.id');
  assertNonEmptyString(recipe.name, 'recipe.name');
  assertPositiveInteger(recipe.outputQuantity, 'recipe.outputQuantity');

  if (!Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
    throw new TypeError('recipe.ingredients must be a non-empty array');
  }

  const seen = new Set<string>();
  for (const ingredient of recipe.ingredients) {
    if (!ingredient || typeof ingredient !== 'object') {
      throw new TypeError('recipe.ingredients entries must be objects');
    }
    assertNonEmptyString(ingredient.id, 'ingredient.id');
    assertNonEmptyString(ingredient.name, `ingredient ${ingredient.id} name`);
    if (seen.has(ingredient.id)) throw new Error(`duplicate ingredient id: ${ingredient.id}`);
    seen.add(ingredient.id);
    assertPositiveInteger(ingredient.quantity, `ingredient ${ingredient.id} quantity`);
  }
}

/** 校验配方列表：每个配方合法且配方 id 不重复 */
export function assertRecipes(recipes: readonly Recipe[]): void {
  if (!Array.isArray(recipes)) throw new TypeError('recipes must be an array');
  const seen = new Set<string>();
  for (const recipe of recipes) {
    assertRecipe(recipe);
    if (seen.has(recipe.id)) throw new Error(`duplicate recipe id: ${recipe.id}`);
    seen.add(recipe.id);
  }
}

export function calculateMaterials(
  recipe: Recipe,
  target: number,
  inventory: Record<string, number> = {}
): MaterialsResult {
  assertRecipe(recipe);
  assertCount(target, 'target');
  if (!inventory || typeof inventory !== 'object') throw new TypeError('inventory must be an object');

  const batches = Math.ceil(target / recipe.outputQuantity);
  const produced = batches * recipe.outputQuantity;
  const surplus = produced - target;
  if (!Number.isSafeInteger(produced)) throw new RangeError('produced amount exceeds safe integers');

  const materials = recipe.ingredients.map((ingredient) => {
    const owned = inventory[ingredient.id] ?? 0;
    assertCount(owned, `inventory.${ingredient.id}`);

    const required = batches * ingredient.quantity;
    if (!Number.isSafeInteger(required)) {
      throw new RangeError(`required amount for ${ingredient.id} exceeds safe integers`);
    }

    return {
      id: ingredient.id,
      name: ingredient.name,
      required,
      owned,
      shortage: Math.max(required - owned, 0)
    };
  });

  return { batches, produced, surplus, materials };
}
