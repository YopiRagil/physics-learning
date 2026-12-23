// Lanjut level: two sine tones of close frequencies f1 and f2 (amplitudes a1 = 1 and a2 = ratio, both starting at phase 0) are
// added. The sum swells and fades |f1 - f2| times per second (beats) between a1 + a2 and |a1 - a2|. The ratio
// arrives as a string from a choice slider. Two small panels show a 3 ms window where the
// tones are in phase (t = 0) and where they are in opposite phase (t = 1 / (2 |f1 - f2|)); the large plot shows the sum over
// 1 s as a band: for each pixel column, the largest and smallest value of the sum sampled inside that column's time slice.
// In 3D the tones and their sum are ribbons one behind the other, and the band is a solid slab.
// Played, a cursor runs along the 1 s plot in slow motion. The left panel then shows the 3 ms window at the cursor, always starting at
// the same phase of tone 1 so that tone 1 stands still and tone 2 slides past it; the right panel shows the same as two arrows in the
// frame that turns with tone 1. The slow motion keeps the swelling at most MAX_PACE per second on screen.
import { formatFixed, formatNumber } from '../../../core/format';
import { beatEnvelope, beatFrequency, twoToneSum } from '../../../core/physics/doppler';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { arrowPoints, subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, fmt, mountSvg } from './view';

const A1 = 1;
const PANEL_WINDOW_S = 0.003;
const PANEL_POINTS = 30;
const PANELS = [
  { x0: 10, x1: 195 },
  { x0: 205, x1: 390 },
];
const PANEL_TOP = 32;
const PANEL_BOTTOM = 106;
const PANEL_MID = (PANEL_TOP + PANEL_BOTTOM) / 2;
const PANEL_PX_PER_UNIT = 16; // amplitude 2 -> 32 px
const PLOT = { x0: 36, x1: 388, mid: 196, pxPerUnit: 26 }; // amplitude 2 -> 52 px
const SAMPLES_PER_COLUMN = 24;
/** Thickness of the slab and number of slices it is painted with. */
const SLAB = { depth: 26, slices: 9 };
/** Playback: s of sound per s on screen, the most beats per s on screen and the most beats in one run. */
const PACE = 0.1;
const MAX_PACE = 1.2;
const MAX_BEATS = 12;
/** Arrow picture in the right panel, px. */
const ARROWS = { x: 262, y: PANEL_MID, unit: 30 };

export interface BeatsValues {
  /** Hz */
  f1: number;
  /** Hz */
  f2: number;
  /** a2 / a1, as a string from a choice slider */
  ratio: string | number;
}

/** Pure physics for this scene: frequencies in Hz, times in s, amplitudes in units of a1. */
export function computeBeats(values: BeatsValues) {
  const f1 = Number(values.f1);
  const f2 = Number(values.f2);
  const a2 = Number(values.ratio);
  const beat = beatFrequency(f1, f2);
  return {
    f1,
    f2,
    a2,
    beat,
    beatPeriod: beat > 0 ? 1 / beat : Infinity,
    /** first time the tones are in opposite phase, s */
    opposite: beat > 0 ? 1 / (2 * beat) : Infinity,
    average: (f1 + f2) / 2,
    envelope: beatEnvelope(A1, a2),
  };
}

