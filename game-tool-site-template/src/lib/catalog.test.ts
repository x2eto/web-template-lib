import test from 'node:test';
import assert from 'node:assert/strict';
import type { CatalogCollection } from '../data/types.ts';
import { compareValues, collectionHref, entryHref, filterOptions, formatField } from './catalog.ts';
import { toolHref } from '../config/tools.ts';
import type { ToolDefinition } from '../config/tools.ts';

const tools: ToolDefinition[] = ['probability', 'materials'].map((id) => ({
  id: id as ToolDefinition['id'], title: id, description: '', input: '', output: '', assumptions: ''
}));

const characters: CatalogCollection = {
  slug: 'characters', title: 'Characters', description: 'An independent collection without game mechanics.',
  fields: [{ key: 'role', label: 'Role', filter: true }, { key: 'level', label: 'Level', format: 'number' }, { key: 'playable', label: 'Playable', filter: true }],
  columns: ['role', 'level'],
  entries: [
    { slug: 'scout', name: 'Scout', summary: 'A character.', values: { role: 'Scout', level: 0, playable: false } },
    { slug: 'medic', name: 'Medic', summary: 'A character.', values: { role: 'Medic', level: 12, playable: true } },
    { slug: 'visitor', name: 'Visitor', summary: 'An entry without optional facts.', values: {} }
  ]
};

test('a third collection needs no probability, crafting or rarity fields', () => {
  assert.deepEqual(characters.columns, ['role', 'level']);
  assert.deepEqual(filterOptions(characters, characters.fields[0]), [{ value: 'Medic', label: 'Medic' }, { value: 'Scout', label: 'Scout' }]);
  assert.deepEqual(filterOptions(characters, characters.fields[2]), [{ value: 'false', label: 'No' }, { value: 'true', label: 'Yes' }]);
  assert.equal(entryHref(characters.slug, 'scout'), '/database/characters/scout/');
});

test('empty collections and collections with no fields remain valid', () => {
  const empty = { ...characters, entries: [] };
  assert.deepEqual(filterOptions(empty, characters.fields[0]), []);
  const minimal: CatalogCollection = { slug: 'notes', title: 'Notes', description: 'Notes', fields: [], columns: [], entries: [{ slug: 'intro', name: 'Intro', summary: 'Text only', values: {} }] };
  assert.equal(minimal.entries[0].name, 'Intro');
});

test('formatting preserves zero, false, missing fields and literal text', () => {
  assert.equal(formatField(0, 'number'), '0');
  assert.equal(formatField(false), 'No');
  assert.equal(formatField(undefined), '—');
  assert.equal(formatField(0.75, 'percent'), '75%');
  assert.equal(formatField(0.000001, 'percent'), '0.0001%');
  assert.equal(formatField('<img src=x onerror=alert(1)>'), '<img src=x onerror=alert(1)>');
});

test('numeric sorting is numeric, deterministic and keeps missing values last', () => {
  assert.deepEqual([100, 2, 12, 0].sort((a, b) => compareValues(a, b)), [0, 2, 12, 100]);
  assert.deepEqual([100, 2, 12, 0].sort((a, b) => compareValues(a, b, true)), [100, 12, 2, 0]);
  assert.ok(compareValues(undefined, 0) > 0);
  assert.ok(compareValues(undefined, 0, true) > 0);
  assert.equal(compareValues(undefined, undefined), 0);
  assert.ok(compareValues('Part 2', 'Part 10') < 0);
});

test('URLs encode identifiers and only included tools produce actions', () => {
  assert.equal(collectionHref('some collection'), '/database/some%20collection/');
  assert.equal(entryHref('notes', 'a/b'), '/database/notes/a%2Fb/');
  assert.equal(toolHref('probability', { preset: 'a&b' }, tools), '/tools/probability/?preset=a%26b');
  assert.equal(toolHref('not-a-tool'), undefined);
  assert.equal(toolHref('probability', {}, []), undefined);
  const materialsOnly = tools.filter((tool) => tool.id === 'materials');
  assert.equal(toolHref('probability', {}, materialsOnly), undefined);
  assert.equal(toolHref('materials', {}, materialsOnly), '/tools/materials/');
});
