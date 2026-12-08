'use client';

import {useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  FileText,
  FolderOpen,
  Globe2,
  MessageSquare,
  Plus,
  Sparkles,
  SquarePen,
} from 'lucide-react';
import {BrandMark} from './brand';
import {site} from '@/config/site';

const scenes = ['build', 'research', 'automate'] as const;
type Scene = (typeof scenes)[number];

export function DemoWorkspace() {
  const t = useTranslations('demo');
  const [scene, setScene] = useState<Scene>('build');
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  function moveTab(
    event: React.KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) {
    let next: number;
    if (event.key === 'ArrowRight') next = (index + 1) % scenes.length;
    else if (event.key === 'ArrowLeft')
      next = (index + scenes.length - 1) % scenes.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = scenes.length - 1;
    else return;
    event.preventDefault();
    setScene(scenes[next]);
    tabs.current[next]?.focus();
  }
  return (
    <div className="product-demo" id="product-demo">
      <div className="demo-tabs" role="tablist" aria-label={t('windowTitle')}>
        {scenes.map((item, index) => (
          <button
            type="button"
            key={item}
            ref={(element) => {
              tabs.current[index] = element;
            }}
            id={`demo-tab-${item}`}
            role="tab"
            aria-selected={scene === item}
            aria-controls={`demo-panel-${item}`}
            tabIndex={scene === item ? 0 : -1}
            onClick={() => setScene(item)}
            onKeyDown={(event) => moveTab(event, index)}
          >
            {t(`tabs.${item}`)}
            <ArrowUpRight size={14} aria-hidden="true" />
          </button>
        ))}
      </div>
      <div
        className="demo-window"
        role="tabpanel"
        id={`demo-panel-${scene}`}
        aria-labelledby={`demo-tab-${scene}`}
        tabIndex={0}
      >
        <div className="demo-titlebar">
          <div className="window-dots" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <span>{t('windowTitle')}</span>
          <span className="demo-titlebar-mark">
            <BrandMark />
          </span>
        </div>
        <div className="demo-body">
          <aside className="demo-sidebar" aria-hidden="true">
            <div className="demo-workspace-name">
              <span className="workspace-avatar">{site.name.charAt(0)}</span>
              <span>{t('workspace')}</span>
              <ChevronDown size={12} />
            </div>
            <div className="demo-new-thread">
              <SquarePen size={13} />
              {t('newThread')}
            </div>
            <div className="sidebar-caption">{t('today')}</div>
            <div className="sidebar-thread current">
              <MessageSquare size={12} />
              {t(`scenes.${scene}.thread`)}
            </div>
            <div className="sidebar-thread">
              <MessageSquare size={12} />
              {t('previousThread')}
            </div>
            <div className="sidebar-caption">{t('yesterday')}</div>
            <div className="sidebar-thread">
              <MessageSquare size={12} />
              {t('olderThread')}
            </div>
            <div className="sidebar-connections">
              <div className="sidebar-caption">{t('connections')}</div>
              <div className="sidebar-thread">
                <FolderOpen size={13} />
                {t('files')}
                <span className="connection-dot" />
              </div>
              <div className="sidebar-thread">
                <Globe2 size={13} />
                {t('web')}
                <span className="connection-dot" />
              </div>
            </div>
          </aside>
          <div className="demo-conversation" key={scene}>
            <div className="conversation-breadcrumb">
              <span>{t(`scenes.${scene}.thread`)}</span>
              <span className="conversation-actions" aria-hidden="true">
                ···
              </span>
            </div>
            <div className="conversation-content">
              <div className="demo-greeting">
                <span className="sparkle-box">
                  <Sparkles size={20} />
                </span>
                <h2>{t('greeting')}</h2>
              </div>
              <div className="demo-prompt">{t(`scenes.${scene}.prompt`)}</div>
              <div className="demo-response">
                <div className="response-brand">
                  <BrandMark />
                  <span>{t('responseLabel', {brand: site.name})}</span>
                </div>
                <p>{t(`scenes.${scene}.response`)}</p>
                <div className="demo-plan">
                  {(['stepOne', 'stepTwo', 'stepThree'] as const).map(
                    (step, index) => (
                      <div key={step}>
                        <span
                          className={index < 2 ? 'step-check' : 'step-pending'}
                        >
                          {index < 2 ? <Check size={10} /> : <span />}
                        </span>
                        {t(`scenes.${scene}.${step}`)}
                      </div>
                    ),
                  )}
                </div>
                <div className="demo-review">
                  <span className="status-dot" />
                  {t('review')}
                </div>
              </div>
            </div>
          </div>
          <div className="demo-artifact" aria-label={t('artifact')}>
            <div className="artifact-toolbar">
              <FileText size={13} />
              {t(`scenes.${scene}.artifactTag`)}
              <Plus size={13} />
            </div>
            <div className={`artifact-sheet artifact-${scene}`}>
              <span className="artifact-kicker">
                {site.name.toUpperCase()} / {t('artifact')}
              </span>
              <div className="artifact-orbit" aria-hidden="true">
                <div />
                <div />
                <span>
                  <BrandMark />
                </span>
              </div>
              <h3>{t(`scenes.${scene}.artifactTitle`)}</h3>
              <p>{t(`scenes.${scene}.artifactSubtitle`)}</p>
              <div className="artifact-rule" />
              <div className="artifact-stat">
                <Check size={13} />
                {t(`scenes.${scene}.stat`)}
              </div>
            </div>
          </div>
        </div>
      </div>
      <p className="demo-caption">
        <span className="status-dot" />
        {t('illustrative')}
      </p>
    </div>
  );
}
