import {
  boolean,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from 'drizzle-orm/pg-core';

export const user = pgTable('user', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').notNull().default(false),
  image: text('image'),
  createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
});

export const session = pgTable(
  'session',
  {
    id: text('id').primaryKey(),
    token: text('token').notNull().unique(),
    expiresAt: timestamp('expires_at', {withTimezone: true}).notNull(),
    ipAddress: text('ip_address'),
    userAgent: text('user_agent'),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [index('session_user_id_idx').on(table.userId)],
);

export const account = pgTable(
  'account',
  {
    id: text('id').primaryKey(),
    accountId: text('account_id').notNull(),
    providerId: text('provider_id').notNull(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    accessToken: text('access_token'),
    refreshToken: text('refresh_token'),
    idToken: text('id_token'),
    accessTokenExpiresAt: timestamp('access_token_expires_at', {withTimezone: true}),
    refreshTokenExpiresAt: timestamp('refresh_token_expires_at', {withTimezone: true}),
    scope: text('scope'),
    password: text('password'),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [index('account_user_id_idx').on(table.userId)],
);

export const verification = pgTable(
  'verification',
  {
    id: text('id').primaryKey(),
    identifier: text('identifier').notNull(),
    value: text('value').notNull(),
    expiresAt: timestamp('expires_at', {withTimezone: true}).notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [index('verification_identifier_idx').on(table.identifier)],
);

export const emailStatus = pgEnum('email_status', [
  'pending',
  'sending',
  'sent',
  'failed',
]);

export const emailOutbox = pgTable(
  'email_outbox',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    recipient: text('recipient').notNull(),
    template: text('template').notNull(),
    locale: text('locale').notNull(),
    payload: jsonb('payload').$type<Record<string, string>>().notNull(),
    status: emailStatus('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    lastError: text('last_error'),
    providerMessageId: text('provider_message_id'),
    dedupeKey: text('dedupe_key'),
    nextAttemptAt: timestamp('next_attempt_at', {withTimezone: true})
      .notNull()
      .defaultNow(),
    lockedAt: timestamp('locked_at', {withTimezone: true}),
    sentAt: timestamp('sent_at', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('email_outbox_dedupe_key_idx').on(table.dedupeKey),
    index('email_outbox_pending_idx').on(table.status, table.nextAttemptAt),
  ],
);

export type EmailOutboxRow = typeof emailOutbox.$inferSelect;

export const storedFile = pgTable(
  'stored_file',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    key: text('key').notNull().unique(),
    filename: text('filename').notNull(),
    contentType: text('content_type').notNull(),
    size: integer('size').notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [index('stored_file_user_id_idx').on(table.userId)],
);

export type StoredFileRow = typeof storedFile.$inferSelect;

export const orderStatus = pgEnum('order_status', [
  'pending',
  'paid',
  'refunded',
  'failed',
]);

export const orders = pgTable(
  'orders',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    offerId: text('offer_id').notNull(),
    provider: text('provider').notNull(),
    providerCheckoutId: text('provider_checkout_id').unique(),
    providerPaymentId: text('provider_payment_id').unique(),
    providerCustomerId: text('provider_customer_id'),
    status: orderStatus('status').notNull().default('pending'),
    amountCents: integer('amount_cents').notNull(),
    currency: text('currency').notNull().default('USD'),
    paidAt: timestamp('paid_at', {withTimezone: true}),
    refundedAt: timestamp('refunded_at', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [index('orders_user_id_idx').on(table.userId)],
);

export type OrderRow = typeof orders.$inferSelect;

export const subscriptionStatus = pgEnum('subscription_status', [
  'active',
  'past_due',
  'canceled',
]);

export const subscription = pgTable(
  'subscription',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    offerId: text('offer_id').notNull(),
    provider: text('provider').notNull(),
    providerSubscriptionId: text('provider_subscription_id').notNull().unique(),
    status: subscriptionStatus('status').notNull(),
    currentPeriodEnd: timestamp('current_period_end', {withTimezone: true}).notNull(),
    cancelAtPeriodEnd: boolean('cancel_at_period_end').notNull().default(false),
    lastEventAt: timestamp('last_event_at', {withTimezone: true}).notNull(),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [index('subscription_user_id_idx').on(table.userId)],
);

export type SubscriptionRow = typeof subscription.$inferSelect;

export const entitlementSource = pgEnum('entitlement_source', [
  'order',
  'subscription',
]);

export const entitlement = pgTable(
  'entitlement',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => user.id, {onDelete: 'cascade'}),
    key: text('key').notNull(),
    source: entitlementSource('source').notNull(),
    sourceId: uuid('source_id').notNull(),
    grantedAt: timestamp('granted_at', {withTimezone: true}).notNull().defaultNow(),
    expiresAt: timestamp('expires_at', {withTimezone: true}),
    revokedAt: timestamp('revoked_at', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('entitlement_source_idx').on(
      table.userId,
      table.key,
      table.source,
      table.sourceId,
    ),
    index('entitlement_user_key_idx').on(table.userId, table.key),
  ],
);

export type EntitlementRow = typeof entitlement.$inferSelect;

export const paymentEventStatus = pgEnum('payment_event_status', [
  'pending',
  'processing',
  'processed',
  'failed',
]);

export const paymentEvent = pgTable(
  'payment_event',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    provider: text('provider').notNull(),
    providerEventId: text('provider_event_id').notNull(),
    type: text('type').notNull(),
    payload: jsonb('payload').$type<Record<string, unknown>>().notNull(),
    status: paymentEventStatus('status').notNull().default('pending'),
    attempts: integer('attempts').notNull().default(0),
    lastError: text('last_error'),
    occurredAt: timestamp('occurred_at', {withTimezone: true}).notNull(),
    nextAttemptAt: timestamp('next_attempt_at', {withTimezone: true})
      .notNull()
      .defaultNow(),
    lockedAt: timestamp('locked_at', {withTimezone: true}),
    processedAt: timestamp('processed_at', {withTimezone: true}),
    createdAt: timestamp('created_at', {withTimezone: true}).notNull().defaultNow(),
    updatedAt: timestamp('updated_at', {withTimezone: true}).notNull().defaultNow(),
  },
  (table) => [
    uniqueIndex('payment_event_provider_event_idx').on(
      table.provider,
      table.providerEventId,
    ),
    index('payment_event_pending_idx').on(table.status, table.nextAttemptAt),
  ],
);

export type PaymentEventRow = typeof paymentEvent.$inferSelect;

export const authSchema = {user, session, account, verification};

export const schema = {
  ...authSchema,
  emailOutbox,
  storedFile,
  orders,
  subscription,
  entitlement,
  paymentEvent,
};
