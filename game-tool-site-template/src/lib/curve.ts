import { attemptsForConfidence, chanceAtLeastOne, formatCount } from './rng.ts';

export interface CurveLabels {
  /** svg 的无障碍描述 */
  aria: string;
  /** 横轴起点标签 */
  start: string;
  /** 横轴终点标签，参数为格式化后的尝试次数 */
  end: (maxAttempts: string) => string;
}

const ESCAPES: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&apos;'
};

const escapeXml = (text: string): string => text.replace(/[&<>"']/g, (ch) => ESCAPES[ch]);

const LEVELS = [0.5, 0.75, 0.9, 0.99];

export function buildCurve(probability: number, labels: CurveLabels, plannedAttempts = 100): string {
  const W = 640;
  const H = 190;
  const left = 38;
  const right = 10;
  const top = 12;
  const bottom = 26;
  const plotW = W - left - right;
  const plotH = H - top - bottom;

  const p = Number.isFinite(probability) ? Math.min(Math.max(probability, 0), 1) : 0;
  const planned = Number.isFinite(plannedAttempts) && plannedAttempts > 0 ? plannedAttempts : 100;
  const reach99 = attemptsForConfidence(p, 0.99);
  const extent = reach99 !== null ? (reach99 > Number.MAX_VALUE / 1.06 ? reach99 : reach99 * 1.06) : planned;
  const maxAttempts = Math.max(extent, 2);

  const mapX = (t: number) => left + (Math.min(t, maxAttempts) / maxAttempts) * plotW;
  const mapY = (c: number) => top + (1 - c) * plotH;

  let line = '';
  const steps = 90;
  for (let i = 0; i <= steps; i += 1) {
    const t = (i / steps) * maxAttempts;
    const chance = chanceAtLeastOne(p, t);
    line += `${i === 0 ? 'M' : 'L'}${mapX(t).toFixed(1)} ${mapY(chance).toFixed(1)} `;
  }
  if (p === 1) {
    line = `M${left} ${mapY(0)} L${mapX(1)} ${mapY(0)} L${mapX(1)} ${mapY(1)} L${left + plotW} ${mapY(1)} `;
  }
  const area = `${line}L ${(left + plotW).toFixed(1)} ${(top + plotH).toFixed(1)} L ${left} ${(top + plotH).toFixed(1)} Z`;

  const grid = LEVELS.map((c) => {
    const y = mapY(c).toFixed(1);
    return (
      `<line class="curve-grid" x1="${left}" x2="${left + plotW}" y1="${y}" y2="${y}"/>` +
      `<text class="curve-axis" x="${left - 6}" y="${(mapY(c) + 3).toFixed(1)}" text-anchor="end">${Math.round(c * 100)}%</text>`
    );
  }).join('');

  // p = 0 时里程碑不可达、p = 1 时曲线是阶跃，点不在曲线上，都不画
  const marks =
    p > 0 && p < 1
      ? LEVELS.map((c) => {
          const attempts = attemptsForConfidence(p, c);
          if (attempts === null) return '';
          return `<circle class="curve-point" cx="${mapX(attempts).toFixed(1)}" cy="${mapY(chanceAtLeastOne(p, attempts)).toFixed(1)}" r="3.5"/>`;
        }).join('')
      : '';

  const xAxis =
    `<text class="curve-axis" x="${left}" y="${H - 6}" text-anchor="start">${escapeXml(labels.start)}</text>` +
    `<text class="curve-axis" x="${left + plotW}" y="${H - 6}" text-anchor="end">${escapeXml(labels.end(formatCount(maxAttempts)))}</text>`;

  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${escapeXml(labels.aria)}">${grid}<path class="curve-area" d="${area}"/><path class="curve-line" d="${line}"/>${marks}${xAxis}</svg>`;
}
