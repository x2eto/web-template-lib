import test from 'node:test';
import assert from 'node:assert/strict';
import { COLLECTIONS } from './collections.ts';
import { TOOLS, toolHref } from '../config/tools.ts';
import { FOOTER_NAV } from '../config/navigation.ts';
import { SITE } from '../config/site.config.ts';
import { COPY } from '../config/copy.ts';
import { DROP_SAMPLES, PROBABILITY_PRESETS } from '../modules/probability/data.ts';
import { RECIPES } from '../modules/crafting/data.ts';
import { calculate } from '../lib/rng.ts';
import { calculateMaterials } from '../lib/crafting.ts';

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

test('collection schemas, URL identifiers and fields are consistent', () => {
  assert.equal(new Set(COLLECTIONS.map((collection) => collection.slug)).size, COLLECTIONS.length);
  for (const collection of COLLECTIONS) {
    assert.match(collection.slug, slugPattern);
    assert.ok(collection.title && collection.description);
    assert.equal(new Set(collection.entries.map((entry) => entry.slug)).size, collection.entries.length);
    const keys = collection.fields.map((field) => field.key);
    assert.equal(new Set(keys).size, keys.length);
    assert.ok(!keys.includes('name'));
    for (const key of keys) assert.match(key, slugPattern);
    for (const key of collection.columns) assert.ok(keys.includes(key));
    for (const entry of collection.entries) {
      assert.match(entry.slug, slugPattern);
      assert.ok(entry.name && entry.summary);
      for (const [key, value] of Object.entries(entry.values)) {
        assert.ok(keys.includes(key));
        if (typeof value === 'number') assert.ok(Number.isFinite(value));
      }
      for (const field of collection.fields) {
        const value = entry.values[field.key];
        if (value !== undefined && ['number', 'percent'].includes(field.format ?? '')) assert.equal(typeof value, 'number');
      }
    }
  }
});

test('catalog projections use the same numeric source as their tool', () => {
  const drops = COLLECTIONS.find((collection) => collection.slug === 'drops')!;
  const recipes = COLLECTIONS.find((collection) => collection.slug === 'recipes')!;
  if (drops) assert.equal(drops.entries.length, DROP_SAMPLES.length);
  if (recipes) assert.equal(recipes.entries.length, RECIPES.length);
  for (const entry of drops?.entries ?? []) {
    const source = PROBABILITY_PRESETS.find((preset) => preset.id === entry.slug)!;
    assert.equal(entry.values.probability, source.probability);
    const result = calculate({ probability: source.probability, attempts: 100 });
    assert.ok(result.chanceAtLeastOne >= 0 && result.chanceAtLeastOne <= 1);
  }
  for (const entry of recipes?.entries ?? []) {
    const source = RECIPES.find((recipe) => recipe.id === entry.slug)!;
    assert.equal(entry.values.output, source.outputQuantity);
    assert.equal(calculateMaterials(source, source.outputQuantity).batches, 1);
    assert.ok(!('probability' in entry.values));
    assert.ok(!('tier' in entry.values));
  }
});

test('tool actions resolve to actual presets and registered routes', () => {
  assert.equal(new Set(TOOLS.map((tool) => tool.id)).size, TOOLS.length);
  for (const collection of COLLECTIONS) {
    for (const entry of collection.entries) {
      for (const action of entry.actions ?? []) {
        assert.equal(Boolean(toolHref(action.tool, action.params)), TOOLS.some((tool) => tool.id === action.tool));
        if (action.tool === 'probability') assert.ok(PROBABILITY_PRESETS.some((preset) => preset.id === action.params?.preset));
        if (action.tool === 'materials') assert.ok(RECIPES.some((recipe) => recipe.id === action.params?.recipe));
      }
    }
  }
  const links = FOOTER_NAV.flatMap((group) => group.links.map((link) => link.href));
  for (const tool of TOOLS) assert.ok(links.includes(`/tools/${tool.id}/`));
  for (const collection of COLLECTIONS) assert.ok(links.includes(`/database/${collection.slug}/`));
});

test('reward samples require neither tools nor gameplay fields', () => {
  const codes = COLLECTIONS.find((collection) => collection.slug === 'codes')!;
  if (!codes) return;
  assert.match(codes.description, /non-redeemable/i);
  for (const entry of codes.entries) {
    assert.match(entry.name, /^SAMPLE-/);
    assert.match(entry.summary, /not redeemable/i);
    assert.match(String(entry.values.status), /example/i);
    assert.equal(entry.actions, undefined);
    assert.ok(!('probability' in entry.values));
    assert.ok(!('output' in entry.values));
  }
});

test('metadata and public copy disclose sample content and mechanism boundaries', () => {
  assert.match(SITE.description, /fictional/i);
  assert.match(COPY.database.sampleNote, /fictional/i);
  assert.match(COPY.footer.rates, /not live/i);
  assert.match(COPY.ui.updated, /sample revised/i);
  for (const tool of TOOLS) assert.match(tool.assumptions, /fictional/i);
  for (const tool of TOOLS) {
    if (tool.id === 'probability') assert.match(tool.assumptions, /independent/i);
    if (tool.id === 'materials') assert.match(tool.assumptions, /one recipe level/i);
  }
});
