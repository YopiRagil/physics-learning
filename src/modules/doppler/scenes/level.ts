// Menengah level: N identical point sources of power P each, radiating equally in all directions with no absorption.
// At distance r one source gives I = P / (4 pi r^2); the sources are incoherent, so the intensities add and the level is
// beta = 10 log10(N I / I0) with I0 = 1e-12 W/m^2. Static scene: it redraws when a slider changes. Choice sliders arrive as
// strings. The distance is drawn on a logarithmic scale (1 m to 100 m); the level meter on the right spans 40 to 140 dB.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { REFERENCE_INTENSITY, combinedLevel, pointIntensity, soundLevel } from '../../../core/physics/doppler';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fmt, mountSvg } from './view';

const AXIS_Y = 150;
const SOURCE_X = 45;
const LOG_X0 = 95; // x of r = 1 m
const LOG_PX_PER_DECADE = 95; // r = 100 m at x = 285
const METER = { x: 336, width: 22, top: 48, bottom: 250, min: 40, max: 140 };
const ARC_HALF_ANGLE = (15 * Math.PI) / 180;
const DIST_AXIS_Y = 235;

export interface LevelValues {
  /** W per source, as a string from a choice slider */
  power: string | number;
  /** m, as a string from a choice slider */
  distance: string | number;
  /** number of identical sources */
  count: number;
}

/** Pure physics for this scene: intensities in W/m^2, levels in dB. */
export function computeLevel(values: LevelValues) {
  const power = Number(values.power);
  const distance = Number(values.distance);
  const count = Number(values.count);
  const single = pointIntensity(power, distance);
  const singleLevel = soundLevel(single);
  const totalLevel = combinedLevel(single, count);
  return {
    power,
    distance,
    count,
    single,
    total: single * count,
    singleLevel,
    totalLevel,
    gain: totalLevel - singleLevel,
    doubledLevel: combinedLevel(pointIntensity(power, 2 * distance), count),
  };
}

/** Intensity text: scientific notation below 1 W/m^2, plain three significant digits from 1 W/m^2 up (7,96 and 79,6). */
const sci = (v: number) => (v >= 1 && v < 1000 ? formatNumber(Number(v.toPrecision(3)), 2) : formatSci(v, 2));

const meterY = (db: number) =>
  METER.bottom - ((Math.min(METER.max, Math.max(METER.min, db)) - METER.min) / (METER.max - METER.min)) * (METER.bottom - METER.top);

