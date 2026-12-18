// Lanjut level: a point source of power P radiating equally in all directions in vacuum. At distance r the same power is spread
// over a sphere of area 4 pi r^2, so I = P / (4 pi r^2); E0 and B0 follow from I. The sketch shows why doubling r quarters I
// (areas 1 : 4, drawn to scale), and the graph shows I against r with markers at r and 2r. Static scene (redraws when a slider
// changes). All values come from core/physics/em.ts.
import { formatNumber } from '../../../core/format';
import { fieldFromIntensity, magneticAmplitude, pointSourceIntensity, travelTime } from '../../../core/physics/em';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, formatSig, formatTime, joined, mountSvg } from './view';

const SKETCH = { sourceX: 28, sourceY: 76, nearX: 78, farX: 128, nearHalf: 11 }; // x of the two screens at r and 2r (ratio 1 : 2), half-height of the near one
const GRAPH = { x: 44, y: 178, width: 340, height: 76 };
const X_MIN_FACTOR = 0.6; // the graph spans r * 0.6 to r * 2.4
const X_MAX_FACTOR = 2.4;
const SAMPLES = 80;

interface SourceValues {
  power: number;
  distance: number;
}

interface SourceCalc {
  intensity: number;
  intensityDouble: number;
  e0: number;
  b0: number;
  time: number;
}

function compute({ power, distance }: SourceValues): SourceCalc {
  const intensity = pointSourceIntensity(power, distance);
  return {
    intensity,
    intensityDouble: pointSourceIntensity(power, 2 * distance),
    e0: fieldFromIntensity(intensity),
    b0: magneticAmplitude(fieldFromIntensity(intensity)),
    time: travelTime(distance),
  };
}

