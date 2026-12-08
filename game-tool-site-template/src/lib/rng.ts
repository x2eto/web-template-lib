/** 尝试次数上限（界面与纯函数共用同一上限） */
export const MAX_ATTEMPTS = 1_000_000;

/** 里程碑置信度 */
export const MILESTONE_CONFIDENCES = [0.5, 0.75, 0.9, 0.99] as const;

export interface CalcInput {
  /** 单次尝试成功概率，0~1 */
  probability: number;
  /** 计划尝试次数 */
  attempts: number;
  /** 每小时尝试次数；省略或 0 表示不估时间 */
  attemptsPerHour?: number;
}

export interface Milestone {
  confidence: number;
  /** 达到该置信度所需尝试数；p = 0 时不可达，返回 null */
  attempts: number | null;
  /** 估算小时数；未提供速度或不可达时为 null */
  hours: number | null;
}

export interface CalcResult {
  probability: number;
  attempts: number;
  /** 至少成功一次的概率，0~1 */
  chanceAtLeastOne: number;
  /** 期望尝试次数 = 1 / p；p = 0 时为 null */
  expectedAttempts: number | null;
  milestones: Milestone[];
}

export type InputError = 'empty' | 'notANumber' | 'outOfRange' | 'notAnInteger';
export type ParseResult = { ok: true; value: number } | { ok: false; error: InputError };

const fail = (error: InputError): ParseResult => ({ ok: false, error });

/** 概率百分数输入（0~100）→ 校验结果，值为百分数本身 */
export function parseProbabilityPercent(raw: string): ParseResult {
  const text = raw.trim();
  if (text === '') return fail('empty');
  const value = Number(text);
  if (!Number.isFinite(value)) return fail('notANumber');
  if (value < 0 || value > 100) return fail('outOfRange');
  return { ok: true, value };
}

/** 尝试次数输入 → 0~MAX_ATTEMPTS 的整数 */
export function parseAttempts(raw: string): ParseResult {
  const text = raw.trim();
  if (text === '') return fail('empty');
  const value = Number(text);
  if (!Number.isFinite(value)) return fail('notANumber');
  if (!Number.isInteger(value)) return fail('notAnInteger');
  if (value < 0 || value > MAX_ATTEMPTS) return fail('outOfRange');
  return { ok: true, value };
}

/** 每小时尝试次数输入 → 空串或 0 表示不估时间 */
export function parseAttemptsPerHour(raw: string): ParseResult {
  const text = raw.trim();
  if (text === '') return { ok: true, value: 0 };
  const value = Number(text);
  if (!Number.isFinite(value)) return fail('notANumber');
  if (value < 0) return fail('outOfRange');
  return { ok: true, value };
}

function assertProbability(probability: number): void {
  if (!Number.isFinite(probability) || probability < 0 || probability > 1) {
    throw new RangeError(`probability must be a finite number in [0, 1], received ${probability}`);
  }
}

/** n 次尝试中至少成功一次的概率；n 允许为非整数（曲线取样用） */
export function chanceAtLeastOne(probability: number, attempts: number): number {
  assertProbability(probability);
  if (!Number.isFinite(attempts) || attempts < 0) {
    throw new RangeError(`attempts must be a finite number ≥ 0, received ${attempts}`);
  }
  if (attempts === 0 || probability === 0) return 0;
  if (probability === 1) return 1;
  // log1p/expm1 避免极小概率在 1 - (1 - p)^n 中被舍入为零。
  const chance = -Math.expm1(attempts * Math.log1p(-probability));
  return Math.min(1, Math.max(0, chance));
}

/** 达到置信度 confidence 所需的尝试数；p = 0 不可达，返回 null */
export function attemptsForConfidence(probability: number, confidence: number): number | null {
  assertProbability(probability);
  if (!Number.isFinite(confidence) || confidence <= 0 || confidence >= 1) {
    throw new RangeError(`confidence must be a finite number in (0, 1), received ${confidence}`);
  }
  if (probability === 0) return null;
  if (probability === 1) return 1;
  const attempts = Math.ceil(Math.log1p(-confidence) / Math.log1p(-probability));
  // p 小到连 double 都表示不出所需次数时视为不可达，避免把 Infinity 传给界面
  if (!Number.isFinite(attempts)) return null;
  return Math.max(1, attempts);
}

