// Menengah level: a hot metal block is dropped into cooler water in an insulated container (Black's principle). The final
// temperature T_f = (C1 T1 + C2 T2) / (C1 + C2) and the heat exchanged are exact; the exponential shape of the curves over time
// comes from a model with a fixed heat conductance (see calorimetry() in core/physics/thermo.ts). Screen time is sped up so that
// the whole run (5 time constants) always takes SCREEN_DURATION screen seconds.
import { METALS, SPECIFIC_HEAT, calorimetry } from '../../../core/physics/thermo';
import type { Calorimetry } from '../../../core/physics/thermo';
import { formatFixed, formatNumber } from '../../../core/format';
import { arrowPoints, svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg, temperatureColor } from './view';

const CONDUCTANCE = 20; // W/K, a model parameter that only sets the shape of the curves over time
const SCREEN_DURATION = 8; // screen seconds for the whole run
const TAU_COUNT = 5; // run length in time constants
const GRAPH = { x0: 206, x1: 388, top: 58, bottom: 190 };
const SAMPLES = 60;
const BAR = { x: 10, width: 380, height: 9 };

export interface CalorimeterValues {
  /** 'aluminium', 'besi' or 'tembaga'. */
  metal: string;
  metalMass: number;
  metalTemp: number;
  waterMass: number;
  waterTemp: number;
}

export interface CalorimeterResult extends Calorimetry {
  metalName: string;
  metalSpecificHeat: number;
}

/** Pure physics for this scene: masses in kg, temperatures in C. */
export function computeCalorimeter({ metal, metalMass, metalTemp, waterMass, waterTemp }: CalorimeterValues): CalorimeterResult {
  const m = METALS[metal];
  if (!m) throw new RangeError(`unknown metal: ${metal}`);
  const result = calorimetry({ m1: metalMass, c1: m.specificHeat, T1: metalTemp, m2: waterMass, c2: SPECIFIC_HEAT.water, T2: waterTemp, conductance: CONDUCTANCE });
  return { ...result, metalName: m.name, metalSpecificHeat: m.specificHeat };
}

