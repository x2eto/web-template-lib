export const maxAttempts = 5;
export const lockTimeoutMs = 5 * 60 * 1000;

export function backoffMs(attempts: number) {
  return Math.min(60_000 * 2 ** (attempts - 1), 60 * 60 * 1000);
}
