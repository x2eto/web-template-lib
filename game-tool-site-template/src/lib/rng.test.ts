import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MAX_ATTEMPTS,
  MILESTONE_CONFIDENCES,
  attemptsForConfidence,
  calculate,
  chanceAtLeastOne,
  compact,
  formatCount,
  formatPercent,
  formatResultChance,
  humanHours,
  parseAttempts,
  parseAttemptsPerHour,
  parseProbabilityPercent,
  percentInputValue
} from './rng.ts';
import { buildCurve } from './curve.ts';
import { DROP_SAMPLES, PROBABILITY_PRESETS } from '../modules/probability/data.ts';

const close = (actual: number, expected: number, tolerance = 1e-12) =>
  assert.ok(Math.abs(actual - expected) <= tolerance * Math.max(1, Math.abs(expected)), `${actual} ≉ ${expected}`);

test('basic calculation: chance, expectation and milestones follow independent trials', () => {
  const r = calculate({ probability: 0.01, attempts: 100 });
  close(r.chanceAtLeastOne, 1 - Math.pow(0.99, 100));
  assert.equal(r.expectedAttempts, 100);
  assert.deepEqual(
    r.milestones.map((m) => m.confidence),
    [...MILESTONE_CONFIDENCES]
  );
  assert.deepEqual(
    r.milestones.map((m) => m.attempts),
    [69, 138, 230, 459]
  );
});

test('probabilities above 50% are not capped', () => {
  const r = calculate({ probability: 0.8, attempts: 2 });
  assert.equal(r.probability, 0.8);
  close(r.chanceAtLeastOne, 0.96);
  assert.deepEqual(
    r.milestones.map((m) => m.attempts),
    [1, 1, 2, 3]
  );
  assert.equal(calculate({ probability: 0.9, attempts: 1 }).chanceAtLeastOne, 0.9);
  assert.equal(calculate({ probability: 1, attempts: 3 }).chanceAtLeastOne, 1);
});

test('a zero probability never succeeds and yields no NaN or Infinity', () => {
  const r = calculate({ probability: 0, attempts: 500, attemptsPerHour: 60 });
  assert.equal(r.chanceAtLeastOne, 0);
  assert.equal(r.expectedAttempts, null);
  for (const milestone of r.milestones) {
    assert.equal(milestone.attempts, null);
    assert.equal(milestone.hours, null);
  }
});

test('a certain probability succeeds once, and zero attempts stay at zero', () => {
  const r = calculate({ probability: 1, attempts: 10, attemptsPerHour: 4 });
  assert.equal(r.chanceAtLeastOne, 1);
  assert.equal(r.expectedAttempts, 1);
  for (const milestone of r.milestones) {
    assert.equal(milestone.attempts, 1);
    assert.equal(milestone.hours, 0.25);
  }
  assert.equal(calculate({ probability: 1, attempts: 0 }).chanceAtLeastOne, 0);
  assert.equal(calculate({ probability: 0.3, attempts: 0 }).chanceAtLeastOne, 0);
});

test('very small probabilities stay accurate through log1p and expm1', () => {
  close(chanceAtLeastOne(1e-12, 1), 1e-12, 1e-9);
  assert.ok(chanceAtLeastOne(1e-15, 1) > 0);
  const r = calculate({ probability: 1e-9, attempts: 1000 });
  close(r.chanceAtLeastOne, 1e-6, 1e-6);
  const needed = attemptsForConfidence(1e-12, 0.99);
  assert.ok(needed !== null && Number.isFinite(needed) && needed > 4e12);
});

test('overflowing expectations and time estimates never expose Infinity', () => {
  const tiny = calculate({ probability: Number.MIN_VALUE, attempts: 100 });
  assert.ok(tiny.chanceAtLeastOne > 0);
  assert.equal(tiny.expectedAttempts, null);
  assert.ok(tiny.milestones.every((milestone) => milestone.attempts === null));
  const slow = calculate({ probability: 0.01, attempts: 100, attemptsPerHour: Number.MIN_VALUE });
  assert.ok(slow.milestones.every((milestone) => milestone.hours === null));
});

test('result formatting distinguishes near certainty and fractional expectations', () => {
  assert.equal(formatResultChance(calculate({ probability: 0.62, attempts: 1000 })), '>99.99%');
  assert.equal(formatResultChance(calculate({ probability: 1, attempts: 1 })), '100%');
  assert.equal(formatResultChance(calculate({ probability: 1, attempts: 0 })), '0%');
  assert.equal(formatResultChance(calculate({ probability: 0.8, attempts: 2 })), '96%');
  assert.equal(formatCount(1 / 0.62, 2), '1.61');
});

