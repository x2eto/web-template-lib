import {eq, sql} from 'drizzle-orm';
import {getDatabase, type Database} from '../db/client';
import {paymentEvent} from '../db/schema';
import {backoffMs, lockTimeoutMs, maxAttempts} from '../lib/queue';
import {applyPaymentEvent} from './events';

interface ClaimedRow {
  id: string;
  provider: string;
  payload: Record<string, unknown>;
  occurredAt: string | Date;
  attempts: number;
}

export interface ProcessPaymentEventOptions {
  database?: Database;
  limit?: number;
  now?: Date;
}

export async function processPaymentEventBatch({
  database = getDatabase(),
  limit = 10,
  now = new Date(),
}: ProcessPaymentEventOptions = {}) {
  const staleBefore = new Date(now.getTime() - lockTimeoutMs);

  await database.execute(sql`
    UPDATE payment_event
    SET status = 'pending', locked_at = NULL, updated_at = ${now}
    WHERE status = 'processing' AND locked_at < ${staleBefore}
  `);

  const claimed = await database.execute(sql`
    UPDATE payment_event
    SET status = 'processing', locked_at = ${now}, attempts = attempts + 1, updated_at = ${now}
    WHERE id IN (
      SELECT id FROM payment_event
      WHERE status = 'pending' AND next_attempt_at <= ${now}
      ORDER BY next_attempt_at
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id, provider, payload, occurred_at AS "occurredAt", attempts
  `);

  const rows = claimed.rows as unknown as ClaimedRow[];
  let applied = 0;
  let failed = 0;

  for (const row of rows) {
    try {
      await applyPaymentEvent(
        {
          id: row.id,
          provider: row.provider,
          payload: row.payload,
          occurredAt: new Date(row.occurredAt),
        },
        database,
      );

      await database
        .update(paymentEvent)
        .set({
          status: 'processed',
          processedAt: now,
          lockedAt: null,
          lastError: null,
          updatedAt: now,
        })
        .where(eq(paymentEvent.id, row.id));
      applied += 1;
    } catch (error) {
      const exhausted = row.attempts >= maxAttempts;
      await database
        .update(paymentEvent)
        .set({
          status: exhausted ? 'failed' : 'pending',
          lastError: error instanceof Error ? error.message : String(error),
          lockedAt: null,
          nextAttemptAt: new Date(now.getTime() + backoffMs(row.attempts)),
          updatedAt: now,
        })
        .where(eq(paymentEvent.id, row.id));
      failed += 1;
    }
  }

  return {claimed: rows.length, applied, failed};
}
