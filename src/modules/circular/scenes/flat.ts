// Menengah level: a car on a flat curve of radius r. Static friction supplies the centripetal force: the car needs
// m v^2 / r and the road can give at most mu m g, so it holds while v <= sqrt(mu g r). If friction is not enough the
// car can no longer follow the circle. The scene draws the limiting case of no sideways force at all: a straight
// line along the tangent at constant speed (real sliding friction still bends and slows the car a little). Positions come from formulas (core/physics/circular.ts), not from integration. The curve is drawn
// to the scale of the stage, not of the real radius.
import { formatFixed, formatNumber } from '../../../core/format';
import { flatCurve } from '../../../core/physics/circular';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, REAL_SECONDS, clamp, createArrow, formatForce, mountSvg, onCircle, placeLabel, rateNote, tangent } from './view';

export const LAPS = 2;
/** Real seconds the skid out of the curve takes on screen. */
const SKID_SECONDS = 5;

// Drawing geometry (viewBox 0 0 400 300).
const CX = 120;
const CY = 150;
const ROAD_WIDTH = 26;
const X_STOP = 52; // the skidding car stops here, with room left for its arrow
const START_ANGLE = Math.PI / 2; // the car starts at the top of the circle, moving left (counter-clockwise)
const pxRadius = (r: number): number => 40 + ((r - 20) * 55) / 80; // 20 m -> 40 px, 100 m -> 95 px
const PANEL_X = 240;
const PANEL_W = 150;
const AXIS_MAX = 35; // m/s, the speed slider's maximum is 30

export interface FlatValues {
  mass: number;
  radius: number;
  mu: number;
  speed: number;
}

/** Pure physics for this scene: forces, v max, the angular speed on the circle and the length of the run. */
export function computeFlat({ mass, radius, mu, speed }: FlatValues) {
  const curve = flatCurve(mass, radius, mu, speed);
  const omega = speed / radius;
  const pxPerMeter = pxRadius(radius) / radius;
  const skidDuration = (CX - X_STOP) / (speed * pxPerMeter);
  return { ...curve, omega, pxPerMeter, duration: curve.safe ? (LAPS * 2 * Math.PI) / omega : skidDuration };
}

