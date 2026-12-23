// Dasar level: one ideal battery and one lamp (a resistor). The learner sets the battery voltage V and the resistance R;
// the screen shows I = V / R and P = V I. The lamp glows in proportion to its power, and the charge dots move faster when
// the current is larger. The dots are animated by the sim clock; the physics numbers come from formulas only.
import { ohm } from '../../../core/physics/circuits';
import type { Readout, Scene } from '../../../core/types';
import type { Pt } from './view';
import { LAMP_FULL_POWER, addText, createCircuit, createFlow, lampBrightness, mountSvg, num } from './view';

export interface OhmValues {
  voltage: number;
  resistance: number;
}

/** Pure physics for this scene: current and power from Ohm's law, and the lamp brightness (0..1). */
export function computeOhm({ voltage, resistance }: OhmValues) {
  const { current, power } = ohm(voltage, resistance);
  return { current, power, powerFromVoltage: (voltage * voltage) / resistance, powerFromCurrent: current * current * resistance, brightness: lampBrightness(power) };
}

const LEFT = 78;
const RIGHT = 318;
const TOP = 56;
const BOTTOM = 236;
const MID = 146;

export function createScene(host: HTMLElement): Scene<OhmValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian satu baterai dan satu lampu dengan titik-titik arus yang bergerak');
  // Closed route of the conventional current: out of the + pole (top of the battery), over the top, down through the lamp.
  const loop: Pt[] = [[LEFT, MID], [LEFT, TOP], [RIGHT, TOP], [RIGHT, BOTTOM], [LEFT, BOTTOM]];
  const flow = createFlow();
  flow.setPath(loop, true);

  const picture = createCircuit(svg, { top: 32, bottom: 252 }, (circuit) => {
    const { current, power, brightness } = computeOhm(values);
    circuit.wire([...loop, loop[0]]);
    circuit.battery(LEFT, MID, 'up', 1);
    circuit.lamp(RIGHT, MID, brightness);
    circuit.dots(flow.dots());
    circuit.arrow((LEFT + RIGHT) / 2, TOP, 1, 0, current);
    circuit.text('ck-muted', 60, MID - 4, 'Baterai', 'end');
    circuit.text('ck-strong', 60, MID - 4, `V = ${num(values.voltage)} V`, 'end', 16);
    circuit.text('ck-muted', 282, MID - 4, 'Lampu', 'end');
    circuit.text('ck-strong', 282, MID - 4, `R = ${num(values.resistance)} Ω`, 'end', 16);
    circuit.text('ck-big ck-amp', 168, MID - 2, `I = ${num(current)} A`, 'middle');
    circuit.text('ck-big ck-watt', 168, MID - 2, `P = ${num(power)} W`, 'middle', 22);
  });
  addText(svg, 'ck-muted', 10, 18, 'Baterai dan lampu: arus mengalir dari kutub + ke kutub −');
  addText(svg, 'ck-muted', 200, 278, 'Titik = penunjuk arah arus (dari kutub +) dan', 'middle');
  addText(svg, 'ck-muted', 200, 292, 'besar arus relatif, bukan jumlah elektron', 'middle');

  let values!: OhmValues;
  let started = false;
  let cached: Readout | undefined;

  function build(): Readout {
    const { voltage, resistance } = values;
    const calc = computeOhm(values);
    const { current, power } = calc;
    let note =
      'Arus yang keluar dari lampu sama besar dengan yang masuk: titik di kedua sisi lampu bergerak sama cepat. Yang berkurang di lampu adalah energi tiap muatan, bukan jumlah arus. Arah panah dan titik adalah arah arus konvensional (dari kutub +); elektron sebenarnya bergerak berlawanan arah.';
    if (power >= LAMP_FULL_POWER) note = `Daya di atas ${LAMP_FULL_POWER} W: lampu digambar pada kecerahan penuh, jadi perbedaan daya yang lebih besar tidak terlihat dari lampu (lihat angkanya). ${note}`;
    if (!started) note = `Tekan Mulai untuk menggerakkan titik arus. ${note}`;
    return {
      formulaHtml:
        'I = V / R,&nbsp; P = V · I = V² / R = I² R<br>' +
        `I = ${num(voltage)} V / ${num(resistance)} Ω = <b>${num(current)}</b> A,&nbsp; P = ${num(voltage)} V × ${num(current)} A = <b>${num(power)}</b> W<br>` +
        `V² / R = ${num(voltage)}² / ${num(resistance)} = ${num(calc.powerFromVoltage)} W,&nbsp; I² R = ${num(current)}² × ${num(resistance)} = ${num(calc.powerFromCurrent)} W`,
      items: [
        { label: 'Tegangan baterai (V)', value: num(voltage), unit: 'V' },
        { label: 'Hambatan lampu (R)', value: num(resistance), unit: 'Ω' },
        { label: 'Arus (I = V / R)', value: num(current), unit: 'A' },
        { label: 'Daya (P = V · I)', value: num(power), unit: 'W' },
        { label: `Kecerahan lampu (daya ÷ ${LAMP_FULL_POWER} W, maks 100%)`, value: num(Math.min(1, power / LAMP_FULL_POWER) * 100), unit: '%' },
      ],
      note,
    };
  }

  return {
    update(next: OhmValues) {
      values = next;
      flow.setCurrent(computeOhm(values).current);
      picture.redraw();
      cached = build();
      return cached;
    },
    tick(dt: number) {
      flow.advance(dt);
      picture.redraw();
      if (!started) {
        started = true;
        cached = build();
      }
      return cached ?? build();
    },
    reset() {
      started = false;
      flow.reset();
      picture.resetView();
      if (cached) picture.redraw();
    },
    destroy() {
      root.remove();
    },
  };
}
