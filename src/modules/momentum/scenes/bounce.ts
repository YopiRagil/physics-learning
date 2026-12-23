// Lanjut level: a ball hits a smooth floor at an angle (side view). The component along the floor is kept, the component
// perpendicular to it is reversed and multiplied by e, so tan(theta') = tan(theta) / e. The floor pushes with an impulse
// J = m v cos(theta) (1 + e) lasting a few milliseconds; the force is modelled as a half-sine pulse, so its peak is
// pi / 2 times its average. The contact is drawn far slower than in reality (a short squash at the moment of contact).
import { wallBounce } from '../../../core/physics/momentum';
import type { WallBounceResult } from '../../../core/physics/momentum';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, around, createPicture3d, flash, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, insideStage, mountSvg } from './view';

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

export function createScene(host: HTMLElement): Scene<BounceValues> {
  const { root, svg } = mountSvg(host, 'Bola memantul pada lantai dengan sudut datang dan sudut pantul, serta grafik gaya selama kontak');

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
    svgEl('text', { class: 'mo-muted', x: 10, y: 218 }, 'Gaya dari lantai selama kontak (digambar sebagai setengah sinus)'),
    slowLabel,
    svgEl('line', { class: 'mo-axis', x1: GRAPH.x0 - 10, y1: GRAPH.base, x2: GRAPH.x1 + 10, y2: GRAPH.base }),
    svgEl('line', { class: 'mo-axis', x1: GRAPH.x0 - 10, y1: GRAPH.base, x2: GRAPH.x0 - 10, y2: GRAPH.base - GRAPH.peak - 8 }),
    svgEl('text', { class: 'mo-muted', x: GRAPH.x0 - 14, y: GRAPH.base - GRAPH.peak, 'text-anchor': 'end' }, 'F'),
    svgEl('text', { class: 'mo-muted', x: GRAPH.x0, y: 294 }, '0'),
    pulseArea, pulseLine, averageLine, durationLabel,
    peakText, averageText, impulseText,
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 188, scale: 1, yaw: 0, pitch: 0.2 }, (view) => {
    const s = stateAt(t);
    const squashing = s.phase === 'squash';
    floor(view, -198, 198, 0, 76, COLORS.ground);
    const hit: Vec3 = [0, r, 0]; // centre of the ball at the moment of contact
    view.line([[0, 0, 0], [0, 142, 0]], COLORS.guide, 1, { dash: '3 3', bias: -100 });
    view.label([4, 140, 0], 'mo-muted', 'garis tegak lurus lantai', { anchor: 'start', dy: 4 });
    const up = Math.PI / 2;
    const path = (angle: number, turned: number, color: string, text: string, opacity: number) => {
      view.line([hit, around(hit, RAY, angle)], color, 2.5, { dash: '6 4', opacity, bias: -60 });
      if (turned < 0.5) return;
      view.line(arc(hit, 36, up, angle), color, 2, { opacity, bias: -50 });
      view.label(around(hit, 52, (up + angle) / 2), 'mo-strong', text, { dy: 4, fill: color, anchor: angle > up ? 'end' : 'start' });
    };
    path(up + theta(), values.incidence, COLORS.body1, `θ = ${formatFixed(values.incidence, 1)}°`, 1);
    const b = calc.reflectionDeg;
    if (b !== null) path(up - (b * Math.PI) / 180, b, COLORS.body2, `θ′ = ${formatFixed(b, 1)}°`, t >= T_CONTACT ? 1 : 0.35);

    const height = squashing ? r * (1 - 0.28 * s.squash) : FLOOR_Y - s.y;
    const center: Vec3 = [s.x - IX, height, 0];
    view.ball(center, r, COLORS.body1, { squash: 0.28 * s.squash, bias: 20 });
    if (!squashing) view.arrow(center, [insideStage(center[0] + s.vx * ARROW_PER_SPEED), height + s.vy * ARROW_PER_SPEED, 0], '#f8fafc', 4, { bias: 300 });
    else {
      view.arrow([0, 0, 0], [0, 46, 0], COLORS.impulse, 6, { bias: 300 });
      view.label([12, 26, 0], 'mo-strong', 'J', { anchor: 'start', fill: COLORS.impulse });
    }
    flash(view, [0, 1, 0], (t - T_CONTACT) / 0.35, COLORS.impulse, 'level');
  }, 'mo-halo', { yaw: 0.4, pitch: [0.08, 0.3] });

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

  function drawStatic(): void {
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
    picture.redraw();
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
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
