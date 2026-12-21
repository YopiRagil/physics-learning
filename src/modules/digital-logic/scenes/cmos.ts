// Lanjut level: the idealized CMOS inverter (NMOS and PMOS of equal strength, square law, threshold magnitude Vt, no channel-length
// modulation, no leakage). Left: the voltage transfer curve Vout(Vin) sampled from inverterOutput() in
// core/physics/digital-logic.ts, with the vertical step at VDD/2 of the ideal model, the line Vout = Vin, the unity-gain inputs
// VIL and VIH, the noise margins NM_L and NM_H as brackets under the axis, and the operating point. Right: the inverter circuit
// with each transistor's region (cutoff, linear, saturation) and the dynamic power P = alpha C VDD^2 f for a fixed 10 fF load
// with activity alpha = 1. A threshold Vt >= VDD/2 is invalid in this model: the scene uses the largest 0.1 V step below VDD/2
// and says so on screen. Static scene.
import { formatNumber } from '../../../core/format';
import { dynamicPower, energyPerCharge, inverterOutput, inverterState, noiseMargins } from '../../../core/physics/digital-logic';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, REGION_COLOR, REGION_NAME, type Pt, dot, fixed, mountSvg, pointsAttr, px, rich, sig3 } from './view';

export interface CmosValues {
  /** Supply voltage, V. */
  vdd: number;
  /** Threshold magnitude of both transistors, V. */
  vt: number;
  /** Input voltage, percent of VDD. */
  vin: number;
  /** Clock frequency, MHz. */
  freq: number;
}

/** Load capacitance, F (illustrative, fixed). */
export const LOAD_CAPACITANCE = 10e-15;
/** Switching activity (fixed). */
export const ACTIVITY = 1;
/** Load capacitance as shown on screen, e.g. "10 fF". */
const LOAD_TEXT = `${formatNumber(LOAD_CAPACITANCE * 1e15, 1)} fF`;
const ACTIVITY_TEXT = formatNumber(ACTIVITY, 2);

const PLOT = { x: 46, y: 24, width: 170, height: 168 };
const SAMPLES = 240;

/** Largest threshold in 0.1 V steps that is still below VDD/2, and the threshold actually used. */
export function usableThreshold(vdd: number, vt: number): { vt: number; limited: boolean } {
  const vddTenths = Math.round(vdd * 10);
  const maxTenths = Math.ceil(vddTenths / 2) - 1;
  const wanted = Math.round(vt * 10);
  return wanted > maxTenths ? { vt: maxTenths / 10, limited: true } : { vt: wanted / 10, limited: false };
}

/** Input voltage from the percent slider; exactly VDD/2 at 50 % and exactly VDD at 100 %. */
export function inputVoltage(vdd: number, percent: number): number {
  if (percent === 50) return vdd / 2;
  if (percent >= 100) return vdd;
  return Math.max(0, (vdd * percent) / 100);
}

/** Polyline of the transfer curve, including the vertical step at VDD/2 of the ideal model. */
function transferCurve(vdd: number, vt: number, map: (vin: number, vout: number) => Pt): Pt[] {
  const half = vdd / 2;
  const points: Pt[] = [];
  for (let i = 0; i < SAMPLES; i++) {
    const vin = (half * i) / SAMPLES;
    points.push(map(vin, inverterOutput(vin, vdd, vt)));
  }
  // just below and just above VDD/2 the output tends to VDD/2 + Vt and VDD/2 - Vt
  const eps = vdd * 1e-9;
  points.push(map(half, inverterOutput(half - eps, vdd, vt)));
  points.push(map(half, inverterOutput(half + eps, vdd, vt)));
  for (let i = 1; i <= SAMPLES; i++) {
    const vin = half + (half * i) / SAMPLES;
    points.push(map(vin, inverterOutput(Math.min(vin, vdd), vdd, vt)));
  }
  return points;
}

