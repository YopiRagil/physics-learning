// Menengah level: a moving disc hits a disc at rest, seen from above and without friction (like billiard balls). The force acts
// only along the line of centers, so body 2 leaves along that line (at the contact angle phi) and the part of body 1's velocity
// perpendicular to it is unchanged. Positions follow the exact velocities; the contact moment is fixed at T_CONTACT screen seconds.
import { collide2D } from '../../../core/physics/momentum';
import type { Collision2DResult } from '../../../core/physics/momentum';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { arcPath, arrowInStage, COLORS, createFlash, directionText, mountSvg, polarPoint } from './view';

const K = 22; // px per (m/s) per screen second
const T_CONTACT = 1;
const MIN_POST = 0.5;
const MAX_POST = 1.4;
const C2 = { x: 262, y: 128 }; // where body 2 rests
const RAY = 100; // length of the drawn direction lines, px
const ARROW_PER_SPEED = 9; // px per m/s
const MARGIN = 4;

export interface BilliardValues {
  m1: number;
  m2: number;
  speed: number;
  contactAngle: number;
  e: number;
}

/** Pure physics for this scene: masses in kg, speed in m/s, contact angle in degrees. */
export function computeBilliard({ m1, m2, speed, contactAngle, e }: BilliardValues): Collision2DResult {
  return collide2D({ m1, m2, speed, contactAngleDeg: contactAngle, e });
}

const radiusOf = (m: number): number => 10 + 4 * Math.sqrt(m);

