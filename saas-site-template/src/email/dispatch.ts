import {eq, sql} from 'drizzle-orm';
import type {Database} from '../db/client';
import {emailOutbox} from '../db/schema';
import type {Locale} from '../i18n/routing';
import type {EmailSender} from './provider';
import {isEmailTemplate, renderEmail} from './render';

export const maxAttempts = 5;
export const lockTimeoutMs = 5 * 60 * 1000;

export function backoffMs(attempts: number) {
  return Math.min(60_000 * 2 ** (attempts - 1), 60 * 60 * 1000);
}

interface ClaimedRow {
  id: string;
  recipient: string;
  template: string;
  locale: string;
  payload: Record<string, string>;
  attempts: number;
}

export interface ProcessOutboxOptions {
  database: Database;
  sender: EmailSender;
  limit?: number;
  now?: Date;
}

export async function processOutboxBatch({
  database,
  sender,
  limit = 10,
  now = new Date(),
}: ProcessOutboxOptions) {
  const staleBefore = new Date(now.getTime() - lockTimeoutMs);

  await database.execute(sql`
    UPDATE email_outbox
    SET status = 'pending', locked_at = NULL, updated_at = ${now}
    WHERE status = 'sending' AND locked_at < ${staleBefore}
  `);

  const claimed = await database.execute(sql`
    UPDATE email_outbox
    SET status = 'sending', locked_at = ${now}, attempts = attempts + 1, updated_at = ${now}
    WHERE id IN (
      SELECT id FROM email_outbox
      WHERE status = 'pending' AND next_attempt_at <= ${now}
      ORDER BY next_attempt_at
      LIMIT ${limit}
      FOR UPDATE SKIP LOCKED
    )
    RETURNING id, recipient, template, locale, payload, attempts
  `);

  const rows = claimed.rows as unknown as ClaimedRow[];
  let sent = 0;
  let failed = 0;

  for (const row of rows) {
    try {
      if (!isEmailTemplate(row.template)) {
        throw new Error(`Unknown email template: ${row.template}`);
      }
      if (typeof row.payload.url !== 'string') {
        throw new Error('Email payload is missing a url');
      }
      const rendered = await renderEmail(
        row.template,
        {
          url: row.payload.url,
          ...(row.payload.name ? {name: row.payload.name} : {}),
        },
        row.locale as Locale,
      );
      // The outbox id is the provider idempotency key, so a retried send does not duplicate.
      const {id} = await sender.send({
        to: row.recipient,
        ...rendered,
        idempotencyKey: row.id,
      });
      await database
        .update(emailOutbox)
        .set({
          status: 'sent',
          providerMessageId: id,
          sentAt: now,
          lockedAt: null,
          lastError: null,
          updatedAt: now,
        })
        .where(eq(emailOutbox.id, row.id));
      sent += 1;
    } catch (error) {
      const exhausted = row.attempts >= maxAttempts;
      await database
        .update(emailOutbox)
        .set({
          status: exhausted ? 'failed' : 'pending',
          lastError: error instanceof Error ? error.message : String(error),
          lockedAt: null,
          nextAttemptAt: new Date(now.getTime() + backoffMs(row.attempts)),
          updatedAt: now,
        })
        .where(eq(emailOutbox.id, row.id));
      failed += 1;
    }
  }

  return {claimed: rows.length, sent, failed};
}
