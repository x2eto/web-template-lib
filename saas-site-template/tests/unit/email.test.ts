import assert from 'node:assert/strict';
import {test} from 'node:test';
import {renderEmail} from '../../src/email/render';

test('the verification email renders localized subject, html and text', async () => {
  const english = await renderEmail(
    'verification',
    {url: 'https://example.com/verify?token=abc', name: 'Ada'},
    'en',
  );
  assert.equal(english.subject, 'Confirm your email');
  assert.match(english.html, /https:\/\/example\.com\/verify\?token=abc/);
  assert.match(english.text, /Confirm email/);

  const chinese = await renderEmail(
    'verification',
    {url: 'https://example.com/verify?token=abc'},
    'zh',
  );
  assert.equal(chinese.subject, '确认你的邮箱');
  assert.match(chinese.text, /确认邮箱/);
});

test('the password reset email links to the reset URL', async () => {
  const rendered = await renderEmail(
    'passwordReset',
    {url: 'https://example.com/reset?token=xyz'},
    'en',
  );
  assert.equal(rendered.subject, 'Reset your password');
  assert.match(rendered.html, /token=xyz/);
});
