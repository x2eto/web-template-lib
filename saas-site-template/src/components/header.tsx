import {getTranslations} from 'next-intl/server';
import {AccountMenu} from '@/components/account-menu';
import {Brand} from '@/components/brand';
import {LanguageSwitcher, ThemeToggle} from '@/components/preferences';
import {SiteNav} from '@/components/site-nav';
import {Link} from '@/i18n/navigation';

export async function Header() {
  const t = await getTranslations('nav');

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-6 px-6 py-4">
        <Link href="/" className="text-ink">
          <Brand />
        </Link>
        <SiteNav label={t('menu')}>
          <Link
            href="/pricing"
            className="nav-link text-ink-muted transition-colors hover:text-ink"
          >
            {t('pricing')}
          </Link>
          <AccountMenu />
          <LanguageSwitcher />
          <ThemeToggle />
        </SiteNav>
      </div>
    </header>
  );
}
