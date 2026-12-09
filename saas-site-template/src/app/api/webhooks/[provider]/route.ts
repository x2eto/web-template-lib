import {NextResponse} from 'next/server';
import {readRuntimeEnv} from '@/config/runtime';
import {processPaymentEventBatch} from '@/commerce/dispatch';
import {recordPaymentEvent} from '@/commerce/events';
import {getPaymentAdapter} from '@/payments';

export async function POST(
  request: Request,
  {params}: {params: Promise<{provider: string}>},
) {
  const {provider} = await params;
  const configured = readRuntimeEnv().PAYMENT_PROVIDER;
  if (configured === 'none' || provider !== configured) {
    return NextResponse.json({error: 'not found'}, {status: 404});
  }

  const adapter = getPaymentAdapter();
  const rawBody = await request.text();

  let parsed;
  try {
    parsed = await adapter.parseWebhook({rawBody, headers: request.headers});
  } catch (error) {
    console.error('[webhook] rejected a payload', error);
    return NextResponse.json({error: 'invalid signature'}, {status: 400});
  }

  if (!parsed.event) {
    return NextResponse.json({status: 'ignored'});
  }

  const {duplicate} = await recordPaymentEvent({
    provider: configured,
    providerEventId: parsed.eventId,
    occurredAt: parsed.occurredAt,
    event: parsed.event,
  });

  // The inbox owns retries, so a failed apply still answers 200.
  await processPaymentEventBatch({limit: 5});

  return NextResponse.json({status: 'recorded', duplicate});
}
