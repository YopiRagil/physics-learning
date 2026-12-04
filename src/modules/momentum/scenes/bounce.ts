// Lanjut level: a ball hits a smooth floor at an angle (side view). The component along the floor is kept, the component
// perpendicular to it is reversed and multiplied by e, so tan(theta') = tan(theta) / e. The floor pushes with an impulse
// J = m v cos(theta) (1 + e) lasting a few milliseconds; the force is modelled as a half-sine pulse, so its peak is
// pi / 2 times its average. The contact is drawn far slower than in reality (a short squash at the moment of contact).
import { wallBounce } from '../../../core/physics/momentum';
import type { WallBounceResult } from '../../../core/physics/momentum';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { arrowInStage, COLORS, createFlash, mountSvg, polarPoint } from './view';

const K = 4; // px per (m/s) per screen second
const T_CONTACT = 1;
const SQUASH = 0.25; // screen seconds the ball stays squashed at the floor
const MIN_POST = 0.5;
const MAX_POST = 1.4;
const FLOOR_Y = 196;
const IX = 200; // x of the point of impact
const RAY = 110;
const ARROW_PER_SPEED = 3; // px per m/s
const MARGIN = 4;
const GRAPH = { x0: 40, x1: 240, base: 282, peak: 48 };
const SAMPLES = 40;

export interface BounceValues {
  mass: number;
  speed: number;
  incidence: number;
  e: number;
  /** Contact time in ms. */
  duration: number;
}

/** Pure physics for this scene: mass in kg, speed in m/s, incidence angle in degrees, contact time in ms. */
export function computeBounce({ mass, speed, incidence, e, duration }: BounceValues): WallBounceResult {
  return wallBounce({ mass, speed, incidenceDeg: incidence, e, duration: duration / 1000 });
}

const radiusOf = (m: number): number => 8 + 8 * m;

/** Arc around (cx, cy) from direction a0 to direction a1 (degrees, math convention); '' when too small to draw. */
function arcBetween(cx: number, cy: number, r: number, a0: number, a1: number): string {
  if (Math.abs(a1 - a0) < 0.5) return '';
  const from = polarPoint(cx, cy, r, a0);
  const to = polarPoint(cx, cy, r, a1);
  return `M ${from.x.toFixed(1)} ${from.y.toFixed(1)} A ${r} ${r} 0 0 ${a1 > a0 ? 0 : 1} ${to.x.toFixed(1)} ${to.y.toFixed(1)}`;
}

