// Lanjut level: a car on a banked curve, seen from behind (cross-section; the centre of the curve is on the left, the
// outer edge of the road is higher). Static scene: forces and speed limits from the closed formulas in
// core/physics/circular.ts. Normal force N, friction f (along the slope, positive up the slope) and the weight m g are
// drawn in units of m g, so the car's mass never appears. Speed bar: v min ... v ideal ... v max.
import { formatFixed, formatNumber } from '../../../core/format';
import { bankedCurve } from '../../../core/physics/circular';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { arc, createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, clamp, mountSvg, placeLabel, textWidth } from './view';

// Drawing geometry (viewBox 0 0 400 300).
const CAR = { x: 50, y: 62 }; // car centre: px from the middle of the stage and above the ground line
const ROAD_DEPTH = 84; // px along the road
const CAR_LENGTH = 60;
const CAR_HALF_LENGTH = 32;
const CAR_HALF_HEIGHT = 14;
const GROUND_Y = 180; // screen height of the ground line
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

  const picture = createPicture3d(svg, { cx: 200, cy: GROUND_Y, scale: 1, yaw: 0.15, pitch: 0.22 }, (view) => {
    const theta = (values.angle * Math.PI) / 180;
    const [sin, cos] = [Math.sin(theta), Math.cos(theta)];
    const u: Vec3 = [cos, sin, 0]; // up the slope
    const n: Vec3 = [-sin, cos, 0]; // normal to the road, away from it
    const { at } = calc;
    const center: Vec3 = [CAR.x, CAR.y, 0];
    const from = (along: number, out: number, z = 0): Vec3 => [CAR.x + u[0] * along + n[0] * out, CAR.y + u[1] * along + n[1] * out, z];

    // Road: a bank of earth whose top passes under the car.
    const contact = from(0, -CAR_HALF_HEIGHT);
    const up = Math.min((165 - contact[0]) / cos, (145 - contact[1]) / sin);
    const down = Math.min((contact[0] + 180) / cos, contact[1] / sin);
    const low: [number, number] = [contact[0] - cos * down, contact[1] - sin * down];
    const high: [number, number] = [contact[0] + cos * up, contact[1] + sin * up];
    const corners: [number, number][] = low[1] > 0.5 ? [[low[0], 0], [high[0], 0], high, low] : [[low[0], 0], [high[0], 0], high];
    view.prism(corners, 0, ROAD_DEPTH, '#475569', { bias: -900 });
    const front = ROAD_DEPTH / 2;
    const foot: Vec3 = [contact[0], contact[1], front];
    view.line([foot, [foot[0] + 52, foot[1], front]], '#cbd5e1', 1, { dash: '3 3', bias: 300 });
    view.line(arc(foot, 46, 0, theta), '#cbd5e1', 1, { bias: 300 });
    view.label([foot[0] + 56, foot[1], front], 'ci-muted', `θ = ${formatNumber(values.angle, 0)}°`, { dy: 15 });

    // Car seen from behind.
    for (const side of [-1, 1]) for (const z of [-20, 20]) view.box(from(side * (CAR_HALF_LENGTH - 7), -CAR_HALF_HEIGHT + 4, z), [9, 9, 12], '#1e293b', { turn: theta, bias: -30 });
    view.box(from(0, -2), [2 * CAR_HALF_LENGTH, 16, CAR_LENGTH], '#3b82f6', { turn: theta });
    view.box(from(0, 11, -4), [2 * CAR_HALF_LENGTH - 16, 11, CAR_LENGTH - 24], '#cbd5e1', { turn: theta, bias: 30 });

    // Forces from the car centre, in units of m g. One scale for all of them so their lengths can be compared.
    const unit = Math.min(MAX_UNIT, MAX_ARROW / Math.max(at.normal, Math.abs(at.friction), 1));
    const look = calc.holds ? { bias: 500 } : { bias: 500, dash: '4 2' }; // dashed: needed but not available
    const need = calc.holds ? '' : ' perlu';
    view.arrow(center, [CAR.x, CAR.y - unit, 0], COLORS.weight, 4, { bias: 500 });
    view.label([CAR.x, CAR.y - unit, 0], 'ci-strong', 'm g', { dx: 20, dy: 4 });
    view.arrow(center, from(0, at.normal * unit), COLORS.normal, 4, look);
    view.label(from(0, at.normal * unit + 12), 'ci-strong', `N${need} = ${formatFixed(at.normal, 2)} m g`);
    const sign = at.friction >= 0 ? 1 : -1;
    const length = Math.abs(at.friction) * unit;
    view.arrow(center, from(sign * length, 0), COLORS.friction, 4, look);
    const frictionText = `f${need} = ${formatFixed(Math.abs(at.friction), 2)} m g`;
    // Keep the label clear of the car: past the arrow tip or the car's end, plus half the label's width along the road.
    const away = Math.max(length, CAR_HALF_LENGTH) + 10 + (textWidth(frictionText) / 2) * cos;
    view.label(from(sign * away, 14), 'ci-strong', frictionText, { dy: 4 });
    view.arrow([-130, 146, 0], [-184, 146, 0], COLORS.centripetal, 4);
    view.label([-190, 130, 0], 'ci-muted', 'ke pusat tikungan', { anchor: 'start', dy: 4 });
  }, 'ci-halo', { yaw: 0.45, pitch: [0.1, 0.4] });

  const speedX = (speed: number): number => AXIS.x + (clamp(speed, 0, AXIS.max) / AXIS.max) * AXIS.width;

  function draw() {
    const { mu, speed } = values;
    const { curve } = calc;
    picture.redraw();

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
    reset(): void {
      picture.resetView();
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
