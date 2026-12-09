import type {EntitlementKey} from '@/config/offers';

export const entitlementLabelKeys = {
  'workspace.access': 'workspaceAccess',
  'software.license': 'softwareLicense',
  'software.updates': 'softwareUpdates',
} satisfies Record<EntitlementKey, string>;

export function entitlementLabelKey(key: string) {
  return (entitlementLabelKeys as Record<string, string>)[key] ?? key;
}
