import {getCapabilityStatus, readRuntimeEnv} from './runtime';

export interface Diagnostic {
  level: 'error' | 'warning';
  message: string;
}

export interface Diagnostics {
  capabilities: ReturnType<typeof getCapabilityStatus>;
  problems: Diagnostic[];
}

export function diagnose(
  source: Record<string, string | undefined> = process.env,
): Diagnostics {
  const env = readRuntimeEnv(source);
  const capabilities = getCapabilityStatus(source);
  const problems: Diagnostic[] = [];

  for (const [name, capability] of Object.entries(capabilities)) {
    if (capability.enabled && !capability.ready) {
      problems.push({
        level: 'error',
        message: `${name} is enabled but incomplete, missing ${capability.missing.join(', ')}`,
      });
    }
  }

  if (env.NODE_ENV !== 'production') {
    return {capabilities, problems};
  }

  if (env.EMAIL_PROVIDER === 'preview') {
    problems.push({
      level: 'error',
      message: 'EMAIL_PROVIDER=preview only logs mail and is refused in production',
    });
  }
  if (env.PAYMENT_PROVIDER === 'stripe' && env.STRIPE_SECRET_KEY?.startsWith('sk_test_')) {
    problems.push({
      level: 'error',
      message: 'STRIPE_SECRET_KEY is a test key in production',
    });
  }
  if (env.PAYMENT_PROVIDER === 'paddle' && env.PADDLE_ENVIRONMENT === 'sandbox') {
    problems.push({
      level: 'error',
      message: 'PADDLE_ENVIRONMENT=sandbox in production',
    });
  }
  if (env.DATABASE_DRIVER === 'pglite') {
    problems.push({
      level: 'warning',
      message:
        'DATABASE_DRIVER=pglite allows one process per data directory and drains queues in-process; use postgres when more than one instance runs',
    });
  }
  if (env.STORAGE_DRIVER === 'local') {
    problems.push({
      level: 'warning',
      message:
        'STORAGE_DRIVER=local writes to the instance disk; use s3 when more than one instance serves uploads',
    });
  }

  return {capabilities, problems};
}
