// Lanjut level: a satellite on a circular orbit at altitude h. Top left: orbit and Earth to scale. Top right: the daily clock
// offsets from speed (negative), gravity (positive) and their sum, from clockOffsets(). Bottom: net offset against altitude with
// its zero. The daily range error is c times the net offset (illustrative, if nothing were corrected).
// Played, the satellite runs along its inclined 3D orbit for one day at HOURS_PER_SECOND; the bars then show the offsets collected so
// far and end at the daily values.
import { formatNumber } from '../../../core/format';
import { EARTH_RADIUS, clockOffsets, orbitPeriod, orbitSpeed, signalDistance } from '../../../core/physics/gps';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, dot, fixed, line, mountSvg, px, rich, signed } from './view';

export interface RelativityValues {
  /** Altitude above the ground, km. */
  altitude: number;
}

const ORBIT = { x: 76, y: 90, scale: 60 / 42.371e6 };
const INCLINATION = (55 * Math.PI) / 180; // of the GPS orbits
const ORBIT_PARTS = 48;
const HOURS_PER_SECOND = 1.5; // time lapse
const DAY = 24; // h
const BARS = { zero: 246, scale: 2.5, top: 24, row: 38 };
const CHART = { left: 44, right: 388, top: 178, bottom: 268, minY: -30, maxY: 50, maxKm: 36000, minKm: 200 };

/** Net offset is zero where r = 1.5 R (speed term GM/2r equals gravity term GM/R - GM/r), so h = R/2. */
const ZERO_ALTITUDE_KM = EARTH_RADIUS / 2 / 1000;

const radiusAt = (altitudeKm: number) => EARTH_RADIUS + altitudeKm * 1000;
const chartX = (altitudeKm: number) => CHART.left + (altitudeKm / CHART.maxKm) * (CHART.right - CHART.left);
const chartY = (net: number) => CHART.bottom - ((net - CHART.minY) / (CHART.maxY - CHART.minY)) * (CHART.bottom - CHART.top);

const CURVE = Array.from({ length: 180 }, (_, i) => {
  const altitude = CHART.minKm + (i / 179) ** 2 * (CHART.maxKm - CHART.minKm);
  return `${px(chartX(altitude))},${px(chartY(clockOffsets(radiusAt(altitude)).net))}`;
}).join(' ');

/** Range error in km from 1 km up, otherwise in m. */
function errorParts(metres: number): { value: string; unit: string } {
  return metres >= 1000 ? { value: fixed(metres / 1000, 2), unit: 'km' } : { value: fixed(metres, 0), unit: 'm' };
}