export function createScene(host: HTMLElement): Scene<BounceValues> {
  const { root, svg } = mountSvg(host, 'Bola memantul pada lantai dengan sudut datang dan sudut pantul, serta grafik gaya selama kontak');

  const normal = svgEl('line', { class: 'mo-dim', x1: IX, y1: FLOOR_Y, x2: IX, y2: FLOOR_Y - 150 });
  const inPath = svgEl('line', { stroke: COLORS.body1, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
  const outPath = svgEl('line', { stroke: COLORS.body2, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
  const arcIn = svgEl('path', { fill: 'none', stroke: COLORS.body1, 'stroke-width': 2 });
  const arcOut = svgEl('path', { fill: 'none', stroke: COLORS.body2, 'stroke-width': 2 });
  const labelIn = svgEl('text', { class: 'mo-strong mo-halo', 'text-anchor': 'end', fill: COLORS.body1 });
  const labelOut = svgEl('text', { class: 'mo-strong mo-halo', 'text-anchor': 'start', fill: COLORS.body2 });
  const ball = svgEl('ellipse', { fill: COLORS.body1, stroke: '#0c4a6e', 'stroke-width': 1.5 });
  const velocityArrow = svgEl('polygon', { fill: COLORS.body1 });
  const impulseArrow = svgEl('polygon', { fill: COLORS.impulse });
  const impulseLabel = svgEl('text', { class: 'mo-strong mo-halo', x: IX + 12, y: FLOOR_Y - 26, fill: COLORS.impulse }, 'J');
  const flash = createFlash();
  const timeLabel = svgEl('text', { class: 'mo-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const legend = svgEl('text', { class: 'mo-text', x: 10, y: 32 });
  const pulseArea = svgEl('polygon', { fill: COLORS.impulse, opacity: 0.55 });
  const pulseLine = svgEl('polyline', { fill: 'none', stroke: COLORS.impulse, 'stroke-width': 2 });
  const averageLine = svgEl('line', { stroke: 'var(--c-stage-text)', 'stroke-width': 1.5, 'stroke-dasharray': '5 3', x1: GRAPH.x0, x2: GRAPH.x1 });
  const slowLabel = svgEl('text', { class: 'mo-muted', x: 390, y: 294, 'text-anchor': 'end' });
  const durationLabel = svgEl('text', { class: 'mo-muted', x: GRAPH.x1, y: 294, 'text-anchor': 'end' });
  const peakText = svgEl('text', { class: 'mo-text', x: 258, y: 246 });
  const averageText = svgEl('text', { class: 'mo-text', x: 258, y: 264 });
  const impulseText = svgEl('text', { class: 'mo-strong', x: 258, y: 282 });

  svg.append(
    svgEl('text', { class: 'mo-muted', x: 10, y: 16 }, 'Bola memantul pada lantai licin (tampak samping)'),
    timeLabel, legend,
    normal,
    svgEl('line', { class: 'mo-floor', x1: 0, y1: FLOOR_Y + 1.5, x2: 400, y2: FLOOR_Y + 1.5 }),
    inPath, outPath, arcIn, arcOut,
    ball, velocityArrow, impulseArrow, impulseLabel, flash.el,
    labelIn, labelOut,
    svgEl('text', { class: 'mo-muted', x: IX + 4, y: FLOOR_Y - 140 }, 'garis tegak lurus lantai'),
    svgEl('text', { class: 'mo-muted', x: 10, y: 218 }, 'Gaya dari lantai selama kontak (digambar sebagai setengah sinus)'),
    slowLabel,
    svgEl('line', { class: 'mo-axis', x1: GRAPH.x0 - 10, y1: GRAPH.base, x2: GRAPH.x1 + 10, y2: GRAPH.base }),
    svgEl('line', { class: 'mo-axis', x1: GRAPH.x0 - 10, y1: GRAPH.base, x2: GRAPH.x0 - 10, y2: GRAPH.base - GRAPH.peak - 8 }),
    svgEl('text', { class: 'mo-muted', x: GRAPH.x0 - 14, y: GRAPH.base - GRAPH.peak, 'text-anchor': 'end' }, 'F'),
    svgEl('text', { class: 'mo-muted', x: GRAPH.x0, y: 294 }, '0'),
    pulseArea, pulseLine, averageLine, durationLabel,
    peakText, averageText, impulseText,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: BounceValues;
  let calc!: WallBounceResult;
  let r = 0;
  let endTime = T_CONTACT + SQUASH + MAX_POST;
  let t = 0;
  let done = false;

  const centerY = (): number => FLOOR_Y - r;
  const theta = (): number => (values.incidence * Math.PI) / 180;

  function stateAt(time: number) {
    const cy = centerY();
    const d = values.speed * K * T_CONTACT;
    if (time < T_CONTACT) {
      const remaining = d * (1 - time / T_CONTACT);
      return { phase: 'in' as const, x: IX - remaining * Math.sin(theta()), y: cy - remaining * Math.cos(theta()), vx: calc.tangentSpeed, vy: -calc.normalSpeedBefore, squash: 0 };
    }
    if (time < T_CONTACT + SQUASH) {
      return { phase: 'squash' as const, x: IX, y: cy, vx: 0, vy: 0, squash: Math.sin((Math.PI * (time - T_CONTACT)) / SQUASH) };
    }
    const dt = time - T_CONTACT - SQUASH;
    return { phase: 'out' as const, x: IX + calc.tangentSpeed * K * dt, y: cy - calc.normalSpeedAfter * K * dt, vx: calc.tangentSpeed, vy: calc.normalSpeedAfter, squash: 0 };
  }

  function findEndTime(): number {
    for (let post = MIN_POST; post < MAX_POST; post += 0.02) {
      const s = stateAt(T_CONTACT + SQUASH + post);
      if (s.x > 400 - r - MARGIN || s.y < r + MARGIN) return T_CONTACT + SQUASH + post;
    }
    return T_CONTACT + SQUASH + MAX_POST;
  }

  const setLine = (line: SVGLineElement, x1: number, y1: number, x2: number, y2: number): void => {
    line.setAttribute('x1', x1.toFixed(1));
    line.setAttribute('y1', y1.toFixed(1));
    line.setAttribute('x2', x2.toFixed(1));
    line.setAttribute('y2', y2.toFixed(1));
  };

  function drawStatic(): void {
    const cy = centerY();
    const a = values.incidence;
    const b = calc.reflectionDeg;
    setLine(inPath, IX - RAY * Math.sin(theta()), cy - RAY * Math.cos(theta()), IX, cy);
    arcIn.setAttribute('d', arcBetween(IX, cy, 36, 90, 90 + a));
    const inAt = polarPoint(IX, cy, 52, 90 + a / 2);
    labelIn.setAttribute('x', inAt.x.toFixed(1));
    labelIn.setAttribute('y', (inAt.y + 4).toFixed(1));
    labelIn.textContent = a < 0.5 ? '' : `θ = ${formatFixed(a, 1)}°`;
    if (b === null) {
      outPath.setAttribute('visibility', 'hidden');
      arcOut.setAttribute('d', '');
      labelOut.textContent = '';
    } else {
      outPath.removeAttribute('visibility');
      const end = polarPoint(IX, cy, RAY, 90 - b);
      setLine(outPath, IX, cy, end.x, end.y);
      arcOut.setAttribute('d', arcBetween(IX, cy, 36, 90, 90 - b));
      const outAt = polarPoint(IX, cy, 52, 90 - b / 2);
      labelOut.setAttribute('x', outAt.x.toFixed(1));
      labelOut.setAttribute('y', (outAt.y + 4).toFixed(1));
      labelOut.textContent = b < 0.5 ? '' : `θ′ = ${formatFixed(b, 1)}°`;
    }
    legend.textContent = `m = ${formatNumber(values.mass, 1)} kg   v = ${formatFixed(values.speed, 1)} m/s   e = ${formatFixed(values.e, 1)}`;
    const xs = Array.from({ length: SAMPLES + 1 }, (_, i) => i / SAMPLES);
    pulseLine.setAttribute('points', xs.map((u) => `${(GRAPH.x0 + u * (GRAPH.x1 - GRAPH.x0)).toFixed(1)},${(GRAPH.base - GRAPH.peak * Math.sin(Math.PI * u)).toFixed(1)}`).join(' '));
    const avgY = GRAPH.base - GRAPH.peak * (2 / Math.PI);
    averageLine.setAttribute('y1', avgY.toFixed(1));
    averageLine.setAttribute('y2', avgY.toFixed(1));
    durationLabel.textContent = `Δt = ${formatFixed(values.duration, 0)} ms`;
    slowLabel.textContent = `kontak diperlambat ${formatNumber((SQUASH * 1000) / values.duration, 0)} kali`;
    peakText.textContent = `F maks = ${formatNumber(calc.peakForce, 0)} N`;
    averageText.textContent = `F rata = ${formatNumber(calc.averageForce, 0)} N`;
    impulseText.textContent = `J = ${formatFixed(calc.impulse, 2)} kg·m/s`;
  }

  function drawPulse(u: number): void {
    const upto = Math.max(0, Math.min(1, u));
    if (upto <= 0) {
      pulseArea.setAttribute('points', '');
      return;
    }
    const count = Math.max(1, Math.round(SAMPLES * upto));
    const pts: string[] = [`${GRAPH.x0},${GRAPH.base}`];
    for (let i = 0; i <= count; i += 1) {
      const x = (i / count) * upto;
      pts.push(`${(GRAPH.x0 + x * (GRAPH.x1 - GRAPH.x0)).toFixed(1)},${(GRAPH.base - GRAPH.peak * Math.sin(Math.PI * x)).toFixed(1)}`);
    }
    pts.push(`${(GRAPH.x0 + upto * (GRAPH.x1 - GRAPH.x0)).toFixed(1)},${GRAPH.base}`);
    pulseArea.setAttribute('points', pts.join(' '));
  }

  function draw(): void {
    const s = stateAt(t);
    const rx = r * (1 + 0.18 * s.squash);
    const ry = r * (1 - 0.28 * s.squash);
    ball.setAttribute('cx', s.x.toFixed(1));
    ball.setAttribute('cy', (s.phase === 'squash' ? FLOOR_Y - ry : s.y).toFixed(1));
    ball.setAttribute('rx', rx.toFixed(1));
    ball.setAttribute('ry', ry.toFixed(1));
    velocityArrow.setAttribute('points', s.phase === 'squash' ? '' : arrowInStage(s.x, s.y, s.x + s.vx * ARROW_PER_SPEED, s.y - s.vy * ARROW_PER_SPEED, 5));
    const squashing = s.phase === 'squash';
    impulseArrow.setAttribute('points', squashing ? arrowPoints(IX, FLOOR_Y, IX, FLOOR_Y - 46, 6) : '');
    impulseLabel.setAttribute('opacity', squashing ? '1' : '0');
    const afterContact = t >= T_CONTACT;
    for (const el of [outPath, arcOut, labelOut]) el.setAttribute('opacity', afterContact ? '1' : '0.35');
    flash.set(IX, FLOOR_Y - 2, (t - T_CONTACT) / 0.35);
    drawPulse((t - T_CONTACT) / SQUASH);
    timeLabel.textContent = `t = ${formatFixed(t, 2)} s`;
  }

  function readout(): Readout {
    done = t >= endTime;
    const f = (v: number, d = 2): string => formatFixed(v, d);
    const b = calc.reflectionDeg;
    const reflection = b === null ? 'berhenti' : b > 89.95 ? '90° (meluncur sepanjang lantai)' : `${f(b, 1)}°`;
    let note = 'Lantai licin hanya mendorong tegak lurus lantai. Komponen kecepatan sejajar lantai tidak berubah, sedangkan komponen tegak lurus berbalik arah dan diperkecil oleh e. Karena itu sudut pantul sama dengan sudut datang hanya bila e = 1; bila e < 1 bola memantul lebih landai (θ′ > θ). Bentuk denyut gaya sebenarnya bergantung pada bola dan lantai; setengah sinus hanya model sederhana.';
    if (values.e === 0) note = values.incidence > 0 ? `Dengan e = 0 bola tidak memantul: ia meluncur sepanjang lantai. ${note}` : `Dengan e = 0 dan jatuh lurus (θ = 0°), bola langsung berhenti. ${note}`;
    if (t === 0) note = `Tekan Mulai untuk menjatuhkan bola. ${note}`;
    return {
      formulaHtml:
        'tan θ′ = tan θ / e,   J = m v cos θ (1 + e),   F̄ = J / Δt<br>' +
        `θ′ = <b>${b === null ? '–' : f(b, 1)}</b>°,   J = <b>${f(calc.impulse, 2)}</b> kg·m/s,   F̄ = ${f(calc.impulse, 2)} / ${f(values.duration / 1000, 3)} = <b>${formatNumber(calc.averageForce, 0)}</b> N`,
      items: [
        { label: 'Massa bola (m)', value: formatNumber(values.mass, 1), unit: 'kg' },
        { label: 'Kelajuan sebelum (v)', value: f(values.speed, 1), unit: 'm/s' },
        { label: 'Sudut datang (θ)', value: f(values.incidence, 0), unit: '°' },
        { label: 'Koefisien lenting (e)', value: f(values.e, 1), unit: '' },
        { label: 'Lama kontak (Δt)', value: f(values.duration, 0), unit: 'ms' },
        { label: 'Sudut pantul (θ′)', value: reflection, unit: '' },
        { label: 'Kelajuan sesudah (v′)', value: f(calc.speedAfter, 2), unit: 'm/s' },
        { label: 'Komponen tegak lurus: sebelum (v cos θ)', value: f(calc.normalSpeedBefore, 2), unit: 'm/s' },
        { label: 'Komponen tegak lurus: sesudah (e v cos θ)', value: f(calc.normalSpeedAfter, 2), unit: 'm/s' },
        { label: 'Komponen sejajar lantai (v sin θ, tetap)', value: f(calc.tangentSpeed, 2), unit: 'm/s' },
        { label: 'Impuls dari lantai (J)', value: f(calc.impulse, 2), unit: 'kg·m/s' },
        { label: 'Gaya rata-rata (F̄ = J / Δt)', value: formatNumber(calc.averageForce, 0), unit: 'N' },
        { label: 'Gaya puncak (π/2 × F̄, model)', value: formatNumber(calc.peakForce, 0), unit: 'N' },
        { label: 'Percepatan rata-rata (F̄ / m)', value: f(calc.accelerationInG, 1), unit: '× g' },
        { label: 'Energi kinetik sebelum', value: f(calc.kineticBefore, 2), unit: 'J' },
        { label: 'Energi kinetik sesudah', value: f(calc.kineticAfter, 2), unit: 'J' },
        { label: 'Energi kinetik yang hilang', value: f(calc.kineticLost, 2), unit: 'J' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: BounceValues) {
      values = next;
      calc = computeBounce(values);
      r = radiusOf(values.mass);
      endTime = findEndTime();
      t = 0;
      done = false;
      drawStatic();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t = Math.min(endTime, t + dt);
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
