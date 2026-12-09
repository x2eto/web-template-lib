import {randomUUID} from 'node:crypto';
import {Resend} from 'resend';
import {isPreviewEmailAllowed, readRuntimeEnv} from '../config/runtime';

export interface EmailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  idempotencyKey?: string;
}

export interface EmailSender {
  send(message: EmailMessage): Promise<{id: string}>;
}

export function createEmailSender(): EmailSender {
  const env = readRuntimeEnv();

  if (env.EMAIL_PROVIDER === 'preview') {
    if (!isPreviewEmailAllowed(env)) {
      throw new Error('EMAIL_PROVIDER=preview is not allowed in production');
    }
    return {
      async send(message) {
        console.log(
          `[email:preview] to=${message.to} subject=${message.subject}\n${message.text}`,
        );
        return {id: `preview_${randomUUID()}`};
      },
    };
  }

  if (!env.RESEND_API_KEY || !env.EMAIL_FROM) {
    throw new Error(
      'RESEND_API_KEY and EMAIL_FROM are required when EMAIL_PROVIDER=resend',
    );
  }

  const resend = new Resend(env.RESEND_API_KEY);

  return {
    async send(message) {
      const {data, error} = await resend.emails.send(
        {
          from: env.EMAIL_FROM!,
          to: message.to,
          subject: message.subject,
          html: message.html,
          text: message.text,
          ...(env.EMAIL_REPLY_TO ? {replyTo: env.EMAIL_REPLY_TO} : {}),
        },
        message.idempotencyKey ? {idempotencyKey: message.idempotencyKey} : undefined,
      );

      if (error || !data) {
        throw new Error(error?.message ?? 'Resend returned no message id');
      }

      return {id: data.id};
    },
  };
}
