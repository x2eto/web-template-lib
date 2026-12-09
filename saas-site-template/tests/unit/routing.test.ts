import assert from 'node:assert/strict';
import {test} from 'node:test';
import {NextRequest} from 'next/server';
import proxy from '../../src/proxy';
import {localizedPath, pageMetadata} from '../../src/lib/metadata';

function request(path: string, language = 'en', cookie = '') {
  return proxy(
    new NextRequest(`http://localhost:3000${path}`, {
      headers: {
        'accept-language': language,
        ...(cookie ? {cookie: `MORROW_LOCALE=${cookie}`} : {}),
      },
    }),
  );
}

test('unsupported browser languages fall back to unprefixed English', () => {
  const response = request('/pricing', 'fr-FR');
  assert.equal(response.headers.get('location'), null);
  assert.equal(
    new URL(response.headers.get('x-middleware-rewrite')!).pathname,
    '/en/pricing',
  );
});

test('a first visit from a Chinese browser redirects and keeps its query', () => {
  const response = request('/pricing?plan=yearly', 'zh-CN,zh;q=0.9,en;q=0.8');
  const location = new URL(response.headers.get('location')!);
  assert.equal(location.pathname, '/zh/pricing');
  assert.equal(location.search, '?plan=yearly');
});

test('a saved locale beats the browser preference', () => {
  const english = request('/pricing', 'zh-CN', 'en');
  assert.equal(english.headers.get('location'), null);
  assert.equal(
    new URL(english.headers.get('x-middleware-rewrite')!).pathname,
    '/en/pricing',
  );
  assert.equal(
    new URL(request('/pricing', 'en', 'zh').headers.get('location')!).pathname,
    '/zh/pricing',
  );
});

test('an explicit locale beats the saved choice and updates the cookie', () => {
  const response = request('/zh/pricing', 'en', 'en');
  assert.equal(response.headers.get('location'), null);
  assert.equal(response.headers.get('x-middleware-next'), '1');
  assert.match(response.headers.get('set-cookie') || '', /MORROW_LOCALE=zh/);
});

test('explicit English normalizes to the unprefixed URL', () => {
  const response = request('/en/pricing', 'zh-CN', 'zh');
  assert.equal(
    new URL(response.headers.get('location')!).pathname,
    '/pricing',
  );
  assert.match(response.headers.get('set-cookie') || '', /MORROW_LOCALE=en/);
});

test('localized paths and SEO alternatives share the same slug', () => {
  assert.equal(localizedPath('en', '/'), '/');
  assert.equal(localizedPath('zh', '/'), '/zh');
  assert.equal(localizedPath('zh', '/pricing'), '/zh/pricing');
  const metadata = pageMetadata('zh', '/pricing', '价格', '描述');
  assert.equal(metadata.alternates?.canonical, '/zh/pricing');
  assert.deepEqual(metadata.alternates?.languages, {
    en: '/pricing',
    'zh-CN': '/zh/pricing',
    'x-default': '/pricing',
  });
});
