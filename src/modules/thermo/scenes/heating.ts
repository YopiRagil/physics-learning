// Dasar level: ice is heated to the chosen final temperature at 1 atm. The graph of temperature against the heat added is flat
// while the ice melts and while the water boils (Q = m L) and slopes while the temperature rises (Q = m c dT). The heat added
// is the exact result of heatingCurve(); the screen gives every stage a minimum time so the short ones stay visible.
import {
  BOILING_POINT, LATENT_FUSION, LATENT_VAPORIZATION, MELTING_POINT, SPECIFIC_HEAT, heatingCurve, heatingState,
} from '../../../core/physics/thermo';
import type { HeatingCurve, HeatingStage, HeatingStageId } from '../../../core/physics/thermo';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';
import { COLORS, mountSvg, stageSpace } from './view';

const BEAKER = { x: 58, radius: 40, bottom: 188, height: 96 };
const BURNER_Y = 215; // foot of the burner and of the stand
const THERMO = { x: 130, top: 78, bottom: 188, min: -40, max: 160 };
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

  const space = stageSpace(76, 150);
  const picture = createPicture3d(svg, space.camera, (view) => curve && drawBeaker(view), 'th-halo', { yaw: 0.8, pitch: [0.1, 0.35] });

  svg.append(
    svgEl('text', { class: 'th-muted', x: 14, y: 16 }, 'Memanaskan es pada tekanan 1 atm'),
    heatLabel, tempLabel, phaseLabel,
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
  }

  /** Beaker on a stand over the burner, with the thermometer beside it. */
  function drawBeaker(view: View3d): void {
    const { at, column, glass } = space;
    const { x, radius, bottom, height } = BEAKER;
    const s = heatingState(curve, heatAt(t));
    const id = curve.stages[s.stageIndex].id;
    const iceFrac = id === 'ice' ? 1 : id === 'melt' ? 1 - s.melted : 0;
    const waterFrac = id === 'ice' ? 0 : id === 'melt' ? s.melted : id === 'water' ? 1 : id === 'boil' ? 1 - s.boiled : 0;
    const steamFrac = id === 'boil' ? s.boiled : id === 'steam' ? 1 : 0;
    const waterH = waterFrac * height;
    /** Fixed scattered place inside the beaker, as an offset from its axis. */
    const spot = (k: number, reach: number): [number, number] => {
      const r = reach * Math.sqrt((k * 0.754878 + 0.2) % 1);
      return [r * Math.cos(k * 2.399963), r * Math.sin(k * 2.399963)];
    };
    column(view, x, bottom, bottom - waterH, radius - 1, COLORS.water, { opacity: 0.7, bias: -400 });
    column(view, x, bottom - waterH, bottom - waterH - iceFrac * height, radius - 3, COLORS.ice, { top: '#f0f9ff', bias: -300 });
    if (id === 'boil' && waterH > 6) {
      for (let k = 0; k < 8; k += 1) {
        const [dx, dz] = spot(k, radius - 8);
        view.ball(at(x + dx, bottom - 4 - ((t * 1.3 + k * 0.37) % 1) * Math.max(0, waterH - 8), dz), 3, '#e0f2fe', { opacity: 0.6 });
      }
    }
    if (steamFrac > 0) {
      for (let k = 0; k < 14; k += 1) {
        const [dx, dz] = spot(k, radius - 6);
        const y = Math.max(74, bottom - 8 - ((k * 53) % (height + 26)));
        view.ball(at(x + dx, y, dz), 3 + (k % 3), COLORS.steam, { opacity: 0.25 + 0.55 * steamFrac * (1 - (k % 4) * 0.15) });
      }
    }
    glass(view, x, bottom, bottom - height - 6, radius);

    // stand, burner and flame
    view.cylinder(at(x, bottom + 3), radius + 4, 3, '#64748b', { bias: -1000 });
    for (const k of [0, 1, 2]) {
      const angle = Math.PI / 2 + (k * 2 * Math.PI) / 3;
      const [dx, dz] = [(radius - 2) * Math.cos(angle), (radius - 2) * Math.sin(angle)];
      view.line([at(x + dx, bottom + 3, dz), at(x + dx, BURNER_Y, dz)], '#64748b', 2.5, { bias: dz > 0 ? -900 : -2000 });
    }
    view.cylinder(at(x, BURNER_Y), 16, 6, '#475569', { bias: -1500 });
    if (t > 0 && t < totalTime) {
      const pulse = 1 + 0.18 * Math.sin(t * 14);
      for (const [dx, dz, size] of [[-7, -3, 15], [7, -3, 16], [0, 5, 18]]) {
        const tip = at(x + dx, BURNER_Y - 6 - size * pulse, dz);
        for (const [ax, az] of [[4, 0], [0, 4]]) {
          const foot = (side: number): Vec3 => at(x + dx + side * ax, BURNER_Y - 6, dz + side * az);
          view.face([foot(-1), tip, foot(1)], '#f97316', { bias: -1400 });
        }
      }
    }

    // thermometer
    const bulbY = THERMO.bottom + 3;
    view.line([at(THERMO.x, bulbY), at(THERMO.x, thermoY(s.temp))], '#ef4444', 6, { bias: -10 });
    view.ball(at(THERMO.x, bulbY), 8, '#ef4444');
    glass(view, THERMO.x, THERMO.bottom, THERMO.top, 6, 10);
  }

  function draw(): void {
    const q = heatAt(t);
    const s = heatingState(curve, q);
    const id = curve.stages[s.stageIndex].id;
    picture.redraw();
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
      picture.resetView();
      if (curve) draw();
    },
    destroy() {
      root.remove();
    },
  };
}
