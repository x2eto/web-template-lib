import {NextResponse} from 'next/server';
import {
  hasEntitlement,
  listActiveEntitlementKeys,
} from '@/commerce/entitlements';
import {entitlementKeys} from '@/config/offers';
import {getSession} from '@/lib/session';

export async function GET(request: Request) {
  const session = await getSession(request.headers);
  if (!session) {
    return NextResponse.json({error: 'unauthorized'}, {status: 401});
  }

  const allowed = await hasEntitlement(
    session.user.id,
    entitlementKeys.workspaceAccess,
  );
  if (!allowed) {
    return NextResponse.json(
      {error: 'forbidden', missing: entitlementKeys.workspaceAccess},
      {status: 403},
    );
  }

  const entitlements = await listActiveEntitlementKeys(session.user.id);
  return NextResponse.json({entitlements});
}