export function createScene(host: HTMLElement): Scene<CmosValues> {
  const { root, svg } = mountSvg(
    host,
    'Inverter CMOS: kurva transfer tegangan V_out terhadap V_in dengan titik kerja, batas derau, rangkaian PMOS dan NMOS dengan daerah kerjanya, serta daya dinamis',
  );
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

  return {
    update(values: CmosValues) {
      const vdd = values.vdd;
      const { vt, limited } = usableThreshold(vdd, values.vt);
      const vin = inputVoltage(vdd, values.vin);
      const state = inverterState(vin, vdd, vt);
      const nm = noiseMargins(vdd, vt);
      const frequency = values.freq * 1e6;
      const power = dynamicPower(LOAD_CAPACITANCE, vdd, frequency, ACTIVITY);
      const energy = energyPerCharge(LOAD_CAPACITANCE, vdd);
      const half = vdd / 2;
      layer.replaceChildren();

      // ---- transfer curve
      const sx = (v: number) => PLOT.x + (v / vdd) * PLOT.width;
      const sy = (v: number) => PLOT.y + PLOT.height - (v / vdd) * PLOT.height;
      const bottom = PLOT.y + PLOT.height;
      layer.append(svgEl('rect', { class: 'dl-frame', x: PLOT.x, y: PLOT.y, width: PLOT.width, height: PLOT.height }));
      for (const v of [half, vdd]) {
        layer.append(
          svgEl('line', { class: 'dl-tick', x1: px(sx(v)), x2: px(sx(v)), y1: PLOT.y, y2: bottom }),
          svgEl('line', { class: 'dl-tick', x1: PLOT.x, x2: PLOT.x + PLOT.width, y1: px(sy(v)), y2: px(sy(v)) }),
        );
      }
      for (const v of [0, half, vdd]) {
        rich(layer, 'dl-muted', sx(v), bottom + 12, formatNumber(v, 2), 'middle');
        rich(layer, 'dl-muted', PLOT.x - 4, sy(v) + 3.5, formatNumber(v, 2), 'end');
      }
      rich(layer, 'dl-muted', 6, 12, 'V_{out} (V)');
      rich(layer, 'dl-muted', PLOT.x + PLOT.width / 2, 244, 'V_{in} (V)', 'middle');
      // Vout = Vin
      layer.append(svgEl('line', { class: 'dl-guide', style: `stroke:${COLORS.identity}`, x1: px(sx(0)), y1: px(sy(0)), x2: px(sx(vdd)), y2: px(sy(vdd)) }));
      // VIL and VIH
      const xil = sx(nm.vil);
      const xih = sx(nm.vih);
      layer.append(
        svgEl('line', { class: 'dl-guide', stroke: COLORS.margin, style: `stroke:${COLORS.margin}`, x1: px(xil), x2: px(xil), y1: PLOT.y, y2: bottom }),
        svgEl('line', { class: 'dl-guide', stroke: COLORS.margin, style: `stroke:${COLORS.margin}`, x1: px(xih), x2: px(xih), y1: PLOT.y, y2: bottom }),
      );
      rich(layer, 'dl-small', xil - 3, bottom - 6, 'V_{IL}', 'end', COLORS.margin);
      rich(layer, 'dl-small', xih + 3, PLOT.y + 12, 'V_{IH}', 'start', COLORS.margin);
      // curve
      layer.append(
        svgEl('polyline', {
          class: 'dl-curve',
          stroke: COLORS.curve,
          points: pointsAttr(transferCurve(vdd, vt, (i, o) => [sx(i), sy(o)])),
        }),
      );
      dot(layer, xil, sy(inverterOutput(nm.vil, vdd, vt)), COLORS.margin, 3);
      dot(layer, xih, sy(inverterOutput(nm.vih, vdd, vt)), COLORS.margin, 3);
      // operating point
      const opx = sx(vin);
      const opy = sy(state.vout);
      layer.append(
        svgEl('line', { class: 'dl-guide', x1: px(opx), x2: px(opx), y1: px(opy), y2: bottom }),
        svgEl('line', { class: 'dl-guide', x1: PLOT.x, x2: px(opx), y1: px(opy), y2: px(opy) }),
      );
      dot(layer, opx, opy, COLORS.point, 5);
      // noise-margin brackets under the axis
      const bracket = (x0: number, x1: number, label: string) => {
        const y = 212;
        layer.append(
          svgEl('polyline', { class: 'dl-part', stroke: COLORS.margin, style: `stroke:${COLORS.margin};stroke-width:1.5`, points: pointsAttr([[x0, y - 5], [x0, y], [x1, y], [x1, y - 5]]) }),
        );
        rich(layer, 'dl-small', (x0 + x1) / 2, y + 13, label, 'middle', COLORS.margin);
      };
      bracket(sx(0), xil, `NM_{L} = ${fixed(nm.nml, 3)} V`);
      bracket(xih, sx(vdd), `NM_{H} = ${fixed(nm.nmh, 3)} V`);

      // ---- inverter circuit
      const CH = 300;
      const LEAD = 312;
      const GATE = 293;
      const BUS = 262;
      const OUT_Y = 80;
      const on = (region: string) => region !== 'cutoff';
      const channel = (y0: number, y1: number, region: typeof state.nmos) =>
        svgEl('line', { x1: CH, x2: CH, y1: y0, y2: y1, stroke: on(region) ? REGION_COLOR[region] : '#64748b', 'stroke-width': 4, 'stroke-linecap': 'round' });
      const wire = (points: Pt[]) => layer.append(svgEl('polyline', { class: 'dl-part', points: pointsAttr(points) }));
      // supply rail
      wire([[288, 26], [336, 26]]);
      rich(layer, 'dl-text', 312, 17, `V_{DD} = ${fixed(vdd, 1)} V`, 'middle');
      // PMOS (top)
      wire([[LEAD, 26], [LEAD, 38], [CH + 2, 38]]);
      wire([[CH + 2, 58], [LEAD, 58], [LEAD, OUT_Y]]);
      layer.append(channel(34, 62, state.pmos), svgEl('line', { class: 'dl-part', x1: GATE, x2: GATE, y1: 36, y2: 60 }));
      layer.append(svgEl('circle', { class: 'dl-part', cx: GATE - 4, cy: 48, r: 3.5, 'stroke-width': 1.6 }));
      wire([[GATE - 7.5, 48], [BUS, 48]]);
      // NMOS (bottom)
      wire([[LEAD, OUT_Y], [LEAD, 102], [CH + 2, 102]]);
      wire([[CH + 2, 122], [LEAD, 122], [LEAD, 136]]);
      layer.append(channel(98, 126, state.nmos), svgEl('line', { class: 'dl-part', x1: GATE, x2: GATE, y1: 100, y2: 124 }));
      wire([[GATE, 112], [BUS, 112]]);
      const ground = (x: number, y: number) =>
        layer.append(
          svgEl('line', { class: 'dl-part', x1: x - 8, x2: x + 8, y1: y, y2: y }),
          svgEl('line', { class: 'dl-part', x1: x - 5, x2: x + 5, y1: y + 4, y2: y + 4 }),
          svgEl('line', { class: 'dl-part', x1: x - 2, x2: x + 2, y1: y + 8, y2: y + 8 }),
        );
      ground(LEAD, 136);
      // input bus and output with the load capacitor
      wire([[BUS, 48], [BUS, 112]]);
      wire([[238, OUT_Y], [BUS, OUT_Y]]);
      dot(layer, BUS, OUT_Y, '#e2e8f0', 2.5);
      rich(layer, 'dl-text', 238, OUT_Y - 6, 'V_{in}');
      wire([[LEAD, OUT_Y], [352, OUT_Y], [352, 93]]);
      dot(layer, LEAD, OUT_Y, '#e2e8f0', 2.5);
      layer.append(
        svgEl('line', { class: 'dl-part', x1: 342, x2: 362, y1: 93, y2: 93 }),
        svgEl('line', { class: 'dl-part', x1: 342, x2: 362, y1: 98, y2: 98 }),
      );
      wire([[352, 98], [352, 104]]);
      ground(352, 104);
      rich(layer, 'dl-text', 334, OUT_Y - 6, 'V_{out}', 'middle');
      rich(layer, 'dl-small', 366, 98, LOAD_TEXT);
      const regionText = (name: string, region: typeof state.nmos, y: number) => {
        const text = svgEl('text', { class: 'dl-muted dl-halo', x: 320, y });
        text.append(`${name}: `, svgEl('tspan', { style: `fill:${REGION_COLOR[region]};font-weight:700` }, REGION_NAME[region]));
        layer.append(text);
      };
      regionText('PMOS', state.pmos, 52);
      regionText('NMOS', state.nmos, 130);

      // operating point and power
      rich(layer, 'dl-text', 238, 160, `V_{in} = ${fixed(vin, 3)} V`);
      rich(layer, 'dl-strong', 238, 176, `V_{out} = ${fixed(state.vout, 3)} V`, 'start', COLORS.curve);
      rich(layer, 'dl-text', 238, 198, 'P = α C V_{DD}² f');
      rich(layer, 'dl-small', 238, 212, `C = ${LOAD_TEXT}, α = ${ACTIVITY_TEXT}, f = ${formatNumber(values.freq, 0)} MHz`);
      rich(layer, 'dl-big', 238, 232, `P = ${sig3(power * 1e6)} μW`);

      // notes
      if (limited) {
        rich(layer, 'dl-warn', 200, 262, `V_{t} dibatasi ${fixed(vt, 1)} V karena harus di bawah V_{DD}/2 = ${formatNumber(half, 2)} V`, 'middle');
      }
      rich(layer, 'dl-small', 200, 278, 'Model ideal: NMOS dan PMOS sama kuat (hukum kuadrat), tanpa kebocoran', 'middle');
      rich(layer, 'dl-small', 200, 291, 'dan tanpa modulasi panjang kanal. Angkanya menunjukkan tren.', 'middle');

      // ---- formula panel
      const vinText = `${fixed(vin, 3)} V`;
      let curveLine: string;
      if (vin <= vt) {
        curveLine = `V<sub>in</sub> = ${vinText} ≤ V<sub>t</sub> = ${fixed(vt, 1)} V → NMOS putus, V<sub>out</sub> = V<sub>DD</sub> = <b>${fixed(state.vout, 3)} V</b>`;
      } else if (vin < half) {
        const a = vdd - vt - vin;
        const b = vin - vt;
        curveLine =
          `a = V<sub>DD</sub> − V<sub>t</sub> − V<sub>in</sub> = ${fixed(a, 3)} V,  b = V<sub>in</sub> − V<sub>t</sub> = ${fixed(b, 3)} V<br>` +
          `V<sub>out</sub> = V<sub>DD</sub> − (a − √(a² − b²)) = <b>${fixed(state.vout, 3)} V</b>`;
      } else if (vin === half) {
        curveLine = `V<sub>in</sub> = V<sub>DD</sub>/2: kedua transistor jenuh, kurva tegak (penguatan tak hingga pada model ideal); layar memakai V<sub>out</sub> = V<sub>DD</sub>/2 = <b>${fixed(state.vout, 3)} V</b>`;
      } else if (vdd - vin <= vt) {
        curveLine = `V<sub>DD</sub> − V<sub>in</sub> = ${fixed(vdd - vin, 3)} V ≤ V<sub>t</sub> → PMOS putus, V<sub>out</sub> = <b>${fixed(state.vout, 3)} V</b>`;
      } else {
        const mirror = inverterOutput(vdd - vin, vdd, vt);
        curveLine = `Dari simetri: V<sub>out</sub>(V<sub>in</sub>) = V<sub>DD</sub> − V<sub>out</sub>(V<sub>DD</sub> − V<sub>in</sub>) = ${fixed(vdd, 1)} V − ${fixed(mirror, 3)} V = <b>${fixed(state.vout, 3)} V</b>`;
      }
      const formulaHtml =
        curveLine +
        `<br>V<sub>IL</sub> = (3V<sub>DD</sub> + 2V<sub>t</sub>) / 8 = <b>${fixed(nm.vil, 3)} V</b>,  V<sub>IH</sub> = V<sub>DD</sub> − V<sub>IL</sub> = <b>${fixed(nm.vih, 3)} V</b>` +
        `<br>NM<sub>L</sub> = V<sub>IL</sub> − 0 = <b>${fixed(nm.nml, 3)} V</b>,  NM<sub>H</sub> = V<sub>DD</sub> − V<sub>IH</sub> = <b>${fixed(nm.nmh, 3)} V</b>` +
        `<br>P = α C V<sub>DD</sub><sup>2</sup> f = ${ACTIVITY_TEXT} × ${LOAD_TEXT} × (${fixed(vdd, 1)} V)<sup>2</sup> × ${formatNumber(values.freq, 0)} MHz = <b>${sig3(power * 1e6)} μW</b>`;

      readout = {
        formulaHtml,
        items: [
          { label: 'Tegangan catu (V_DD)', value: fixed(vdd, 1), unit: 'V' },
          { label: limited ? 'Ambang yang dipakai (V_t, dibatasi)' : 'Ambang (V_t)', value: fixed(vt, 1), unit: 'V' },
          { label: 'Tegangan masukan (V_in)', value: fixed(vin, 3), unit: 'V' },
          { label: 'Tegangan keluaran (V_out)', value: fixed(state.vout, 3), unit: 'V' },
          { label: 'NMOS', value: REGION_NAME[state.nmos] },
          { label: 'PMOS', value: REGION_NAME[state.pmos] },
          { label: 'Tingkat logika masukan (dibanding V_IL dan V_IH)', value: state.logicIn === null ? 'tak tentu (di antara V_IL dan V_IH)' : state.logicIn },
          { label: 'V_IL (penguatan −1)', value: fixed(nm.vil, 3), unit: 'V' },
          { label: 'V_IH (penguatan −1)', value: fixed(nm.vih, 3), unit: 'V' },
          { label: 'Batas derau rendah (NM_L)', value: fixed(nm.nml, 3), unit: 'V' },
          { label: 'Batas derau tinggi (NM_H)', value: fixed(nm.nmh, 3), unit: 'V' },
          { label: `Daya dinamis (P, C = ${LOAD_TEXT}, α = ${ACTIVITY_TEXT})`, value: sig3(power * 1e6), unit: 'μW' },
          { label: 'Energi dari catu tiap pengisian (C V_DD²)', value: sig3(energy * 1e15), unit: 'fJ' },
        ],
        note:
          (limited ? `V_t ${fixed(values.vt, 1)} V tidak valid pada model ini karena harus di bawah V_DD/2; simulasi memakai ${fixed(vt, 1)} V. ` : '') +
          'Model ideal: NMOS dan PMOS sama kuat (hukum kuadrat), tanpa kebocoran dan tanpa modulasi panjang kanal, jadi angkanya menunjukkan tren, bukan data satu chip. ' +
          `Kurva tegak di V_DD/2 hanya terjadi pada model ideal. C = ${LOAD_TEXT} adalah nilai ilustrasi; P = α C V² f hanya berlaku bila gerbang sempat selesai berganti tiap siklus.`,
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
