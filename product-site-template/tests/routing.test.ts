import assert from 'node:assert/strict';
import {test} from 'node:test';
import {NextRequest} from 'next/server';
import proxy from '../src/proxy';
import {localizedPath, pageMetadata} from '../src/lib/metadata';

function request(path: string, language = 'en', cookie = '') {
  return proxy(
    new NextRequest(`http://localhost:3000${path}`, {
      headers: {
        'accept-language': language,
        ...(cookie ? {cookie: `RELAY_LOCALE=${cookie}`} : {}),
      },
    }),
  );
}

test('unsupported browser languages fall back to unprefixed English', () => {
  const response = request('/features', 'fr-FR');
  assert.equal(response.headers.get('location'), null);
  assert.equal(
    new URL(response.headers.get('x-middleware-rewrite')!).pathname,
    '/en/features',
  );
});

test('a first visit from a Chinese browser redirects and keeps its query', () => {
  const response = request('/features?q=context', 'zh-CN,zh;q=0.9,en;q=0.8');
  assert.equal(
    new URL(response.headers.get('location')!).pathname,
    '/zh/features',
  );
  assert.equal(new URL(response.headers.get('location')!).search, '?q=context');
});

test('saved English beats the Chinese browser preference', () => {
  const response = request('/features', 'zh-CN', 'en');
  assert.equal(response.headers.get('location'), null);
  assert.equal(
    new URL(response.headers.get('x-middleware-rewrite')!).pathname,
    '/en/features',
  );
});

test('saved Chinese beats an English browser preference', () => {
  assert.equal(
    new URL(request('/features', 'en', 'zh').headers.get('location')!).pathname,
    '/zh/features',
  );
});

test('explicit Chinese beats a saved English choice', () => {
  const response = request('/zh/features', 'en', 'en');
  assert.equal(response.headers.get('location'), null);
  assert.equal(response.headers.get('x-middleware-next'), '1');
  assert.match(response.headers.get('set-cookie') || '', /RELAY_LOCALE=zh/);
});

test('explicit English normalizes to the unprefixed URL and updates the cookie', () => {
  const response = request('/en/features', 'zh-CN', 'zh');
  assert.equal(
    new URL(response.headers.get('location')!).pathname,
    '/features',
  );
  assert.match(response.headers.get('set-cookie') || '', /RELAY_LOCALE=en/);
});

test('localized paths and SEO alternatives share the same content slug', () => {
  assert.equal(localizedPath('en', '/'), '/');
  assert.equal(localizedPath('zh', '/'), '/zh');
  assert.equal(
    localizedPath('zh', '/features/context-hub'),
    '/zh/features/context-hub',
  );
  const metadata = pageMetadata(
    'zh',
    '/features/context-hub',
    '上下文',
    '测试描述',
  );
  assert.equal(metadata.alternates?.canonical, '/zh/features/context-hub');
  assert.deepEqual(metadata.alternates?.languages, {
    en: '/features/context-hub',
    'zh-CN': '/zh/features/context-hub',
    'x-default': '/features/context-hub',
  });
});
