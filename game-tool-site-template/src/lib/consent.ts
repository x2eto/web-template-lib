export type OptionalService = 'analytics' | 'advertising';

export type ConsentChoices = Record<OptionalService, boolean>;

export const optionalServices: readonly OptionalService[] = ['analytics', 'advertising'];

export const consentStorageKey = 'consent-v1';

export function emptyChoices(): ConsentChoices {
  return { analytics: false, advertising: false };
}

export function parseConsent(raw: string | null | undefined): ConsentChoices | null {
  if (!raw) return null;
  try {
    const value = JSON.parse(raw) as unknown;
    if (typeof value !== 'object' || value === null) return null;
    const choices = emptyChoices();
    for (const service of optionalServices) {
      if (typeof (value as Record<string, unknown>)[service] !== 'boolean') return null;
      choices[service] = (value as Record<string, unknown>)[service] as boolean;
    }
    return choices;
  } catch {
    return null;
  }
}

export function serializeConsent(choices: ConsentChoices): string {
  return JSON.stringify(choices);
}

// 只有运营者配置了对应服务时，才向访客询问该服务
export function activeServices(config: {
  analyticsId?: string | null;
  adsEnabled?: boolean | null;
  adsenseId?: string | null;
}): OptionalService[] {
  const services: OptionalService[] = [];
  if (config.analyticsId) services.push('analytics');
  if (config.adsEnabled && config.adsenseId) services.push('advertising');
  return services;
}

export function isAllowed(choices: ConsentChoices | null, service: OptionalService): boolean {
  return choices?.[service] === true;
}

export const analyticsCookiePattern = /^_ga(?:_.+)?$/;
