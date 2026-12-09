import {z} from 'zod';
import {offers, type PaymentProvider} from './offers';

const blankToUndefined = <T extends z.ZodType>(schema: T) =>
  z.preprocess((value) => (value === '' ? undefined : value), schema);

const optionalString = blankToUndefined(z.string().optional());
const optionalUrl = blankToUndefined(z.url().optional());

const runtimeSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  NEXT_PUBLIC_SITE_URL: z.url().default('http://localhost:3000'),
  DATABASE_DRIVER: z.enum(['pglite', 'postgres']).default('pglite'),
  PGLITE_DATA_DIR: z.string().min(1).default('.data/pglite'),
  DATABASE_URL: optionalString,
  BETTER_AUTH_SECRET: optionalString,
  BETTER_AUTH_URL: optionalUrl,
  GOOGLE_CLIENT_ID: optionalString,
  GOOGLE_CLIENT_SECRET: optionalString,
  GITHUB_CLIENT_ID: optionalString,
  GITHUB_CLIENT_SECRET: optionalString,
  EMAIL_PROVIDER: z.enum(['preview', 'resend']).default('preview'),
  RESEND_API_KEY: optionalString,
  EMAIL_FROM: optionalString,
  EMAIL_REPLY_TO: optionalString,
  RESEND_WEBHOOK_SECRET: optionalString,
  PAYMENT_PROVIDER: z.enum(['none', 'stripe', 'paddle']).default('none'),
  STRIPE_SECRET_KEY: optionalString,
  STRIPE_WEBHOOK_SECRET: optionalString,
  PADDLE_API_KEY: optionalString,
  PADDLE_WEBHOOK_SECRET: optionalString,
  PADDLE_ENVIRONMENT: z.enum(['sandbox', 'production']).default('sandbox'),
  STORAGE_DRIVER: z.enum(['local', 's3']).default('local'),
  LOCAL_STORAGE_DIR: z.string().min(1).default('.storage'),
  S3_ENDPOINT: optionalString,
  S3_REGION: optionalString,
  S3_BUCKET: optionalString,
  S3_ACCESS_KEY_ID: optionalString,
  S3_SECRET_ACCESS_KEY: optionalString,
  S3_FORCE_PATH_STYLE: z
    .enum(['true', 'false'])
    .default('true')
    .transform((value) => value === 'true'),
  S3_PUBLIC_URL: optionalUrl,
});

export type RuntimeEnv = z.infer<typeof runtimeSchema>;

export interface CapabilityStatus {
  enabled: boolean;
  ready: boolean;
  missing: string[];
}

export type Capabilities = ReturnType<typeof getCapabilityStatus>;

export function readRuntimeEnv(
  source: Record<string, string | undefined> = process.env,
): RuntimeEnv {
  return runtimeSchema.parse(source);
}

function status(
  source: Record<string, string | undefined>,
  enabled: boolean,
  required: string[],
): CapabilityStatus {
  const missing = enabled ? required.filter((name) => !source[name]) : [];
  return {enabled, ready: enabled && missing.length === 0, missing};
}

function paymentRequirements(provider: RuntimeEnv['PAYMENT_PROVIDER']) {
  if (provider === 'none') return [];
  const credentials =
    provider === 'stripe'
      ? ['STRIPE_SECRET_KEY', 'STRIPE_WEBHOOK_SECRET']
      : ['PADDLE_API_KEY', 'PADDLE_WEBHOOK_SECRET'];
  const priceKeys = offers.map(
    (offer) => offer.providerPrices[provider as PaymentProvider],
  );
  return [...credentials, ...priceKeys];
}

export function getCapabilityStatus(
  source: Record<string, string | undefined> = process.env,
) {
  const env = readRuntimeEnv(source);
  const isProduction = env.NODE_ENV === 'production';

  return {
    database: status(
      source,
      true,
      env.DATABASE_DRIVER === 'postgres' ? ['DATABASE_URL'] : [],
    ),
    auth: status(source, true, isProduction ? ['BETTER_AUTH_SECRET'] : []),
    email: status(
      source,
      env.EMAIL_PROVIDER === 'resend',
      env.EMAIL_PROVIDER === 'resend' ? ['RESEND_API_KEY', 'EMAIL_FROM'] : [],
    ),
    payment: status(
      source,
      env.PAYMENT_PROVIDER !== 'none',
      paymentRequirements(env.PAYMENT_PROVIDER),
    ),
    storage: status(
      source,
      true,
      env.STORAGE_DRIVER === 's3'
        ? [
            'S3_ENDPOINT',
            'S3_REGION',
            'S3_BUCKET',
            'S3_ACCESS_KEY_ID',
            'S3_SECRET_ACCESS_KEY',
          ]
        : [],
    ),
    google: status(
      source,
      Boolean(source.GOOGLE_CLIENT_ID || source.GOOGLE_CLIENT_SECRET),
      ['GOOGLE_CLIENT_ID', 'GOOGLE_CLIENT_SECRET'],
    ),
    github: status(
      source,
      Boolean(source.GITHUB_CLIENT_ID || source.GITHUB_CLIENT_SECRET),
      ['GITHUB_CLIENT_ID', 'GITHUB_CLIENT_SECRET'],
    ),
  } as const;
}

export function isPreviewEmailAllowed(env: RuntimeEnv) {
  return env.NODE_ENV !== 'production';
}
