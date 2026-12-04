// Dasar level: two bodies collide along a straight line, either sticking together (e = 0) or bouncing perfectly (e = 1). Momentum
// m1 v1 + m2 v2 is the same before and after; kinetic energy is lost when the bodies stick. Positions follow the exact velocities
// (before contact, then after), with the contact moment fixed at T_CONTACT screen seconds.
import { collide1D } from '../../../core/physics/momentum';
import type { Collision1DResult } from '../../../core/physics/momentum';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { arrowInStage, COLORS, createFlash, mountSvg } from './view';

const K = 24; // px per (m/s) per screen second
const T_CONTACT = 1; // screen seconds until the bodies touch
const MIN_POST = 0.2;
const MAX_POST = 1.4;
const FLOOR_Y = 188;
const XC = 222; // x where the bodies touch
const MARGIN = 6;
const ARROW_PER_SPEED = 12; // px per m/s
const BAR_ZERO = 215;
const BAR_ROWS = [
  { labelY: 206, y: 210 },
  { labelY: 232, y: 236 },
];
const BAR_HEIGHT = 13;
const KE_BAR = { labelY: 262, y: 267, x: 10, width: 380, height: 10 };

export interface CollisionValues {
  /** 'menyatu' (stick together, e = 0) or 'lenting' (perfectly elastic, e = 1). */
  kind: string;
  m1: number;
  m2: number;
  v1: number;
  v2: number;
}

export type CollisionResult = Collision1DResult & { e: number };

/** Pure physics for this scene: masses in kg, velocities in m/s (positive to the right). */
export function computeCollision({ kind, m1, m2, v1, v2 }: CollisionValues): CollisionResult {
  const e = kind === 'lenting' ? 1 : 0;
  return { e, ...collide1D({ m1, v1, m2, v2, e }) };
}

const widthOf = (m: number): number => 36 + 7 * m;
const heightOf = (m: number): number => 0.75 * widthOf(m);

