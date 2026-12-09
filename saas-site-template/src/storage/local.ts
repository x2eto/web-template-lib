import {createReadStream} from 'node:fs';
import {mkdir, rm, stat, writeFile} from 'node:fs/promises';
import {dirname, join, normalize, sep} from 'node:path';
import {Readable} from 'node:stream';
import type {StorageAdapter} from './adapter';

function resolveKey(root: string, key: string) {
  const target = normalize(join(root, key));
  if (target !== root && !target.startsWith(root + sep)) {
    throw new Error(`Invalid storage key: ${key}`);
  }
  return target;
}

export function createLocalStorage(root: string): StorageAdapter {
  const base = normalize(root);

  return {
    async put({key, body}) {
      const target = resolveKey(base, key);
      await mkdir(dirname(target), {recursive: true});
      await writeFile(target, body);
    },

    async get(key) {
      const target = resolveKey(base, key);
      const stats = await stat(target).catch(() => null);
      if (!stats?.isFile()) return null;
      return {
        body: Readable.toWeb(createReadStream(target)) as ReadableStream<Uint8Array>,
        size: stats.size,
      };
    },

    async delete(key) {
      await rm(resolveKey(base, key), {force: true});
    },
  };
}