/** 主计算函数 */
export function calculate(input: CalcInput): CalcResult {
  const { probability, attempts } = input;
  assertProbability(probability);
  if (!Number.isSafeInteger(attempts) || attempts < 0 || attempts > MAX_ATTEMPTS) {
    throw new RangeError(`attempts must be an integer in [0, ${MAX_ATTEMPTS}], received ${attempts}`);
  }
  const rate = input.attemptsPerHour ?? 0;
  if (!Number.isFinite(rate) || rate < 0) {
    throw new RangeError(`attemptsPerHour must be a finite number ≥ 0, received ${rate}`);
  }

  const milestones = MILESTONE_CONFIDENCES.map((confidence) => {
    const needed = attemptsForConfidence(probability, confidence);
    const hours = needed !== null && rate > 0 ? needed / rate : null;
    return {
      confidence,
      attempts: needed,
      hours: hours !== null && Number.isFinite(hours) ? hours : null
    };
  });
  const expected = 1 / probability;

  return {
    probability,
    attempts,
    chanceAtLeastOne: chanceAtLeastOne(probability, attempts),
    expectedAttempts: Number.isFinite(expected) ? expected : null,
    milestones
  };
}

/** 把大数字压成 1.23K / 4.56M / 7.89B / 1.23T */
export function compact(n: number): string {
  if (!Number.isFinite(n) || n <= 0) return '—';
  if (n < 1000) return String(Math.round(n));
  if (n < 1_000_000) return `${(n / 1000).toFixed(n < 10_000 ? 1 : 0)}K`;
  if (n < 1_000_000_000) return `${(n / 1_000_000).toFixed(2)}M`;
  if (n < 1_000_000_000_000) return `${(n / 1_000_000_000).toFixed(2)}B`;
  if (n < 1e15) return `${(n / 1_000_000_000_000).toFixed(2)}T`;
  return n.toExponential(2).replace('+', '');
}

/** 次数展示：百万以内给精确整数，超过后压缩 */
export function formatCount(n: number, maximumFractionDigits = 0): string {
  if (!Number.isFinite(n)) return '—';
  if (Math.abs(n) < 1_000_000) return n.toLocaleString('en-US', { maximumFractionDigits });
  return compact(n);
}

const trimZeros = (text: string): string => (text.includes('.') ? text.replace(/\.?0+$/, '') : text);

/** 概率展示为百分数；只有真的等于 1 才显示 100%，极小值用科学计数法 */
export function formatPercent(probability: number): string {
  if (!Number.isFinite(probability) || probability <= 0) return '0%';
  if (probability >= 1) return '100%';
  const percent = probability * 100;
  if (percent >= 1) {
    const rounded = percent.toFixed(2);
    return `${Number(rounded) >= 100 ? '99.99' : trimZeros(rounded)}%`;
  }
  if (percent >= 0.01) return `${trimZeros(percent.toFixed(4))}%`;
  return `${Number(percent.toPrecision(3))}%`;
}

export function formatResultChance(result: CalcResult): string {
  return result.chanceAtLeastOne > 0.9999 && result.probability < 1
    ? '>99.99%'
    : formatPercent(result.chanceAtLeastOne);
}

/** 概率 → 输入框里的百分数文本（去掉浮点尾巴） */
export function percentInputValue(probability: number): string {
  if (!Number.isFinite(probability)) return '';
  return String(Number((probability * 100).toPrecision(12)));
}

/** 小时数压成人性化时长 */
export function humanHours(hours: number): string {
  if (!Number.isFinite(hours) || hours <= 0) return '—';
  const minutes = hours * 60;
  if (minutes < 1) return 'under 1 minute';
  if (hours < 1) return `${Math.round(minutes)} minutes`;
  if (hours < 24) return `${hours.toFixed(1)} hours`;
  const days = hours / 24;
  if (days < 30) {
    const whole = Math.floor(days);
    return `${whole} days, ${(hours - whole * 24).toFixed(1)} hours`;
  }
  const months = days / 30;
  if (months < 12) return `${months.toFixed(1)} months`;
  const years = days / 365;
  return `${years >= 1000 ? compact(years) : years.toFixed(1)} years`;
}