export function createScene(host: HTMLElement): Scene<LevelValues> {
  const { root, svg } = mountSvg(host, 'Sumber bunyi titik, jarak ke pendengar, dan alat ukur taraf intensitas');
  svg.append(
    svgEl('text', { class: 'dp-muted', x: 10, y: 14 }, 'Sumber titik memancar ke segala arah'),
    svgEl('line', { class: 'dp-guide', x1: SOURCE_X, x2: LOG_X0 + 2 * LOG_PX_PER_DECADE, y1: AXIS_Y, y2: AXIS_Y }),
  );
  // logarithmic distance ticks
  for (const [r, text] of [[1, '1'], [10, '10'], [100, '100 m']] as const) {
    const x = LOG_X0 + Math.log10(r) * LOG_PX_PER_DECADE;
    svg.append(
      svgEl('line', { class: 'dp-axis', x1: x, x2: x, y1: DIST_AXIS_Y - 3, y2: DIST_AXIS_Y + 3 }),
      svgEl('text', { class: 'dp-muted', x, y: 250, 'text-anchor': 'middle' }, text),
    );
  }
  svg.append(
    svgEl('line', { class: 'dp-axis', x1: LOG_X0, x2: LOG_X0 + 2 * LOG_PX_PER_DECADE, y1: DIST_AXIS_Y, y2: DIST_AXIS_Y }),
    svgEl('text', { class: 'dp-muted', x: 10, y: 270 }, 'Jarak r digambar dengan skala logaritmik.'),
  );

  // level meter
  const { x, width, top, bottom } = METER;
  svg.append(
    svgEl('text', { class: 'dp-muted', x: x + width / 2, y: 26, 'text-anchor': 'middle' }, 'β (dB)'),
    svgEl('rect', { x, y: top, width, height: bottom - top, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1.2 }),
  );
  for (let db = METER.min; db <= METER.max; db += 20) {
    svg.append(
      svgEl('line', { class: 'dp-axis', x1: x + width, x2: x + width + 4, y1: meterY(db), y2: meterY(db) }),
      svgEl('text', { class: 'dp-muted', x: x + width + 7, y: meterY(db) + 3.5 }, String(db)),
    );
  }
  const fill = svgEl('rect', { x: x + 1, width: width - 2, fill: COLORS.meter, opacity: 0.8 });
  const singleMark = svgEl('line', { x1: x - 5, x2: x + width, stroke: COLORS.observer, 'stroke-width': 2 });
  const meterValue = svgEl('text', { class: 'dp-strong', x: x + width / 2, y: 40, 'text-anchor': 'middle' });

  const sourceGroup = svgEl('g');
  const sourceLabel = svgEl('text', { class: 'dp-text dp-halo', x: SOURCE_X, y: 104, 'text-anchor': 'middle' });
  const arc = svgEl('path', { class: 'dp-front' });
  const observer = svgEl('circle', { cy: AXIS_Y, r: 6, fill: COLORS.observer, stroke: '#0c4a6e', 'stroke-width': 1.2 });
  const distanceLabel = svgEl('text', { class: 'dp-strong dp-halo', y: DIST_AXIS_Y - 9, 'text-anchor': 'middle' });
  const dropLine = svgEl('line', { class: 'dp-guide', y1: AXIS_Y + 7, y2: DIST_AXIS_Y - 22 });
  const distanceMark = svgEl('polygon', { fill: COLORS.observer });
  const intensityText = svgEl('text', { class: 'dp-text', x: 10, y: 288 });
  svg.append(fill, singleMark, meterValue, arc, sourceGroup, sourceLabel, observer, dropLine, distanceMark, distanceLabel, intensityText);

  let readout: Readout;

  function update(values: LevelValues): Readout {
    const { power, distance, count, single, total, singleLevel, totalLevel, gain, doubledLevel } = computeLevel(values);

    // sources: up to 10 dots in two columns of five
    sourceGroup.replaceChildren();
    for (let i = 0; i < count; i += 1) {
      const column = i % 2;
      const row = Math.floor(i / 2);
      sourceGroup.append(
        svgEl('circle', {
          cx: SOURCE_X - 6 + column * 12,
          cy: AXIS_Y - 28 + row * 14,
          r: 5,
          fill: COLORS.source,
          stroke: '#7c2d12',
          'stroke-width': 1,
        }),
      );
    }
    sourceLabel.textContent = `${count} × ${formatNumber(power, 2)} W`;

    const ox = LOG_X0 + Math.log10(distance) * LOG_PX_PER_DECADE;
    const radius = ox - SOURCE_X;
    const dx = radius * Math.cos(ARC_HALF_ANGLE);
    const dy = radius * Math.sin(ARC_HALF_ANGLE);
    arc.setAttribute('d', `M ${fmt(SOURCE_X + dx)} ${fmt(AXIS_Y - dy)} A ${fmt(radius)} ${fmt(radius)} 0 0 1 ${fmt(SOURCE_X + dx)} ${fmt(AXIS_Y + dy)}`);
    observer.setAttribute('cx', fmt(ox));
    distanceLabel.setAttribute('x', fmt(ox));
    dropLine.setAttribute('x1', fmt(ox));
    dropLine.setAttribute('x2', fmt(ox));
    distanceMark.setAttribute('points', `${fmt(ox)},${DIST_AXIS_Y} ${fmt(ox - 4)},${DIST_AXIS_Y - 6} ${fmt(ox + 4)},${DIST_AXIS_Y - 6}`);
    distanceLabel.textContent = `r = ${formatNumber(distance, 0)} m`;

    fill.setAttribute('y', fmt(meterY(totalLevel)));
    fill.setAttribute('height', fmt(Math.max(0, bottom - 1 - meterY(totalLevel))));
    singleMark.setAttribute('y1', fmt(meterY(singleLevel)));
    singleMark.setAttribute('y2', fmt(meterY(singleLevel)));
    singleMark.setAttribute('visibility', count > 1 ? 'visible' : 'hidden');
    meterValue.textContent = formatFixed(totalLevel, 1);
    intensityText.textContent = `I total = ${sci(total)} W/m², β = ${formatFixed(totalLevel, 1)} dB`;

    readout = {
      formulaHtml:
        `I = P / (4π r²) = ${formatNumber(power, 2)} / (4π × ${formatNumber(distance, 0)}²) = <b>${sci(single)}</b> W/m²<br>` +
        `β = 10 log(N I / I<sub>0</sub>) = 10 log(${count} × ${sci(single)} / 10<sup>−12</sup>) = <b>${formatFixed(totalLevel, 1)}</b> dB`,
      items: [
        { label: 'Daya tiap sumber (P)', value: formatNumber(power, 2), unit: 'W' },
        { label: 'Jarak (r)', value: formatNumber(distance, 0), unit: 'm' },
        { label: 'Jumlah sumber (N)', value: count },
        { label: 'Intensitas satu sumber (I)', value: sci(single), unit: 'W/m²' },
        { label: 'Intensitas total (N I)', value: sci(total), unit: 'W/m²' },
        { label: 'Taraf intensitas satu sumber', value: formatFixed(singleLevel, 1), unit: 'dB' },
        { label: 'Tambahan dari N sumber (10 log N)', value: formatFixed(gain, 1), unit: 'dB' },
        { label: 'Taraf intensitas total (β)', value: formatFixed(totalLevel, 1), unit: 'dB' },
        { label: 'β total pada jarak 2r', value: formatFixed(doubledLevel, 1), unit: 'dB' },
        { label: 'Intensitas acuan (I₀)', value: formatSci(REFERENCE_INTENSITY, 0), unit: 'W/m²' },
      ],
      note:
        count > 1
          ? 'Garis biru pada alat ukur menandai taraf intensitas satu sumber. Sumber-sumber dianggap tak koheren, jadi intensitasnya dijumlah, bukan desibelnya: dua sumber menambah sekitar 3 dB, sepuluh sumber 10 dB. Jarak dua kali lipat membagi intensitas dengan 4 dan menurunkan taraf intensitas sekitar 6 dB.'
          : 'Jarak dua kali lipat membagi intensitas dengan 4 (luas bola 4πr² menjadi empat kali) dan menurunkan taraf intensitas sekitar 6 dB. Desibel adalah perbandingan logaritmik terhadap I₀ = 10⁻¹² W/m², bukan satuan mutlak. Model ini mengabaikan penyerapan udara dan pantulan.',
    };
    return readout;
  }

  return {
    update,
    tick: () => readout,
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
