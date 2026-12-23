// Menengah level: charging (mode "charge") or discharging (mode "discharge") a capacitor through a resistor. One run lasts 5 time
// constants and then stops. V(t) and I(t) come from closed formulas (core/physics/capacitor.ts), not from integration. The dots
// in the circuit move at a speed proportional to I(t), so they slow down as the current decays; the largest speed (the initial
// current) is the same for every slider setting, so dot speed compares moments of one run, not different settings.
import { formatNumber } from '../../../core/format';
import { chargingVoltage, dischargingVoltage, rcCurrent, timeConstant } from '../../../core/physics/capacitor';
import { createPicture3d } from '../../../core/picture3d';
import { subLabel, svgEl } from '../../../core/svg';
import type { Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';
import { battery, board, drum, lever, wire } from './solids';
import { COLORS, REAL_SECONDS, addText, createFlow, createGraph, engScale, eng, engText, mountSvg, num, rateNote, sample } from './view';

export interface RcValues {
  resistance: number; // kOhm
  capacitance: number; // uF
  voltage: number; // V
  mode: string; // 'charge' | 'discharge'
}

const RUN_TAUS = 5;
const MARKERS = [1, 3, 5];
const SPEED_AT_FULL_CURRENT = 100; // px/s

// circuit on a board, px in world coordinates: the back wire carries the switch and the resistor, the front wire the capacitor
const BOARD = { half: 174, deep: 100 };
const LEFT_X = -146;
const RIGHT_X = 156;
const BACK_Z = -38;
const FRONT_Z = 38;
const WIRE_Y = 5;
const BATTERY_HEIGHT = 40;
const PLATES_X = [84, 106]; // the plate on the right is reached first by the charging current
const PLATE_HEIGHT = 32;
const RESISTOR: [number, number] = [-30, 50];
const SWITCH: [number, number] = [-112, -78];

const GRAPH_X = 52;
const GRAPH_WIDTH = 326;
const VOLT_GRAPH = { x: GRAPH_X, y: 152, width: GRAPH_WIDTH, height: 46 };
const AMP_GRAPH = { x: GRAPH_X, y: 220, width: GRAPH_WIDTH, height: 46 };

export function createScene(host: HTMLElement): Scene<RcValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian RC: baterai atau kapasitor bermuatan, saklar, resistor, kapasitor, dan grafik tegangan serta arus terhadap waktu');
  const flowTop = createFlow();
  const flowBottom = createFlow();
  let fraction = 0; // of V0 on the capacitor now

  const picture = createPicture3d(svg, { cx: 200, cy: 82, scale: 1, yaw: 0.12, pitch: 0.55 }, (view) => {
    board(view, BOARD.half, BOARD.deep);
    const base: Vec3 = [LEFT_X, 0, 0];
    if (charging) {
      const poles = battery(view, base, BATTERY_HEIGHT, 13);
      wire(view, [poles.plus, [LEFT_X, BATTERY_HEIGHT, BACK_Z], [LEFT_X, WIRE_Y, BACK_Z]]);
      wire(view, [[LEFT_X, WIRE_Y, 12], [LEFT_X, WIRE_Y, FRONT_Z]]);
      view.label([LEFT_X, 26, 0], 'cp-strong', '+', { dx: 20, dy: 2, fill: COLORS.plus });
      view.label([LEFT_X, 4, 0], 'cp-strong', '−', { dx: 20, dy: 6, fill: COLORS.minus });
      view.label([LEFT_X, 12, 0], 'cp-strong', engText(v0, 'V'), { dx: -18, dy: 4, anchor: 'end' });
    } else wire(view, [[LEFT_X, WIRE_Y, BACK_Z], [LEFT_X, WIRE_Y, FRONT_Z]]);
    wire(view, [[LEFT_X, WIRE_Y, BACK_Z], [SWITCH[0], WIRE_Y, BACK_Z]]);
    lever(view, SWITCH[0], SWITCH[1], WIRE_Y, BACK_Z);
    wire(view, [[SWITCH[1], WIRE_Y, BACK_Z], [RESISTOR[0], WIRE_Y, BACK_Z]]);
    drum(view, [RESISTOR[0], WIRE_Y + 4, BACK_Z], [RESISTOR[1], WIRE_Y + 4, BACK_Z], 9, '#fb923c', { bias: 8 });
    wire(view, [[RESISTOR[1], WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, FRONT_Z], [PLATES_X[1], WIRE_Y, FRONT_Z]]);
    wire(view, [[PLATES_X[0], WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, FRONT_Z]]);
    view.label([(SWITCH[0] + SWITCH[1]) / 2, 12, BACK_Z], 'cp-text', 'saklar', { dy: -9 });
    view.label([(RESISTOR[0] + RESISTOR[1]) / 2, 20, BACK_Z], 'cp-text', `R = ${engText(r, 'Ω')}`, { dy: -8 });

    // capacitor: two plates across the front wire; the charge marks fade in with the voltage
    PLATES_X.forEach((x, i) => {
      const color = i === 1 ? COLORS.plus : COLORS.minus;
      view.box([x, PLATE_HEIGHT / 2, FRONT_Z], [4, PLATE_HEIGHT, 38], '#e2e8f0', { bias: 5 * i });
      for (const [y, z] of [[24, 19], [12, 19], [32, 6]]) view.ball([x, y, FRONT_Z + z], 3.4, color, { bias: 30, opacity: 0.15 + 0.85 * fraction });
      view.label([x, PLATE_HEIGHT, FRONT_Z - 19], 'cp-strong', i === 1 ? '+' : '−', { dy: -4, fill: color });
    });
    view.label([PLATES_X[0], 0, FRONT_Z + 14], 'cp-text', `C = ${engText(c, 'F')}`, { dx: -8, dy: 4, anchor: 'end' });
    flowTop.draw(view);
    flowBottom.draw(view);
  }, 'cp-halo', { yaw: 0.12, pitch: [0.35, 0.62] });

  const caption = addText(svg, 'cp-muted', 10, 14, '');
  const timeLabel = addText(svg, 'cp-strong', 392, 14, '', 'end');

  // graphs: V_C(t) on top, I(t) below; markers at 1, 3 and 5 time constants cross both
  const voltTitle = subLabel('V', 'C', { class: 'cp-strong', x: VOLT_GRAPH.x, y: VOLT_GRAPH.y - 5 }, ' (V)');
  const ampTitle = svgEl('text', { class: 'cp-strong', x: AMP_GRAPH.x, y: AMP_GRAPH.y - 5 });
  const voltGraph = createGraph(svg, VOLT_GRAPH, COLORS.voltage, voltTitle);
  const ampGraph = createGraph(svg, AMP_GRAPH, COLORS.current, ampTitle);
  const markerLabels = MARKERS.map((k) => {
    const x = voltGraph.px(k / RUN_TAUS);
    svg.append(svgEl('line', { class: 'cp-guide', x1: x, x2: x, y1: VOLT_GRAPH.y, y2: AMP_GRAPH.y + AMP_GRAPH.height }));
    return addText(svg, 'cp-muted', x, AMP_GRAPH.y + AMP_GRAPH.height + 13, '', k === RUN_TAUS ? 'end' : 'middle');
  });
  addText(svg, 'cp-muted', GRAPH_X, AMP_GRAPH.y + AMP_GRAPH.height + 13, '0');
  const ghostDots = MARKERS.map(() => [
    svgEl('circle', { r: 3, fill: COLORS.voltage, stroke: '#0f172a', 'stroke-width': 1 }),
    svgEl('circle', { r: 3, fill: COLORS.current, stroke: '#0f172a', 'stroke-width': 1 }),
  ]);
  ghostDots.forEach((pair) => svg.append(...pair));

  let values: RcValues;
  let tau = 1;
  let charging = true;
  let t = 0;
  let done = false;
  let rate = 1;
  let r = 0;
  let c = 0;
  let v0 = 0;
  let i0 = 0;

  const voltage = (time: number): number => (charging ? chargingVoltage(v0, r, c, time) : dischargingVoltage(v0, r, c, time));

  function layout(): void {
    r = values.resistance * 1e3;
    c = values.capacitance * 1e-6;
    v0 = values.voltage;
    charging = values.mode === 'charge';
    tau = timeConstant(r, c);
    i0 = v0 / r;
    rate = (RUN_TAUS * tau) / REAL_SECONDS;
    caption.textContent = charging ? 'Mengisi: baterai mengisi kapasitor lewat R.' : 'Mengosongkan: kapasitor melepas muatan lewat R.';
    // dots travel along the charging direction; a negative speed reverses them
    const start: Vec3[] = charging ? [[LEFT_X, BATTERY_HEIGHT, 0], [LEFT_X, BATTERY_HEIGHT, BACK_Z]] : [[LEFT_X, WIRE_Y, 0]];
    flowTop.setPath([...start, [LEFT_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, BACK_Z], [RIGHT_X, WIRE_Y, FRONT_Z], [PLATES_X[1] + 5, WIRE_Y, FRONT_Z]]);
    flowBottom.setPath([[PLATES_X[0] - 5, WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, FRONT_Z], [LEFT_X, WIRE_Y, charging ? 14 : 0]]);
    // graphs
    const ampScale = engScale(i0);
    voltGraph.setScale(v0, ['0', num(v0 / 2), num(v0)]);
    ampGraph.setScale(i0, ['0', num(i0 / 2 / ampScale.factor), num(i0 / ampScale.factor)]);
    ampTitle.replaceChildren('I (', `${ampScale.prefix}A)`);
    const ghostV = sample((u) => voltage(u * RUN_TAUS * tau), 1);
    const ghostI = sample((u) => rcCurrent(v0, r, c, u * RUN_TAUS * tau), 1);
    voltGraph.setGhost(ghostV);
    ampGraph.setGhost(ghostI);
    MARKERS.forEach((k, idx) => {
      const u = k / RUN_TAUS;
      markerLabels[idx].textContent = `${k}τ = ${engText(k * tau, 's')}`;
      ghostDots[idx][0].setAttribute('cx', voltGraph.px(u).toFixed(1));
      ghostDots[idx][0].setAttribute('cy', (VOLT_GRAPH.y + VOLT_GRAPH.height - (voltage(k * tau) / v0) * VOLT_GRAPH.height).toFixed(1));
      ghostDots[idx][1].setAttribute('cx', ampGraph.px(u).toFixed(1));
      ghostDots[idx][1].setAttribute('cy', (AMP_GRAPH.y + AMP_GRAPH.height - (rcCurrent(v0, r, c, k * tau) / i0) * AMP_GRAPH.height).toFixed(1));
    });
  }

  function draw(): void {
    const time = Math.min(t, RUN_TAUS * tau);
    const u = time / (RUN_TAUS * tau);
    const v = voltage(time);
    const i = rcCurrent(v0, r, c, time);
    const count = Math.max(1, Math.round(u * 100));
    voltGraph.setSolid(sample((s) => voltage(s * RUN_TAUS * tau), u, count));
    ampGraph.setSolid(sample((s) => rcCurrent(v0, r, c, s * RUN_TAUS * tau), u, count));
    voltGraph.setDot(u, v);
    ampGraph.setDot(u, i);
    fraction = v / v0;
    const speed = time === 0 ? 0 : (charging ? 1 : -1) * SPEED_AT_FULL_CURRENT * (i / i0); // charges rest until Mulai
    flowTop.setSpeed(speed);
    flowBottom.setSpeed(speed);
    picture.redraw();
    timeLabel.textContent = `t = ${engText(time, 's')}`;
  }

  function readout() {
    const time = Math.min(t, RUN_TAUS * tau);
    const v = voltage(time);
    const i = rcCurrent(v0, r, c, time);
    const q = c * v;
    const u = 0.5 * c * v * v;
    const u0 = 0.5 * c * v0 * v0;
    done = t >= RUN_TAUS * tau;
    const percent = (100 * v) / v0;
    const items = [
      { label: 'Konstanta waktu (τ = R C)', ...eng(tau, 's') },
      { label: 'Waktu (t)', ...eng(time, 's') },
      { label: 'Waktu dalam τ (t / τ)', value: formatNumber(time / tau, 2), unit: 'τ' },
      { label: 'Tegangan kapasitor (V)', ...eng(v, 'V') },
      { label: 'Arus (I)', ...eng(i, 'A') },
      { label: 'Muatan kapasitor (Q)', ...eng(q, 'C') },
      { label: 'Energi di kapasitor (U)', ...eng(u, 'J') },
      { label: charging ? 'Sudah terisi (V / V₀)' : 'Tersisa (V / V₀)', value: formatNumber(percent, 1), unit: '%' },
      { label: 'Arus awal (V₀ / R)', ...eng(i0, 'A') },
    ];
    if (charging) {
      const supplied = c * v0 * v;
      items.push(
        { label: 'Energi yang sudah dipasok baterai (C V₀ V)', ...eng(supplied, 'J') },
        { label: 'Kalor di resistor sejauh ini', ...eng(supplied - u, 'J') },
      );
    } else {
      items.push({ label: 'Kalor di resistor sejauh ini', ...eng(u0 - u, 'J') });
    }
    for (const k of MARKERS) {
      const shown = charging ? 100 * (1 - Math.exp(-k)) : 100 * Math.exp(-k);
      items.push({ label: `Pada ${k}τ (${charging ? 'terisi' : 'tersisa'})`, value: formatNumber(shown, 1), unit: '%' });
    }
    let note = charging
      ? 'Saklar ditutup pada t = 0. Titik-titik kuning menunjukkan arah dan laju arus: makin lambat saat I menurun. Dari kosong, baterai memasok energi C V₀² selama pengisian penuh; separuhnya (½ C V₀²) tersimpan di kapasitor dan separuhnya lagi menjadi kalor di resistor, berapa pun nilai R.'
      : 'Saklar ditutup pada t = 0. Titik-titik kuning menunjukkan arah dan laju arus (berlawanan dengan arah saat pengisian): makin lambat saat I menurun. Seluruh energi ½ C V₀² yang semula tersimpan di kapasitor akhirnya menjadi kalor di resistor.';
    const rateText = rateNote(rate);
    if (rateText) note = `${note} ${rateText}`;
    if (time === 0) note = `Tekan Mulai untuk memulai (saklar ditutup pada t = 0). ${note}`;
    if (done) note = `Selesai (5τ). ${note}`;
    const vSymbol = charging ? 'V<sub>0</sub>(1 − e<sup>−t/τ</sup>)' : 'V<sub>0</sub> e<sup>−t/τ</sup>';
    return {
      formulaHtml:
        `V<sub>C</sub>(t) = ${vSymbol}, I(t) = (V<sub>0</sub> / R) e<sup>−t/τ</sup>, τ = R C<br>` +
        `τ = ${engText(r, 'Ω')} × ${engText(c, 'F')} = <b>${engText(tau, 's')}</b>`,
      items,
      note,
      done,
    };
  }

  return {
    update(next: RcValues) {
      values = next;
      t = 0;
      done = false;
      layout();
      flowTop.reset();
      flowBottom.reset();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (!done) {
        t += dt * rate;
        flowTop.advance(dt);
        flowBottom.advance(dt);
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      done = false;
      picture.resetView();
      if (values) {
        flowTop.reset();
        flowBottom.reset();
        draw();
      }
    },
    destroy() {
      root.remove();
    },
  };
}
