// Lanjut level: a car on a banked curve, seen from behind (cross-section; the centre of the curve is on the left, the
// outer edge of the road is higher). Static scene: forces and speed limits from the closed formulas in
// core/physics/circular.ts. Normal force N, friction f (along the slope, positive up the slope) and the weight m g are
// drawn in units of m g, so the car's mass never appears. Speed bar: v min ... v ideal ... v max.
import { formatFixed, formatNumber } from '../../../core/format';
import { bankedCurve } from '../../../core/physics/circular';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, clamp, createArrow, mountSvg, placeLabel, textWidth } from './view';

// Drawing geometry (viewBox 0 0 400 300).
const CAR = { x: 250, y: 125 }; // car centre
const CAR_HALF_LENGTH = 32;
const CAR_HALF_HEIGHT = 14;
const GROUND_Y = 190;
const MAX_ARROW = 80; // px, the longest force arrow
const MAX_UNIT = 55; // px per m g when all forces are small
const AXIS = { x: 20, width: 360, y: 234, height: 12, max: 35 }; // speed bar, 0..35 m/s (slider maximum)
/** Below this friction (in m g) a car is treated as running at the ideal speed. */
const IDEAL_TOLERANCE = 0.005;

export interface BankedValues {
  radius: number;
  angle: number;
  mu: number;
  speed: number;
}

export type DisplayStatus = 'ideal' | 'aman-atas' | 'aman-bawah' | 'tergelincir-ke-bawah' | 'tergelincir-ke-atas';

/** Pure physics for this scene: the speed limits and the forces (in units of m g) at the current speed. */
export function computeBanked({ radius, angle, mu, speed }: BankedValues) {
  const curve = bankedCurve(radius, angle, mu);
  const at = curve.at(speed);
  let status: DisplayStatus;
  if (at.status !== 'aman' && !(mu === 0 && Math.abs(at.friction) < IDEAL_TOLERANCE)) {
    status = at.status;
  } else if (Math.abs(at.friction) < IDEAL_TOLERANCE) {
    status = 'ideal';
  } else {
    status = at.friction > 0 ? 'aman-atas' : 'aman-bawah';
  }
  return { curve, at, status, holds: status === 'ideal' || status === 'aman-atas' || status === 'aman-bawah', acceleration: (speed * speed) / radius };
}

const STATUS_TEXT: Record<DisplayStatus, string> = {
  ideal: 'Aman: di kecepatan ideal, gesekan hampir tidak perlu',
  'aman-atas': 'Aman: gesekan ke atas lereng menahan mobil',
  'aman-bawah': 'Aman: gesekan ke bawah lereng menahan mobil',
  'tergelincir-ke-bawah': 'Tergelincir ke bawah: terlalu lambat',
  'tergelincir-ke-atas': 'Tergelincir ke atas: terlalu cepat',
};

/** Status line when there is no friction at all: the car holds only at the ideal speed. */
const FRICTIONLESS_TEXT: Partial<Record<DisplayStatus, string>> = {
  'tergelincir-ke-bawah': 'Tanpa gesekan: tergelincir ke bawah (terlalu lambat)',
  'tergelincir-ke-atas': 'Tanpa gesekan: tergelincir ke atas (terlalu cepat)',
};

