// Lanjut level: the common-emitter stage as a small-signal amplifier (Vcc = 12 V). The slider sets the bias collector
// current Ic; transconductance gm = Ic / VT and voltage gain Av = -gm Rc come from core/physics/transistor.ts. A sine input
// v_in (a few mV) gives an inverted output Av v_in around the bias point. The output cannot rise above Vcc (transistor off)
// nor fall below Vce(sat) = 0.2 V, so the drawn output is clipped there; above 10 mV a warning says the small-signal gain no
// longer holds (a rule of thumb of this module, since the real curve is exponential and the output distorts gradually).
import { formatNumber } from '../../../core/format';
import { thermalVoltage } from '../../../core/physics/diode';
import { SATURATION_VOLTAGE, transconductance, voltageGain } from '../../../core/physics/transistor';
import { createPicture3d } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import type { View3d } from '../../../core/view3d';
import { createBoard, type Spot } from './board';
import { COLORS, type Box, type Pt, drawFrame, drawLoadLine, eng, engText, fixed, linear, mountSvg, pointsAttr, rich, sig3, yTicks } from './view';

export interface AmplifierValues {
  current: number; // mA
  resistor: number; // kOhm
  signal: number; // mV
}

const SUPPLY = 12; // V
const TEMPERATURE = 300; // K
/** Above this input amplitude the screen warns that the small-signal model no longer holds (rule of thumb of this module). */
const SMALL_SIGNAL_LIMIT = 0.01; // V
const MIDDLE: Spot = [92, 62]; // the board turns about this point
const LOAD: Box = { x: 230, y: 16, width: 156, height: 84 };
const IN: Box = { x: 58, y: 140, width: 322, height: 44 };
const OUT: Box = { x: 58, y: 198, width: 322, height: 64 };
const SAMPLES = 240;

