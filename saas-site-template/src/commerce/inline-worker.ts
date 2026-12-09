import {processPaymentEventBatch} from './dispatch';
import {getDatabase} from '../db/client';

const pollIntervalMs = 2000;

const globalForInlineWorker = globalThis as typeof globalThis & {
  __morrowInlinePaymentWorker?: Promise<void>;
};

// PGlite allows a single process per data directory, so the queue is drained in-process.
export function startInlinePaymentWorker() {
  globalForInlineWorker.__morrowInlinePaymentWorker ??= run();
}

async function run() {
  const database = getDatabase();

  for (;;) {
    try {
      const {claimed, applied, failed} = await processPaymentEventBatch({database});
      if (claimed > 0) {
        console.log(`[payment] claimed=${claimed} applied=${applied} failed=${failed}`);
      }
    } catch (error) {
      console.error('[payment] dispatch failed', error);
    }
    await new Promise((resolve) => setTimeout(resolve, pollIntervalMs));
  }
}
