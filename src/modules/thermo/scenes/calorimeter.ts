// Menengah level: a hot metal block is dropped into cooler water in an insulated container (Black's principle). The final
// temperature T_f = (C1 T1 + C2 T2) / (C1 + C2) and the heat exchanged are exact; the exponential shape of the curves over time
// comes from a model with a fixed heat conductance (see calorimetry() in core/physics/thermo.ts). Screen time is sped up so that
// the whole run (5 time constants) always takes SCREEN_DURATION screen seconds.
import { METALS, SPECIFIC_HEAT, calorimetry } from '../../../core/physics/thermo';
import type { Calorimetry } from '../../../core/physics/thermo';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg, stageSpace, temperatureColor } from './view';

const CONDUCTANCE = 20; // W/K, a model parameter that only sets the shape of the curves over time
const SCREEN_DURATION = 8; // screen seconds for the whole run
const TAU_COUNT = 5; // run length in time constants
const GRAPH = { x0: 206, x1: 388, top: 58, bottom: 190 };
const SAMPLES = 60;
/** Water tank (stage heights), the metal block in it and the thickness of the insulation around it, px. */
const TANK = { x: 86, width: 108, depth: 64, bottom: 180, water: 100, rim: 74, wall: 8 };
const BLOCK = { x: 68, width: 58, height: 38, depth: 40 };
const FOAM = '#fcd9b6';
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

  const space = stageSpace(TANK.x, 130, -0.2, 0.2);
  const picture = createPicture3d(svg, space.camera, (view) => {
    if (!calc) return;
    const { at } = space;
    const { x, width, depth, bottom, water, rim, wall } = TANK;
    const { T1, T2 } = temperatures();
    const color = (temp: number) => temperatureColor(temp, values.waterTemp, values.metalTemp);
    const middle = (bottom + rim) / 2;
    // insulation: floor, back wall and lid are solid, the near walls are see-through
    view.box(at(x, bottom + wall / 2), [width + 2 * wall, wall, depth + 2 * wall], FOAM, { bias: -3000 });
    view.box(at(x, middle, -depth / 2 - wall / 2), [width + 2 * wall, bottom - rim, wall], '#7c6a58', { bias: -2900 });
    view.box(at(x, middle), [width + 2 * wall, bottom - rim, depth + 2 * wall], FOAM, { opacity: 0.16, bias: 900 });
    view.box(at(x, rim - wall / 2), [width + 2 * wall, wall, depth + 2 * wall], FOAM, { bias: 1000 });
    // block on the floor of the tank, under water
    const top = bottom - BLOCK.height;
    view.box(at(BLOCK.x, bottom - BLOCK.height / 2), [BLOCK.width, BLOCK.height, BLOCK.depth], color(T1), { bias: -500 });
    view.box(at(x, (bottom + water) / 2), [width, bottom - water, depth], color(T2), { opacity: 0.32, bias: 0 });
    view.label(at(BLOCK.x, top + BLOCK.height / 2, BLOCK.depth / 2), 'th-strong', calc.metalName, { dy: 4 });
    // heat flows from the hot block into the water; the arrow fades as the temperatures meet
    const strength = Math.max(0, (T1 - T2) / (values.metalTemp - values.waterTemp));
    const edge = BLOCK.x + BLOCK.width / 2 + 3;
    view.arrow(at(edge, bottom - 20, BLOCK.depth / 2), at(edge + 30, bottom - 20, BLOCK.depth / 2), COLORS.work, 6, { bias: 2000, opacity: strength });
  }, 'th-halo', { yaw: 0.25, pitch: [0.1, 0.28] });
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
  }

  /** Temperatures of the metal and the water now. */
  function temperatures(): { T1: number; T2: number } {
    const real = Math.min(realEnd, t * speedUp);
    // At the end of the run the curves are exactly at equilibrium (the model only gets within e^-5 of it by then).
    const finished = t >= SCREEN_DURATION;
    return { T1: finished ? calc.finalTemp : calc.temp1(real), T2: finished ? calc.finalTemp : calc.temp2(real) };
  }

  function draw(): void {
    const real = Math.min(realEnd, t * speedUp);
    const { T1, T2 } = temperatures();
    picture.redraw();
    const lost = calc.heatCapacity1 * (values.metalTemp - T1);
    const gained = calc.heatCapacity2 * (T2 - values.waterTemp);
    metalLegend.textContent = `Logam (${calc.metalName.toLowerCase()}): ${formatFixed(T1, 1)} °C`;
    waterLegend.textContent = `Air: ${formatFixed(T2, 1)} °C`;
    metalNow.setAttribute('points', points(calc.temp1, Math.max(real, 1e-6)));
    waterNow.setAttribute('points', points(calc.temp2, Math.max(real, 1e-6)));
    metalDot.setAttribute('cx', xOf(real).toFixed(1));
    metalDot.setAttribute('cy', yOf(T1).toFixed(1));
    waterDot.setAttribute('cx', xOf(real).toFixed(1));
    waterDot.setAttribute('cy', yOf(T2).toFixed(1));
    const share = (q: number): number => (calc.heat > 0 ? Math.min(1, Math.max(0, q / calc.heat)) : 0);
    lostBar.setAttribute('width', (BAR.width * share(lost)).toFixed(1));
    gainedBar.setAttribute('width', (BAR.width * share(gained)).toFixed(1));
    lostLabel.textContent = `Kalor dilepas logam: ${formatFixed(lost / 1000, 1)} kJ`;
    gainedLabel.textContent = `Kalor diterima air: ${formatFixed(gained / 1000, 1)} kJ`;
    timeLabel.textContent = `t = ${formatFixed(real, 1)} s`;
    speedLabel.textContent = `waktu dipercepat ${formatNumber(speedUp, 1)} kali`;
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
      picture.resetView();
      if (calc) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