test('time estimates are only produced for a positive pace', () => {
  const without = calculate({ probability: 0.01, attempts: 100 });
  const zero = calculate({ probability: 0.01, attempts: 100, attemptsPerHour: 0 });
  const paced = calculate({ probability: 0.01, attempts: 100, attemptsPerHour: 60 });
  for (const milestone of [...without.milestones, ...zero.milestones]) {
    assert.equal(milestone.hours, null);
  }
  for (const milestone of paced.milestones) {
    assert.ok(milestone.attempts !== null);
    close(milestone.hours as number, (milestone.attempts as number) / 60);
  }
});

test('calculate rejects arguments outside its contract', () => {
  assert.throws(() => calculate({ probability: -0.1, attempts: 10 }), RangeError);
  assert.throws(() => calculate({ probability: 1.5, attempts: 10 }), RangeError);
  assert.throws(() => calculate({ probability: Number.NaN, attempts: 10 }), RangeError);
  assert.throws(() => calculate({ probability: 0.1, attempts: -1 }), RangeError);
  assert.throws(() => calculate({ probability: 0.1, attempts: 1.5 }), RangeError);
  assert.throws(() => calculate({ probability: 0.1, attempts: MAX_ATTEMPTS + 1 }), RangeError);
  assert.throws(() => calculate({ probability: 0.1, attempts: Number.NaN }), RangeError);
  assert.throws(() => calculate({ probability: 0.1, attempts: 10, attemptsPerHour: -1 }), RangeError);
  assert.throws(() => calculate({ probability: 0.1, attempts: 10, attemptsPerHour: Number.POSITIVE_INFINITY }), RangeError);
  assert.throws(() => chanceAtLeastOne(2, 1), RangeError);
  assert.throws(() => chanceAtLeastOne(0.1, -1), RangeError);
  assert.throws(() => attemptsForConfidence(0.1, 1), RangeError);
  assert.doesNotThrow(() => calculate({ probability: 0.1, attempts: MAX_ATTEMPTS }));
});

test('input parsing reports explicit errors instead of coercing blanks to zero', () => {
  assert.deepEqual(parseProbabilityPercent(''), { ok: false, error: 'empty' });
  assert.deepEqual(parseProbabilityPercent('   '), { ok: false, error: 'empty' });
  assert.deepEqual(parseProbabilityPercent('abc'), { ok: false, error: 'notANumber' });
  assert.deepEqual(parseProbabilityPercent('-1'), { ok: false, error: 'outOfRange' });
  assert.deepEqual(parseProbabilityPercent('100.5'), { ok: false, error: 'outOfRange' });
  assert.deepEqual(parseProbabilityPercent('0'), { ok: true, value: 0 });
  assert.deepEqual(parseProbabilityPercent('100'), { ok: true, value: 100 });
  assert.deepEqual(parseProbabilityPercent('0.02'), { ok: true, value: 0.02 });

  assert.deepEqual(parseAttempts(''), { ok: false, error: 'empty' });
  assert.deepEqual(parseAttempts('12.5'), { ok: false, error: 'notAnInteger' });
  assert.deepEqual(parseAttempts('-3'), { ok: false, error: 'outOfRange' });
  assert.deepEqual(parseAttempts(String(MAX_ATTEMPTS + 1)), { ok: false, error: 'outOfRange' });
  assert.deepEqual(parseAttempts('0'), { ok: true, value: 0 });
  assert.deepEqual(parseAttempts(String(MAX_ATTEMPTS)), { ok: true, value: MAX_ATTEMPTS });

  assert.deepEqual(parseAttemptsPerHour(''), { ok: true, value: 0 });
  assert.deepEqual(parseAttemptsPerHour('0'), { ok: true, value: 0 });
  assert.deepEqual(parseAttemptsPerHour('120'), { ok: true, value: 120 });
  assert.deepEqual(parseAttemptsPerHour('-1'), { ok: false, error: 'outOfRange' });
  assert.deepEqual(parseAttemptsPerHour('fast'), { ok: false, error: 'notANumber' });
});

