import {getTranslations} from 'next-intl/server';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Code2,
  FileText,
  FolderOpen,
  Globe2,
  Layers2,
  LockKeyhole,
  MessageSquare,
  NotebookPen,
  ScanEye,
  Terminal,
  Workflow,
} from 'lucide-react';
import {Link} from '@/i18n/navigation';
import {getCatalog} from '@/content';
import type {Locale} from '@/content/types';
import {pageMetadata} from '@/lib/metadata';
import {DemoWorkspace} from '@/components/demo-workspace';
import {ContentCard} from '@/components/content-card';
import {CtaSection} from '@/components/cta-section';
import {BrandMark} from '@/components/brand';
import {site} from '@/config/site';

type Props = {params: Promise<{locale: Locale}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'metadata'});
  return {
    ...pageMetadata(
      locale,
      '/',
      t('title', {brand: site.name}),
      t('description', {brand: site.name}),
    ),
    title: {absolute: t('title', {brand: site.name})},
  };
}

export default async function HomePage({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations('home');
  const common = await getTranslations('common');
  const catalog = getCatalog(locale);
  return (
    <>
      <section className="hero-section container">
        <div className="hero-copy">
          <p className="hero-eyebrow">
            <span className="status-dot" />
            {t('eyebrow')}
          </p>
          <h1>
            {t('titleFirst')}
            <br />
            <span className="hero-title-accent">
              {t('titleSecond')}
              <svg
                viewBox="0 0 620 22"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path d="M4 15C150 2 435 2 613 11M62 20C250 10 431 10 562 16" />
              </svg>
            </span>
          </h1>
          <p className="hero-description">
            {t('description', {brand: site.name})}
          </p>
          <div className="hero-actions">
            <Link className="button" href="/get-started">
              {t('primary')}
              <ArrowUpRight size={17} />
            </Link>
            <a className="button button-secondary" href="#product-demo">
              {t('secondary')}
              <ArrowDown size={16} />
            </a>
          </div>
          <p className="hero-note">{t('heroNote')}</p>
        </div>
        <DemoWorkspace />
      </section>
      <section className="tools-section container" aria-label={t('toolsTitle')}>
        <p>{t('toolsTitle')}</p>
        <div className="tools-list">
          {(
            [
              {icon: FolderOpen, key: 'toolFiles'},
              {icon: Terminal, key: 'toolTerminal'},
              {icon: Globe2, key: 'toolWeb'},
              {icon: Code2, key: 'toolCode'},
              {icon: NotebookPen, key: 'toolNotes'},
            ] as const
          ).map(({icon: Icon, key}) => (
            <span key={key}>
              <Icon size={23} strokeWidth={1.5} />
              {t(key)}
            </span>
          ))}
        </div>
        <span className="fine-print">{t('toolsNote')}</span>
      </section>
      <section className="section-shell features-section">
        <div className="container">
          <div className="section-heading split-heading">
            <div>
              <p className="eyebrow">{t('featuresEyebrow')}</p>
              <h2>{t('featuresTitle')}</h2>
            </div>
            <div>
              <p className="section-description">{t('featuresDescription')}</p>
              <Link href="/features" className="text-link">
                {t('featuresLink')}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <div className="feature-bento">
            <Link
              href="/features/context-hub"
              className="bento-card bento-wide"
            >
              <div className="bento-copy">
                <span className="small-icon">
                  <Layers2 size={22} />
                </span>
                <h3>{t('featureOneTitle')}</h3>
                <p>{t('featureOneBody')}</p>
                <span className="bento-arrow">
                  <ArrowUpRight size={19} />
                </span>
              </div>
              <div className="context-visual" aria-hidden="true">
                <div className="context-line" />
                <div className="floating-file file-one">
                  <FileText size={22} />
                  <span>{t('contextFile')}</span>
                  <span className="file-type">DOC</span>
                </div>
                <div className="floating-file file-two">
                  <NotebookPen size={22} />
                  <span>{t('contextNotes')}</span>
                  <span className="file-type">MD</span>
                </div>
                <div className="context-hub">
                  <BrandMark />
                </div>
                <div className="context-result">
                  <span className="status-dot" />
                  {t('contextConnected')}
                </div>
              </div>
            </Link>
            <Link href="/features/agent-workflows" className="bento-card">
              <div className="bento-copy">
                <span className="small-icon">
                  <Workflow size={22} />
                </span>
                <h3>{t('featureTwoTitle')}</h3>
                <p>{t('featureTwoBody')}</p>
              </div>
              <div className="workflow-visual" aria-hidden="true">
                <span className="visual-caption">{t('workflowLabel')}</span>
                {(
                  ['workflowFirst', 'workflowSecond', 'workflowThird'] as const
                ).map((key, index) => (
                  <div className="workflow-step" key={key}>
                    <span>
                      {index < 2 ? <Check size={13} /> : <ScanEye size={13} />}
                    </span>
                    {t(key)}
                    {index < 2 && <Check size={12} className="workflow-done" />}
                  </div>
                ))}
              </div>
              <span className="bento-arrow">
                <ArrowUpRight size={19} />
              </span>
            </Link>
            <Link href="/features/review-first" className="bento-card">
              <div className="bento-copy">
                <span className="small-icon">
                  <LockKeyhole size={22} />
                </span>
                <h3>{t('featureThreeTitle')}</h3>
                <p>{t('featureThreeBody')}</p>
              </div>
              <div className="review-visual" aria-hidden="true">
                <div className="review-file">
                  <Code2 size={14} />
                  {t('reviewFile')}
                  <span>+12 −4</span>
                </div>
                <div className="code-line">
                  <i>12</i>
                  <span />
                  <span />
                </div>
                <div className="code-line added">
                  <i>13</i>
                  <span />
                  <span />
                </div>
                <div className="code-line added">
                  <i>14</i>
                  <span />
                </div>
                <div className="review-status">
                  <span className="status-dot" />
                  {t('reviewStatus')}
                </div>
              </div>
              <span className="bento-arrow">
                <ArrowUpRight size={19} />
              </span>
            </Link>
          </div>
        </div>
      </section>
      <section className="section-shell principles-section">
        <div className="container">
          <div className="section-heading centered-heading">
            <p className="eyebrow">{t('principlesEyebrow')}</p>
            <h2>{t('principlesTitle')}</h2>
          </div>
          <div className="principles-grid">
            {(
              [
                {
                  icon: MessageSquare,
                  title: 'principleOneTitle',
                  body: 'principleOneBody',
                },
                {
                  icon: ScanEye,
                  title: 'principleTwoTitle',
                  body: 'principleTwoBody',
                },
                {
                  icon: LockKeyhole,
                  title: 'principleThreeTitle',
                  body: 'principleThreeBody',
                },
              ] as const
            ).map(({icon: Icon, title, body}) => (
              <div key={title}>
                <Icon size={26} strokeWidth={1.5} />
                <h3>{t(title)}</h3>
                <p>{t(body)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="section-shell scenarios-section">
        <div className="container">
          <div className="section-heading split-heading">
            <div>
              <p className="eyebrow">{t('scenariosEyebrow')}</p>
              <h2>{t('scenariosTitle')}</h2>
            </div>
            <div>
              <p className="section-description">{t('scenariosDescription')}</p>
              <Link href="/use-cases" className="text-link">
                {t('scenariosLink')}
                <ArrowUpRight size={16} />
              </Link>
            </div>
          </div>
          <div className="scenario-grid">
            {catalog['use-cases'].entries.map((entry) => (
              <ContentCard
                key={entry.slug}
                entry={entry}
                collection="use-cases"
                label={common('readMore')}
              />
            ))}
          </div>
          <Link href="/compare" className="compare-strip">
            <span className="compare-symbol" aria-hidden="true">
              <span />
              <span />
            </span>
            <div>
              <h3>{t('compareTitle')}</h3>
              <p>{t('compareBody')}</p>
            </div>
            <span className="text-link">
              {t('compareLink')}
              <ArrowRight size={17} />
            </span>
          </Link>
        </div>
      </section>
      <section className="section-shell faq-section">
        <div className="container faq-layout">
          <div>
            <p className="eyebrow">{t('faqEyebrow')}</p>
            <h2>{t('faqTitle')}</h2>
          </div>
          <div className="faq-list">
            {(
              ['product', 'customize', 'languages', 'data', 'backend'] as const
            ).map((key) => (
              <details key={key}>
                <summary>
                  {t(`faq.${key}.question`, {brand: site.name})}
                  <ChevronDown size={18} aria-hidden="true" />
                </summary>
                <p>{t(`faq.${key}.answer`, {brand: site.name})}</p>
              </details>
            ))}
          </div>
        </div>
      </section>
      <CtaSection />
    </>
  );
}
