import assert from 'node:assert/strict';
import {test} from 'node:test';
import {createTranslator} from 'next-intl';
import {getCatalog} from '../src/content/index';
import {collectionKeys, isCollection} from '../src/content/types';
import {filterEntries} from '../src/lib/filter';
import en from '../src/messages/en.json';
import zh from '../src/messages/zh.json';

function leafKeys(value: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(value).flatMap(([key, entry]) =>
    typeof entry === 'object' && entry !== null
      ? leafKeys(entry as Record<string, unknown>, `${prefix}${key}.`)
      : [`${prefix}${key}`],
  );
}

test('both message catalogs have identical nonempty translation keys', () => {
  assert.deepEqual(leafKeys(en).sort(), leafKeys(zh).sort());
  for (const messages of [en, zh]) {
    const check = (value: unknown) => {
      if (typeof value === 'object' && value !== null)
        Object.values(value).forEach(check);
      else assert.ok(typeof value === 'string' && value.trim().length > 0);
    };
    check(messages);
  }
});

test('every message renders with a replacement brand and valid ICU values', () => {
  for (const locale of ['en', 'zh'] as const) {
    const messages = locale === 'en' ? en : zh;
    const t = createTranslator({
      locale,
      messages,
      onError: (error) => {
        throw error;
      },
    });
    for (const key of leafKeys(messages)) {
      const output = t(key as Parameters<typeof t>[0], {
        brand: 'Acme',
        year: 2026,
        count: 2,
        collection: 'Features',
      });
      assert.ok(!output.includes('Relay'), key);
      assert.ok(!output.includes('{brand}'), key);
    }
  }
});

test('English and Chinese share stable slugs, tags, and relationships', () => {
  for (const key of collectionKeys) {
    const entries = getCatalog('en')[key].entries;
    const translated = getCatalog('zh')[key].entries;
    assert.equal(entries.length, key === 'features' ? 3 : 2);
    assert.equal(new Set(entries.map(({slug}) => slug)).size, entries.length);
    assert.deepEqual(
      entries.map(({slug, tagId, related, icon}) => ({
        slug,
        tagId,
        related,
        icon,
      })),
      translated.map(({slug, tagId, related, icon}) => ({
        slug,
        tagId,
        related,
        icon,
      })),
    );
  }
});

test('all related content resolves, with complete steps and comparisons', () => {
  for (const locale of ['en', 'zh'] as const) {
    const catalog = getCatalog(locale);
    for (const key of collectionKeys) {
      for (const entry of catalog[key].entries) {
        assert.ok(entry.sections.length >= 2);
        assert.ok(entry.intro && entry.title && entry.summary);
        for (const relation of entry.related) {
          assert.ok(
            catalog[relation.collection].entries.some(
              ({slug}) => slug === relation.slug,
            ),
          );
          assert.notEqual(
            `${relation.collection}/${relation.slug}`,
            `${key}/${entry.slug}`,
          );
        }
        if (key === 'integrations' || key === 'use-cases')
          assert.equal(entry.steps?.length, 3);
        if (key === 'compare') {
          assert.ok(entry.alternativeName);
          assert.equal(entry.comparison?.length, 4);
        }
      }
    }
  }
});

test('directory search handles casing, Chinese, combined filters, and empty states', () => {
  const enEntries = getCatalog('en').features.entries;
  const zhEntries = getCatalog('zh').features.entries;
  assert.equal(filterEntries(enEntries, '', '').length, 3);
  assert.equal(filterEntries(enEntries, '  CONTEXT  ', 'context').length, 1);
  assert.equal(filterEntries(enEntries, 'context', 'review').length, 0);
  assert.equal(filterEntries(zhEntries, '上下文', '').length, 1);
  assert.equal(
    filterEntries(enEntries, 'nothing-will-match-this', '').length,
    0,
  );
  assert.equal(filterEntries(enEntries, '', 'unknown').length, 0);
  assert.ok(isCollection('features'));
  assert.ok(!isCollection('unknown'));
});
