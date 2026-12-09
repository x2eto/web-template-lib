import assert from 'node:assert/strict';
import {mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {after, before, test} from 'node:test';
import {contentDisposition, sanitizeFilename} from '../../src/storage/filename';
import {createLocalStorage} from '../../src/storage/local';

let workspace: string;
let root: string;

before(async () => {
  workspace = await mkdtemp(join(tmpdir(), 'morrow-storage-'));
  root = join(workspace, 'storage');
});

after(async () => {
  await rm(workspace, {recursive: true, force: true});
});

async function readAll(stream: ReadableStream<Uint8Array>) {
  const chunks: Uint8Array[] = [];
  const reader = stream.getReader();
  for (;;) {
    const {done, value} = await reader.read();
    if (done) break;
    chunks.push(value);
  }
  return Buffer.concat(chunks);
}

test('a stored object round-trips through the local adapter', async () => {
  const storage = createLocalStorage(root);
  const body = new TextEncoder().encode('hello storage');

  await storage.put({key: 'users/u1/abc', body, contentType: 'text/plain'});
  const object = await storage.get('users/u1/abc');
  assert.ok(object);
  assert.equal(object.size, body.byteLength);
  assert.equal((await readAll(object.body)).toString(), 'hello storage');

  await storage.delete('users/u1/abc');
  assert.equal(await storage.get('users/u1/abc'), null);
});

test('a missing object reads as null instead of throwing', async () => {
  const storage = createLocalStorage(root);
  assert.equal(await storage.get('users/u1/missing'), null);
});

test('keys cannot escape the storage root', async () => {
  const storage = createLocalStorage(root);
  const outside = join(workspace, 'escape.txt');
  await writeFile(outside, 'outside');

  await assert.rejects(() =>
    storage.put({
      key: '../escape.txt',
      body: new Uint8Array([1]),
      contentType: 'text/plain',
    }),
  );
  await assert.rejects(() => storage.get('../escape.txt'));
  await assert.rejects(() => storage.delete('../escape.txt'));

  assert.equal(await readFile(outside, 'utf8'), 'outside');
});

test('filenames lose path segments and control characters', () => {
  assert.equal(sanitizeFilename('report final.pdf'), 'report final.pdf');
  assert.equal(sanitizeFilename('C:\\Users\\ada\\notes.txt'), 'notes.txt');
  assert.equal(sanitizeFilename('../../etc/passwd'), 'passwd');
  assert.equal(sanitizeFilename('bad\u0000name.txt'), 'badname.txt');
  assert.equal(sanitizeFilename('   '), 'file');
  assert.equal(sanitizeFilename('..'), 'file');
});

test('download headers carry an ascii fallback and the utf-8 name', () => {
  assert.equal(
    contentDisposition('报告.pdf'),
    `attachment; filename="__.pdf"; filename*=UTF-8''${encodeURIComponent('报告.pdf')}`,
  );
  assert.equal(
    contentDisposition('quote"name.txt'),
    'attachment; filename="quote_name.txt"; filename*=UTF-8\'\'quote%22name.txt',
  );
});