export function createScene(host: HTMLElement): Scene<BeatsValues> {
  const { root, svg } = mountSvg(host, 'Dua nada berfrekuensi berdekatan dan jumlahnya yang naik turun (layangan)');

  // two zoom panels
  const panelTitles: SVGTextElement[] = [];
  for (const { x0, x1 } of PANELS) {
    svg.append(
      svgEl('rect', { class: 'dp-panel', x: x0, y: PANEL_TOP, width: x1 - x0, height: PANEL_BOTTOM - PANEL_TOP, rx: 3 }),
      svgEl('line', { class: 'dp-guide', x1: x0, x2: x1, y1: PANEL_MID, y2: PANEL_MID }),
    );
    const title = svgEl('text', { class: 'dp-text', x: x0 + 2, y: 26 });
    panelTitles.push(title);
    svg.append(title);
  }
  const noBeatText = svgEl('g');
  noBeatText.append(
    svgEl('text', { class: 'dp-strong', x: 297, y: 64, 'text-anchor': 'middle' }, 'f₁ = f₂: selalu sefase,'),
    svgEl('text', { class: 'dp-strong', x: 297, y: 80, 'text-anchor': 'middle' }, 'tidak ada layangan'),
  );
  svg.append(
    noBeatText,
    svgEl('text', { class: 'dp-muted', x: 10, y: 12 }, 'Dua nada dijumlahkan; tiap kotak memperbesar jendela 3 ms'),
    svgEl('text', { class: 'dp-muted', x: 10, y: 120 }, 'Biru: nada 1. Oranye: nada 2. Kuning: jumlahnya.'),
  );

  // 1 s plot
  const { x0, x1, mid, pxPerUnit } = PLOT;
  svg.append(
    svgEl('text', { class: 'dp-muted', x: x1, y: 132, 'text-anchor': 'end' }, 'Jumlah kedua nada dari 0 sampai 1 s'),
  );
  const beatLine = subLabel('f', 'layangan', { class: 'dp-strong', x: 10, y: 281 });
  const averageLine = svgEl('text', { class: 'dp-muted', x: 10, y: 296 });
  svg.append(beatLine, averageLine);

  const arrows = svgEl('g');
  svg.append(arrows);

  /** Both tones and their sum in one panel from the time `start` on, as three ribbons one behind the other. */
  function panelPicture(i: number) {
    const { x0: left, x1: right } = PANELS[i];
    const half = (right - left) / 2;
    const ribbon = (view: View3d, sample: (t: number) => number, z: number, color: string) => {
      const points = Array.from({ length: PANEL_POINTS + 1 }, (_, k): [number, number] => {
        const part = k / PANEL_POINTS;
        return [(2 * part - 1) * (half - 5), sample(starts[i]! + PANEL_WINDOW_S * part) * PANEL_PX_PER_UNIT];
      });
      for (let k = 1; k < points.length; k += 1) {
        const [[xa, ya], [xb, yb]] = [points[k - 1], points[k]];
        view.face([[xa, ya, z + 4], [xb, yb, z + 4], [xb, yb, z - 4], [xa, ya, z - 4]], shade(color, 0.7 - 0.25 * Math.tanh((yb - ya) / (xb - xa))), { bias: 10 * z });
      }
      view.line(points.map(([px, py]): Vec3 => [px, py, z + 4]), color, 1.6, { bias: 10 * z + 5 });
    };
    return createPicture3d(svg, { cx: (left + right) / 2, cy: PANEL_MID, scale: 0.94, yaw: 0.08, pitch: 0.3 }, (view) => {
      if (starts[i] === null) return;
      const { f1, f2, a2 } = calc;
      ribbon(view, (t) => twoToneSum(A1, f1, 0, f2, t), -12, COLORS.first);
      ribbon(view, (t) => twoToneSum(0, f1, a2, f2, t), 0, COLORS.second);
      ribbon(view, (t) => twoToneSum(A1, f1, a2, f2, t), 12, COLORS.sum);
    }, 'dp-halo', { yaw: 0.2, pitch: [0.1, 0.5] });
  }

  // the sum over 1 s
  const slab = createPicture3d(svg, { cx: (x0 + x1) / 2, cy: mid, scale: 1, yaw: 0.06, pitch: 0.26 }, (view) => {
    const { beat, opposite, envelope: { max, min } } = calc;
    const hasBeats = beat > 0;
    const half = (x1 - x0) / 2;
    const front = SLAB.depth / 2;
    const at = (t: number) => (2 * t - 1) * half;
    for (let i = 0; i <= SLAB.slices; i += 1) {
      const last = i === SLAB.slices;
      const z = -front + (SLAB.depth * i) / SLAB.slices;
      view.face(band.map(([px, py]): Vec3 => [px, py, z]), shade(COLORS.sum, last ? 0.72 : 0.42), { bias: BEHIND / 2 });
    }
    view.line([[-half, 0, front], [half, 0, front]], '#fef9c3', 1, { bias: 1 });
    for (const a of hasBeats && min > 0 ? [max, -max, min, -min] : [max, -max]) view.line([[-half, a * pxPerUnit, front], [half, a * pxPerUnit, front]], '#94a3b8', 1, { dash: '3 3', bias: 2 });
    view.label([-half, max * pxPerUnit, front], 'dp-muted', formatFixed(max, 1), { dx: -5, dy: 3.5, anchor: 'end' });
    if (hasBeats && min > 0) view.label([-half, min * pxPerUnit, front], 'dp-muted', formatFixed(min, 1), { dx: -5, dy: 12, anchor: 'end' }); // below its line, so it never meets the max label
    for (const [t, text] of [[0, '0'], [0.25, '0,25'], [0.5, '0,5'], [0.75, '0,75'], [1, '1 s']] as const) {
      view.line([[at(t), -55, front], [at(t), -59, front]], '#94a3b8', 1.2, { bias: 2 });
      view.label([at(t), -59, front], 'dp-muted', text, { dy: 11 });
    }
    view.label([at(0), 2 * pxPerUnit, 0], 'dp-strong', 'A', { dx: 5, dy: -5 });
    if (hasBeats && at(opposite) - at(0) >= 18) view.label([at(opposite), 2 * pxPerUnit, 0], 'dp-strong', 'B', { dy: -5 });
    if (time !== null) {
      const x = at(time);
      view.face([[x, -54, front], [x, 54, front], [x, 54, -front], [x, -54, -front]], '#ffffff', { opacity: 0.35, bias: 3 });
      view.line([[x, -54, front], [x, 54, front]], '#ffffff', 1.6, { bias: 4 });
    }
  }, 'dp-halo', { yaw: 0.07, pitch: [0.1, 0.28] });

  /** Start of the 3 ms window of each panel, s; null leaves the panel without waves. */
  const starts: [number | null, number | null] = [null, null];
  const panels = [panelPicture(0), panelPicture(1)];
  /** Outline of the sum over 1 s, world px around the middle of the plot. */
  let band: [number, number][] = [];

  let readout: Readout;
  let calc: ReturnType<typeof computeBeats>;
  let time: number | null = null; // s of sound since Mulai; null shows moments A and B

  function setPanels(first: number | null, second: number | null): void {
    starts[0] = first;
    starts[1] = second;
    for (const panel of panels) panel.redraw();
  }

  /** The part of the picture that depends on the playback: both panels, the cursor and the arrows. */
  function drawMoment(): void {
    const { f1, f2, a2, beat, opposite } = calc;
    slab.redraw();
    const hasBeats = beat > 0;
    const still = time === null;
    arrows.replaceChildren();
    noBeatText.setAttribute('visibility', still && !hasBeats ? 'visible' : 'hidden');
    if (time === null) {
      // A at t = 0, B centred on the first opposite-phase moment
      setPanels(0, hasBeats ? opposite - PANEL_WINDOW_S / 2 : null);
      panelTitles[0].textContent = 'A: t ≈ 0 s, sefase';
      panelTitles[1].textContent = hasBeats ? `B: t ≈ ${formatNumber(opposite, 3)} s, berlawanan fase` : 'B: tidak ada';
      return;
    }
    const start = Math.round(time * f1) / f1;
    setPanels(start, null);
    panelTitles[0].textContent = `Jendela 3 ms di t = ${formatFixed(time, 3)} s`;
    panelTitles[1].textContent = 'Panah kedua nada dan jumlahnya';
    const phase = 2 * Math.PI * (f2 - f1) * time;
    const { x, y, unit } = ARROWS;
    const joint = x + A1 * unit;
    const tip = [joint + a2 * unit * Math.cos(phase), y - a2 * unit * Math.sin(phase)];
    const amplitude = Math.hypot(tip[0] - x, tip[1] - y) / unit;
    const add = (x0: number, y0: number, to: number[], color: string, thickness: number) => {
      const points = arrowPoints(x0, y0, to[0], to[1], thickness);
      if (points) arrows.append(svgEl('polygon', { points, fill: color }));
    };
    add(x, y, tip, COLORS.sum, 4);
    add(x, y, [joint, y], COLORS.first, 2.5);
    add(joint, y, tip, COLORS.second, 2.5);
    arrows.append(
      svgEl('circle', { cx: 366, cy: 60, r: fmt(3 + 8 * amplitude), fill: COLORS.sum, 'fill-opacity': 0.35, stroke: COLORS.sum }),
      svgEl('text', { class: 'dp-muted dp-halo', x: 386, y: 100, 'text-anchor': 'end' }, `keras: ${formatFixed(amplitude, 2)} × a₁`),
    );
  }

  function update(values: BeatsValues): Readout {
    calc = computeBeats(values);
    time = null;
    const { f1, f2, a2, beat, beatPeriod, average, envelope } = calc;
    const hasBeats = beat > 0;

    // band of the sum over 1 s
    const columns = Math.round(x1 - x0);
    const upper: [number, number][] = [];
    const lower: [number, number][] = [];
    for (let c = 0; c <= columns; c += 1) {
      let high = -Infinity;
      let low = Infinity;
      for (let s = 0; s < SAMPLES_PER_COLUMN; s += 1) {
        const t = (c + s / SAMPLES_PER_COLUMN) / columns;
        const y = twoToneSum(A1, f1, a2, f2, Math.min(1, t));
        high = Math.max(high, y);
        low = Math.min(low, y);
      }
      upper.push([c - columns / 2, high * pxPerUnit]);
      lower.unshift([c - columns / 2, low * pxPerUnit]);
    }
    band = [...upper, ...lower];
    drawMoment();

    const { max, min } = envelope;
    while (beatLine.childNodes.length > 2) beatLine.lastChild?.remove();
    beatLine.append(
      svgEl(
        'tspan',
        { dy: -3 },
        hasBeats
          ? `\u00a0= |f₁ − f₂| = ${formatNumber(beat, 0)} Hz: ${formatNumber(beat, 0)} kali keras per detik`
          : '\u00a0= 0 Hz: tidak ada layangan, amplitudo tetap',
      ),
    );
    averageLine.textContent = `Nada yang terdengar: (f₁ + f₂) / 2 = ${formatNumber(average, 1)} Hz`;

    const amplitudeUnit = '× a₁';
    readout = {
      formulaHtml: hasBeats
        ? `f<sub>layangan</sub> = |f<sub>1</sub> − f<sub>2</sub>| = |${formatNumber(f1, 0)} − ${formatNumber(f2, 0)}| = <b>${formatNumber(beat, 0)}</b> Hz<br>` +
          `amplitudo jumlah naik turun antara a<sub>1</sub> + a<sub>2</sub> = <b>${formatFixed(max, 1)}</b> dan |a<sub>1</sub> − a<sub>2</sub>| = <b>${formatFixed(min, 1)}</b> (× a<sub>1</sub>)`
        : `f<sub>1</sub> = f<sub>2</sub> = ${formatNumber(f1, 0)} Hz: f<sub>layangan</sub> = <b>0</b> Hz, tidak ada layangan<br>` +
          `amplitudo jumlah tetap a<sub>1</sub> + a<sub>2</sub> = <b>${formatFixed(max, 1)}</b> (× a<sub>1</sub>)`,
      items: [
        { label: 'Frekuensi nada 1 (f₁)', value: formatNumber(f1, 0), unit: 'Hz' },
        { label: 'Frekuensi nada 2 (f₂)', value: formatNumber(f2, 0), unit: 'Hz' },
        { label: 'Rasio amplitudo (a₂ / a₁)', value: formatFixed(a2, 1) },
        { label: 'Frekuensi layangan |f₁ − f₂|', value: formatNumber(beat, 0), unit: 'Hz' },
        { label: 'Periode layangan (1 / |f₁ − f₂|)', value: hasBeats ? formatNumber(beatPeriod, 3) : 'tidak ada', unit: hasBeats ? 's' : '' },
        { label: 'Frekuensi rata-rata (f₁ + f₂) / 2', value: formatNumber(average, 1), unit: 'Hz' },
        { label: 'Amplitudo terbesar (a₁ + a₂)', value: formatFixed(max, 1), unit: amplitudeUnit },
        { label: 'Amplitudo terkecil |a₁ − a₂|', value: hasBeats ? formatFixed(min, 1) : 'tidak ada', unit: hasBeats ? amplitudeUnit : '' },
      ],
      note: hasBeats
        ? 'Yang terdengar adalah satu nada (sekitar frekuensi rata-rata) yang kerasnya naik turun, bukan dua nada bergantian. Di A kedua nada sefase dan saling menguatkan; di B berlawanan fase dan saling melemahkan. Pola ini berulang |f₁ − f₂| kali tiap detik. Bila a₂ = a₁, jumlahnya sempat nol; bila tidak, paling kecil |a₁ − a₂|.' + (beat > 10 ? ' Bila selisihnya lebih dari sekitar 10–15 Hz, naik turunnya terlalu cepat untuk didengar satu per satu; yang terdengar kasar, lalu dua nada terpisah.' : '')
        : 'Kedua nada sama persis dan mulai sefase, jadi selalu saling menguatkan: amplitudonya tetap a₁ + a₂ dan tidak ada layangan. Geser f₂ sedikit saja untuk memunculkan layangan.',
    };
    return readout;
  }

  return {
    update,
    tick(dt) {
      const { beat } = calc;
      const end = beat > 0 ? Math.min(1, MAX_BEATS / beat) : 1;
      const pace = beat > 0 ? Math.min(PACE, MAX_PACE / beat) : PACE;
      time = Math.min(end, (time ?? 0) + dt * pace);
      drawMoment();
      return { ...readout, done: time >= end };
    },
    reset() {
      time = null;
      for (const picture of [...panels, slab]) picture.resetView();
      if (calc) drawMoment();
    },
    destroy() {
      root.remove();
    },
  };
}
