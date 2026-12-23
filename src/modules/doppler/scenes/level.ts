// Menengah level: N identical point sources of power P each, radiating equally in all directions with no absorption.
// At distance r one source gives I = P / (4 pi r^2); the sources are incoherent, so the intensities add and the level is
// beta = 10 log10(N I / I0) with I0 = 1e-12 W/m^2. Static scene: it redraws when a slider changes. Choice sliders arrive as
// strings. The distance is drawn on a logarithmic scale (1 m to 100 m); the level meter on the right spans 40 to 140 dB.
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { REFERENCE_INTENSITY, combinedLevel, pointIntensity, soundLevel } from '../../../core/physics/doppler';
import { arc, BEHIND, createPicture3d, floor } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { COLORS, fmt, mountSvg } from './view';

/** World px: the sources are at height 0, the picture is centred between them and the 100 m mark. */
const FLOOR = -62;
const SOURCE_X = -124;
const LOG_X0 = -74; // r = 1 m
const LOG_PX_PER_DECADE = 95; // r = 100 m at x = 116
const METER = { x: 336, width: 22, top: 48, bottom: 250, min: 40, max: 140 };
const ARC_HALF_ANGLE = (15 * Math.PI) / 180;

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
  );
  svg.append(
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

  const intensityText = svgEl('text', { class: 'dp-text', x: 10, y: 288 });
  svg.append(fill, singleMark, meterValue, intensityText);

  const picture = createPicture3d(svg, { cx: 166, cy: 128, scale: 1, yaw: 0.14, pitch: 0.34 }, (view) => {
    const { count, power, distance } = shown;
    const ox = LOG_X0 + Math.log10(distance) * LOG_PX_PER_DECADE;
    const front = 40;
    floor(view, -146, 136, FLOOR, 84, '#334155');
    view.line([[LOG_X0, FLOOR, front - 8], [LOG_X0 + 2 * LOG_PX_PER_DECADE, FLOOR, front - 8]], '#cbd5e1', 1.5, { bias: BEHIND / 2 });
    for (const [r, text] of [[1, '1'], [10, '10'], [100, '100 m']] as const) {
      const at = LOG_X0 + Math.log10(r) * LOG_PX_PER_DECADE;
      view.line([[at, FLOOR, front - 13], [at, FLOOR, front - 3]], '#cbd5e1', 1.5, { bias: BEHIND / 2 });
      view.label([at, FLOOR - 6, front + 2], 'dp-muted', text, { dy: 13 });
    }

    // up to 10 sources in two columns of five, on a small table
    view.box([SOURCE_X, (FLOOR - 7) / 2, 0], [30, -FLOOR - 7, 64], '#475569', { bias: -60 });
    for (let i = 0; i < count; i += 1) view.ball([SOURCE_X - 6 + (i % 2) * 12, 0, (Math.floor(i / 2) - (count > 2 ? 2 : 0)) * 12], 5.5, COLORS.source);
    view.label([SOURCE_X, 5, -24], 'dp-text', `${count} × ${formatNumber(power, 2)} W`, { dy: -12 });
    view.line([[SOURCE_X, 0, 0], [ox, 0, 0]], '#94a3b8', 1, { dash: '3 3' });

    // piece of the sphere of radius r on which the sound of the sources has spread out
    const radius = ox - SOURCE_X;
    const patch = (up: number, side: number): Vec3 => {
      const [a, b] = [up * ARC_HALF_ANGLE, side * ARC_HALF_ANGLE];
      return [SOURCE_X + radius * Math.cos(a) * Math.cos(b), radius * Math.sin(a), radius * Math.cos(a) * Math.sin(b)];
    };
    const steps = Array.from({ length: 9 }, (_, i) => i / 4 - 1);
    const edge = [...steps.map((u) => patch(1, u)), ...steps.map((u) => patch(-u, 1)), ...steps.map((u) => patch(-1, -u)), ...steps.map((u) => patch(u, -1))];
    view.face(edge, COLORS.front, { opacity: 0.18, bias: -20 });
    for (const u of [-1, -0.5, 0, 0.5, 1]) {
      view.line(steps.map((w) => patch(u, w)), COLORS.front, 1.2, { opacity: 0.75, bias: -19 });
      view.line(steps.map((w) => patch(w, u)), COLORS.front, 1.2, { opacity: 0.75, bias: -19 });
    }

    // the listener, with the ears at the height of the sources
    view.cylinder([ox, FLOOR, 0], 8, -FLOOR - 8, COLORS.observer);
    view.ball([ox, 0, 0], 8, '#fcd9b6', { bias: 20 });
    view.line(arc([ox, FLOOR, front - 8], 4, 0, 2 * Math.PI, 'level'), COLORS.observer, 3, { bias: BEHIND / 3 });
    view.line([[ox, FLOOR, 8], [ox, FLOOR, front - 8]], COLORS.observer, 1.2, { dash: '3 3', bias: BEHIND / 3 });
    view.label([ox, 8, 0], 'dp-strong', `r = ${formatNumber(distance, 0)} m`, { dy: -10 });
  }, 'dp-halo', { yaw: 0.35, pitch: [0.1, 0.6] });

  let shown: ReturnType<typeof computeLevel>;
  let readout: Readout;

  function update(values: LevelValues): Readout {
    shown = computeLevel(values);
    const { power, distance, count, single, total, singleLevel, totalLevel, gain, doubledLevel } = shown;
    picture.redraw();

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
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
