import type {Locale} from '../i18n/routing';

export const emailCopy = {
  en: {
    verification: {
      subject: 'Confirm your email',
      preview: 'Confirm this address to finish setting up your account.',
      heading: 'Confirm your email',
      body: 'Confirm this address to finish setting up your account. The link expires in one hour.',
      action: 'Confirm email',
      ignore: 'If you did not create an account, you can ignore this email.',
    },
    passwordReset: {
      subject: 'Reset your password',
      preview: 'Choose a new password for your account.',
      heading: 'Reset your password',
      body: 'Use the link below to choose a new password. It expires in one hour.',
      action: 'Choose a new password',
      ignore: 'If you did not ask for this, your password has not changed.',
    },
    greeting: 'Hi {name},',
    footer: 'Sent by {site}.',
  },
  zh: {
    verification: {
      subject: '确认你的邮箱',
      preview: '确认这个邮箱地址以完成账号设置。',
      heading: '确认你的邮箱',
      body: '确认这个邮箱地址以完成账号设置。链接一小时内有效。',
      action: '确认邮箱',
      ignore: '如果这不是你注册的账号，可以忽略这封邮件。',
    },
    passwordReset: {
      subject: '重置密码',
      preview: '为你的账号设置新密码。',
      heading: '重置密码',
      body: '通过下面的链接设置新密码，链接一小时内有效。',
      action: '设置新密码',
      ignore: '如果这不是你本人的操作，密码没有被修改。',
    },
    greeting: '你好，{name}：',
    footer: '由 {site} 发送。',
  },
} as const satisfies Record<Locale, unknown>;

export type EmailCopy = (typeof emailCopy)[Locale];