export function createScene(host: HTMLElement): Scene<SourceValues> {
  const { root, svg } = mountSvg(host, 'Sumber titik memancar ke segala arah, luas yang disinari pada jarak r dan 2r, dan grafik intensitas terhadap jarak');

  const { sourceX, sourceY, nearX, farX, nearHalf } = SKETCH;
  const farHalf = 2 * nearHalf;
  const sketch = svgEl('g');
  sketch.append(
    svgEl('polygon', { points: `${sourceX},${sourceY} ${farX},${sourceY - farHalf} ${farX},${sourceY + farHalf}`, fill: COLORS.yellow, 'fill-opacity': 0.12, stroke: COLORS.yellow, 'stroke-width': 1, 'stroke-opacity': 0.6 }),
    svgEl('line', { stroke: COLORS.blue, 'stroke-width': 3, 'stroke-linecap': 'round', x1: nearX, y1: sourceY - nearHalf, x2: nearX, y2: sourceY + nearHalf }),
    svgEl('line', { stroke: COLORS.orange, 'stroke-width': 3, 'stroke-linecap': 'round', x1: farX, y1: sourceY - farHalf, x2: farX, y2: sourceY + farHalf }),
    svgEl('circle', { cx: sourceX, cy: sourceY, r: 5, fill: COLORS.yellow }),
    svgEl('text', { class: 'em-strong', x: sourceX - 6, y: sourceY - 10 }, 'P'),
    svgEl('text', { class: 'em-text', x: nearX, y: sourceY - nearHalf - 6, 'text-anchor': 'middle' }, 'A'),
    svgEl('text', { class: 'em-text', x: farX, y: sourceY - farHalf - 6, 'text-anchor': 'middle' }, '4A'),
    svgEl('line', { class: 'em-axis', x1: sourceX, y1: 112, x2: nearX, y2: 112 }),
    svgEl('text', { class: 'em-text', x: nearX + 6, y: 116 }, 'r'),
    svgEl('line', { class: 'em-axis', x1: sourceX, y1: 124, x2: farX, y2: 124 }),
    svgEl('text', { class: 'em-text', x: farX + 6, y: 128 }, '2r'),
  );

  const lines = [36, 54, 72, 90, 108, 126].map((y) => svgEl('text', { class: y === 36 ? 'em-big' : 'em-text', x: 196, y }));
  const graphTitle = svgEl('text', { class: 'em-strong', x: GRAPH.x, y: 168 }, 'Intensitas I (W/m²) terhadap jarak r');
  const curve = svgEl('polyline', { fill: 'none', stroke: COLORS.blue, 'stroke-width': 2.5, 'stroke-linejoin': 'round' });
  const nearDrop = svgEl('line', { class: 'em-guide', y2: GRAPH.y + GRAPH.height });
  const farDrop = svgEl('line', { class: 'em-guide', y2: GRAPH.y + GRAPH.height });
  const nearDot = svgEl('circle', { r: 4.5, fill: COLORS.orange, stroke: '#0f172a', 'stroke-width': 1.5 });
  const farDot = svgEl('circle', { r: 4.5, fill: COLORS.grey, stroke: '#0f172a', 'stroke-width': 1.5 });
  const nearLegend = svgEl('text', { class: 'em-text', x: GRAPH.x + GRAPH.width - 4, y: GRAPH.y + 12, 'text-anchor': 'end', style: `fill: ${COLORS.orange}` });
  const farLegend = svgEl('text', { class: 'em-text', x: GRAPH.x + GRAPH.width - 4, y: GRAPH.y + 27, 'text-anchor': 'end', style: `fill: ${COLORS.grey}` });
  const tickLabels = [0, 1, 2, 3].map(() => svgEl('text', { class: 'em-muted', y: GRAPH.y + GRAPH.height + 13, 'text-anchor': 'middle' }));

  svg.append(
    svgEl('text', { class: 'em-strong', x: 12, y: 14 }, 'Sumber titik memancar ke segala arah (skema)'),
    sketch,
    svgEl('text', { class: 'em-muted', x: 12, y: 148 }, 'Daya yang sama tersebar pada luas 4 kali lebih besar di 2r.'),
    ...lines,
    graphTitle,
    svgEl('line', { class: 'em-axis', x1: GRAPH.x, y1: GRAPH.y, x2: GRAPH.x, y2: GRAPH.y + GRAPH.height }),
    svgEl('line', { class: 'em-axis', x1: GRAPH.x, y1: GRAPH.y + GRAPH.height, x2: GRAPH.x + GRAPH.width, y2: GRAPH.y + GRAPH.height }),
    ...tickLabels,
    svgEl('text', { class: 'em-muted', x: GRAPH.x + GRAPH.width / 2, y: 284, 'text-anchor': 'middle' }, 'jarak dari sumber r (m)'),
    curve,
    nearDrop,
    farDrop,
    nearDot,
    farDot,
    nearLegend,
    farLegend,
  );

  let values!: SourceValues;
  let calc!: SourceCalc;

  function draw(): void {
    const { power, distance } = values;
    const xMin = X_MIN_FACTOR * distance;
    const xSpan = (X_MAX_FACTOR - X_MIN_FACTOR) * distance;
    const yMax = pointSourceIntensity(power, xMin);
    const px = (x: number): number => GRAPH.x + ((x - xMin) / xSpan) * GRAPH.width;
    const py = (intensity: number): number => GRAPH.y + GRAPH.height - (intensity / yMax) * GRAPH.height;
    const points: string[] = [];
    for (let i = 0; i < SAMPLES; i += 1) {
      const x = xMin + (xSpan * i) / (SAMPLES - 1);
      points.push(`${px(x).toFixed(1)},${py(pointSourceIntensity(power, x)).toFixed(1)}`);
    }
    curve.setAttribute('points', points.join(' '));
    for (const [dot, drop, x, intensity] of [
      [nearDot, nearDrop, distance, calc.intensity],
      [farDot, farDrop, 2 * distance, calc.intensityDouble],
    ] as const) {
      dot.setAttribute('cx', px(x).toFixed(1));
      dot.setAttribute('cy', py(intensity).toFixed(1));
      drop.setAttribute('x1', px(x).toFixed(1));
      drop.setAttribute('x2', px(x).toFixed(1));
      drop.setAttribute('y1', py(intensity).toFixed(1));
    }
    [X_MIN_FACTOR, 1, 2, X_MAX_FACTOR].forEach((factor, i) => {
      tickLabels[i].setAttribute('x', px(factor * distance).toFixed(1));
      tickLabels[i].textContent = formatNumber(factor * distance, 1);
    });
    nearLegend.textContent = `I(r) = ${formatSig(calc.intensity)} W/m²`;
    farLegend.textContent = `I(2r) = ${formatSig(calc.intensityDouble)} W/m² = ¼ I(r)`;
    const time = formatTime(calc.time);
    const texts = [
      'I = P / (4π r²)',
      `P = ${formatNumber(power, 0)} W,  r = ${formatNumber(distance, 0)} m`,
      `I = ${formatSig(calc.intensity)} W/m²`,
      `E₀ = ${formatSig(calc.e0)} V/m`,
      `B₀ = ${formatSig(calc.b0)} T`,
      `waktu tempuh r / c = ${joined(time)}`,
    ];
    lines.forEach((line, i) => {
      line.textContent = texts[i];
    });
  }

  function readout(): Readout {
    const { power, distance } = values;
    const time = formatTime(calc.time);
    return {
      formulaHtml:
        'I = P / (4π r²), E<sub>0</sub> = √(2 I / (ε<sub>0</sub> c)), B<sub>0</sub> = E<sub>0</sub> / c<br>' +
        `I = <b>${formatSig(calc.intensity)}</b> W/m², E<sub>0</sub> = <b>${formatSig(calc.e0)}</b> V/m, B<sub>0</sub> = <b>${formatSig(calc.b0)}</b> T`,
      items: [
        { label: 'Daya sumber (P)', value: formatNumber(power, 0), unit: 'W' },
        { label: 'Jarak dari sumber (r)', value: formatNumber(distance, 0), unit: 'm' },
        { label: 'Luas bola (4π r²)', value: formatSig(4 * Math.PI * distance * distance), unit: 'm²' },
        { label: 'Intensitas (I = P / 4π r²)', value: formatSig(calc.intensity), unit: 'W/m²' },
        { label: 'Intensitas pada jarak 2r', value: formatSig(calc.intensityDouble), unit: 'W/m²' },
        { label: 'Amplitudo medan listrik (E₀)', value: formatSig(calc.e0), unit: 'V/m' },
        { label: 'Amplitudo medan magnet (B₀ = E₀ / c)', value: formatSig(calc.b0), unit: 'T' },
        { label: 'Waktu tempuh cahaya (r / c)', value: time.value, unit: time.unit },
      ],
      note:
        'Jarak dua kali berarti intensitas seperempat, bukan setengah: daya yang sama tersebar pada bola yang luasnya 4 kali lebih besar. Karena I sebanding dengan E₀², amplitudo E₀ dan B₀ turun menjadi setengah. Model ini: sumber titik di ruang hampa yang memancar sama ke segala arah; antena sungguhan memancar tidak merata ke segala arah. Gambar sketsa memakai perbandingan jarak 1 : 2 yang benar, tetapi bukan skala meter.',
    };
  }

  return {
    update(next: SourceValues): Readout {
      values = next;
      calc = compute(values);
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
