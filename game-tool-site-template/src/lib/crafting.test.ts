import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  assertRecipe,
  assertRecipes,
  calculateMaterials,
  formatQuantity,
  MAX_QUANTITY,
  parseQuantity
} from './crafting.ts';
import type { MaterialsResult, Recipe } from './crafting.ts';
import { RECIPES } from '../modules/crafting/data.ts';

const lantern = RECIPES.find((recipe) => recipe.id === 'glow-lantern-kit')!;
const vial = RECIPES.find((recipe) => recipe.id === 'ember-vial')!;

const byId = (result: MaterialsResult, id: string) => {
  const material = result.materials.find((entry) => entry.id === id);
  assert.ok(material, `missing material ${id}`);
  return material;
};

test('target zero needs no batches and no materials', () => {
  const result = calculateMaterials(lantern, 0, { 'copper-coil': 99 });
  assert.equal(result.batches, 0);
  assert.equal(result.produced, 0);
  assert.equal(result.surplus, 0);
  for (const material of result.materials) {
    assert.equal(material.required, 0);
    assert.equal(material.shortage, 0);
  }
});

test('batched recipes round up and report the surplus', () => {
  assert.equal(vial.outputQuantity, 4);
  const result = calculateMaterials(vial, 10);
  assert.equal(result.batches, 3);
  assert.equal(result.produced, 12);
  assert.equal(result.surplus, 2);
  assert.equal(byId(result, 'glass-pane').required, 3);
  assert.equal(byId(result, 'ember-dust').required, 6);
  assert.equal(byId(result, 'moss-salt').required, 3);
});

test('an exact multiple produces no surplus', () => {
  const result = calculateMaterials(vial, 8);
  assert.equal(result.batches, 2);
  assert.equal(result.produced, 8);
  assert.equal(result.surplus, 0);
});

test('single-output recipes need one batch per target', () => {
  const result = calculateMaterials(lantern, 5);
  assert.equal(result.batches, 5);
  assert.equal(result.produced, 5);
  assert.equal(result.surplus, 0);
  assert.equal(byId(result, 'copper-coil').required, 10);
  assert.equal(byId(result, 'ember-dust').required, 15);
});

test('missing inventory counts as zero and shortage equals the requirement', () => {
  const result = calculateMaterials(lantern, 2);
  for (const material of result.materials) {
    assert.equal(material.owned, 0);
    assert.equal(material.shortage, material.required);
  }
});

test('partial inventory only leaves the remaining shortage', () => {
  const result = calculateMaterials(lantern, 2, { 'copper-coil': 3, 'glass-pane': 2 });
  assert.equal(byId(result, 'copper-coil').required, 4);
  assert.equal(byId(result, 'copper-coil').owned, 3);
  assert.equal(byId(result, 'copper-coil').shortage, 1);
  assert.equal(byId(result, 'glass-pane').shortage, 0);
  assert.equal(byId(result, 'ember-dust').shortage, 6);
});

test('inventory above the requirement never yields a negative shortage', () => {
  const result = calculateMaterials(vial, 4, { 'glass-pane': 50, 'ember-dust': 500, 'moss-salt': 7 });
  assert.equal(result.batches, 1);
  for (const material of result.materials) {
    assert.equal(material.shortage, 0);
    assert.ok(material.owned >= material.required);
  }
});

test('inventory keys outside the recipe are ignored', () => {
  const result = calculateMaterials(lantern, 1, { 'not-in-recipe': 10 });
  assert.deepEqual(
    result.materials.map((material) => material.id),
    ['copper-coil', 'glass-pane', 'ember-dust']
  );
});

test('shared materials are calculated per recipe without leaking inventory', () => {
  const shared = 'ember-dust';
  assert.ok(lantern.ingredients.some((ingredient) => ingredient.id === shared));
  assert.ok(vial.ingredients.some((ingredient) => ingredient.id === shared));

  const lanternResult = calculateMaterials(lantern, 2, { [shared]: 4 });
  const vialResult = calculateMaterials(vial, 2, { [shared]: 4 });

  assert.equal(byId(lanternResult, shared).required, 6);
  assert.equal(byId(lanternResult, shared).shortage, 2);
  assert.equal(byId(vialResult, shared).required, 2);
  assert.equal(byId(vialResult, shared).shortage, 0);
});

test('results stay finite integers at the quantity limit', () => {
  const result = calculateMaterials(lantern, MAX_QUANTITY, { 'copper-coil': MAX_QUANTITY });
  for (const value of [result.batches, result.produced, result.surplus]) {
    assert.ok(Number.isSafeInteger(value));
  }
  for (const material of result.materials) {
    assert.ok(Number.isSafeInteger(material.required));
    assert.ok(Number.isSafeInteger(material.shortage));
  }
});

test('illegal targets are rejected', () => {
  for (const target of [-1, 1.5, Number.NaN, Number.POSITIVE_INFINITY, MAX_QUANTITY + 1, Number.MAX_SAFE_INTEGER + 2]) {
    assert.throws(() => calculateMaterials(lantern, target), RangeError);
  }
});

