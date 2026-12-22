// Lanjut level: two sine tones of close frequencies f1 and f2 (amplitudes a1 = 1 and a2 = ratio, both starting at phase 0) are
// added. The sum swells and fades |f1 - f2| times per second (beats) between a1 + a2 and |a1 - a2|. The ratio
// arrives as a string from a choice slider. Two small panels show a 3 ms window where the
// tones are in phase (t = 0) and where they are in opposite phase (t = 1 / (2 |f1 - f2|)); the large plot shows the sum over
// 1 s as a band: for each pixel column, the largest and smallest value of the sum sampled inside that column's time slice.
// Played, a cursor runs along the 1 s plot in slow motion. The left panel then shows the 3 ms window at the cursor, always starting at
// the same phase of tone 1 so that tone 1 stands still and tone 2 slides past it; the right panel shows the same as two arrows in the
// frame that turns with tone 1. The slow motion keeps the swelling at most MAX_PACE per second on screen.
import { formatFixed, formatNumber } from '../../../core/format';
import { beatEnvelope, beatFrequency, twoToneSum } from '../../../core/physics/doppler';
import { arrowPoints, subLabel, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, fmt, mountSvg } from './view';

const A1 = 1;
const PANEL_WINDOW_S = 0.003;
const PANEL_POINTS = 120;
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
  const panelCurves: { first: SVGPolylineElement; second: SVGPolylineElement; sum: SVGPolylineElement; group: SVGGElement }[] = [];
  for (const { x0, x1 } of PANELS) {
    svg.append(
      svgEl('rect', { class: 'dp-panel', x: x0, y: PANEL_TOP, width: x1 - x0, height: PANEL_BOTTOM - PANEL_TOP, rx: 3 }),
      svgEl('line', { class: 'dp-guide', x1: x0, x2: x1, y1: PANEL_MID, y2: PANEL_MID }),
    );
    const title = svgEl('text', { class: 'dp-text', x: x0 + 2, y: 26 });
    panelTitles.push(title);
    const group = svgEl('g');
    const first = svgEl('polyline', { class: 'dp-wave', stroke: COLORS.first });
    const second = svgEl('polyline', { class: 'dp-wave', stroke: COLORS.second });
    const sum = svgEl('polyline', { class: 'dp-sum' });
    group.append(first, second, sum);
    panelCurves.push({ first, second, sum, group });
    svg.append(title, group);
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
  const tx = (t: number) => x0 + t * (x1 - x0);
  svg.append(
    svgEl('text', { class: 'dp-muted', x: x1, y: 132, 'text-anchor': 'end' }, 'Jumlah kedua nada dari 0 sampai 1 s'),
    svgEl('line', { class: 'dp-axis', x1: x0, x2: x1, y1: mid, y2: mid }),
  );
  for (const [t, text] of [[0, '0'], [0.25, '0,25'], [0.5, '0,5'], [0.75, '0,75'], [1, '1 s']] as const) {
    svg.append(
      svgEl('line', { class: 'dp-axis', x1: tx(t), x2: tx(t), y1: 250, y2: 254 }),
      svgEl('text', { class: 'dp-muted', x: tx(t), y: 265, 'text-anchor': t === 1 ? 'end' : 'middle' }, text),
    );
  }
  const band = svgEl('polygon', { fill: COLORS.sum, opacity: 0.6 });
  const envelopeLines = [0, 1, 2, 3].map(() => svgEl('line', { class: 'dp-guide', x1: x0, x2: x1 }));
  const maxLabel = svgEl('text', { class: 'dp-muted', x: x0 - 4, 'text-anchor': 'end' });
  const minLabel = svgEl('text', { class: 'dp-muted', x: x0 - 4, 'text-anchor': 'end' });
  const markerA = svgEl('text', { class: 'dp-strong', x: tx(0) + 5, y: 141, 'text-anchor': 'middle' }, 'A');
  const markerB = svgEl('text', { class: 'dp-strong', y: 141, 'text-anchor': 'middle' }, 'B');
  const beatLine = subLabel('f', 'layangan', { class: 'dp-strong', x: 10, y: 281 });
  const averageLine = svgEl('text', { class: 'dp-muted', x: 10, y: 296 });
  svg.append(band, ...envelopeLines, maxLabel, minLabel, markerA, markerB, beatLine, averageLine);

  const cursor = svgEl('line', { x1: 0, x2: 0, y1: 144, y2: 250, stroke: '#ffffff', 'stroke-width': 1.5 });
  const arrows = svgEl('g');
  svg.append(cursor, arrows);

  let readout: Readout;
  let calc: ReturnType<typeof computeBeats>;
  let time: number | null = null; // s of sound since Mulai; null shows moments A and B

  function panelPoints(sample: (t: number) => number, start: number, px0: number, px1: number): string {
    const points: string[] = [];
    for (let i = 0; i <= PANEL_POINTS; i += 1) {
      const t = start + (PANEL_WINDOW_S * i) / PANEL_POINTS;
      points.push(`${fmt(px0 + ((px1 - px0) * i) / PANEL_POINTS)},${fmt(PANEL_MID - sample(t) * PANEL_PX_PER_UNIT)}`);
    }
    return points.join(' ');
  }

  function setY(line: SVGLineElement, y: number) {
    line.setAttribute('y1', fmt(y));
    line.setAttribute('y2', fmt(y));
  }

  function setPanel(i: number, start: number): void {
    const { f1, f2, a2 } = calc;
    const { x0: px0, x1: px1 } = PANELS[i];
    const curves = panelCurves[i];
    curves.first.setAttribute('points', panelPoints((t) => twoToneSum(A1, f1, 0, f2, t), start, px0, px1));
    curves.second.setAttribute('points', panelPoints((t) => twoToneSum(0, f1, a2, f2, t), start, px0, px1));
    curves.sum.setAttribute('points', panelPoints((t) => twoToneSum(A1, f1, a2, f2, t), start, px0, px1));
  }

  /** The part of the picture that depends on the playback: both panels, the cursor and the arrows. */
  function drawMoment(): void {
    const { f1, f2, a2, beat, opposite } = calc;
    const hasBeats = beat > 0;
    const still = time === null;
    arrows.replaceChildren();
    cursor.setAttribute('visibility', still ? 'hidden' : 'visible');
    panelCurves[1].group.setAttribute('visibility', still && hasBeats ? 'visible' : 'hidden');
    noBeatText.setAttribute('visibility', still && !hasBeats ? 'visible' : 'hidden');
    if (time === null) {
      // A at t = 0, B centred on the first opposite-phase moment
      setPanel(0, 0);
      if (hasBeats) setPanel(1, opposite - PANEL_WINDOW_S / 2);
      panelTitles[0].textContent = 'A: t ≈ 0 s, sefase';
      panelTitles[1].textContent = hasBeats ? `B: t ≈ ${formatNumber(opposite, 3)} s, berlawanan fase` : 'B: tidak ada';
      return;
    }
    const start = Math.round(time * f1) / f1;
    setPanel(0, start);
    panelTitles[0].textContent = `Jendela 3 ms di t = ${formatFixed(time, 3)} s`;
    panelTitles[1].textContent = 'Panah kedua nada dan jumlahnya';
    cursor.setAttribute('x1', fmt(tx(time)));
    cursor.setAttribute('x2', fmt(tx(time)));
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
    const { f1, f2, a2, beat, beatPeriod, opposite, average, envelope } = calc;
    const hasBeats = beat > 0;
    drawMoment();

    // band of the sum over 1 s
    const columns = Math.round(x1 - x0);
    const upper: string[] = [];
    const lower: string[] = [];
    for (let c = 0; c <= columns; c += 1) {
      let high = -Infinity;
      let low = Infinity;
      for (let s = 0; s < SAMPLES_PER_COLUMN; s += 1) {
        const t = (c + s / SAMPLES_PER_COLUMN) / columns;
        const y = twoToneSum(A1, f1, a2, f2, Math.min(1, t));
        high = Math.max(high, y);
        low = Math.min(low, y);
      }
      upper.push(`${x0 + c},${fmt(mid - high * pxPerUnit)}`);
      lower.unshift(`${x0 + c},${fmt(mid - low * pxPerUnit)}`);
    }
    band.setAttribute('points', [...upper, ...lower].join(' '));

    const { max, min } = envelope;
    [max, -max, min, -min].forEach((a, i) => setY(envelopeLines[i], mid - a * pxPerUnit));
    envelopeLines.slice(2).forEach((line) => line.setAttribute('visibility', hasBeats && min > 0 ? 'visible' : 'hidden'));
    maxLabel.setAttribute('y', fmt(mid - max * pxPerUnit + 3.5));
    maxLabel.textContent = formatFixed(max, 1);
    minLabel.setAttribute('y', fmt(mid - min * pxPerUnit + 12)); // below its line, so it never meets the max label
    minLabel.textContent = formatFixed(min, 1);
    minLabel.setAttribute('visibility', hasBeats && min > 0 ? 'visible' : 'hidden');

    const xB = tx(opposite);
    const showB = hasBeats && xB - tx(0) >= 18;
    markerB.setAttribute('x', fmt(showB ? xB : tx(0)));
    markerB.setAttribute('visibility', showB ? 'visible' : 'hidden');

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
      if (calc) drawMoment();
    },
    destroy() {
      root.remove();
    },
  };
}
