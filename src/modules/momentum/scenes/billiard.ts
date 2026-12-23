// Menengah level: a moving disc hits a disc at rest, on a frictionless table (like billiard balls). The force acts
// only along the line of centers, so body 2 leaves along that line (at the contact angle phi) and the part of body 1's velocity
// perpendicular to it is unchanged. Positions follow the exact velocities; the contact moment is fixed at T_CONTACT screen seconds.
import { collide2D } from '../../../core/physics/momentum';
import type { Collision2DResult } from '../../../core/physics/momentum';
import { formatFixed, formatNumber } from '../../../core/format';
import { arc, around, BEHIND, createPicture3d, flash, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, directionText, insideStage, mountSvg } from './view';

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
  const { root, svg } = mountSvg(host, 'Dua bola bertumbukan di atas meja, dengan sudut kontak dan arah kedua bola sesudah tumbukan');

  const timeLabel = svgEl('text', { class: 'mo-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const info1 = svgEl('text', { class: 'mo-text mo-halo', x: 26, y: 274 });
  const info2 = svgEl('text', { class: 'mo-text mo-halo', x: 26, y: 291 });
  const infoBetween = svgEl('text', { class: 'mo-strong mo-halo', x: 10, y: 257 });

  svg.append(
    svgEl('text', { class: 'mo-muted', x: 10, y: 16 }, 'Bola di meja tanpa gesekan'),
    timeLabel,
    infoBetween,
    svgEl('rect', { x: 10, y: 264, width: 10, height: 10, fill: COLORS.body1 }),
    svgEl('rect', { x: 10, y: 281, width: 10, height: 10, fill: COLORS.body2 }),
    info1, info2,
  );

  const picture = createPicture3d(svg, { cx: 200, cy: 126, scale: 1, yaw: 0, pitch: 0.75 }, (view) => {
    const s = stateAt(t);
    const height = Math.max(r1, r2);
    /** World point of a point on the table given in the plane coordinates of this file (x right, y toward the viewer). */
    const at = (p: { x: number; y: number }): Vec3 => [p.x - 200, height, p.y - C2.y];
    floor(view, -198, 198, 0, 300, '#166534', 12);
    for (const z of [-141, 165]) view.box([0, 2, z], [396, 14, 6], '#92400e', { bias: BEHIND / 2 });
    for (const x of [-196, 196]) view.box([x, 2, 12], [6, 14, 300], '#92400e', { bias: BEHIND / 2 });

    const [c1, c2] = [at(contact), at(C2)];
    const line = (from: Vec3, angle: number, length: number, color: string, width: number, dash: string, opacity = 1) =>
      view.line([from, around(from, length, angle, 'level')], color, width, { dash, opacity, bias: -400 });
    line(c1, Math.PI, values.speed * K * T_CONTACT, COLORS.guide, 1, '3 3');
    line(c1, 0, RAY, COLORS.guide, 1, '3 3');
    line(c2, 0, RAY, COLORS.guide, 1, '3 3');
    const opacity = s.after ? 1 : 0.35;
    const direction = (from: Vec3, degrees: number | null, color: string, labelRadius: number, text: string) => {
      if (degrees === null) return;
      const angle = (degrees * Math.PI) / 180;
      line(from, angle, RAY, color, 2.5, '6 4', opacity);
      if (Math.abs(degrees) < 0.5) return;
      if (Math.abs(degrees) < 179.5) view.line(arc(from, 32, 0, angle, 'level'), color, 2, { opacity, bias: -300 });
      if (s.after) view.label(around(from, labelRadius, angle / 2, 'level'), 'mo-strong', text, { dy: 4, fill: color });
    };
    direction(c1, calc.v1After.angleDeg, COLORS.body1, 50, `θ₁ = ${formatFixed(Math.abs(calc.v1After.angleDeg ?? 0), 1)}°`);
    direction(c2, calc.v2After.angleDeg, COLORS.body2, 66, `φ = ${formatFixed(values.contactAngle, 1)}°`);

    const ball = (p: { x: number; y: number }, u: { x: number; y: number }, r: number, color: string) => {
      const from = at(p);
      view.ball(from, r, color);
      const tip: Vec3 = [insideStage(from[0] + u.x * ARROW_PER_SPEED), height, from[2] - u.y * ARROW_PER_SPEED];
      view.arrow(from, tip, '#f8fafc', 4, { bias: 300 });
    };
    ball(s.p1, s.u1, r1, COLORS.body1);
    ball(s.p2, s.u2, r2, COLORS.body2);
    const share = r1 / (r1 + r2);
    flash(view, at({ x: contact.x + (C2.x - contact.x) * share, y: contact.y + (C2.y - contact.y) * share }), (t - T_CONTACT) / 0.35, COLORS.impulse, 'level');
  }, 'mo-halo', { yaw: 0.14, pitch: [0.35, 0.8] });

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

  function drawStatic(): void {
    infoBetween.textContent = calc.angleBetweenDeg === null
      ? 'Sudut antara kedua bola: tidak ada (satu bola diam)'
      : `Sudut antara kedua bola: ${formatFixed(calc.angleBetweenDeg, 1)}°`;
    info1.textContent = `Bola 1 sesudah: ${formatFixed(calc.v1After.speed, 2)} m/s, ${directionText(calc.v1After.angleDeg)}`;
    info2.textContent = `Bola 2 sesudah: ${formatFixed(calc.v2After.speed, 2)} m/s, ${directionText(calc.v2After.angleDeg)}`;
  }

  function draw(): void {
    picture.redraw();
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
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
