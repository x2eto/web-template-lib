import type {Metadata} from 'next';
import {LegalPage} from '@/components/legal-page';
import type {Locale} from '@/content/types';
import {getLegalDoc} from '@/lib/legal';
import {pageMetadata} from '@/lib/metadata';

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params;
  const doc = getLegalDoc('privacy', locale);
  return pageMetadata(locale, '/privacy', doc.title, doc.description);
}

export default async function PrivacyPage({params}: Props) {
  const {locale} = await params;
  return <LegalPage doc={getLegalDoc('privacy', locale)} locale={locale} />;
}
