import {render} from '@react-email/components';
import type {Locale} from '../i18n/routing';
import {emailCopy} from './copy';
import {PasswordResetEmail, VerificationEmail} from './templates';

export const emailTemplates = ['verification', 'passwordReset'] as const;

export type EmailTemplate = (typeof emailTemplates)[number];

export interface EmailPayload {
  url: string;
  name?: string;
}

export function isEmailTemplate(value: string): value is EmailTemplate {
  return (emailTemplates as readonly string[]).includes(value);
}

export async function renderEmail(
  template: EmailTemplate,
  payload: EmailPayload,
  locale: Locale,
) {
  const element =
    template === 'verification' ? (
      <VerificationEmail locale={locale} url={payload.url} name={payload.name} />
    ) : (
      <PasswordResetEmail locale={locale} url={payload.url} name={payload.name} />
    );

  return {
    subject: emailCopy[locale][template].subject,
    html: await render(element),
    text: await render(element, {plainText: true}),
  };
}
