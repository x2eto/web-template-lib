import assert from 'node:assert/strict';
import {join} from 'node:path';
import {after, before, beforeEach, test} from 'node:test';
import {PGlite} from '@electric-sql/pglite';
import {eq, sql} from 'drizzle-orm';
import {drizzle} from 'drizzle-orm/pglite';
import {migrate} from 'drizzle-orm/pglite/migrator';
import type {Database} from '../../src/db/client';
import {emailOutbox, schema} from '../../src/db/schema';
import {backoffMs, lockTimeoutMs, maxAttempts} from '../../src/lib/queue';
import {processOutboxBatch} from '../../src/email/dispatch';
import {enqueueEmail} from '../../src/email/outbox';
import type {EmailMessage, EmailSender} from '../../src/email/provider';

let client: PGlite;
let database: Database;

before(async () => {
  client = new PGlite();
  const db = drizzle(client, {schema});
  await migrate(db, {migrationsFolder: join(process.cwd(), 'drizzle')});
  database = db as unknown as Database;
});

after(async () => {
  await client.close();
});

beforeEach(async () => {
  await database.execute(sql`TRUNCATE email_outbox`);
});

function recordingSender() {
  const messages: EmailMessage[] = [];
  const sender: EmailSender = {
    async send(message) {
      messages.push(message);
      return {id: `test_${messages.length}`};
    },
  };
  return {messages, sender};
}

function failingSender(message = 'provider rejected the message') {
  const sender: EmailSender = {
    async send() {
      throw new Error(message);
    },
  };
  return sender;
}

async function row(id: string) {
  const rows = await database
    .select()
    .from(emailOutbox)
    .where(eq(emailOutbox.id, id));
  return rows[0];
}

test('a queued email is sent and marked sent', async () => {
  const queued = await enqueueEmail(
    {
      to: 'ada@example.com',
      template: 'verification',
      payload: {url: 'https://example.com/verify?token=abc'},
      locale: 'en',
    },
    database,
  );
  assert.ok(queued);

  const {messages, sender} = recordingSender();
  const result = await processOutboxBatch({database, sender, now: new Date()});

  assert.equal(result.sent, 1);
  assert.equal(messages[0].to, 'ada@example.com');
  assert.equal(messages[0].idempotencyKey, queued.id);

  const updated = await row(queued.id);
  assert.equal(updated.status, 'sent');
  assert.equal(updated.providerMessageId, 'test_1');
  assert.equal(updated.attempts, 1);
  assert.equal(updated.lockedAt, null);
});

test('a dedupe key keeps a repeated request to one row', async () => {
  const input = {
    to: 'grace@example.com',
    template: 'passwordReset' as const,
    payload: {url: 'https://example.com/reset?token=abc'},
    locale: 'en' as const,
    dedupeKey: 'reset:grace@example.com:1',
  };

  const first = await enqueueEmail(input, database);
  const second = await enqueueEmail(input, database);

  assert.ok(first);
  assert.equal(second, null);
});

test('a failed send is retried with backoff until it is marked failed', async () => {
  const queued = await enqueueEmail(
    {
      to: 'linus@example.com',
      template: 'verification',
      payload: {url: 'https://example.com/verify?token=linus'},
      locale: 'zh',
    },
    database,
  );
  assert.ok(queued);

  const sender = failingSender();
  let now = new Date();

  for (let attempt = 1; attempt <= maxAttempts; attempt += 1) {
    const result = await processOutboxBatch({database, sender, now});
    assert.equal(result.failed, 1);

    const updated = await row(queued.id);
    assert.equal(updated.attempts, attempt);
    assert.equal(updated.lastError, 'provider rejected the message');

    if (attempt < maxAttempts) {
      assert.equal(updated.status, 'pending');
      assert.equal(
        updated.nextAttemptAt.getTime(),
        now.getTime() + backoffMs(attempt),
      );
      now = new Date(updated.nextAttemptAt.getTime() + 1);
    } else {
      assert.equal(updated.status, 'failed');
    }
  }
});

test('an email scheduled for later is not claimed', async () => {
  const queued = await enqueueEmail(
    {
      to: 'later@example.com',
      template: 'verification',
      payload: {url: 'https://example.com/verify?token=later'},
      locale: 'en',
    },
    database,
  );
  assert.ok(queued);
  const future = new Date(Date.now() + 60_000);
  await database
    .update(emailOutbox)
    .set({nextAttemptAt: future})
    .where(eq(emailOutbox.id, queued.id));

  const {messages, sender} = recordingSender();
  const result = await processOutboxBatch({database, sender, now: new Date()});

  assert.equal(result.claimed, 0);
  assert.equal(messages.length, 0);
  assert.equal((await row(queued.id)).status, 'pending');
});

test('a send abandoned by a crashed worker is picked up again', async () => {
  const queued = await enqueueEmail(
    {
      to: 'stuck@example.com',
      template: 'verification',
      payload: {url: 'https://example.com/verify?token=stuck'},
      locale: 'en',
    },
    database,
  );
  assert.ok(queued);
  const now = new Date();
  await database
    .update(emailOutbox)
    .set({status: 'sending', lockedAt: new Date(now.getTime() - lockTimeoutMs - 1)})
    .where(eq(emailOutbox.id, queued.id));

  const {sender} = recordingSender();
  const result = await processOutboxBatch({database, sender, now});

  assert.equal(result.sent, 1);
  assert.equal((await row(queued.id)).status, 'sent');
});

test('an unknown template fails the row instead of sending it', async () => {
  const queued = await enqueueEmail(
    {
      to: 'unknown@example.com',
      template: 'verification',
      payload: {url: 'https://example.com/verify?token=unknown'},
      locale: 'en',
    },
    database,
  );
  assert.ok(queued);
  await database
    .update(emailOutbox)
    .set({template: 'welcome'})
    .where(eq(emailOutbox.id, queued.id));

  const {messages, sender} = recordingSender();
  await processOutboxBatch({database, sender, now: new Date()});

  assert.equal(messages.length, 0);
  const updated = await row(queued.id);
  assert.equal(updated.status, 'pending');
  assert.match(updated.lastError ?? '', /Unknown email template: welcome/);
});
