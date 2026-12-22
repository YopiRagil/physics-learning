// Lanjut level: a satellite on a circular orbit at altitude h. Top left: orbit and Earth to scale. Top right: the daily clock
// offsets from speed (negative), gravity (positive) and their sum, from clockOffsets(). Bottom: net offset against altitude with
// its zero. The daily range error is c times the net offset (illustrative, if nothing were corrected). Static scene.
import { formatNumber } from '../../../core/format';
import { EARTH_RADIUS, clockOffsets, orbitPeriod, orbitSpeed, signalDistance } from '../../../core/physics/gps';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, dot, fixed, line, mountSvg, px, rich, satellite, signed } from './view';

export interface RelativityValues {
  /** Altitude above the ground, km. */
  altitude: number;
}

const ORBIT = { x: 76, y: 90, scale: 60 / 42.371e6 };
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
  let readout: Readout;

  return {
    update(values: RelativityValues) {
      const radius = radiusAt(values.altitude);
      const offsets = clockOffsets(radius);
      const speed = orbitSpeed(radius);
      const hours = orbitPeriod(radius) / 3600;
      const error = errorParts(signalDistance(Math.abs(offsets.net) * 1e-6));
      const altitudeText = formatNumber(values.altitude, 0);
      layer.replaceChildren();

      // orbit to scale
      rich(layer, 'gp-muted', 8, 16, 'Orbit (berskala)');
      const orbitPx = radius * ORBIT.scale;
      layer.append(
        svgEl('circle', { cx: ORBIT.x, cy: ORBIT.y, r: px(orbitPx), fill: 'none', stroke: '#94a3b8', 'stroke-width': 1, 'stroke-dasharray': '3 3' }),
        svgEl('circle', { cx: ORBIT.x, cy: ORBIT.y, r: px(EARTH_RADIUS * ORBIT.scale), fill: COLORS.earth }),
      );
      const angle = -Math.PI / 4;
      satellite(layer, ORBIT.x + orbitPx * Math.cos(angle), ORBIT.y + orbitPx * Math.sin(angle), '#38bdf8', 0.7);
      rich(layer, 'gp-text', ORBIT.x, ORBIT.y + 22, 'Bumi', 'middle');

      // offset bars
      const rows = [
        { label: 'Karena laju', value: offsets.speed, color: COLORS.speed },
        { label: 'Karena gravitasi', value: offsets.gravity, color: COLORS.gravity },
        { label: 'Neto', value: offsets.net, color: COLORS.net },
      ];
      rich(layer, 'gp-muted', 160, 16, 'Selisih jam satelit terhadap jam di Bumi');
      rows.forEach((row, i) => {
        const y = BARS.top + i * BARS.row;
        rich(layer, 'gp-text', 160, y + 12, row.label);
        rich(layer, 'gp-strong', 390, y + 12, `${signed(row.value, 2)} μs/hari`, 'end', row.color);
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
        note: 'Model medan gravitasi lemah dan orbit lingkaran; laju jam di permukaan Bumi akibat rotasi diabaikan. Galat jarak per hari adalah perkiraan ilustratif bila jam satelit tidak dikoreksi, bukan galat posisi penerima yang sebenarnya.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: () => root.remove(),
  };
}
