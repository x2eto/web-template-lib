import {getDatabase, type Database} from '../db/client';
import {emailOutbox} from '../db/schema';
import type {Locale} from '../i18n/routing';
import type {EmailPayload, EmailTemplate} from './render';

export interface EnqueueEmailInput {
  to: string;
  template: EmailTemplate;
  payload: EmailPayload;
  locale: Locale;
  dedupeKey?: string;
}

export async function enqueueEmail(
  input: EnqueueEmailInput,
  database: Database = getDatabase(),
) {
  const rows = await database
    .insert(emailOutbox)
    .values({
      recipient: input.to,
      template: input.template,
      locale: input.locale,
      payload: {
        url: input.payload.url,
        ...(input.payload.name ? {name: input.payload.name} : {}),
      },
      dedupeKey: input.dedupeKey,
    })
    .onConflictDoNothing({target: emailOutbox.dedupeKey})
    .returning();

  return rows[0] ?? null;
}
