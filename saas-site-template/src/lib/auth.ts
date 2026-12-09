import {betterAuth} from 'better-auth';
import {drizzleAdapter} from 'better-auth/adapters/drizzle';
import {getCapabilityStatus, readRuntimeEnv} from '../config/runtime';
import {getDatabase} from '../db/client';
import {authSchema} from '../db/schema';
import {resolveEmailLocale} from '../email/locale';
import {enqueueEmail} from '../email/outbox';

const env = readRuntimeEnv();
const capabilities = getCapabilityStatus();

function resolveSecret() {
  if (env.BETTER_AUTH_SECRET) return env.BETTER_AUTH_SECRET;
  if (env.NODE_ENV === 'production') {
    throw new Error('BETTER_AUTH_SECRET is required in production');
  }
  return 'development-only-secret';
}

let instance: ReturnType<typeof createAuth> | undefined;

function createAuth() {
  return betterAuth({
    secret: resolveSecret(),
    baseURL: env.BETTER_AUTH_URL ?? env.NEXT_PUBLIC_SITE_URL,
    trustedOrigins: [env.NEXT_PUBLIC_SITE_URL],
    database: drizzleAdapter(getDatabase(), {
      provider: 'pg',
      schema: authSchema,
    }),
    emailAndPassword: {
      enabled: true,
      requireEmailVerification: true,
      sendResetPassword: async ({user, url, token}, request) => {
        await enqueueEmail({
          to: user.email,
          template: 'passwordReset',
          payload: {url, name: user.name},
          locale: resolveEmailLocale(request),
          dedupeKey: `password-reset:${user.id}:${token}`,
        });
      },
    },
    emailVerification: {
      sendOnSignUp: true,
      autoSignInAfterVerification: true,
      sendVerificationEmail: async ({user, url, token}, request) => {
        await enqueueEmail({
          to: user.email,
          template: 'verification',
          payload: {url, name: user.name},
          locale: resolveEmailLocale(request),
          dedupeKey: `verification:${user.id}:${token}`,
        });
      },
    },
    socialProviders: {
      ...(capabilities.google.ready
        ? {
            google: {
              clientId: env.GOOGLE_CLIENT_ID!,
              clientSecret: env.GOOGLE_CLIENT_SECRET!,
            },
          }
        : {}),
      ...(capabilities.github.ready
        ? {
            github: {
              clientId: env.GITHUB_CLIENT_ID!,
              clientSecret: env.GITHUB_CLIENT_SECRET!,
            },
          }
        : {}),
    },
  });
}

export function getAuth() {
  if (!instance) instance = createAuth();
  return instance;
}