export function createScene(host: HTMLElement): Scene<CalorimeterValues> {
  const { root, svg } = mountSvg(host, 'Logam panas dimasukkan ke air dingin di wadah terisolasi, suhu keduanya menuju suhu akhir yang sama');

  const water = svgEl('rect', { x: 26, y: 104, width: 112, height: 88 });
  const block = svgEl('rect', { x: 36, y: 150, width: 62, height: 40, rx: 4, stroke: '#0b1220', 'stroke-width': 1.5 });
  const blockText = svgEl('text', { class: 'th-strong', x: 67, y: 174, 'text-anchor': 'middle', style: 'fill:#0b1220;font-size:10px' });
  const flowArrow = svgEl('polygon', { fill: COLORS.work });
  const timeLabel = svgEl('text', { class: 'th-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const speedLabel = svgEl('text', { class: 'th-muted', x: 390, y: 29, 'text-anchor': 'end' });
  const metalLegend = svgEl('text', { class: 'th-text', x: 24, y: 212 });
  const waterLegend = svgEl('text', { class: 'th-text', x: 24, y: 228 });
  const metalSwatch = svgEl('rect', { x: 10, y: 203, width: 9, height: 9 });
  const waterSwatch = svgEl('rect', { x: 10, y: 219, width: 9, height: 9 });
  const metalFull = svgEl('polyline', { fill: 'none', stroke: COLORS.hot, 'stroke-width': 2, opacity: 0.3 });
  const waterFull = svgEl('polyline', { fill: 'none', stroke: COLORS.water, 'stroke-width': 2, opacity: 0.3 });
  const metalNow = svgEl('polyline', { fill: 'none', stroke: COLORS.hot, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  const waterNow = svgEl('polyline', { fill: 'none', stroke: COLORS.water, 'stroke-width': 3, 'stroke-linejoin': 'round' });
  const metalDot = svgEl('circle', { r: 4.5, fill: COLORS.hot, stroke: '#0b1220', 'stroke-width': 1.5 });
  const waterDot = svgEl('circle', { r: 4.5, fill: COLORS.water, stroke: '#0b1220', 'stroke-width': 1.5 });
  const finalLine = svgEl('line', { class: 'th-dim', x1: GRAPH.x0, x2: GRAPH.x1 });
  const finalLabel = svgEl('text', { class: 'th-strong th-halo', x: GRAPH.x1, 'text-anchor': 'end' });
  const topTick = svgEl('text', { class: 'th-muted', x: GRAPH.x0 - 4, 'text-anchor': 'end' });
  const bottomTick = svgEl('text', { class: 'th-muted', x: GRAPH.x0 - 4, 'text-anchor': 'end' });
  const endTick = svgEl('text', { class: 'th-muted', x: GRAPH.x1, y: GRAPH.bottom + 12, 'text-anchor': 'end' });
  const lostBar = svgEl('rect', { x: BAR.x, y: 250, height: BAR.height, fill: COLORS.hot });
  const gainedBar = svgEl('rect', { x: BAR.x, y: 276, height: BAR.height, fill: COLORS.water });
  const lostLabel = svgEl('text', { class: 'th-strong', x: BAR.x, y: 246 });
  const gainedLabel = svgEl('text', { class: 'th-strong', x: BAR.x, y: 272 });

  svg.append(
    svgEl('text', { class: 'th-muted', x: 10, y: 16 }, 'Wadah terisolasi (tanpa kalor keluar)'),
    timeLabel, speedLabel,
    svgEl('rect', { x: 14, y: 40, width: 144, height: 160, rx: 8, fill: 'none', stroke: 'var(--c-stage-muted)', 'stroke-width': 1.5, 'stroke-dasharray': '5 3' }),
    water, svgEl('path', { class: 'th-glass', d: 'M 24 80 L 24 194 L 140 194 L 140 80' }),
    block, blockText, flowArrow,
    metalSwatch, waterSwatch, metalLegend, waterLegend,
    svgEl('line', { class: 'th-axis', x1: GRAPH.x0, y1: GRAPH.top - 6, x2: GRAPH.x0, y2: GRAPH.bottom }),
    svgEl('line', { class: 'th-axis', x1: GRAPH.x0, y1: GRAPH.bottom, x2: GRAPH.x1 + 4, y2: GRAPH.bottom }),
    svgEl('text', { class: 'th-muted', x: GRAPH.x0 + 4, y: GRAPH.top - 10 }, 'T (°C)'),
    svgEl('text', { class: 'th-muted', x: GRAPH.x0, y: GRAPH.bottom + 12, 'text-anchor': 'middle' }, '0'),
    svgEl('text', { class: 'th-muted', x: GRAPH.x1, y: GRAPH.bottom + 24, 'text-anchor': 'end' }, 't (s)'),
    finalLine, metalFull, waterFull, metalNow, waterNow, finalLabel, topTick, bottomTick, endTick, metalDot, waterDot,
    lostLabel, lostBar, gainedLabel, gainedBar,
    svgEl('text', { class: 'th-muted', x: 10, y: 297 }, 'Batang sama panjang: kalor dilepas logam = kalor diterima air.'),
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: CalorimeterValues;
  let calc!: CalorimeterResult;
  let speedUp = 1; // real seconds per screen second
  let realEnd = 1;
  let yLo = 0;
  let yHi = 1;
  let t = 0; // screen seconds
  let done = false;

  const yOf = (temp: number): number => GRAPH.bottom - ((temp - yLo) / (yHi - yLo)) * (GRAPH.bottom - GRAPH.top);
  const xOf = (real: number): number => GRAPH.x0 + (real / realEnd) * (GRAPH.x1 - GRAPH.x0);
  const points = (f: (real: number) => number, upto: number): string => {
    const count = Math.max(1, Math.round(SAMPLES * (upto / realEnd)));
    return Array.from({ length: count + 1 }, (_, i) => {
      const real = (i / count) * upto;
      return `${xOf(real).toFixed(1)},${yOf(f(real)).toFixed(1)}`;
    }).join(' ');
  };

  function drawStatic(): void {
    const span = values.metalTemp - values.waterTemp;
    yLo = values.waterTemp - 0.12 * span;
    yHi = values.metalTemp + 0.12 * span;
    metalFull.setAttribute('points', points(calc.temp1, realEnd));
    waterFull.setAttribute('points', points(calc.temp2, realEnd));
    finalLine.setAttribute('y1', yOf(calc.finalTemp).toFixed(1));
    finalLine.setAttribute('y2', yOf(calc.finalTemp).toFixed(1));
    finalLabel.setAttribute('y', (yOf(calc.finalTemp) - 5).toFixed(1));
    finalLabel.textContent = `T akhir = ${formatFixed(calc.finalTemp, 1)} °C`;
    topTick.setAttribute('y', (yOf(values.metalTemp) + 4).toFixed(1));
    topTick.textContent = formatNumber(values.metalTemp, 0);
    bottomTick.setAttribute('y', (yOf(values.waterTemp) + 4).toFixed(1));
    bottomTick.textContent = formatNumber(values.waterTemp, 0);
    endTick.textContent = formatNumber(realEnd, 0);
    metalSwatch.setAttribute('fill', COLORS.hot);
    waterSwatch.setAttribute('fill', COLORS.water);
    blockText.textContent = calc.metalName;
  }

  function draw(): void {
    const real = Math.min(realEnd, t * speedUp);
    // At the end of the run the curves are exactly at equilibrium (the model only gets within e^-5 of it by then).
    const finished = t >= SCREEN_DURATION;
    const T1 = finished ? calc.finalTemp : calc.temp1(real);
    const T2 = finished ? calc.finalTemp : calc.temp2(real);
    const lost = calc.heatCapacity1 * (values.metalTemp - T1);
    const gained = calc.heatCapacity2 * (T2 - values.waterTemp);
    water.setAttribute('fill', temperatureColor(T2, values.waterTemp, values.metalTemp));
    water.setAttribute('opacity', '0.85');
    block.setAttribute('fill', temperatureColor(T1, values.waterTemp, values.metalTemp));
    metalLegend.textContent = `Logam (${calc.metalName.toLowerCase()}): ${formatFixed(T1, 1)} °C`;
    waterLegend.textContent = `Air: ${formatFixed(T2, 1)} °C`;
    metalNow.setAttribute('points', points(calc.temp1, Math.max(real, 1e-6)));
    waterNow.setAttribute('points', points(calc.temp2, Math.max(real, 1e-6)));
    metalDot.setAttribute('cx', xOf(real).toFixed(1));
    metalDot.setAttribute('cy', yOf(T1).toFixed(1));
    waterDot.setAttribute('cx', xOf(real).toFixed(1));
    waterDot.setAttribute('cy', yOf(T2).toFixed(1));
    const gap = values.metalTemp - values.waterTemp;
    flowArrow.setAttribute('points', arrowPoints(102, 168, 132, 168, 6));
    flowArrow.setAttribute('opacity', (Math.max(0, (T1 - T2) / gap)).toFixed(2));
    const share = (q: number): number => (calc.heat > 0 ? Math.min(1, Math.max(0, q / calc.heat)) : 0);
    lostBar.setAttribute('width', (BAR.width * share(lost)).toFixed(1));
    gainedBar.setAttribute('width', (BAR.width * share(gained)).toFixed(1));
    lostLabel.textContent = `Kalor dilepas logam: ${formatFixed(lost / 1000, 1)} kJ`;
    gainedLabel.textContent = `Kalor diterima air: ${formatFixed(gained / 1000, 1)} kJ`;
    timeLabel.textContent = `t = ${formatFixed(real, 1)} s`;
    speedLabel.textContent = `waktu dipercepat ${formatNumber(speedUp, 1)} kali`;
    blockText.setAttribute('opacity', '1');
  }

  function readout(): Readout {
    done = t >= SCREEN_DURATION;
    const f = (v: number, d = 1): string => formatFixed(v, d);
    const average = (values.metalTemp + values.waterTemp) / 2;
    const real = Math.min(realEnd, t * speedUp);
    const moved = t >= SCREEN_DURATION ? calc.heat : calc.heatCapacity1 * (values.metalTemp - calc.temp1(real));
    let note = 'Logam melepas kalor dan air menerimanya sampai suhu keduanya sama. Kalor yang dilepas logam sama besar dengan kalor yang diterima air (asas Black), asalkan tidak ada kalor yang keluar dari wadah. Suhu akhir bukan rata-rata kedua suhu awal: benda dengan kapasitas kalor (m c) lebih besar menggeser suhu akhir lebih dekat ke suhu awalnya.';
    note += ' Bentuk kurva menurun seperti eksponensial adalah model sederhana (kalor berpindah sebanding dengan selisih suhu, kedua benda diaduk); suhu akhir dan kalor yang berpindah tidak bergantung pada model itu.';
    if (t === 0) note = `Tekan Mulai untuk memasukkan logam. ${note}`;
    return {
      formulaHtml:
        'T<sub>f</sub> = (m<sub>1</sub>c<sub>1</sub>T<sub>1</sub> + m<sub>2</sub>c<sub>2</sub>T<sub>2</sub>) / (m<sub>1</sub>c<sub>1</sub> + m<sub>2</sub>c<sub>2</sub>),   Q = m<sub>1</sub>c<sub>1</sub>(T<sub>1</sub> − T<sub>f</sub>) = m<sub>2</sub>c<sub>2</sub>(T<sub>f</sub> − T<sub>2</sub>)<br>' +
        `T<sub>f</sub> = (${f(calc.heatCapacity1, 0)}·${f(values.metalTemp, 0)} + ${f(calc.heatCapacity2, 0)}·${f(values.waterTemp, 0)}) / (${f(calc.heatCapacity1, 0)} + ${f(calc.heatCapacity2, 0)}) = <b>${f(calc.finalTemp, 1)}</b> °C,   Q = <b>${f(calc.heat / 1000, 2)}</b> kJ`,
      items: [
        { label: 'Logam', value: calc.metalName, unit: '' },
        { label: 'Massa logam (m₁)', value: f(values.metalMass, 1), unit: 'kg' },
        { label: 'Suhu awal logam (T₁)', value: f(values.metalTemp, 0), unit: '°C' },
        { label: 'Kalor jenis logam (c₁)', value: formatNumber(calc.metalSpecificHeat, 0), unit: 'J/(kg·K)' },
        { label: 'Kapasitas kalor logam (m₁c₁)', value: f(calc.heatCapacity1, 0), unit: 'J/K' },
        { label: 'Massa air (m₂)', value: f(values.waterMass, 1), unit: 'kg' },
        { label: 'Suhu awal air (T₂)', value: f(values.waterTemp, 0), unit: '°C' },
        { label: 'Kapasitas kalor air (m₂c₂)', value: f(calc.heatCapacity2, 0), unit: 'J/K' },
        { label: 'Suhu akhir campuran (T_f)', value: f(calc.finalTemp, 1), unit: '°C' },
        { label: 'Rata-rata suhu awal (bukan suhu akhir)', value: f(average, 1), unit: '°C' },
        { label: 'Kalor yang berpindah (Q)', value: f(calc.heat / 1000, 2), unit: 'kJ' },
        { label: 'Kalor yang sudah berpindah', value: f(moved / 1000, 2), unit: 'kJ' },
        { label: 'Konstanta waktu model (τ)', value: f(calc.tau, 1), unit: 's' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: CalorimeterValues) {
      values = next;
      calc = computeCalorimeter(values);
      realEnd = TAU_COUNT * calc.tau;
      speedUp = realEnd / SCREEN_DURATION;
      t = 0;
      done = false;
      drawStatic();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t = Math.min(SCREEN_DURATION, t + dt);
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
