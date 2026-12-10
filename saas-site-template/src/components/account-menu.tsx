'use client';

import {useTranslations} from 'next-intl';
import {Link, useRouter} from '@/i18n/navigation';
import {authClient} from '@/lib/auth-client';

export function AccountMenu() {
  const t = useTranslations('nav');
  const router = useRouter();
  const {data, isPending} = authClient.useSession();

  if (isPending) return null;

  if (!data) {
    return (
      <Link
        href="/sign-in"
        className="nav-link text-ink-muted transition-colors hover:text-ink"
      >
        {t('signIn')}
      </Link>
    );
  }

  return (
    <span className="nav-account flex items-center gap-4">
      <Link
        href="/account"
        className="nav-link transition-colors hover:text-signal"
      >
        {data.user.name}
      </Link>
      <button
        type="button"
        className="nav-link text-ink-muted transition-colors hover:text-ink"
        onClick={async () => {
          await authClient.signOut();
          router.push('/');
          router.refresh();
        }}
      >
        {t('signOut')}
      </button>
    </span>
  );
}
