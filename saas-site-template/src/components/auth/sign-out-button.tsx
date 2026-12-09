'use client';

import {useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function SignOutButton() {
  const t = useTranslations('auth.account');
  const router = useRouter();

  return (
    <button
      type="button"
      className="btn btn-ghost"
      onClick={async () => {
        await authClient.signOut();
        router.push('/');
        router.refresh();
      }}
    >
      {t('signOut')}
    </button>
  );
}
