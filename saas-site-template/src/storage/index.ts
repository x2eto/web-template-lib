import {getCapabilityStatus, readRuntimeEnv} from '../config/runtime';
import type {StorageAdapter} from './adapter';
import {createLocalStorage} from './local';
import {createS3Storage} from './s3';

const globalForStorage = globalThis as typeof globalThis & {
  __morrowStorage?: StorageAdapter;
};

export function getStorage(): StorageAdapter {
  if (!globalForStorage.__morrowStorage) {
    const env = readRuntimeEnv();
    const {storage} = getCapabilityStatus();
    if (!storage.ready) {
      throw new Error(`Storage is not ready, missing ${storage.missing.join(', ')}`);
    }
    globalForStorage.__morrowStorage =
      env.STORAGE_DRIVER === 's3'
        ? createS3Storage(env)
        : createLocalStorage(env.LOCAL_STORAGE_DIR);
  }
  return globalForStorage.__morrowStorage;
}
