import {
  Body,
  Button,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';
import type {ReactNode} from 'react';
import {site} from '../config/site';
import type {Locale} from '../i18n/routing';
import {emailCopy, type EmailCopy} from './copy';

export interface EmailTemplateProps {
  locale: Locale;
  url: string;
  name?: string;
}

const body = {
  backgroundColor: '#e9edf2',
  color: '#10151b',
  fontFamily:
    'ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
};

const container = {
  margin: '0 auto',
  maxWidth: '480px',
  padding: '32px 24px',
};

const panel = {
  backgroundColor: '#ffffff',
  border: '1px solid #cdd6df',
  borderRadius: '14px',
  padding: '28px 24px',
};

const heading = {
  fontSize: '20px',
  fontWeight: 600,
  margin: '0 0 12px',
};

const paragraph = {
  color: '#586472',
  fontSize: '15px',
  lineHeight: '24px',
  margin: '0 0 20px',
};

const button = {
  backgroundColor: '#10151b',
  borderRadius: '9999px',
  color: '#ffffff',
  display: 'inline-block',
  fontSize: '15px',
  padding: '12px 22px',
  textDecoration: 'none',
};

const footnote = {
  color: '#586472',
  fontSize: '13px',
  lineHeight: '20px',
  margin: '20px 0 0',
};

function EmailLayout({
  copy,
  locale,
  name,
  preview,
  heading: title,
  body: text,
  action,
  url,
  ignore,
  children,
}: {
  copy: EmailCopy;
  locale: Locale;
  name?: string;
  preview: string;
  heading: string;
  body: string;
  action: string;
  url: string;
  ignore: string;
  children?: ReactNode;
}) {
  return (
    <Html lang={locale === 'zh' ? 'zh-CN' : 'en'}>
      <Head />
      <Preview>{preview}</Preview>
      <Body style={body}>
        <Container style={container}>
          <Section style={panel}>
            <Heading style={heading}>{title}</Heading>
            <Text style={paragraph}>
              {name ? `${copy.greeting.replace('{name}', name)} ` : ''}
              {text}
            </Text>
            <Button href={url} style={button}>
              {action}
            </Button>
            <Text style={footnote}>{ignore}</Text>
            {children}
          </Section>
          <Hr style={{borderColor: '#cdd6df', margin: '24px 0 12px'}} />
          <Text style={{...footnote, margin: 0}}>
            {copy.footer.replace('{site}', site.name)}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

export function VerificationEmail({locale, url, name}: EmailTemplateProps) {
  const copy = emailCopy[locale].verification;
  return (
    <EmailLayout
      copy={emailCopy[locale]}
      locale={locale}
      name={name}
      preview={copy.preview}
      heading={copy.heading}
      body={copy.body}
      action={copy.action}
      url={url}
      ignore={copy.ignore}
    />
  );
}

export function PasswordResetEmail({locale, url, name}: EmailTemplateProps) {
  const copy = emailCopy[locale].passwordReset;
  return (
    <EmailLayout
      copy={emailCopy[locale]}
      locale={locale}
      name={name}
      preview={copy.preview}
      heading={copy.heading}
      body={copy.body}
      action={copy.action}
      url={url}
      ignore={copy.ignore}
    />
  );
}
