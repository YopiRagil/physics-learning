// Lanjut level: the common-emitter stage as a small-signal amplifier (Vcc = 12 V). The slider sets the bias collector
// current Ic; transconductance gm = Ic / VT and voltage gain Av = -gm Rc come from core/physics/transistor.ts. A sine input
// v_in (a few mV) gives an inverted output Av v_in around the bias point. The output cannot rise above Vcc (transistor off)
// nor fall below Vce(sat) = 0.2 V, so the drawn output is clipped there; above 10 mV a warning says the small-signal gain no
// longer holds (a rule of thumb of this module, since the real curve is exponential and the output distorts gradually).
import { formatNumber } from '../../../core/format';
import { thermalVoltage } from '../../../core/physics/diode';
import { SATURATION_VOLTAGE, transconductance, voltageGain } from '../../../core/physics/transistor';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, type Box, type Pt, drawAcSource, drawFrame, drawGround, drawLoadLine, drawNpn, drawResistorV, drawWire, eng, engText, fixed, linear, mountSvg, pointsAttr, rich, sig3, yTicks } from './view';

export interface AmplifierValues {
  current: number; // mA
  resistor: number; // kOhm
  signal: number; // mV
}

const SUPPLY = 12; // V
const TEMPERATURE = 300; // K
/** Above this input amplitude the screen warns that the small-signal model no longer holds (rule of thumb of this module). */
const SMALL_SIGNAL_LIMIT = 0.01; // V
const LOAD: Box = { x: 222, y: 16, width: 164, height: 84 };
const IN: Box = { x: 58, y: 140, width: 322, height: 44 };
const OUT: Box = { x: 58, y: 198, width: 322, height: 64 };
const SAMPLES = 240;

export function createScene(host: HTMLElement): Scene<AmplifierValues> {
  const { root, svg } = mountSvg(host, 'Penguat emitor bersama: rangkaian, garis beban dengan titik kerja, serta gelombang masukan dan keluaran yang terbalik dan diperkuat');
  const layer = svgEl('g');
  svg.append(layer);
  let readout: Readout;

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

      // circuit
      const t = drawNpn(layer, 100, 72);
      const cx = t.collector[0];
      drawWire(layer, [[90, 10], [126, 10]]);
      drawResistorV(layer, cx, 10, 40);
      drawWire(layer, [[cx, 40], t.collector]);
      drawWire(layer, [[cx, 44], [146, 44]]);
      layer.append(svgEl('circle', { cx: 149, cy: 44, r: 3, fill: 'none', stroke: '#e2e8f0', 'stroke-width': 1.8 }));
      drawWire(layer, [t.emitter, [cx, 104]]);
      drawGround(layer, cx, 104);
      drawAcSource(layer, 30, 88);
      drawWire(layer, [[30, 77], [30, 72], t.base]);
      drawWire(layer, [[30, 99], [30, 104]]);
      drawGround(layer, 30, 104);
      rich(layer, 'tr-text', 86, 14, `V_{cc} = ${formatNumber(SUPPLY, 0)} V`, 'end');
      rich(layer, 'tr-text', cx - 10, 30, `R_{c} = ${fixed(values.resistor, 1)} kΩ`, 'end');
      rich(layer, 'tr-text', 48, 64, 'bias + v_{in}', 'middle', COLORS.input);
      rich(layer, 'tr-text', 150, 36, 'v_{out}', 'middle', COLORS.output);
      rich(layer, 'tr-text', cx + 14, 76, `V_{ce} = ${fixed(op.collectorVoltage, 2)} V`);
      rich(layer, 'tr-muted', cx + 14, 92, `I_{c} = ${fixed(values.current, 2)} mA`);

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
    reset() {},
    destroy() {
      root.remove();
    },
  };
}