test('illegal inventory values are rejected', () => {
  for (const owned of [-1, 0.5, Number.NaN, Number.POSITIVE_INFINITY, MAX_QUANTITY + 1]) {
    assert.throws(() => calculateMaterials(lantern, 1, { 'copper-coil': owned }), RangeError);
  }
  assert.throws(() => calculateMaterials(lantern, 1, null as unknown as Record<string, number>), TypeError);
});

test('illegal recipes are rejected', () => {
  const base: Recipe = { id: 'r', name: 'R', outputQuantity: 1, ingredients: [{ id: 'a', name: 'A', quantity: 1 }] };

  assert.throws(() => assertRecipe({ ...base, outputQuantity: 0 }), RangeError);
  assert.throws(() => assertRecipe({ ...base, outputQuantity: 1.5 }), RangeError);
  assert.throws(() => assertRecipe({ ...base, ingredients: [] }), TypeError);
  assert.throws(() => assertRecipe({ ...base, ingredients: [{ id: 'a', name: 'A', quantity: 0 }] }), RangeError);
  assert.throws(() => assertRecipe({ ...base, ingredients: [{ id: 'a', name: 'A', quantity: -2 }] }), RangeError);
  assert.throws(() => assertRecipe({ ...base, id: ' ' }), TypeError);
  assert.throws(() => assertRecipe({ ...base, name: '' }), TypeError);
  assert.throws(
    () =>
      assertRecipe({
        ...base,
        ingredients: [
          { id: 'a', name: 'A', quantity: 1 },
          { id: 'a', name: 'A again', quantity: 2 }
        ]
      }),
    /duplicate ingredient id/
  );

  assert.throws(() => assertRecipes([base, { ...base }]), /duplicate recipe id/);
  assert.throws(() => calculateMaterials({ ...base, outputQuantity: 0 }, 1), RangeError);
});

test('parseQuantity reports every invalid input shape', () => {
  assert.deepEqual(parseQuantity('0'), { ok: true, value: 0 });
  assert.deepEqual(parseQuantity(' 12 '), { ok: true, value: 12 });
  assert.deepEqual(parseQuantity(String(MAX_QUANTITY)), { ok: true, value: MAX_QUANTITY });

  assert.deepEqual(parseQuantity(''), { ok: false, error: 'empty' });
  assert.deepEqual(parseQuantity('   '), { ok: false, error: 'empty' });
  assert.deepEqual(parseQuantity('abc'), { ok: false, error: 'notNumber' });
  assert.deepEqual(parseQuantity('1e3'), { ok: false, error: 'notNumber' });
  assert.deepEqual(parseQuantity('12px'), { ok: false, error: 'notNumber' });
  assert.deepEqual(parseQuantity('-1'), { ok: false, error: 'negative' });
  assert.deepEqual(parseQuantity('-0'), { ok: false, error: 'negative' });
  assert.deepEqual(parseQuantity('2.5'), { ok: false, error: 'notInteger' });
  assert.deepEqual(parseQuantity(String(MAX_QUANTITY + 1)), { ok: false, error: 'tooLarge' });
  assert.deepEqual(parseQuantity('9'.repeat(400)), { ok: false, error: 'tooLarge' });
});

test('formatQuantity never prints NaN or Infinity', () => {
  assert.equal(formatQuantity(0), '0');
  assert.equal(formatQuantity(1234567), '1,234,567');
  assert.equal(formatQuantity(Number.NaN), '—');
  assert.equal(formatQuantity(Number.POSITIVE_INFINITY), '—');
});

test('sample recipes are original, valid and exercise batch and shared materials', () => {
  assert.ok(RECIPES.length >= 4);
  assertRecipes(RECIPES);

  for (const recipe of RECIPES) {
    assert.match(recipe.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(recipe.station.trim().length > 0, recipe.id);
    assert.ok(recipe.description.trim().length > 0, recipe.id);
    assert.equal(new Set(recipe.ingredients.map((ingredient) => ingredient.id)).size, recipe.ingredients.length);
  }

  assert.ok(RECIPES.some((recipe) => recipe.outputQuantity > 1));

  // 同一材料在不同配方里必须是同一个名字，否则切换配方时会出现同 id 不同名
  const names = new Map<string, string>();
  const usage = new Map<string, number>();
  for (const recipe of RECIPES) {
    for (const ingredient of recipe.ingredients) {
      assert.equal(names.get(ingredient.id) ?? ingredient.name, ingredient.name, ingredient.id);
      names.set(ingredient.id, ingredient.name);
      usage.set(ingredient.id, (usage.get(ingredient.id) ?? 0) + 1);
    }
  }
  assert.ok([...usage.values()].filter((count) => count >= 2).length >= 1);
  assert.ok(usage.get('ember-dust')! >= 2);
});
