import { MAX_ATTEMPTS } from '../../lib/rng.ts';
import type { InputError } from '../../lib/rng.ts';

/** 计算器初始输入（组件没有其他默认值来源） */
export const DEFAULTS = {
  attempts: 1000,
  /** 留空表示不估时间 */
  attemptsPerHour: ''
} as const;

const maxAttemptsLabel = MAX_ATTEMPTS.toLocaleString('en-US');

export const COPY = {
  presetLabel: 'Drop preset',
  presetHint: 'Original sample drops. Pick Custom to enter any chance.',
  presetOption: (name: string, percent: string) => `${name} — ${percent}`,
  customOption: 'Custom chance',

  probabilityLabel: 'Chance per attempt (%)',
  probabilityHint: 'Any value from 0 to 100. Editing it switches the preset to Custom.',

  attemptsLabel: 'Attempts',
  attemptsHint: `Whole number from 0 to ${maxAttemptsLabel}.`,

  rateLabel: 'Attempts per hour',
  rateHint: 'Optional. Leave blank or 0 to skip time estimates.',

  errors: {
    probability: {
      empty: 'Enter a chance between 0 and 100.',
      notANumber: 'Chance must be a number.',
      notAnInteger: 'Chance must be a number.',
      outOfRange: 'Chance must be between 0 and 100.'
    } satisfies Record<InputError, string>,
    attempts: {
      empty: 'Enter a number of attempts.',
      notANumber: 'Attempts must be a number.',
      notAnInteger: 'Attempts must be a whole number.',
      outOfRange: `Attempts must be between 0 and ${maxAttemptsLabel}.`
    } satisfies Record<InputError, string>,
    rate: {
      empty: 'Leave this blank or enter 0 to skip time estimates.',
      notANumber: 'Attempts per hour must be a number.',
      notAnInteger: 'Attempts per hour must be a number.',
      outOfRange: 'Attempts per hour cannot be negative.'
    } satisfies Record<InputError, string>
  },

  results: {
    eyebrow: 'Chance of at least one success',
    sub: (attempts: string, percent: string, expected: string) =>
      `Attempts: ${attempts} · Chance per attempt: ${percent} · Expected attempts: ${expected}`,
    subUnreachable: (attempts: string) =>
      `Attempts: ${attempts} · Chance per attempt: 0% · No success is possible`,
    columns: { confidence: 'Confidence', attempts: 'Attempts', time: 'Time' },
    unreachable: 'Not reachable',
    numericLimit: 'Beyond numeric range',
    noTime: '—'
  },

  curve: {
    title: 'Chance by number of attempts',
    sub: (percent: string) => `Per attempt: ${percent}`,
    caption: 'The horizontal axis is attempts, not time. Points mark where each confidence is reached.',
    labels: {
      aria: 'Chance of at least one success by number of attempts',
      start: '0',
      end: (maxAttempts: string) => `${maxAttempts} attempts`
    }
  },

  more: {
    summary: 'How this is calculated',
    paragraphs: [
      'Each attempt is treated as independent, with the same fixed chance p. The chance of at least one success in n attempts is 1 − (1 − p)^n, evaluated with log1p and expm1 so very small chances stay accurate.',
      'A confidence milestone solves n = ln(1 − confidence) / ln(1 − p) and rounds up to a whole attempt. It is the chance of at least one success by that point, not a guarantee.',
      'At 0% no milestone can be reached; at 100% a single attempt succeeds. Time is only estimated when you enter a positive number of attempts per hour.'
    ]
  },

  foot: 'Original sample data with illustrative odds. A confidence milestone is a probability, not a guarantee.'
};
