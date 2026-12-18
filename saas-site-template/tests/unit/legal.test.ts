import assert from 'node:assert/strict';
import {test} from 'node:test';
import sitemap from '../../src/app/sitemap';
import {site} from '../../src/config/site';
import {getLegalDoc, legalSlugs} from '../../src/lib/legal';
import {pageMetadata} from '../../src/lib/metadata';

for (const slug of legalSlugs) {
  for (const locale of ['en', 'zh'] as const) {
    test(`${slug} policy has complete ${locale} content with the example operator`, () => {
      const doc = getLegalDoc(slug, locale);
      assert.ok(doc.title.length > 0);
      assert.ok(doc.description.length > 0);
      assert.ok(doc.sections.length >= 4);
      for (const section of doc.sections) {
        assert.ok(section.heading.length > 0);
        assert.ok(section.paragraphs.length > 0);
        for (const paragraph of section.paragraphs) {
          assert.ok(paragraph.trim().length > 0);
          assert.ok(!/\{\w+\}/.test(paragraph), `unfilled placeholder: ${paragraph}`);
        }
      }
      assert.ok(
        doc.sections.some((section) =>
          section.paragraphs.some((p) => p.includes(site.legal.operatorName)),
        ),
      );
      assert.ok(
        doc.sections.some((section) =>
          section.paragraphs.some((p) => p.includes(site.supportEmail)),
        ),
      );
    });
  }

  test(`${slug} page exposes canonical and language alternates`, () => {
    const doc = getLegalDoc(slug, 'en');
    const metadata = pageMetadata('zh', `/${slug}`, doc.title, doc.description);
    assert.equal(metadata.alternates?.canonical, `/zh/${slug}`);
    assert.deepEqual(metadata.alternates?.languages, {
      en: `/${slug}`,
      'zh-CN': `/zh/${slug}`,
      'x-default': `/${slug}`,
    });
  });

  test(`${slug} page is listed in the sitemap for both languages`, () => {
    const urls = sitemap().map((entry) => entry.url);
    assert.ok(urls.includes(`${site.url}/${slug}`));
    assert.ok(urls.includes(`${site.url}/zh/${slug}`));
  });
}

test('the refund policy states the configured refund window and keeps statutory rights', () => {
  for (const locale of ['en', 'zh'] as const) {
    const text = getLegalDoc('refunds', locale).sections
      .map((section) => section.paragraphs.join(' '))
      .join(' ');
    assert.ok(text.includes(String(site.legal.refundWindowDays)));
    assert.ok(text.includes('14'));
  }
});