export function createScene(host: HTMLElement): Scene<BilliardValues> {
  const { root, svg } = mountSvg(host, 'Dua bola bertumbukan dilihat dari atas, dengan sudut kontak dan arah kedua bola sesudah tumbukan');

  const incoming = svgEl('line', { class: 'mo-dim' });
  const reference1 = svgEl('line', { class: 'mo-dim' });
  const reference2 = svgEl('line', { class: 'mo-dim' });
  const ray1 = svgEl('line', { stroke: COLORS.body1, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
  const ray2 = svgEl('line', { stroke: COLORS.body2, 'stroke-width': 2.5, 'stroke-dasharray': '6 4' });
  const arc1 = svgEl('path', { fill: 'none', stroke: COLORS.body1, 'stroke-width': 2 });
  const arc2 = svgEl('path', { fill: 'none', stroke: COLORS.body2, 'stroke-width': 2 });
  const arcLabel1 = svgEl('text', { class: 'mo-strong mo-halo' });
  const arcLabel2 = svgEl('text', { class: 'mo-strong mo-halo' });
  const ball1 = svgEl('circle', { fill: COLORS.body1, stroke: '#0c4a6e', 'stroke-width': 1.5 });
  const ball2 = svgEl('circle', { fill: COLORS.body2, stroke: '#7c2d12', 'stroke-width': 1.5 });
  const arrow1 = svgEl('polygon', { fill: COLORS.body1 });
  const arrow2 = svgEl('polygon', { fill: COLORS.body2 });
  const flash = createFlash();
  const timeLabel = svgEl('text', { class: 'mo-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const info1 = svgEl('text', { class: 'mo-text mo-halo', x: 26, y: 274 });
  const info2 = svgEl('text', { class: 'mo-text mo-halo', x: 26, y: 291 });
  const infoBetween = svgEl('text', { class: 'mo-strong mo-halo', x: 10, y: 257 });

  svg.append(
    svgEl('text', { class: 'mo-muted', x: 10, y: 16 }, 'Dilihat dari atas, tanpa gesekan'),
    timeLabel,
    incoming, reference1, reference2, ray1, ray2, arc1, arc2,
    ball1, ball2, arrow1, arrow2, flash.el,
    arcLabel1, arcLabel2,
    infoBetween,
    svgEl('rect', { x: 10, y: 264, width: 10, height: 10, fill: COLORS.body1 }),
    svgEl('rect', { x: 10, y: 281, width: 10, height: 10, fill: COLORS.body2 }),
    info1, info2,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: BilliardValues;
  let calc!: Collision2DResult;
  let r1 = 0;
  let r2 = 0;
  let contact = { x: 0, y: 0 }; // center of body 1 at the moment of contact
  let endTime = T_CONTACT + MAX_POST;
  let t = 0;
  let done = false;

  /** Screen centers and current velocities (m/s, y up) of both bodies at screen time `time`. */
  function stateAt(time: number) {
    const after = time >= T_CONTACT;
    const dt = time - T_CONTACT;
    const u1 = after ? calc.v1After : { x: values.speed, y: 0 };
    const u2 = after ? calc.v2After : { x: 0, y: 0 };
    return {
      after,
      u1,
      u2,
      p1: { x: contact.x + u1.x * K * dt, y: contact.y - u1.y * K * dt },
      p2: { x: C2.x + u2.x * K * dt, y: C2.y - u2.y * K * dt },
    };
  }

  function findEndTime(): number {
    for (let post = MIN_POST; post < MAX_POST; post += 0.02) {
      const s = stateAt(T_CONTACT + post);
      const out = (p: { x: number; y: number }, r: number) => p.x < r + MARGIN || p.x > 400 - r - MARGIN || p.y < r + MARGIN || p.y > 300 - r - MARGIN;
      if (out(s.p1, r1) || out(s.p2, r2)) return T_CONTACT + post;
    }
    return T_CONTACT + MAX_POST;
  }

  const setLine = (line: SVGLineElement, x1: number, y1: number, x2: number, y2: number): void => {
    line.setAttribute('x1', x1.toFixed(1));
    line.setAttribute('y1', y1.toFixed(1));
    line.setAttribute('x2', x2.toFixed(1));
    line.setAttribute('y2', y2.toFixed(1));
  };

  function drawStatic(): void {
    const phi = values.contactAngle;
    const a1 = calc.v1After.angleDeg;
    const a2 = calc.v2After.angleDeg;
    setLine(incoming, contact.x - values.speed * K * T_CONTACT, contact.y, contact.x, contact.y);
    setLine(reference1, contact.x, contact.y, contact.x + RAY, contact.y);
    setLine(reference2, C2.x, C2.y, C2.x + RAY, C2.y);
    if (a1 === null) {
      ray1.setAttribute('visibility', 'hidden');
      arc1.setAttribute('d', '');
      arcLabel1.textContent = '';
    } else {
      const end = polarPoint(contact.x, contact.y, RAY, a1);
      ray1.removeAttribute('visibility');
      setLine(ray1, contact.x, contact.y, end.x, end.y);
      arc1.setAttribute('d', arcPath(contact.x, contact.y, 32, a1));
      const at = polarPoint(contact.x, contact.y, 48, a1 / 2);
      arcLabel1.setAttribute('x', at.x.toFixed(1));
      arcLabel1.setAttribute('y', (at.y + 4).toFixed(1));
      arcLabel1.setAttribute('text-anchor', 'middle');
      arcLabel1.setAttribute('fill', COLORS.body1);
      arcLabel1.textContent = Math.abs(a1) < 0.5 ? '' : `θ₁ = ${formatFixed(Math.abs(a1), 1)}°`;
    }
    if (a2 === null) {
      ray2.setAttribute('visibility', 'hidden');
      arc2.setAttribute('d', '');
      arcLabel2.textContent = '';
    } else {
      const end = polarPoint(C2.x, C2.y, RAY, a2);
      ray2.removeAttribute('visibility');
      setLine(ray2, C2.x, C2.y, end.x, end.y);
      arc2.setAttribute('d', arcPath(C2.x, C2.y, 32, a2));
      const at = polarPoint(C2.x, C2.y, 52, a2 / 2);
      arcLabel2.setAttribute('x', at.x.toFixed(1));
      arcLabel2.setAttribute('y', (at.y + 4).toFixed(1));
      arcLabel2.setAttribute('text-anchor', 'start');
      arcLabel2.setAttribute('fill', COLORS.body2);
      arcLabel2.textContent = phi < 0.5 ? '' : `φ = ${formatFixed(phi, 1)}°`;
    }
    ball1.setAttribute('r', r1.toFixed(1));
    ball2.setAttribute('r', r2.toFixed(1));
    infoBetween.textContent = calc.angleBetweenDeg === null
      ? 'Sudut antara kedua bola: tidak ada (satu bola diam)'
      : `Sudut antara kedua bola: ${formatFixed(calc.angleBetweenDeg, 1)}°`;
    info1.textContent = `Bola 1 sesudah: ${formatFixed(calc.v1After.speed, 2)} m/s, ${directionText(calc.v1After.angleDeg)}`;
    info2.textContent = `Bola 2 sesudah: ${formatFixed(calc.v2After.speed, 2)} m/s, ${directionText(calc.v2After.angleDeg)}`;
  }

  function draw(): void {
    const s = stateAt(t);
    ball1.setAttribute('cx', s.p1.x.toFixed(1));
    ball1.setAttribute('cy', s.p1.y.toFixed(1));
    ball2.setAttribute('cx', s.p2.x.toFixed(1));
    ball2.setAttribute('cy', s.p2.y.toFixed(1));
    arrow1.setAttribute('points', arrowInStage(s.p1.x, s.p1.y, s.p1.x + s.u1.x * ARROW_PER_SPEED, s.p1.y - s.u1.y * ARROW_PER_SPEED, 5));
    arrow2.setAttribute('points', arrowInStage(s.p2.x, s.p2.y, s.p2.x + s.u2.x * ARROW_PER_SPEED, s.p2.y - s.u2.y * ARROW_PER_SPEED, 5));
    const opacity = s.after ? '1' : '0.35';
    for (const el of [ray1, ray2, arc1, arc2, arcLabel1, arcLabel2]) el.setAttribute('opacity', opacity);
    const mid = { x: contact.x + (C2.x - contact.x) * (r1 / (r1 + r2)), y: contact.y + (C2.y - contact.y) * (r1 / (r1 + r2)) };
    flash.set(mid.x, mid.y, (t - T_CONTACT) / 0.35);
    timeLabel.textContent = `t = ${formatFixed(t, 2)} s`;
  }

  function readout(): Readout {
    done = t >= endTime;
    const f = (v: number, d = 2): string => formatFixed(v, d);
    const same = values.m1 === values.m2 && values.e === 1 && values.contactAngle > 0;
    let note = 'Saat bersentuhan, gaya hanya bekerja sepanjang garis yang menghubungkan kedua pusat bola. Karena itu bola 2 selalu melaju sepanjang garis itu, sedangkan bagian kecepatan bola 1 yang tegak lurus garis itu tidak berubah. Momentum (sebagai vektor) tetap; energi kinetik hanya tetap bila tumbukan lenting sempurna (e = 1).';
    if (same) note = `Massa sama dan tumbukan lenting sempurna: kedua bola berpisah tegak lurus (90°). ${note}`;
    if (values.contactAngle === 0) note = `Sudut kontak 0° berarti tumbukan sentral (lurus). ${note}`;
    if (t === 0) note = `Tekan Mulai untuk menjalankan tumbukan. ${note}`;
    const b = calc.angleBetweenDeg;
    return {
      formulaHtml:
        'J = μ (1 + e) v cos φ,   μ = m<sub>1</sub>m<sub>2</sub> / (m<sub>1</sub> + m<sub>2</sub>)<br>' +
        `J = <b>${f(calc.impulse, 2)}</b> kg·m/s → v<sub>2</sub>′ = J / m<sub>2</sub> = <b>${f(calc.v2After.speed, 2)}</b> m/s pada φ = ${f(values.contactAngle, 0)}°,   v<sub>1</sub>′ = <b>${f(calc.v1After.speed, 2)}</b> m/s`,
      items: [
        { label: 'Massa bola 1 (m₁)', value: formatNumber(values.m1, 1), unit: 'kg' },
        { label: 'Massa bola 2 (m₂)', value: formatNumber(values.m2, 1), unit: 'kg' },
        { label: 'Kelajuan awal bola 1 (v)', value: f(values.speed, 1), unit: 'm/s' },
        { label: 'Sudut kontak (φ)', value: f(values.contactAngle, 0), unit: '°' },
        { label: 'Koefisien lenting (e)', value: f(values.e, 1), unit: '' },
        { label: 'Bola 1 sesudah: kelajuan (v₁′)', value: f(calc.v1After.speed, 2), unit: 'm/s' },
        { label: 'Bola 1 sesudah: arah', value: directionText(calc.v1After.angleDeg), unit: '' },
        { label: 'Bola 2 sesudah: kelajuan (v₂′)', value: f(calc.v2After.speed, 2), unit: 'm/s' },
        { label: 'Bola 2 sesudah: arah', value: directionText(calc.v2After.angleDeg), unit: '' },
        { label: 'Sudut antara kedua bola', value: b === null ? '–' : f(b, 1), unit: b === null ? '' : '°' },
        { label: 'Momentum total sebelum (px ; py)', value: `${f(calc.momentumBefore.x, 2)} ; ${f(calc.momentumBefore.y, 2)}`, unit: 'kg·m/s' },
        { label: 'Momentum total sesudah (px ; py)', value: `${f(calc.momentumAfter.x, 2)} ; ${f(calc.momentumAfter.y, 2)}`, unit: 'kg·m/s' },
        { label: 'Impuls sepanjang garis pusat (J)', value: f(calc.impulse, 2), unit: 'kg·m/s' },
        { label: 'Energi kinetik sebelum', value: f(calc.kineticBefore, 2), unit: 'J' },
        { label: 'Energi kinetik sesudah', value: f(calc.kineticAfter, 2), unit: 'J' },
        { label: 'Energi kinetik yang hilang', value: f(calc.kineticLost, 2), unit: 'J' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: BilliardValues) {
      values = next;
      calc = computeBilliard(values);
      r1 = radiusOf(values.m1);
      r2 = radiusOf(values.m2);
      const d = r1 + r2;
      const phi = (values.contactAngle * Math.PI) / 180;
      contact = { x: C2.x - d * Math.cos(phi), y: C2.y + d * Math.sin(phi) };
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