test('number formatting stays readable at the extremes', () => {
  assert.equal(compact(0), '—');
  assert.equal(compact(Number.NaN), '—');
  assert.equal(compact(999), '999');
  assert.equal(compact(1500), '1.5K');
  assert.equal(compact(25_000), '25K');
  assert.equal(compact(1_234_567), '1.23M');
  assert.equal(compact(2_000_000_000), '2.00B');
  assert.equal(compact(3_500_000_000_000), '3.50T');
  assert.equal(formatCount(4605), '4,605');
  assert.equal(formatCount(999_999), '999,999');
  assert.equal(formatCount(1_234_567), '1.23M');
  assert.equal(formatCount(Number.POSITIVE_INFINITY), '—');

  assert.equal(formatPercent(0), '0%');
  assert.equal(formatPercent(1), '100%');
  assert.equal(formatPercent(0.5), '50%');
  assert.equal(formatPercent(0.12345), '12.35%');
  assert.equal(formatPercent(0.999999), '99.99%');
  assert.equal(formatPercent(0.000123), '0.0123%');
  assert.equal(formatPercent(1e-12), '1e-10%');

  assert.equal(humanHours(0), '—');
  assert.equal(humanHours(0.5), '30 minutes');
  assert.equal(humanHours(2), '2.0 hours');
  assert.equal(humanHours(30), '1 days, 6.0 hours');
  assert.equal(humanHours(60 * 24), '2.0 months');
  assert.equal(humanHours(24 * 365 * 2), '2.0 years');
  assert.equal(humanHours(Number.POSITIVE_INFINITY), '—');

  assert.equal(percentInputValue(0.0002), '0.02');
  assert.equal(percentInputValue(0.62), '62');
  assert.equal(percentInputValue(0.0015), '0.15');
});

const labels = {
  aria: 'Chance by attempts',
  start: '0',
  end: (attempts: string) => `${attempts} attempts`
};

test('the curve plots attempts and stays readable at the boundaries', () => {
  const middle = buildCurve(0.01, labels, 100);
  assert.match(middle, /^<svg /);
  assert.ok(middle.includes('class="curve-point"'));
  assert.ok(!/NaN|Infinity/.test(middle));
  // 横轴终点取 99% 里程碑再放宽 6%
  assert.ok(middle.includes('487 attempts'));

  for (const probability of [0, 1, 1e-12]) {
    const svg = buildCurve(probability, labels, 100);
    assert.ok(!/NaN|Infinity/.test(svg), `probability ${probability}`);
    assert.ok(svg.includes('class="curve-grid"'));
    assert.ok(svg.includes('50%'));
    assert.equal(svg.includes('class="curve-point"'), probability > 0 && probability < 1);
  }
});

test('curve milestones follow rounded attempts and certainty steps at one attempt', () => {
  assert.match(buildCurve(0.62, labels, 100), /class="curve-point" cx="[^"]+" cy="69\.8"/);
  assert.ok(buildCurve(1, labels, 100).includes('M38 164 L334 164 L334 12 L630 12'));
  for (const probability of [Number.MIN_VALUE, 2.6e-308]) {
    assert.ok(!/NaN|Infinity/.test(buildCurve(probability, labels, 100)));
  }
});

test('curve labels are escaped before they reach the SVG', () => {
  const svg = buildCurve(0.01, { ...labels, aria: 'A & B <script>' }, 100);
  assert.ok(svg.includes('A &amp; B &lt;script&gt;'));
  assert.ok(!svg.includes('<script>'));
});

test('drop samples and presets satisfy the module data contract', () => {
  assert.ok(DROP_SAMPLES.length >= 5);
  assert.equal(new Set(DROP_SAMPLES.map((sample) => sample.id)).size, DROP_SAMPLES.length);
  for (const sample of DROP_SAMPLES) {
    assert.match(sample.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    assert.ok(sample.name.length > 0);
    assert.ok(sample.encounter.length > 0);
    assert.ok(sample.description.length > 0);
    assert.ok(['Common', 'Rare', 'Epic', 'Legendary'].includes(sample.tier));
    assert.ok(Number.isFinite(sample.probability) && sample.probability > 0 && sample.probability <= 1);
  }
  assert.deepEqual(
    PROBABILITY_PRESETS,
    DROP_SAMPLES.map(({ id, name, probability }) => ({ id, name, probability }))
  );
  assert.ok(PROBABILITY_PRESETS.some((preset) => preset.probability > 0.5));
});