export function createScene(host: HTMLElement): Scene<AmplifierValues> {
  const { root, svg } = mountSvg(host, 'Penguat emitor bersama: rangkaian, garis beban dengan titik kerja, serta gelombang masukan dan keluaran yang terbalik dan diperkuat');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;
  let shown: { values: AmplifierValues; collectorVoltage: number };
  const picture = createPicture3d(svg, { cx: MIDDLE[0], cy: MIDDLE[1], scale: 1, yaw: 0.1, pitch: 0.2 }, (view) => drawCircuit(view), 'tr-halo', { yaw: 0.22, pitch: [0.05, 0.35] });

  function drawCircuit(view: View3d): void {
    const { values, collectorVoltage } = shown;
    const board = createBoard(view, MIDDLE);
    board.slab(5, 4, 180, 120);
    const t = board.npn(86, 74);
    const cx = t.collector[0];
    board.wire([[80, 12], [108, 12]]);
    board.resistor([cx, 10], [cx, 40]);
    board.wire([[cx, 40], t.collector]);
    board.wire([[cx, 44], [140, 44]]);
    board.terminal(142, 44);
    board.wire([t.emitter, [cx, 105]]);
    board.ground(cx, 105);
    board.wire([[24, 90], [24, 74], t.base]);
    board.wire([[24, 90], [24, 109]]);
    board.acSource(24, 91, 11);
    board.ground(24, 109);
    board.label(76, 16, 'tr-text', `V_{cc} = ${formatNumber(SUPPLY, 0)} V`, 'end');
    board.label(cx - 12, 32, 'tr-text', `R_{c} = ${fixed(values.resistor, 1)} kΩ`, 'end');
    board.label(12, 62, 'tr-text', 'bias + v_{in}', 'start', COLORS.input);
    board.label(142, 35, 'tr-text', 'v_{out}', 'middle', COLORS.output);
    board.label(cx + 14, 78, 'tr-text', `V_{ce} = ${fixed(collectorVoltage, 2)} V`, 'start');
    board.label(cx + 14, 94, 'tr-text', `I_{c} = ${fixed(values.current, 2)} mA`, 'start');
  }

  function wave(box: Box, range: number, value: (phase: number) => number, cls: string, color: string): void {
    const px = linear(0, 1, box.x, box.x + box.width);
    const py = linear(-range, range, box.y + box.height, box.y);
    const points: Pt[] = [];
    for (let i = 0; i <= SAMPLES; i += 1) {
      const u = i / SAMPLES;
      points.push([px(u), py(value(4 * Math.PI * u))]);
    }
    layer.append(svgEl('polyline', { class: cls, stroke: color, points: pointsAttr(points) }));
  }

  return {
    update(values: AmplifierValues) {
      const ic = values.current * 1e-3;
      const rc = values.resistor * 1000;
      const vin = values.signal * 1e-3;
      // bias point on the load line, Vce = Vcc - Ic Rc (always active for the slider ranges: Ic Rc <= 10 V < Vcc - 0.2 V)
      const op = { region: 'active' as const, collectorCurrent: ic, collectorVoltage: SUPPLY - ic * rc, saturationCurrent: (SUPPLY - SATURATION_VOLTAGE) / rc };
      const vt = thermalVoltage(TEMPERATURE);
      const vtText = `${fixed(vt * 1e3, 2)} mV`; // 25,85 mV: four digits, as in the lessons
      const gm = transconductance(ic, TEMPERATURE);
      const av = voltageGain(ic, rc, TEMPERATURE);
      const amplitude = Math.abs(av) * vin;
      const roomUp = SUPPLY - op.collectorVoltage; // output can rise until the transistor is off (Vce = Vcc)
      const roomDown = op.collectorVoltage - SATURATION_VOLTAGE; // and fall until saturation (Vce = 0.2 V)
      const clipped = amplitude > Math.min(roomUp, roomDown);
      const large = vin > SMALL_SIGNAL_LIMIT;
      const outPeak = Math.min(amplitude, roomUp);
      const outTrough = Math.min(amplitude, roomDown);
      layer.replaceChildren();

      shown = { values, collectorVoltage: op.collectorVoltage };
      picture.redraw();

      // load line with the swing of the operating point
      rich(layer, 'tr-muted', LOAD.x, LOAD.y - 6, 'garis beban: I_{c} terhadap V_{ce}');
      drawLoadLine(layer, LOAD, { supply: SUPPLY, collectorResistor: rc, op, swing: gm * vin, compact: true });

      // input wave
      const inRange = vin * 1.25;
      rich(layer, 'tr-text', IN.x, IN.y - 5, 'masukan v_{in}', 'start', COLORS.input);
      drawFrame(layer, IN);
      const inY = linear(-inRange, inRange, IN.y + IN.height, IN.y);
      yTicks(layer, IN, [
        { y: inY(vin), label: engText(vin, 'V') },
        { y: inY(0), label: '0', zero: true },
        { y: inY(-vin), label: engText(-vin, 'V') },
      ]);
      wave(IN, inRange, (p) => vin * Math.sin(p), 'tr-curve', COLORS.input);

      // output wave: ideal Av v_in (dashed when clipped) and the clipped output
      const outRange = amplitude * 1.25;
      rich(layer, 'tr-text', OUT.x, OUT.y - 5, `keluaran v_{out} = A_{v} v_{in} (terbalik)`, 'start', COLORS.output);
      drawFrame(layer, OUT);
      const outY = linear(-outRange, outRange, OUT.y + OUT.height, OUT.y);
      yTicks(layer, OUT, [
        { y: outY(amplitude), label: engText(amplitude, 'V') },
        { y: outY(0), label: '0', zero: true },
        { y: outY(-amplitude), label: engText(-amplitude, 'V') },
      ]);
      if (clipped) {
        wave(OUT, outRange, (p) => av * vin * Math.sin(p), 'tr-dash', COLORS.ghost);
        for (const [room, label] of [[roomUp, 'batas mati'], [-roomDown, 'batas jenuh']] as const) {
          if (Math.abs(room) >= amplitude) continue;
          // the label sits outside the box (above it for the upper limit, under it for the lower one), clear of the wave
          const y = outY(room);
          layer.append(svgEl('line', { class: 'tr-guide', style: `stroke:${COLORS.warn}`, x1: OUT.x, x2: OUT.x + OUT.width, y1: y, y2: y }));
          rich(layer, 'tr-muted', OUT.x + OUT.width, room > 0 ? OUT.y - 5 : OUT.y + OUT.height + 12, `${label} (${room > 0 ? '+' : ''}${engText(room, 'V')})`, 'end', COLORS.warn);
        }
      }
      wave(OUT, outRange, (p) => Math.max(-roomDown, Math.min(roomUp, av * vin * Math.sin(p))), 'tr-curve', COLORS.output);
      rich(layer, 'tr-muted', OUT.x + OUT.width * 0.4, OUT.y + OUT.height + 12, 'waktu (dua periode) →', 'middle');

      // warnings
      const warnings: string[] = [];
      if (large) warnings.push('v_{in} > 10 mV: bukan lagi sinyal kecil, A_{v} tidak akurat');
      if (clipped) warnings.push('keluaran terpotong: ayunan melebihi ruang tegangan');
      if (warnings.length === 0) rich(layer, 'tr-muted', 200, 290, `sinyal kecil: v_{in} ≤ 10 mV (V_{T} = ${vtText})`, 'middle');
      warnings.forEach((w, i) => rich(layer, 'tr-warn', 200, 285 + i * 12, w, 'middle'));

      const status = clipped ? 'terpotong' : large ? 'tidak lagi sinyal kecil' : 'sinyal kecil, tidak terpotong';
      readout = {
        formulaHtml:
          `g<sub>m</sub> = I<sub>c</sub> / V<sub>T</sub> = ${engText(ic, 'A')} / ${vtText} = <b>${engText(gm, 'S')}</b>, ` +
          `A<sub>v</sub> = −g<sub>m</sub> R<sub>c</sub> = <b>${sig3(av)}</b><br>` +
          `amplitudo keluaran = |A<sub>v</sub>| v<sub>in</sub> = ${sig3(Math.abs(av))} × ${engText(vin, 'V')} = <b>${engText(amplitude, 'V')}</b> (terbalik)` +
          (clipped ? `, ruang: +${engText(roomUp, 'V')} / −${engText(roomDown, 'V')} → <b>terpotong</b>` : ''),
        items: [
          { label: 'Arus kolektor bias (I_c)', ...eng(ic, 'A') },
          { label: 'V_ce di titik kerja (V_cc − I_c R_c)', value: fixed(op.collectorVoltage, 2), unit: 'V' },
          { label: 'Tegangan termal V_T (300 K)', value: fixed(vt * 1e3, 2), unit: 'mV' },
          { label: 'Transkonduktansi (g_m = I_c / V_T)', ...eng(gm, 'S') },
          { label: 'Penguatan tegangan (A_v = −g_m R_c)', value: sig3(av) },
          { label: 'Amplitudo keluaran |A_v| v_in', ...eng(amplitude, 'V') },
          { label: 'Ruang naik sampai mati (V_cc − V_ce)', value: fixed(roomUp, 2), unit: 'V' },
          { label: 'Ruang turun sampai jenuh (V_ce − 0,2 V)', value: fixed(roomDown, 2), unit: 'V' },
          { label: 'Keluaran: puncak / lembah', value: `+${engText(outPeak, 'V')} / −${engText(outTrough, 'V')}` },
          { label: 'Keadaan', value: status },
        ],
        note:
          'Model sinyal kecil: g_m = I_c / V_T, A_v = −g_m R_c (hambatan keluaran transistor diabaikan, rangkaian bias tidak digambar). Berlaku untuk v_in jauh di bawah V_T; batas peringatan 10 mV adalah aturan praktis modul ini. ' +
          'Keluaran digambar sebagai A_v v_in yang dipotong di V_cc (transistor mati) dan di V_ce(jenuh) = 0,2 V (konstan); keluaran nyata sudah mulai cacat sebelum terpotong.',
      };
      return readout;
    },
    tick() {
      return readout;
    },
    reset() {
      picture.resetView();
      if (shown) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