export function createScene(host: HTMLElement): Scene<RelativityValues> {
  const { root, svg } = mountSvg(
    host,
    'Orbit satelit, batang selisih jam karena laju dan gravitasi, dan grafik selisih neto terhadap ketinggian',
  );
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: ORBIT.x, cy: ORBIT.y, scale: 1, yaw: 0.5, pitch: 0.35 };
  const view = createView3d(camera, rich);
  const orbit = attachOrbit(svg, camera, () => render());
  let readout: Readout;
  let values: RelativityValues;
  let time: number | null = null; // s since Mulai; null shows the finished picture

  const render = (): Readout => {
    const radius = radiusAt(values.altitude);
    const offsets = clockOffsets(radius);
    const speed = orbitSpeed(radius);
    const hours = orbitPeriod(radius) / 3600;
    const error = errorParts(signalDistance(Math.abs(offsets.net) * 1e-6));
    const altitudeText = formatNumber(values.altitude, 0);
    const passed = time === null ? DAY : Math.min(DAY, time * HOURS_PER_SECOND); // h
    const share = passed / DAY;
    layer.replaceChildren();

    // orbit to scale
    rich(layer, 'gp-muted', 8, 16, 'Orbit (berskala)');
    const orbitPx = radius * ORBIT.scale;
    const place = (angle: number): Vec3 => [orbitPx * Math.cos(angle), orbitPx * Math.sin(angle) * Math.sin(INCLINATION), -orbitPx * Math.sin(angle) * Math.cos(INCLINATION)];
    // short pieces, so that the far side of the orbit is hidden behind the Earth
    for (let i = 0; i < ORBIT_PARTS; i += 1) {
      const a = (2 * Math.PI * i) / ORBIT_PARTS;
      view.line([place(a), place(a + (1.1 * Math.PI) / ORBIT_PARTS)], '#94a3b8', 1.3);
    }
    view.ball([0, 0, 0], EARTH_RADIUS * ORBIT.scale, COLORS.earth);
    const angle = (time === null ? 0.8 : 0.8 + (2 * Math.PI * passed) / hours);
    const [sx, sy, sz] = place(angle);
    view.box([sx, sy, sz], [5, 5, 5], '#e2e8f0', { bias: 3 });
    for (const side of [-1, 1]) view.box([sx + side * 7, sy, sz], [8, 1.5, 5], '#38bdf8', { bias: 3 });
    view.paint(layer);
    rich(layer, 'gp-muted', ORBIT.x, 156, time === null ? 'geser untuk memutar' : `${fixed(passed, 1)} jam`, 'middle');

    // offset bars
    const rows = [
      { label: 'Karena laju', value: offsets.speed * share, color: COLORS.speed },
      { label: 'Karena gravitasi', value: offsets.gravity * share, color: COLORS.gravity },
      { label: 'Neto', value: offsets.net * share, color: COLORS.net },
    ];
    rich(layer, 'gp-muted', 160, 16, time === null ? 'Selisih jam satelit terhadap jam di Bumi' : `Selisih jam satelit setelah ${fixed(passed, 1)} jam`);
    rows.forEach((row, i) => {
      const y = BARS.top + i * BARS.row;
      rich(layer, 'gp-text', 160, y + 12, row.label);
      rich(layer, 'gp-strong', 390, y + 12, `${signed(row.value, 2)} ${time === null ? 'μs/hari' : 'μs'}`, 'end', row.color);
      const width = Math.abs(row.value) * BARS.scale;
      layer.append(
        svgEl('rect', { x: px(row.value < 0 ? BARS.zero - width : BARS.zero), y: y + 18, width: px(width), height: 11, fill: row.color }),
      );
      line(layer, BARS.zero, y + 15, BARS.zero, y + 32, '#e2e8f0', 1);
    });
    rich(layer, 'gp-muted', 160, 148, '← lebih lambat');
    rich(layer, 'gp-muted', 390, 148, 'lebih cepat →', 'end');

    // net offset against altitude
    rich(layer, 'gp-muted', 8, 169, 'Neto (μs/hari) terhadap ketinggian (km)');
    for (const tick of [-20, 0, 20, 40]) {
      const y = chartY(tick);
      layer.append(svgEl('line', { class: tick === 0 ? 'gp-axis' : 'gp-grid', x1: CHART.left, x2: CHART.right, y1: px(y), y2: px(y) }));
      rich(layer, 'gp-muted', CHART.left - 5, y + 3.5, signed(tick, 0), 'end');
    }
    for (const tick of [0, 10000, 20000, 30000]) {
      layer.append(svgEl('line', { class: 'gp-grid', x1: px(chartX(tick)), x2: px(chartX(tick)), y1: CHART.top, y2: CHART.bottom }));
      rich(layer, 'gp-muted', chartX(tick), CHART.bottom + 12, formatNumber(tick, 0), 'middle');
    }
    layer.append(svgEl('polyline', { points: CURVE, fill: 'none', stroke: COLORS.net, 'stroke-width': 2, 'stroke-linejoin': 'round' }));
    dot(layer, chartX(ZERO_ALTITUDE_KM), chartY(0), 3, '#e2e8f0');
    rich(layer, 'gp-text', chartX(ZERO_ALTITUDE_KM) + 10, chartY(0) + 15, `nol di sekitar ${formatNumber(ZERO_ALTITUDE_KM, 0)} km`);
    line(layer, chartX(values.altitude), CHART.top, chartX(values.altitude), CHART.bottom, COLORS.other, 1, '3 3');
    dot(layer, chartX(values.altitude), chartY(offsets.net), 5, COLORS.other);
    rich(layer, 'gp-strong', 200, 295, `h = ${altitudeText} km: galat jarak ${error.value} ${error.unit}/hari bila tidak dikoreksi`, 'middle');

    readout = {
      formulaHtml:
        `v = √(GM/r) = <b>${fixed(speed / 1000, 3)} km/s</b>; T = 2π√(r<sup>3</sup>/GM) = <b>${fixed(hours, 2)} jam</b>` +
        `<br>laju: −v<sup>2</sup>/(2c<sup>2</sup>) × 1 hari = ${signed(offsets.speed, 2)} μs/hari` +
        `<br>gravitasi: (GM/c<sup>2</sup>)(1/R − 1/r) × 1 hari = ${signed(offsets.gravity, 2)} μs/hari` +
        `<br>neto = <b>${signed(offsets.net, 2)} μs/hari</b>; galat jarak = c × ${fixed(Math.abs(offsets.net), Math.abs(offsets.net) < 1 ? 3 : 2)} μs = <b>${error.value} ${error.unit}</b> per hari`,
      items: [
        { label: 'Ketinggian (h)', value: altitudeText, unit: 'km' },
        { label: 'Jari-jari orbit (r = R + h)', value: formatNumber(radius / 1000, 0), unit: 'km' },
        { label: 'Laju orbit (v)', value: fixed(speed / 1000, 3), unit: 'km/s' },
        { label: 'Periode orbit (T)', value: fixed(hours, 2), unit: 'jam' },
        { label: 'Selisih jam karena laju', value: signed(offsets.speed, 2), unit: 'μs/hari' },
        { label: 'Selisih jam karena gravitasi', value: signed(offsets.gravity, 2), unit: 'μs/hari' },
        { label: 'Selisih jam neto', value: signed(offsets.net, 2), unit: 'μs/hari' },
        { label: 'Galat jarak per hari bila tidak dikoreksi', value: error.value, unit: error.unit },
      ],
      done: time !== null && passed >= DAY,
      note: 'Model medan gravitasi lemah dan orbit lingkaran; laju jam di permukaan Bumi akibat rotasi diabaikan. Galat jarak per hari adalah perkiraan ilustratif bila jam satelit tidak dikoreksi, bukan galat posisi penerima yang sebenarnya.',
    };
    return readout;
  };

  return {
    update(next: RelativityValues) {
      values = next;
      time = null;
      return render();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return render();
    },
    reset() {
      time = null;
      orbit.reset();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