export function createScene(host: HTMLElement): Scene<CollisionValues> {
  const { root, svg } = mountSvg(host, 'Dua benda bertumbukan pada satu garis lurus, dengan batang momentum sebelum dan sesudah');

  const cart1 = svgEl('rect', { fill: COLORS.body1, stroke: '#0c4a6e', 'stroke-width': 1.5, rx: 4 });
  const cart2 = svgEl('rect', { fill: COLORS.body2, stroke: '#7c2d12', 'stroke-width': 1.5, rx: 4 });
  const cart1Text = svgEl('text', { class: 'mo-cart-text', 'text-anchor': 'middle' });
  const cart2Text = svgEl('text', { class: 'mo-cart-text', 'text-anchor': 'middle' });
  const arrow1 = svgEl('polygon', { fill: COLORS.body1 });
  const arrow2 = svgEl('polygon', { fill: COLORS.body2 });
  const flash = createFlash();
  const timeLabel = svgEl('text', { class: 'mo-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const legend1 = svgEl('text', { class: 'mo-text', x: 26, y: 38 });
  const legend2 = svgEl('text', { class: 'mo-text', x: 26, y: 56 });

  const rowGroups = BAR_ROWS.map((row, i) => {
    const group = svgEl('g');
    const label = svgEl('text', { class: 'mo-strong', x: 10, y: row.labelY });
    const seg1 = svgEl('rect', { y: row.y, height: BAR_HEIGHT, fill: COLORS.body1 });
    const seg2 = svgEl('rect', { y: row.y, height: BAR_HEIGHT, fill: COLORS.body2 });
    const total = svgEl('line', { y1: row.y - 3, y2: row.y + BAR_HEIGHT + 3, stroke: 'var(--c-stage-text)', 'stroke-width': 3 });
    group.append(label, seg1, seg2, total);
    group.dataset.row = String(i);
    return { group, label, seg1, seg2, total };
  });

  const keBefore = svgEl('rect', { x: KE_BAR.x, y: KE_BAR.y, width: KE_BAR.width, height: KE_BAR.height, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1.5, 'stroke-dasharray': '4 3' });
  const keAfter = svgEl('rect', { x: KE_BAR.x, y: KE_BAR.y, height: KE_BAR.height, fill: '#4ade80' });
  const keLabel = svgEl('text', { class: 'mo-strong', x: KE_BAR.x, y: KE_BAR.labelY });

  svg.append(
    svgEl('text', { class: 'mo-muted', x: 10, y: 16 }, 'Tumbukan sejajar (satu garis lurus)'),
    timeLabel,
    svgEl('rect', { x: 10, y: 29, width: 10, height: 10, fill: COLORS.body1 }),
    svgEl('rect', { x: 10, y: 47, width: 10, height: 10, fill: COLORS.body2 }),
    legend1, legend2,
    svgEl('line', { class: 'mo-floor', x1: 0, y1: FLOOR_Y + 1.5, x2: 400, y2: FLOOR_Y + 1.5 }),
    cart1, cart2, cart1Text, cart2Text, arrow1, arrow2, flash.el,
    svgEl('line', { class: 'mo-axis', x1: BAR_ZERO, y1: 202, x2: BAR_ZERO, y2: 252 }),
    ...rowGroups.map((r) => r.group),
    keBefore, keAfter, keLabel,
    svgEl('text', { class: 'mo-muted', x: 10, y: 294 }, 'Atas: momentum (garis tebal = total, kanan = positif). Bawah: energi kinetik.'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: CollisionValues;
  let calc!: CollisionResult;
  let endTime = T_CONTACT + MAX_POST;
  let t = 0;
  let done = false;

  /** Right edge of body 1 and left edge of body 2 at screen time `time`, and the velocities then in force. */
  function stateAt(time: number) {
    const after = time >= T_CONTACT;
    const dt = time - T_CONTACT;
    const u1 = after ? calc.v1After : values.v1;
    const u2 = after ? calc.v2After : values.v2;
    return { after, u1, u2, x1r: XC + u1 * K * dt, x2l: XC + u2 * K * dt };
  }

  function findEndTime(): number {
    const w1 = widthOf(values.m1);
    const w2 = widthOf(values.m2);
    for (let post = MIN_POST; post < MAX_POST; post += 0.02) {
      const s = stateAt(T_CONTACT + post);
      if (s.x1r - w1 <= MARGIN || s.x2l + w2 >= 400 - MARGIN) return T_CONTACT + post;
    }
    return T_CONTACT + MAX_POST;
  }

  function drawBars(): void {
    const sets = [
      { p1: values.m1 * values.v1, p2: values.m2 * values.v2 },
      { p1: values.m1 * calc.v1After, p2: values.m2 * calc.v2After },
    ];
    let extent = 1;
    for (const s of sets) extent = Math.max(extent, Math.abs(s.p1), Math.abs(s.p1 + s.p2), Math.abs(s.p2));
    const scale = Math.min(4.5, 150 / extent);
    const reveal = t >= T_CONTACT;
    sets.forEach((s, i) => {
      const row = rowGroups[i];
      const place = (rect: SVGRectElement, from: number, to: number) => {
        rect.setAttribute('x', (BAR_ZERO + Math.min(from, to) * scale).toFixed(1));
        rect.setAttribute('width', Math.max(0, Math.abs(to - from) * scale).toFixed(1));
      };
      place(row.seg1, 0, s.p1);
      place(row.seg2, s.p1, s.p1 + s.p2);
      const x = BAR_ZERO + (s.p1 + s.p2) * scale;
      row.total.setAttribute('x1', x.toFixed(1));
      row.total.setAttribute('x2', x.toFixed(1));
      row.label.textContent = `${i === 0 ? 'Sebelum' : 'Sesudah'}: total ${formatFixed(s.p1 + s.p2, 2)} kg·m/s`;
      row.group.setAttribute('opacity', i === 1 && !reveal ? '0.3' : '1');
    });
    keAfter.setAttribute('width', (KE_BAR.width * (calc.kineticAfter / calc.kineticBefore)).toFixed(1));
    keAfter.setAttribute('opacity', reveal ? '1' : '0.3');
    keLabel.textContent = `Ek: ${formatFixed(calc.kineticBefore, 1)} J (garis putus) → ${formatFixed(calc.kineticAfter, 1)} J (hijau)`;
  }

  function draw(): void {
    const s = stateAt(t);
    const w1 = widthOf(values.m1);
    const h1 = heightOf(values.m1);
    const w2 = widthOf(values.m2);
    const h2 = heightOf(values.m2);
    const x1 = s.x1r - w1;
    cart1.setAttribute('x', x1.toFixed(1));
    cart1.setAttribute('y', (FLOOR_Y - h1).toFixed(1));
    cart1.setAttribute('width', String(w1));
    cart1.setAttribute('height', h1.toFixed(1));
    cart2.setAttribute('x', s.x2l.toFixed(1));
    cart2.setAttribute('y', (FLOOR_Y - h2).toFixed(1));
    cart2.setAttribute('width', String(w2));
    cart2.setAttribute('height', h2.toFixed(1));
    const c1 = x1 + w1 / 2;
    const c2 = s.x2l + w2 / 2;
    cart1Text.setAttribute('x', c1.toFixed(1));
    cart1Text.setAttribute('y', (FLOOR_Y - h1 / 2 + 4).toFixed(1));
    cart1Text.textContent = `${formatNumber(values.m1, 1)} kg`;
    cart2Text.setAttribute('x', c2.toFixed(1));
    cart2Text.setAttribute('y', (FLOOR_Y - h2 / 2 + 4).toFixed(1));
    cart2Text.textContent = `${formatNumber(values.m2, 1)} kg`;
    arrow1.setAttribute('points', arrowInStage(c1, FLOOR_Y - h1 - 16, c1 + s.u1 * ARROW_PER_SPEED, FLOOR_Y - h1 - 16, 5));
    arrow2.setAttribute('points', arrowInStage(c2, FLOOR_Y - h2 - 16, c2 + s.u2 * ARROW_PER_SPEED, FLOOR_Y - h2 - 16, 5));
    legend1.textContent = `Benda 1: m = ${formatNumber(values.m1, 1)} kg, v = ${formatFixed(s.u1, 2)} m/s`;
    legend2.textContent = `Benda 2: m = ${formatNumber(values.m2, 1)} kg, v = ${formatFixed(s.u2, 2)} m/s`;
    flash.set(XC, FLOOR_Y - 14, (t - T_CONTACT) / 0.35);
    timeLabel.textContent = `t = ${formatFixed(t, 2)} s`;
  }

  function readout(): Readout {
    done = t >= endTime;
    const f = (v: number, d = 2): string => formatFixed(v, d);
    const sticky = calc.e === 0;
    let note = sticky
      ? `Kedua benda menyatu dan bergerak dengan satu kecepatan. Momentum total tetap, tetapi energi kinetik berkurang ${f(calc.kineticLost, 2)} J (berubah menjadi panas, bunyi, dan kerusakan benda).`
      : 'Benda saling menjauh. Momentum total tetap dan energi kinetik juga tetap, karena tumbukan lenting sempurna. Kecepatan saling menjauh sama besar dengan kecepatan saling mendekat.';
    if (t === 0) note = `Tekan Mulai untuk menjalankan tumbukan. ${note}`;
    const formulaHtml = sticky
      ? 'm<sub>1</sub>v<sub>1</sub> + m<sub>2</sub>v<sub>2</sub> = (m<sub>1</sub> + m<sub>2</sub>) v′<br>' +
        `${f(values.m1, 1)}·${f(values.v1, 1)} + ${f(values.m2, 1)}·${values.v2 < 0 ? `(${f(values.v2, 1)})` : f(values.v2, 1)} = ${f(values.m1 + values.m2, 1)}·v′ → v′ = <b>${f(calc.v1After, 2)}</b> m/s`
      : 'm<sub>1</sub>v<sub>1</sub> + m<sub>2</sub>v<sub>2</sub> = m<sub>1</sub>v<sub>1</sub>′ + m<sub>2</sub>v<sub>2</sub>′,   v<sub>2</sub>′ − v<sub>1</sub>′ = v<sub>1</sub> − v<sub>2</sub><br>' +
        `v<sub>1</sub>′ = <b>${f(calc.v1After, 2)}</b> m/s,   v<sub>2</sub>′ = <b>${f(calc.v2After, 2)}</b> m/s`;
    return {
      formulaHtml,
      items: [
        { label: 'Jenis tumbukan', value: sticky ? 'Menyatu (e = 0)' : 'Lenting sempurna (e = 1)', unit: '' },
        { label: 'Kecepatan awal benda 1 (v₁)', value: f(values.v1, 2), unit: 'm/s' },
        { label: 'Kecepatan awal benda 2 (v₂)', value: f(values.v2, 2), unit: 'm/s' },
        { label: 'Kecepatan akhir benda 1 (v₁′)', value: f(calc.v1After, 2), unit: 'm/s' },
        { label: 'Kecepatan akhir benda 2 (v₂′)', value: f(calc.v2After, 2), unit: 'm/s' },
        { label: 'Momentum total sebelum (p)', value: f(calc.momentumBefore, 2), unit: 'kg·m/s' },
        { label: 'Momentum total sesudah (p′)', value: f(calc.momentumAfter, 2), unit: 'kg·m/s' },
        { label: 'Energi kinetik sebelum', value: f(calc.kineticBefore, 2), unit: 'J' },
        { label: 'Energi kinetik sesudah', value: f(calc.kineticAfter, 2), unit: 'J' },
        { label: 'Energi kinetik yang hilang', value: f(calc.kineticLost, 2), unit: 'J' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: CollisionValues) {
      values = next;
      calc = computeCollision(values);
      endTime = findEndTime();
      t = 0;
      done = false;
      drawBars();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        const wasBefore = t < T_CONTACT;
        t = Math.min(endTime, t + dt);
        if (wasBefore && t >= T_CONTACT) drawBars();
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) {
        drawBars();
        draw();
      }
    },
    destroy() {
      root.remove();
    },
  };
}