export function createScene(host: HTMLElement): Scene<FlatValues> {
  const { root, svg } = mountSvg(host, 'Mobil di tikungan datar dilihat dari atas, dengan batang gaya yang diperlukan dan gaya gesek maksimum');
  const road = svgEl('circle', { class: 'ci-road', cx: CX, cy: CY, 'stroke-width': ROAD_WIDTH });
  const lane = svgEl('circle', { class: 'ci-lane', cx: CX, cy: CY });
  const skidPath = svgEl('line', { class: 'ci-guide', stroke: COLORS.warning });
  const car = svgEl('g');
  car.append(
    svgEl('rect', { class: 'ci-car', x: -12, y: -6, width: 24, height: 12, rx: 3 }),
    svgEl('rect', { class: 'ci-car-front', x: 5, y: -4, width: 5, height: 8, rx: 1 }),
  );
  svg.append(road, lane, svgEl('circle', { cx: CX, cy: CY, r: 3, fill: '#94a3b8' }), skidPath, car);
  const velocity = createArrow(svg, COLORS.velocity, 4);
  const friction = createArrow(svg, COLORS.friction, 4);
  const velocityLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const frictionLabel = svgEl('text', { class: 'ci-strong ci-halo' });
  const timeLabel = svgEl('text', { class: 'ci-strong', x: 390, y: 18, 'text-anchor': 'end' });
  const statusLabel = svgEl('text', { class: 'ci-ok', x: 200, y: 290, 'text-anchor': 'middle' });
  svg.append(velocityLabel, frictionLabel);

  // Right panel: needed force bar, available force bar, speed bar.
  const needLabel = svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 38 }, 'Diperlukan: m v²/r');
  const needBar = svgEl('rect', { x: PANEL_X, y: 44, height: 12, rx: 2 });
  const needValue = svgEl('text', { class: 'ci-strong', x: PANEL_X, y: 70 });
  const availLabel = svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 94 }, 'Maksimum: μ m g');
  const availBar = svgEl('rect', { x: PANEL_X, y: 100, height: 12, rx: 2, fill: COLORS.friction });
  const availValue = svgEl('text', { class: 'ci-strong', x: PANEL_X, y: 126 });
  const speedBand = svgEl('rect', { x: PANEL_X, y: 158, height: 10, fill: COLORS.friction, opacity: 0.55 });
  const speedMarker = svgEl('polygon', { fill: '#f8fafc' });
  const speedText = svgEl('text', { class: 'ci-strong', x: PANEL_X, y: 202 });
  const maxText = svgEl('text', { class: 'ci-strong', x: PANEL_X, y: 212 });
  const px = (speed: number): number => PANEL_X + (clamp(speed, 0, AXIS_MAX) / AXIS_MAX) * PANEL_W;
  svg.append(
    svgEl('text', { class: 'ci-muted', x: 10, y: 18 }, 'Tikungan datar, dilihat dari atas'),
    timeLabel,
    needLabel,
    needBar,
    needValue,
    availLabel,
    availBar,
    availValue,
    svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 148 }, 'Kecepatan: hijau = aman'),
    svgEl('rect', { class: 'ci-track', x: PANEL_X, y: 158, width: PANEL_W, height: 10 }),
    speedBand,
    speedMarker,
    svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 188 }, '0'),
    svgEl('text', { class: 'ci-muted', x: PANEL_X + PANEL_W, y: 188, 'text-anchor': 'end' }, `${AXIS_MAX} m/s`),
    speedText,
    maxText,
    svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 236 }, 'Massa ada di kedua sisi dan'),
    svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 248 }, 'saling meniadakan: v maks'),
    svgEl('text', { class: 'ci-muted', x: PANEL_X, y: 260 }, 'tidak bergantung pada massa.'),
    statusLabel,
  );

  let values: FlatValues;
  let calc: ReturnType<typeof computeFlat>;
  let rate = 1;
  let t = 0;
  let done = false;

  function layout() {
    calc = computeFlat(values);
    rate = calc.safe ? Math.max(1, calc.duration / REAL_SECONDS) : calc.duration / SKID_SECONDS;
    const radiusPx = pxRadius(values.radius);
    road.setAttribute('r', radiusPx.toFixed(1));
    lane.setAttribute('r', radiusPx.toFixed(1));

    // Force bars share one scale: the longer of the two fills the track.
    const scale = PANEL_W / Math.max(calc.needed, calc.available);
    needBar.setAttribute('width', Math.max(2, calc.needed * scale).toFixed(1));
    needBar.setAttribute('fill', calc.safe ? COLORS.velocity : COLORS.warning);
    availBar.setAttribute('width', Math.max(2, calc.available * scale).toFixed(1));
    needValue.textContent = `${formatForce(calc.needed)} N`;
    availValue.textContent = `${formatForce(calc.available)} N`;

    // Speed bar: green up to v max, a marker at the current speed.
    const maxX = px(calc.maxSpeed);
    speedBand.setAttribute('width', (maxX - PANEL_X).toFixed(1));
    const x = px(values.speed);
    speedMarker.setAttribute('points', `${x.toFixed(1)},157 ${(x - 5).toFixed(1)},149 ${(x + 5).toFixed(1)},149`);
    speedText.textContent = `v = ${formatFixed(values.speed, 0)} m/s`;
    maxText.textContent = `v maks = ${formatFixed(calc.maxSpeed, 2)} m/s`;

    statusLabel.setAttribute('class', calc.safe ? 'ci-ok' : 'ci-bad');
    statusLabel.textContent = calc.safe ? 'Aman: gesekan cukup, mobil tetap di lingkaran' : 'Tergelincir keluar, lurus menyinggung lingkaran';

    // Dashed tangent line the skidding car will follow.
    const startY = CY - radiusPx;
    skidPath.setAttribute('visibility', calc.safe ? 'hidden' : 'visible');
    skidPath.setAttribute('x1', String(CX));
    skidPath.setAttribute('y1', startY.toFixed(1));
    skidPath.setAttribute('x2', String(X_STOP));
    skidPath.setAttribute('y2', startY.toFixed(1));
  }

  function draw() {
    const time = Math.min(t, calc.duration);
    const radiusPx = pxRadius(values.radius);
    let pos: { x: number; y: number };
    let heading: { x: number; y: number };
    if (calc.safe) {
      const angle = START_ANGLE + calc.omega * time;
      pos = onCircle(CX, CY, radiusPx, angle);
      heading = tangent(angle);
    } else {
      pos = { x: Math.max(X_STOP, CX - values.speed * calc.pxPerMeter * time), y: CY - radiusPx };
      heading = { x: -1, y: 0 };
    }
    car.setAttribute('transform', `translate(${pos.x.toFixed(1)} ${pos.y.toFixed(1)}) rotate(${((Math.atan2(heading.y, heading.x) * 180) / Math.PI).toFixed(1)})`);
    timeLabel.textContent = `t = ${formatFixed(time, 2)} s`;

    const startV = { x: pos.x + heading.x * 13, y: pos.y + heading.y * 13 };
    const tipV = { x: startV.x + heading.x * 30, y: startV.y + heading.y * 30 };
    velocity.set(startV.x, startV.y, tipV.x, tipV.y);
    placeLabel(velocityLabel, 'v', tipV.x + heading.x * 9, tipV.y + heading.y * 9 + 4);

    if (calc.safe) {
      // Friction points to the centre; its length shows how much of the available friction is used.
      const inward = { x: (CX - pos.x) / radiusPx, y: (CY - pos.y) / radiusPx };
      const length = Math.min(10 + 24 * Math.min(1, calc.needed / calc.available), radiusPx - 16);
      const start = { x: pos.x + inward.x * 7, y: pos.y + inward.y * 7 };
      const tip = { x: start.x + inward.x * length, y: start.y + inward.y * length };
      friction.set(start.x, start.y, tip.x, tip.y);
      placeLabel(frictionLabel, 'f', tip.x + inward.y * 11, tip.y - inward.x * 11 + 4);
    } else {
      friction.hide();
      frictionLabel.textContent = '';
    }
  }

  function readout(): Readout {
    const time = Math.min(t, calc.duration);
    done = t >= calc.duration;
    const { mass, radius, mu, speed } = values;
    let note = calc.safe
      ? 'Gaya gesek statis antara ban dan jalan berperan sebagai gaya sentripetal: ia menunjuk ke pusat dan besarnya m v²/r selama tidak melebihi μ m g. Ini bukan gaya tambahan di luar gesekan. Massa mobil ada di kedua sisi dan saling meniadakan, jadi kecepatan maksimum tidak bergantung pada massa.'
      : `Gaya gesek maksimum (${formatForce(calc.available)} N) lebih kecil daripada gaya yang diperlukan (${formatForce(calc.needed)} N), jadi mobil tidak dapat mengikuti lingkaran. Mobil tidak dilempar ke luar oleh gaya sentrifugal: tanpa gaya yang cukup ke pusat, ia melebar ke luar. Simulasi menggambar batasnya, yaitu garis lurus menyinggung lingkaran (hukum pertama Newton, seandainya tidak ada gaya ke samping sama sekali); gesekan kinetik nyata masih membelokkan dan memperlambat mobil sedikit.`;
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk menjalankan mobil. ${note}`;
    else if (done) note = `${calc.safe ? `Selesai setelah ${LAPS} putaran.` : 'Mobil sudah keluar dari tikungan.'} ${note}`;
    return {
      formulaHtml:
        'F<sub>perlu</sub> = m v² / r, f<sub>maks</sub> = μ m g, v<sub>maks</sub> = √(μ g r)<br>' +
        `F<sub>perlu</sub> = ${formatNumber(mass, 0)} × ${formatFixed(speed, 0)}² / ${formatNumber(radius, 0)} = <b>${formatForce(calc.needed)}</b> N, f<sub>maks</sub> = ${formatFixed(mu, 2)} × ${formatNumber(mass, 0)} × ${formatFixed(STANDARD_GRAVITY, 2)} = <b>${formatForce(calc.available)}</b> N<br>` +
        `v<sub>maks</sub> = √(${formatFixed(mu, 2)} × ${formatFixed(STANDARD_GRAVITY, 2)} × ${formatNumber(radius, 0)}) = <b>${formatFixed(calc.maxSpeed, 2)}</b> m/s`,
      items: [
        { label: 'Massa mobil (m)', value: formatNumber(mass, 0), unit: 'kg' },
        { label: 'Jari-jari tikungan (r)', value: formatNumber(radius, 0), unit: 'm' },
        { label: 'Koefisien gesek (μ)', value: formatFixed(mu, 2), unit: '' },
        { label: 'Kecepatan mobil (v)', value: formatFixed(speed, 0), unit: 'm/s' },
        { label: 'Percepatan ke pusat jika melingkar (v²/r)', value: formatFixed((speed * speed) / radius, 2), unit: 'm/s²' },
        { label: 'Gaya yang diperlukan (m v²/r)', value: formatForce(calc.needed), unit: 'N' },
        { label: 'Gaya gesek maksimum (μ m g)', value: formatForce(calc.available), unit: 'N' },
        { label: 'Kecepatan maksimum (v maks)', value: formatFixed(calc.maxSpeed, 2), unit: 'm/s' },
        { label: 'Status', value: calc.safe ? 'aman' : 'tergelincir keluar', unit: '' },
        { label: 'Waktu (t)', value: formatFixed(time, 2), unit: 's' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: FlatValues): Readout {
      values = next;
      t = 0;
      done = false;
      layout();
      draw();
      return readout();
    },
    tick(dt: number): Readout {
      if (!done) {
        t += dt * rate;
        draw();
      }
      return readout();
    },
    reset(): void {
      t = 0;
      done = false;
      if (values) draw();
    },
    destroy(): void {
      root.remove();
    },
  };
}
