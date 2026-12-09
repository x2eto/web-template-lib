import {getDatabase} from '../db/client';
import {processOutboxBatch} from './dispatch';
import {createEmailSender} from './provider';

const pollIntervalMs = 2000;

const globalForInlineWorker = globalThis as typeof globalThis & {
  __morrowInlineWorker?: Promise<void>;
};

// PGlite allows a single process per data directory, so the queue is drained in-process.
export function startInlineEmailWorker() {
  globalForInlineWorker.__morrowInlineWorker ??= run();
}

async function run() {
  const database = getDatabase();
  const sender = createEmailSender();

  for (;;) {
    try {
      const {claimed, sent, failed} = await processOutboxBatch({database, sender});
      if (claimed > 0) {
        console.log(`[email] claimed=${claimed} sent=${sent} failed=${failed}`);
      }
    } catch (error) {
      console.error('[email] dispatch failed', error);
    }
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }
}
