import {readRuntimeEnv} from './config/runtime';
import {processPaymentEventBatch} from './commerce/dispatch';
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
    const email = await processOutboxBatch({database, sender});
    const payment = await processPaymentEventBatch({database});

    if (email.claimed > 0) {
      console.log(
        `[worker] email claimed=${email.claimed} sent=${email.sent} failed=${email.failed}`,
      );
    }
    if (payment.claimed > 0) {
      console.log(
        `[worker] payment claimed=${payment.claimed} applied=${payment.applied} failed=${payment.failed}`,
      );
    }
    if (email.claimed === 0 && payment.claimed === 0) {
      await sleep(pollIntervalMs);
    }
  }

  console.log('[worker] stopped');
}

void main();
