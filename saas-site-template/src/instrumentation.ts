export async function register() {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return;

  const {readRuntimeEnv} = await import('./config/runtime');
  if (readRuntimeEnv().DATABASE_DRIVER !== 'pglite') return;

  const {startInlineEmailWorker} = await import('./email/inline-worker');
  startInlineEmailWorker();

  const {startInlinePaymentWorker} = await import('./commerce/inline-worker');
  startInlinePaymentWorker();
}
