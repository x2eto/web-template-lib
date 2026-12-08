import assert from 'node:assert/strict';
import {test} from 'node:test';
import {getCatalog} from '../src/content/index';
import {collectionKeys} from '../src/content/types';

const origin = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';
const catalog = getCatalog('en');
const paths = [
  '/',
  '/get-started',
  ...collectionKeys.flatMap((key) => [
    `/${key}`,
    ...catalog[key].entries.map(({slug}) => `/${key}/${slug}`),
  ]),
];

for (const locale of ['en', 'zh'] as const) {
  for (const path of paths) {
    const localized = locale === 'zh' ? `/zh${path === '/' ? '' : path}` : path;
    test(`HTTP 200 and localized metadata: ${localized}`, async () => {
      const response = await fetch(new URL(localized, origin), {
        headers: {'accept-language': locale, cookie: `RELAY_LOCALE=${locale}`},
        redirect: 'manual',
      });
      assert.equal(response.status, 200);
      const html = await response.text();
      assert.ok(html.includes(`lang="${locale === 'zh' ? 'zh-CN' : 'en'}"`));
      assert.match(html, /<h1[\s>]/);
      assert.match(html, /rel="canonical"/);
      assert.match(html, /hrefLang="en"/i);
      assert.match(html, /hrefLang="zh-CN"/i);
      assert.ok(!html.includes('INVALID_MESSAGE'));
    });
  }
}

test('browser negotiation, explicit URLs, and saved choices work through the real server', async () => {
  for (const [path, language, cookie, expectedStatus, expectedPath] of [
    ['/?q=keep', 'zh-CN,zh;q=0.9', '', 307, '/zh'],
    ['/features', 'fr-FR', '', 200, ''],
    ['/features', 'zh-CN', 'en', 200, ''],
    ['/features', 'en', 'zh', 307, '/zh/features'],
    ['/zh/features', 'en', 'en', 200, ''],
    ['/en/features', 'zh-CN', 'zh', 307, '/features'],
  ] as const) {
    const response = await fetch(new URL(path, origin), {
      headers: {
        'accept-language': language,
        ...(cookie ? {cookie: `RELAY_LOCALE=${cookie}`} : {}),
      },
      redirect: 'manual',
    });
    assert.equal(response.status, expectedStatus, path);
    if (expectedPath) {
      const location = new URL(response.headers.get('location')!, origin);
      assert.equal(location.pathname, expectedPath);
      if (path.includes('?')) assert.equal(location.search, '?q=keep');
    }
    await response.arrayBuffer();
  }
});

test('unknown pages and content slugs return localized 404 responses', async () => {
  for (const path of [
    '/missing-page',
    '/features/missing-slug',
    '/zh/missing-page',
    '/zh/features/missing-slug',
    '/unknown/deep/path',
  ]) {
    const response = await fetch(new URL(path, origin), {
      headers: {'accept-language': 'en'},
      redirect: 'manual',
    });
    assert.equal(response.status, 404, path);
    const html = await response.text();
    assert.ok(
      html.includes(
        path.startsWith('/zh') ? '这条线索' : 'This thread ends here',
      ),
    );
  }
});

test('social image, sitemap, robots, and favicon are reachable', async () => {
  for (const [path, contentType] of [
    ['/opengraph-image', 'image/png'],
    ['/zh/opengraph-image', 'image/png'],
    ['/sitemap.xml', 'xml'],
    ['/robots.txt', 'text/plain'],
    ['/icon.svg', 'image/svg+xml'],
  ]) {
    const response = await fetch(new URL(path, origin), {
      headers: {'accept-language': 'en'},
    });
    assert.equal(response.status, 200, path);
    assert.ok(
      response.headers.get('content-type')?.includes(contentType),
      path,
    );
    await response.arrayBuffer();
  }
});
