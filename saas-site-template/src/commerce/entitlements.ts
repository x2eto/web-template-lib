import {and, eq, gt, isNull, or} from 'drizzle-orm';
import type {EntitlementKey, Offer} from '../config/offers';
import {getDatabase, type Database} from '../db/client';
import {entitlement, type EntitlementRow} from '../db/schema';

export type EntitlementSource = 'order' | 'subscription';

export interface GrantOfferInput {
  userId: string;
  offer: Offer;
  source: EntitlementSource;
  sourceId: string;
  grantedAt: Date;
  billingPeriodEnd?: Date;
}

function expiryFor(
  offer: Offer,
  grant: Offer['grants'][number],
  input: GrantOfferInput,
) {
  if (grant.expires === 'never') return null;
  if (grant.expires === 'after') {
    return new Date(input.grantedAt.getTime() + grant.days * 24 * 60 * 60 * 1000);
  }
  if (!input.billingPeriodEnd) {
    throw new Error(
      `Offer ${offer.id} grants ${grant.key} for the billing period but no period end was given`,
    );
  }
  return input.billingPeriodEnd;
}

export async function grantOfferEntitlements(
  input: GrantOfferInput,
  database: Database = getDatabase(),
) {
  for (const grant of input.offer.grants) {
    await database
      .insert(entitlement)
      .values({
        userId: input.userId,
        key: grant.key,
        source: input.source,
        sourceId: input.sourceId,
        grantedAt: input.grantedAt,
        expiresAt: expiryFor(input.offer, grant, input),
      })
      .onConflictDoUpdate({
        target: [
          entitlement.userId,
          entitlement.key,
          entitlement.source,
          entitlement.sourceId,
        ],
        set: {
          expiresAt: expiryFor(input.offer, grant, input),
          revokedAt: null,
          updatedAt: new Date(),
        },
      });
  }
}

export async function setSubscriptionExpiry(
  subscriptionId: string,
  expiresAt: Date,
  database: Database = getDatabase(),
) {
  await database
    .update(entitlement)
    .set({expiresAt, updatedAt: new Date()})
    .where(
      and(
        eq(entitlement.source, 'subscription'),
        eq(entitlement.sourceId, subscriptionId),
      ),
    );
}

export async function revokeEntitlements(
  source: EntitlementSource,
  sourceId: string,
  revokedAt: Date,
  database: Database = getDatabase(),
) {
  await database
    .update(entitlement)
    .set({revokedAt, updatedAt: new Date()})
    .where(
      and(eq(entitlement.source, source), eq(entitlement.sourceId, sourceId)),
    );
}

export function listEntitlements(
  userId: string,
  database: Database = getDatabase(),
): Promise<EntitlementRow[]> {
  return database
    .select()
    .from(entitlement)
    .where(eq(entitlement.userId, userId))
    .orderBy(entitlement.grantedAt);
}

export interface HasEntitlementOptions {
  database?: Database;
  now?: Date;
}

export function isEntitlementActive(
  row: Pick<EntitlementRow, 'expiresAt' | 'revokedAt'>,
  now: Date = new Date(),
) {
  if (row.revokedAt) return false;
  return !row.expiresAt || row.expiresAt > now;
}

export async function hasEntitlement(
  userId: string,
  key: EntitlementKey | string,
  {database = getDatabase(), now = new Date()}: HasEntitlementOptions = {},
) {
  const rows = await database
    .select({id: entitlement.id})
    .from(entitlement)
    .where(
      and(
        eq(entitlement.userId, userId),
        eq(entitlement.key, key),
        isNull(entitlement.revokedAt),
        or(isNull(entitlement.expiresAt), gt(entitlement.expiresAt, now)),
      ),
    )
    .limit(1);

  return rows.length > 0;
}

export async function listActiveEntitlementKeys(
  userId: string,
  {database = getDatabase(), now = new Date()}: HasEntitlementOptions = {},
) {
  const rows = await database
    .select({key: entitlement.key, expiresAt: entitlement.expiresAt, revokedAt: entitlement.revokedAt})
    .from(entitlement)
    .where(eq(entitlement.userId, userId))
    .orderBy(entitlement.grantedAt, entitlement.key);

  return [
    ...new Set(
      rows.filter((row) => isEntitlementActive(row, now)).map((row) => row.key),
    ),
  ];
}
