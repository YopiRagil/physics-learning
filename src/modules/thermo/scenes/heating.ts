// Dasar level: ice is heated to the chosen final temperature at 1 atm. The graph of temperature against the heat added is flat
// while the ice melts and while the water boils (Q = m L) and slopes while the temperature rises (Q = m c dT). The heat added
// is the exact result of heatingCurve(); the screen gives every stage a minimum time so the short ones stay visible.
import {
  BOILING_POINT, LATENT_FUSION, LATENT_VAPORIZATION, MELTING_POINT, SPECIFIC_HEAT, heatingCurve, heatingState,
} from '../../../core/physics/thermo';
import type { HeatingCurve, HeatingStage, HeatingStageId } from '../../../core/physics/thermo';
import { formatFixed, formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, mountSvg } from './view';

const BEAKER = { x0: 16, x1: 100, bottom: 200, height: 104 };
const THERMO = { x: 118, top: 80, bottom: 196, min: -40, max: 160 };
const GRAPH = { x0: 196, x1: 388, bottom: 200, top: 48, tMin: -40, tMax: 160 };
const LIST_Y = 238;
const STAGE_BASE = 1.2; // screen seconds every stage gets at least
const STAGE_EXTRA = 4; // screen seconds shared out in proportion to the heat of the stage
const STAGE_COLORS: Record<HeatingStageId, string> = { ice: '#bae6fd', melt: '#67e8f9', water: '#38bdf8', boil: '#2dd4bf', steam: '#cbd5e1' };

export interface HeatingValues {
  mass: number;
  startTemp: number;
  endTemp: number;
}

/** Pure physics for this scene: mass in kg, temperatures in C. */
export function computeHeating({ mass, startTemp, endTemp }: HeatingValues): HeatingCurve {
  return heatingCurve({ mass, startTemp, endTemp });
}

function stageLabel(stage: HeatingStage): string {
  const t = (x: number): string => `${formatNumber(x, 0)} °C`;
  switch (stage.id) {
    case 'ice': return `Es naik: ${t(stage.tempFrom)} → ${t(stage.tempTo)}`;
    case 'melt': return 'Es melebur pada 0 °C';
    case 'water': return `Air naik: ${t(stage.tempFrom)} → ${t(stage.tempTo)}`;
    case 'boil': return 'Air mendidih pada 100 °C';
    default: return `Uap naik: ${t(stage.tempFrom)} → ${t(stage.tempTo)}`;
  }
}

function stageFormula(stage: HeatingStage): string {
  return stage.phaseChange ? 'm L' : 'm c ΔT';
}

