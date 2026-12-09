import {readRuntimeEnv} from './config/runtime';
import {getDatabase} from './db/client';
import {processOutboxBatch} from './email/dispatch';
import {createEmailSender} from './email/provider';

const pollIntervalMs = 2000;
let running = true;

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    running = false;
  });
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function main() {
  if (readRuntimeEnv().DATABASE_DRIVER === 'pglite') {
    throw new Error(
      'The standalone worker needs DATABASE_DRIVER=postgres. With pglite the app drains the queue in-process.',
    );
  }

  const database = getDatabase();
  const sender = createEmailSender();

  while (running) {
    const {claimed, sent, failed} = await processOutboxBatch({database, sender});
    if (claimed > 0) {
      console.log(`[worker] claimed=${claimed} sent=${sent} failed=${failed}`);
    } else {
      await sleep(pollIntervalMs);
    }
  }

  console.log('[worker] stopped');
}

void main();
