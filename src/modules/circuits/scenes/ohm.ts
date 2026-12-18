// Dasar level: one ideal battery and one lamp (a resistor). The learner sets the battery voltage V and the resistance R;
// the screen shows I = V / R and P = V I. The lamp glows in proportion to its power, and the charge dots move faster when
// the current is larger. The dots are animated by the sim clock; the physics numbers come from formulas only.
import { ohm } from '../../../core/physics/circuits';
import type { Readout, Scene } from '../../../core/types';
import { svgEl } from '../../../core/svg';
import type { Pt } from './view';
import { BAT, LAMP_FULL_POWER, addText, createBattery, createCurrentArrow, createFlow, createLamp, drawWire, lampBrightness, mountSvg, num } from './view';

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
const LAMP_R = 20;

export function createScene(host: HTMLElement): Scene<OhmValues> {
  const { root, svg } = mountSvg(host, 'Rangkaian satu baterai dan satu lampu dengan titik-titik arus yang bergerak');
  const wires = svgEl('g');
  const parts = svgEl('g');
  const dots = svgEl('g');
  const marks = svgEl('g');
  svg.append(wires, parts, dots, marks);

  // Closed route of the conventional current: out of the + terminal (top of the battery), over the top, down through the lamp.
  const topWire: Pt[] = [[LEFT, MID - BAT], [LEFT, TOP], [RIGHT, TOP], [RIGHT, MID - LAMP_R]];
  const bottomWire: Pt[] = [[RIGHT, MID + LAMP_R], [RIGHT, BOTTOM], [LEFT, BOTTOM], [LEFT, MID + BAT]];
  drawWire(wires, topWire);
  drawWire(wires, bottomWire);
  const battery = createBattery(parts, LEFT, MID, 1);
  battery.setPolarity('up');
  const lamp = createLamp(parts, RIGHT, MID, LAMP_R);
  const flow = createFlow(dots);
  flow.setPath([...topWire, ...bottomWire], true);
  const arrow = createCurrentArrow(marks);

  addText(marks, 'ck-muted', 10, 18, 'Baterai dan lampu: arus mengalir dari kutub + ke kutub −');
  addText(marks, 'ck-muted', 52, MID - 4, 'Baterai', 'end');
  const batteryText = addText(marks, 'ck-strong', 52, MID + 12, '', 'end');
  addText(marks, 'ck-muted', 282, MID - 4, 'Lampu', 'end');
  const lampText = addText(marks, 'ck-strong', 282, MID + 12, '', 'end');
  const currentText = addText(marks, 'ck-big ck-amp', 168, MID - 2, '', 'middle');
  const powerText = addText(marks, 'ck-big ck-watt', 168, MID + 20, '', 'middle');
  addText(marks, 'ck-muted', 200, 270, 'Titik = penunjuk arah arus (dari kutub +) dan', 'middle');
  addText(marks, 'ck-muted', 200, 284, 'besar arus relatif, bukan jumlah elektron', 'middle');

  let values!: OhmValues;
  let started = false;
  let cached!: Readout;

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

  function draw(): void {
    const { current, power, brightness } = computeOhm(values);
    lamp.setBrightness(brightness);
    flow.setCurrent(current);
    arrow.set((LEFT + RIGHT) / 2 + 40, TOP, 1, 0, current);
    batteryText.textContent = `V = ${num(values.voltage)} V`;
    lampText.textContent = `R = ${num(values.resistance)} Ω`;
    currentText.textContent = `I = ${num(current)} A`;
    powerText.textContent = `P = ${num(power)} W`;
  }

  return {
    update(next: OhmValues) {
      values = next;
      draw();
      cached = build();
      return cached;
    },
    tick(dt: number) {
      flow.advance(dt);
      if (!started) {
        started = true;
        cached = build();
      }
      return cached;
    },
    reset() {
      started = false;
      flow.reset();
    },
    destroy() {
      root.remove();
    },
  };
}