export function createScene(host: HTMLElement): Scene<HeatingValues> {
  const { root, svg } = mountSvg(host, 'Es dipanaskan menjadi air lalu uap, dengan grafik suhu terhadap kalor yang diberikan');

  const iceRect = svgEl('rect', { fill: COLORS.ice, opacity: 0.9, stroke: '#7dd3fc', 'stroke-width': 1 });
  const waterRect = svgEl('rect', { fill: COLORS.water, opacity: 0.8 });
  const steamLayer = svgEl('g');
  const bubbles = svgEl('g');
  const flame = svgEl('polygon', { fill: '#f97316', points: '' });
  const mercury = svgEl('rect', { x: THERMO.x, width: 8, fill: '#ef4444' });
  const tempLabel = svgEl('text', { class: 'th-strong', x: 14, y: 40 });
  const phaseLabel = svgEl('text', { class: 'th-text', x: 14, y: 58 });
  const heatLabel = svgEl('text', { class: 'th-strong', x: 390, y: 16, 'text-anchor': 'end' });
  const curveLayer = svgEl('g');
  const progressLayer = svgEl('g');
  const dot = svgEl('circle', { r: 5, fill: '#facc15', stroke: '#0b1220', 'stroke-width': 1.5 });
  const listLayer = svgEl('g');
  const xTicks = svgEl('g');

  const yOf = (temp: number): number => GRAPH.bottom - ((temp - GRAPH.tMin) / (GRAPH.tMax - GRAPH.tMin)) * (GRAPH.bottom - GRAPH.top);
  const thermoY = (temp: number): number => THERMO.bottom - ((Math.min(THERMO.max, Math.max(THERMO.min, temp)) - THERMO.min) / (THERMO.max - THERMO.min)) * (THERMO.bottom - THERMO.top);

  // Deterministic steam positions so the picture does not jump.
  const steamDots = Array.from({ length: 14 }, (_, k) => svgEl('circle', {
    cx: BEAKER.x0 + 8 + ((k * 37) % 68),
    cy: Math.max(74, BEAKER.bottom - 8 - ((k * 53) % (BEAKER.height + 30))),
    r: 3 + (k % 3),
    fill: COLORS.steam,
    opacity: 0,
  }));
  steamLayer.append(...steamDots);

  svg.append(
    svgEl('text', { class: 'th-muted', x: 14, y: 16 }, 'Memanaskan es pada tekanan 1 atm'),
    heatLabel, tempLabel, phaseLabel,
    iceRect, waterRect, bubbles, steamLayer,
    svgEl('path', { class: 'th-glass', d: `M ${BEAKER.x0} ${BEAKER.bottom - BEAKER.height - 6} L ${BEAKER.x0} ${BEAKER.bottom} L ${BEAKER.x1} ${BEAKER.bottom} L ${BEAKER.x1} ${BEAKER.bottom - BEAKER.height - 6}` }),
    flame,
    svgEl('rect', { x: 36, y: BEAKER.bottom + 20, width: 44, height: 6, rx: 2, fill: '#475569' }),
    svgEl('rect', { x: THERMO.x - 2, y: THERMO.top, width: 12, height: THERMO.bottom - THERMO.top, rx: 6, fill: 'none', stroke: 'var(--c-stage-text)', 'stroke-width': 1.5 }),
    svgEl('circle', { cx: THERMO.x + 4, cy: THERMO.bottom + 3, r: 8, fill: '#ef4444', stroke: 'var(--c-stage-text)', 'stroke-width': 1.5 }),
    mercury,
    svgEl('line', { class: 'th-axis', x1: GRAPH.x0, y1: GRAPH.top - 6, x2: GRAPH.x0, y2: GRAPH.bottom }),
    svgEl('line', { class: 'th-axis', x1: GRAPH.x0, y1: GRAPH.bottom, x2: GRAPH.x1 + 4, y2: GRAPH.bottom }),
    svgEl('line', { class: 'th-dim', x1: GRAPH.x0, y1: yOf(MELTING_POINT), x2: GRAPH.x1, y2: yOf(MELTING_POINT) }),
    svgEl('line', { class: 'th-dim', x1: GRAPH.x0, y1: yOf(BOILING_POINT), x2: GRAPH.x1, y2: yOf(BOILING_POINT) }),
    svgEl('text', { class: 'th-muted', x: GRAPH.x0 - 4, y: yOf(MELTING_POINT) + 4, 'text-anchor': 'end' }, '0'),
    svgEl('text', { class: 'th-muted', x: GRAPH.x0 - 4, y: yOf(BOILING_POINT) + 4, 'text-anchor': 'end' }, '100'),
    svgEl('text', { class: 'th-muted', x: GRAPH.x0 + 4, y: GRAPH.top - 8 }, 'T (°C)'),
    svgEl('text', { class: 'th-muted', x: GRAPH.x1, y: GRAPH.bottom + 24, 'text-anchor': 'end' }, 'Q (kJ)'),
    xTicks, curveLayer, progressLayer, dot, listLayer,
  );

  // Assigned by the first update(), before anything is drawn.
  let values!: HeatingValues;
  let curve!: HeatingCurve;
  let durations: number[] = [];
  let totalTime = 0;
  let t = 0;
  let done = false;

  const xOf = (q: number): number => GRAPH.x0 + (q / curve.totalHeat) * (GRAPH.x1 - GRAPH.x0);

  /** Heat added (J) after `time` screen seconds. */
  function heatAt(time: number): number {
    let left = Math.max(0, time);
    for (let i = 0; i < curve.stages.length; i += 1) {
      const stage = curve.stages[i];
      if (left < durations[i]) return stage.heatStart + stage.heat * (left / durations[i]);
      left -= durations[i];
    }
    return curve.totalHeat;
  }

  function drawStatic(): void {
    curveLayer.replaceChildren();
    listLayer.replaceChildren();
    xTicks.replaceChildren();
    progressLayer.replaceChildren();
    curve.stages.forEach((stage, i) => {
      curveLayer.append(svgEl('line', {
        x1: xOf(stage.heatStart).toFixed(1), y1: yOf(stage.tempFrom).toFixed(1), x2: xOf(stage.heatEnd).toFixed(1), y2: yOf(stage.tempTo).toFixed(1),
        stroke: STAGE_COLORS[stage.id], 'stroke-width': 3, 'stroke-linecap': 'round', opacity: 0.3,
      }));
      progressLayer.append(svgEl('line', {
        x1: xOf(stage.heatStart).toFixed(1), y1: yOf(stage.tempFrom).toFixed(1), x2: xOf(stage.heatStart).toFixed(1), y2: yOf(stage.tempFrom).toFixed(1),
        stroke: STAGE_COLORS[stage.id], 'stroke-width': 4, 'stroke-linecap': 'round',
      }));
      const y = LIST_Y + 13 * i;
      listLayer.append(
        svgEl('rect', { x: 10, y: y - 9, width: 9, height: 9, fill: STAGE_COLORS[stage.id] }),
        svgEl('text', { class: 'th-text', x: 24, y }, `${i + 1}. ${stageLabel(stage)}`),
        svgEl('text', { class: 'th-text', x: 390, y, 'text-anchor': 'end' }, `${formatNumber(stage.heat / 1000, 1)} kJ`),
      );
    });
    xTicks.append(
      svgEl('text', { class: 'th-muted', x: GRAPH.x0, y: GRAPH.bottom + 12, 'text-anchor': 'middle' }, '0'),
      svgEl('text', { class: 'th-muted', x: GRAPH.x1, y: GRAPH.bottom + 12, 'text-anchor': 'end' }, formatNumber(curve.totalHeat / 1000, 1)),
    );
    // Beaker walls are static; the contents are drawn by draw().
  }

  function draw(): void {
    const q = heatAt(t);
    const s = heatingState(curve, q);
    const id = curve.stages[s.stageIndex].id;
    const iceFrac = id === 'ice' ? 1 : id === 'melt' ? 1 - s.melted : 0;
    const waterFrac = id === 'ice' ? 0 : id === 'melt' ? s.melted : id === 'water' ? 1 : id === 'boil' ? 1 - s.boiled : 0;
    const steamFrac = id === 'boil' ? s.boiled : id === 'steam' ? 1 : 0;
    const innerX = BEAKER.x0 + 2;
    const innerW = BEAKER.x1 - BEAKER.x0 - 4;
    const waterH = waterFrac * BEAKER.height;
    const iceH = iceFrac * BEAKER.height;
    waterRect.setAttribute('x', String(innerX));
    waterRect.setAttribute('width', String(innerW));
    waterRect.setAttribute('y', (BEAKER.bottom - waterH).toFixed(1));
    waterRect.setAttribute('height', waterH.toFixed(1));
    iceRect.setAttribute('x', String(innerX));
    iceRect.setAttribute('width', String(innerW));
    iceRect.setAttribute('y', (BEAKER.bottom - waterH - iceH).toFixed(1));
    iceRect.setAttribute('height', Math.max(0, iceH).toFixed(1));
    steamDots.forEach((dotEl, k) => {
      dotEl.setAttribute('opacity', steamFrac > 0 ? (0.25 + 0.55 * steamFrac * (1 - (k % 4) * 0.15)).toFixed(2) : '0');
    });
    bubbles.replaceChildren();
    if (id === 'boil' && waterH > 6) {
      for (let k = 0; k < 6; k += 1) {
        const phase = (t * 1.3 + k * 0.37) % 1;
        bubbles.append(svgEl('circle', { cx: innerX + 10 + k * 13, cy: (BEAKER.bottom - 4 - phase * Math.max(0, waterH - 8)).toFixed(1), r: 2.5, fill: 'none', stroke: '#e0f2fe', 'stroke-width': 1.2 }));
      }
    }
    const lit = t > 0 && t < totalTime;
    const pulse = 1 + 0.18 * Math.sin(t * 14);
    flame.setAttribute('points', lit ? `58,${BEAKER.bottom + 20} 46,${BEAKER.bottom + 20} 52,${BEAKER.bottom + 20 - 18 * pulse} 58,${BEAKER.bottom + 20 - 6} 64,${BEAKER.bottom + 20 - 20 * pulse} 70,${BEAKER.bottom + 20}` : '');
    const top = thermoY(s.temp);
    mercury.setAttribute('y', top.toFixed(1));
    mercury.setAttribute('height', (THERMO.bottom - top + 2).toFixed(1));
    mercury.setAttribute('x', String(THERMO.x));
    tempLabel.textContent = `T = ${formatFixed(s.temp, 1)} °C`;
    phaseLabel.textContent = ({ ice: 'Es', melt: 'Es melebur menjadi air', water: 'Air', boil: 'Air mendidih menjadi uap', steam: 'Uap' } as Record<HeatingStageId, string>)[id];
    heatLabel.textContent = `Q = ${formatFixed(q / 1000, 1)} kJ`;
    const lines = progressLayer.children;
    curve.stages.forEach((stage, i) => {
      const line = lines[i] as SVGLineElement;
      const reached = Math.min(q, stage.heatEnd);
      const frac = stage.heat > 0 ? Math.max(0, (reached - stage.heatStart) / stage.heat) : 0;
      line.setAttribute('x2', xOf(stage.heatStart + frac * stage.heat).toFixed(1));
      line.setAttribute('y2', yOf(stage.tempFrom + frac * (stage.tempTo - stage.tempFrom)).toFixed(1));
      line.setAttribute('opacity', q > stage.heatStart || (i === 0 && q === 0) ? '1' : '0');
    });
    dot.setAttribute('cx', xOf(q).toFixed(1));
    dot.setAttribute('cy', yOf(s.temp).toFixed(1));
    const rows = listLayer.children;
    curve.stages.forEach((_, i) => {
      for (let j = 0; j < 3; j += 1) (rows[i * 3 + j] as SVGElement).setAttribute('opacity', i === s.stageIndex ? '1' : i < s.stageIndex ? '0.6' : '0.45');
    });
  }

  function readout(): Readout {
    const q = heatAt(t);
    const s = heatingState(curve, q);
    const stage = curve.stages[s.stageIndex];
    done = t >= totalTime;
    const kj = (j: number): string => formatNumber(j / 1000, 1);
    let note: string;
    switch (stage.id) {
      case 'ice': note = 'Kalor yang masuk dipakai menaikkan suhu es, jadi suhu naik. Kemiringan grafik ditentukan oleh kalor jenis es.'; break;
      case 'melt': note = 'Suhu tetap 0 °C selama es melebur. Kalor yang masuk tidak menaikkan suhu, tetapi dipakai mengubah es menjadi air (kalor lebur).'; break;
      case 'water': note = 'Kalor yang masuk dipakai menaikkan suhu air. Air butuh kalor sekitar dua kali lebih banyak per derajat daripada es karena kalor jenisnya lebih besar.'; break;
      case 'boil': note = 'Suhu tetap 100 °C selama air mendidih. Kalor yang masuk dipakai mengubah air menjadi uap (kalor uap), dan jumlahnya jauh lebih besar daripada kalor lebur.'; break;
      default: note = 'Kalor yang masuk menaikkan suhu uap. Setelah semua air menjadi uap, suhu naik lagi.';
    }
    if (curve.endTemp === BOILING_POINT) note += ' Pada suhu akhir 100 °C pemanasan berhenti saat air mencapai 100 °C, sebelum mendidih.';
    if (curve.endTemp === MELTING_POINT) note += ' Pada suhu akhir 0 °C pemanasan berhenti saat es mencapai 0 °C, sebelum melebur.';
    if (t === 0) note = `Tekan Mulai untuk memanaskan. ${note}`;
    note += ' Panjang waktu di layar tidak sebanding dengan kalor: tiap tahap diberi waktu minimum agar tahap yang pendek tetap terlihat.';
    const parts = curve.stages.map((st) => kj(st.heat)).join(' + ');
    return {
      formulaHtml:
        'Q = m c ΔT   (suhu naik),   Q = m L   (wujud berubah, suhu tetap)<br>' +
        `Q total = ${parts} = <b>${kj(curve.totalHeat)}</b> kJ`,
      items: [
        { label: 'Massa (m)', value: formatNumber(values.mass, 1), unit: 'kg' },
        { label: 'Suhu awal es', value: formatNumber(values.startTemp, 0), unit: '°C' },
        { label: 'Suhu akhir', value: formatNumber(values.endTemp, 0), unit: '°C' },
        ...curve.stages.map((st, i) => ({ label: `Tahap ${i + 1}: ${stageLabel(st)} (${stageFormula(st)})`, value: kj(st.heat), unit: 'kJ' })),
        { label: 'Kalor total yang dibutuhkan', value: kj(curve.totalHeat), unit: 'kJ' },
        { label: 'Kalor jenis es / air / uap', value: `${formatNumber(SPECIFIC_HEAT.ice, 0)} / ${formatNumber(SPECIFIC_HEAT.water, 0)} / ${formatNumber(SPECIFIC_HEAT.steam, 0)}`, unit: 'J/(kg·K)' },
        { label: 'Kalor lebur / kalor uap', value: `${formatNumber(LATENT_FUSION / 1000, 0)} / ${formatNumber(LATENT_VAPORIZATION / 1000, 0)}`, unit: 'kJ/kg' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: HeatingValues) {
      values = next;
      curve = computeHeating(values);
      durations = curve.stages.map((st) => STAGE_BASE + (STAGE_EXTRA * st.heat) / curve.totalHeat);
      totalTime = durations.reduce((a, b) => a + b, 0);
      t = 0;
      done = false;
      drawStatic();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t = Math.min(totalTime, t + dt);
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      if (curve) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