export function createScene(host: HTMLElement): Scene<BankedValues> {
  const { root, svg } = mountSvg(host, 'Penampang tikungan miring dilihat dari belakang mobil, dengan gaya normal, berat, gesekan, dan batang rentang kecepatan aman');
  const ground = svgEl('polygon', { class: 'ci-ground' });
  const horizontal = svgEl('line', { class: 'ci-guide' });
  const arc = svgEl('path', { class: 'ci-guide' });
  const angleLabel = svgEl('text', { class: 'ci-muted' });
  const car = svgEl('g');
  // The body is drawn from its own corner inside a shifted group, so the rotated group's origin is the car centre.
  const body = svgEl('g', { transform: `translate(${-CAR_HALF_LENGTH} ${-CAR_HALF_HEIGHT})` });
  body.append(
    svgEl('rect', { class: 'ci-box', x: 0, y: 0, width: 2 * CAR_HALF_LENGTH, height: 2 * CAR_HALF_HEIGHT, rx: 4 }),
    svgEl('rect', { class: 'ci-car-front', x: CAR_HALF_LENGTH - 14, y: 5, width: 28, height: 8, rx: 2 }),
  );
  car.append(body);
  svg.append(ground, horizontal, arc, angleLabel, car);

  const weight = createArrow(svg, COLORS.weight, 4);
  const normal = createArrow(svg, COLORS.normal, 4);
  const friction = createArrow(svg, COLORS.friction, 4);
  const weightLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const normalLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const frictionLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const centreArrow = createArrow(svg, COLORS.centripetal, 4);
  centreArrow.set(70, 28, 16, 28);
  svg.append(weightLabel, normalLabel, frictionLabel, svgEl('text', { class: 'ci-muted', x: 10, y: 44 }, 'ke pusat tikungan'));

  const band = svgEl('rect', { y: AXIS.y, height: AXIS.height, fill: COLORS.friction, opacity: 0.55 });
  const idealTick = svgEl('line', { stroke: '#f8fafc', 'stroke-width': 2, y1: AXIS.y - 3, y2: AXIS.y + AXIS.height + 3 });
  const marker = svgEl('polygon');
  const speedLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const legend = svgEl('text', { class: 'ci-muted', x: 200, y: 276, 'text-anchor': 'middle' });
  const statusLabel = svgEl('text', { class: 'ci-ok', x: 200, y: 292, 'text-anchor': 'middle' });
  svg.append(
    svgEl('text', { class: 'ci-muted', x: 10, y: 204 }, 'Kecepatan mobil (hijau = rentang aman)'),
    svgEl('rect', { class: 'ci-track', x: AXIS.x, y: AXIS.y, width: AXIS.width, height: AXIS.height }),
    band,
    idealTick,
    marker,
    speedLabel,
    svgEl('text', { class: 'ci-muted', x: AXIS.x, y: 262 }, '0'),
    svgEl('text', { class: 'ci-muted', x: AXIS.x + AXIS.width, y: 262, 'text-anchor': 'end' }, `${AXIS.max} m/s`),
    legend,
    statusLabel,
  );

  let values: BankedValues;
  let calc: ReturnType<typeof computeBanked>;

  const speedX = (speed: number): number => AXIS.x + (clamp(speed, 0, AXIS.max) / AXIS.max) * AXIS.width;

  function draw() {
    const { angle, mu, speed } = values;
    const theta = (angle * Math.PI) / 180;
    const sin = Math.sin(theta);
    const cos = Math.cos(theta);
    const u = { x: cos, y: -sin }; // up the slope
    const n = { x: -sin, y: -cos }; // normal to the road, away from it
    const { at, curve } = calc;

    // Road: a line through the contact point under the car, with the ground filled below it.
    const contact = { x: CAR.x - n.x * CAR_HALF_HEIGHT, y: CAR.y - n.y * CAR_HALF_HEIGHT };
    const up = Math.min((385 - contact.x) / cos, (contact.y - 30) / sin);
    const down = Math.min((contact.x - 15) / cos, (GROUND_Y - contact.y) / sin);
    const a = { x: contact.x - u.x * down, y: contact.y - u.y * down };
    const b = { x: contact.x + u.x * up, y: contact.y + u.y * up };
    ground.setAttribute('points', [a, b, { x: b.x, y: GROUND_Y }, { x: a.x, y: GROUND_Y }].map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
    car.setAttribute('transform', `translate(${CAR.x} ${CAR.y}) rotate(${(-angle).toFixed(2)})`);

    // Angle marker on the ground side: a horizontal dashed line and an arc up to the road.
    const r = 46;
    horizontal.setAttribute('x1', contact.x.toFixed(1));
    horizontal.setAttribute('y1', contact.y.toFixed(1));
    horizontal.setAttribute('x2', (contact.x + r + 6).toFixed(1));
    horizontal.setAttribute('y2', contact.y.toFixed(1));
    arc.setAttribute('d', `M${(contact.x + r).toFixed(1)},${contact.y.toFixed(1)} A${r},${r} 0 0 0 ${(contact.x + r * cos).toFixed(1)},${(contact.y - r * sin).toFixed(1)}`);
    angleLabel.setAttribute('x', (contact.x + r + 10).toFixed(1));
    angleLabel.setAttribute('y', (contact.y + 15).toFixed(1));
    angleLabel.textContent = `θ = ${formatNumber(angle, 0)}°`;

    // Forces from the car centre, in units of m g. One scale for all of them so their lengths can be compared.
    const unit = Math.min(MAX_UNIT, MAX_ARROW / Math.max(at.normal, Math.abs(at.friction), 1));
    const dashed = !calc.holds;
    weight.set(CAR.x, CAR.y, CAR.x, CAR.y + unit);
    placeLabel(weightLabel, 'm g', CAR.x + 20, Math.max(CAR.y + unit + 8, CAR.y + 46));
    normal.setDashed(dashed);
    normal.set(CAR.x, CAR.y, CAR.x + n.x * at.normal * unit, CAR.y + n.y * at.normal * unit);
    placeLabel(normalLabel, `${dashed ? 'N perlu' : 'N'} = ${formatFixed(at.normal, 2)} m g`, CAR.x + n.x * (at.normal * unit + 14), CAR.y + n.y * (at.normal * unit + 14) + (dashed ? -8 : 4));
    friction.setDashed(dashed);
    const sign = at.friction >= 0 ? 1 : -1;
    const length = Math.abs(at.friction) * unit;
    friction.set(CAR.x, CAR.y, CAR.x + u.x * sign * length, CAR.y + u.y * sign * length);
    const frictionText = `${dashed ? 'f perlu' : 'f'} = ${formatFixed(Math.abs(at.friction), 2)} m g`;
    // Keep the label clear of the car: past the arrow tip or the car's end, plus half the label's width along the road.
    const labelDistance = Math.max(length, CAR_HALF_LENGTH) + 10 + (textWidth(frictionText) / 2) * Math.abs(u.x);
    placeLabel(frictionLabel, frictionText, CAR.x + u.x * sign * labelDistance + n.x * 12, Math.min(CAR.y + u.y * sign * labelDistance + n.y * 12 + 4, GROUND_Y + 6));

    // Speed bar: the safe range, the ideal speed and the current speed.
    const lo = curve.minSpeed;
    const hi = Number.isFinite(curve.maxSpeed) ? curve.maxSpeed : AXIS.max;
    const x0 = speedX(lo);
    const x1 = speedX(hi);
    band.setAttribute('x', (x1 - x0 < 3 ? x0 - 1.5 : x0).toFixed(1));
    band.setAttribute('width', Math.max(3, x1 - x0).toFixed(1));
    idealTick.setAttribute('x1', speedX(curve.idealSpeed).toFixed(1));
    idealTick.setAttribute('x2', speedX(curve.idealSpeed).toFixed(1));
    const mx = speedX(speed);
    marker.setAttribute('points', `${mx.toFixed(1)},${AXIS.y - 1} ${(mx - 6).toFixed(1)},${AXIS.y - 11} ${(mx + 6).toFixed(1)},${AXIS.y - 11}`);
    marker.setAttribute('fill', calc.holds ? COLORS.friction : COLORS.warning);
    placeLabel(speedLabel, `v = ${formatFixed(speed, 0)} m/s`, mx, AXIS.y - 16);
    legend.textContent =
      mu === 0
        ? `Tanpa gesekan: hanya aman tepat di v ideal = ${formatFixed(curve.idealSpeed, 2)} m/s`
        : `v min = ${formatFixed(lo, 2)} | v ideal = ${formatFixed(curve.idealSpeed, 2)} | v maks = ${Number.isFinite(curve.maxSpeed) ? formatFixed(curve.maxSpeed, 2) : 'tak terbatas'} m/s`;
    statusLabel.setAttribute('class', calc.holds ? 'ci-ok' : 'ci-bad');
    statusLabel.textContent = (mu === 0 && FRICTIONLESS_TEXT[calc.status]) || STATUS_TEXT[calc.status];
  }

  function readout(): Readout {
    const { radius, angle, mu, speed } = values;
    const { at, curve } = calc;
    const g = STANDARD_GRAVITY;
    const tan = Math.tan((angle * Math.PI) / 180);
    const maxText = Number.isFinite(curve.maxSpeed) ? formatFixed(curve.maxSpeed, 2) : 'tak terbatas';
    const direction = Math.abs(at.friction) < IDEAL_TOLERANCE ? 'tidak ada' : at.friction > 0 ? 'ke atas lereng' : 'ke bawah lereng';
    let note: string;
    switch (calc.status) {
      case 'ideal':
        note = 'Di kecepatan ideal komponen mendatar gaya normal saja sudah cukup sebagai gaya sentripetal, sehingga gesekan tidak diperlukan.';
        break;
      case 'aman-atas':
        note = 'Mobil lebih lambat daripada kecepatan ideal: ia cenderung merosot ke bawah lereng, dan gesekan statis ke atas lereng menahannya. Gaya sentripetal adalah jumlah komponen mendatar dari gaya normal dan gesekan.';
        break;
      case 'aman-bawah':
        note = 'Mobil lebih cepat daripada kecepatan ideal: ia cenderung naik ke luar tikungan, dan gesekan statis ke bawah lereng menahannya. Gaya sentripetal adalah jumlah komponen mendatar dari gaya normal dan gesekan.';
        break;
      default:
        note = `Gesekan yang diperlukan agar mobil tetap pada lintasan melingkar (${formatFixed(Math.abs(at.friction), 3)} m g) melebihi gesekan maksimum μ N (${formatFixed(mu * at.normal, 3)} m g), jadi mobil ${calc.status === 'tergelincir-ke-atas' ? 'tergelincir ke atas (keluar tikungan)' : 'tergelincir ke bawah (ke dalam tikungan)'}. Panah putus-putus adalah besar N dan f yang diperlukan agar tetap melingkar; gaya sebenarnya berbeda karena mobil tidak lagi mengikuti lingkaran.`;
    }
    note += mu === 0 ? ' Tanpa gesekan hanya ada satu kecepatan yang aman: kecepatan ideal.' : ' Dengan gesekan, kecepatan yang aman berupa rentang, dari v min sampai v maks.';
    return {
      formulaHtml:
        `v<sub>ideal</sub> = √(r g tan θ) = √(${formatNumber(radius, 0)} × ${formatFixed(g, 2)} × ${formatFixed(tan, 3)}) = <b>${formatFixed(curve.idealSpeed, 2)}</b> m/s<br>` +
        `v<sub>min</sub> = <b>${formatFixed(curve.minSpeed, 2)}</b> m/s, v<sub>maks</sub> = <b>${maxText}</b> m/s<br>` +
        `a = v² / r = ${formatFixed(speed, 0)}² / ${formatNumber(radius, 0)} = <b>${formatFixed(calc.acceleration, 2)}</b> m/s², N = m (g cos θ + a sin θ) = <b>${formatFixed(at.normal, 3)}</b> m g, f = m (g sin θ − a cos θ) = <b>${(Math.abs(at.friction) < 0.0005 ? '0,000' : formatFixed(at.friction, 3).replace('-', '−'))}</b> m g`,
      items: [
        { label: 'Jari-jari tikungan (r)', value: formatNumber(radius, 0), unit: 'm' },
        { label: 'Sudut kemiringan (θ)', value: formatNumber(angle, 0), unit: '°' },
        { label: 'Koefisien gesek (μ)', value: formatFixed(mu, 2), unit: '' },
        { label: 'Kecepatan mobil (v)', value: formatFixed(speed, 0), unit: 'm/s' },
        { label: 'Percepatan ke pusat (v²/r)', value: formatFixed(calc.acceleration, 2), unit: 'm/s²' },
        { label: 'Kecepatan ideal', value: formatFixed(curve.idealSpeed, 2), unit: 'm/s' },
        { label: 'Kecepatan minimum (v min)', value: formatFixed(curve.minSpeed, 2), unit: 'm/s' },
        { label: 'Kecepatan maksimum (v maks)', value: maxText, unit: Number.isFinite(curve.maxSpeed) ? 'm/s' : '' },
        { label: 'Gaya normal (N)', value: formatFixed(at.normal, 3), unit: '× m g' },
        { label: 'Gaya gesek (f), searah lereng', value: formatFixed(Math.abs(at.friction), 3), unit: '× m g' },
        { label: 'Arah gesekan', value: direction, unit: '' },
        { label: 'Gesekan terpakai (f / μN)', value: Number.isFinite(at.frictionUse) ? formatNumber(at.frictionUse * 100, 0) : 'tanpa gesekan', unit: Number.isFinite(at.frictionUse) ? '%' : '' },
        { label: 'Status', value: calc.holds ? 'aman' : calc.status === 'tergelincir-ke-atas' ? 'tergelincir ke atas' : 'tergelincir ke bawah', unit: '' },
      ],
      note,
      done: true,
    };
  }

  return {
    update(next: BankedValues): Readout {
      values = next;
      calc = computeBanked(values);
      draw();
      return readout();
    },
    tick(): Readout {
      return readout();
    },
    reset(): void {},
    destroy(): void {
      root.remove();
    },
  };
}
