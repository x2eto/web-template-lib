import {getTranslations} from 'next-intl/server';
import {AccountMenu} from '@/components/account-menu';
import {Brand} from '@/components/brand';
import {LanguageSwitcher, ThemeToggle} from '@/components/preferences';
import {Link} from '@/i18n/navigation';

export async function Header() {
  const t = await getTranslations('nav');

  return (
    <header className="border-b border-line">
      <div className="mx-auto flex w-full max-w-6xl items-center gap-6 px-6 py-4">
        <Link href="/" className="text-ink">
          <Brand />
        </Link>
        <nav className="ml-auto flex items-center gap-5 text-sm">
          <Link
            href="/pricing"
            className="text-ink-muted transition-colors hover:text-ink"
          >
            {t('pricing')}
          </Link>
          <AccountMenu />
          <LanguageSwitcher />
          <ThemeToggle />
        </nav>
      </div>
    </header>
  );
}
