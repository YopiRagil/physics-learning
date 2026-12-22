// Lanjut level: a load fed through a long copper cable; voltage drop and heat lost in the cable.
import { MAINS_VOLTAGE, wireLosses } from '../../../core/physics/household';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export interface WireValues {
  power: number;
  length: number;
  area: string;
}

export function createScene(host: HTMLElement): Scene<WireValues> {
  const kit = createKit(host, 'Sumber 220 volt menyuplai beban lewat dua kabel tembaga panjang yang ikut menjadi panas');
  let readout: Readout;
  return {
    update({ power, length, area }: WireValues) {
      const a = Number(area);
      const r = wireLosses(power, length, a);
      const atLoad = MAINS_VOLTAGE - r.voltageDrop;
      const thickness = 2 + a * 1.6;
      kit.clear();
      kit.rect(16, 80, 60, 110, '#334155', '#94a3b8');
      kit.text(46, 130, 'Sumber', 'k-muted', 'middle');
      kit.text(46, 147, '220 V', 'k-strong', 'middle');
      kit.line(76, 100, 310, 100, '#fb923c', thickness);
      kit.line(76, 170, 310, 170, '#fb923c', thickness);
      kit.rect(310, 80, 74, 110, '#38bdf8', '#94a3b8');
      kit.text(347, 130, 'Beban', 'k-strong', 'middle', '#0f172a');
      kit.text(347, 147, `${formatFixed(atLoad, 1)} V`, 'k-strong', 'middle', '#0f172a');
      kit.text(193, 88, `${length} m, ${area.replace('.', ',')} mm²`, 'k-text', 'middle');
      kit.text(193, 138, `I = ${formatFixed(r.current, 2)} A`, 'k-strong', 'middle');
      kit.text(193, 190, `panas di kabel: ${formatFixed(r.wireLoss, 1)} W`, 'k-strong', 'middle', '#fb923c');
      kit.text(8, 268, 'Kabel lebih panjang atau lebih tipis: hambatannya lebih besar.', 'k-muted');
      kit.text(8, 288, 'Tebal garis menggambarkan luas penampang, bukan skala sebenarnya.', 'k-muted');
      readout = {
        formulaHtml:
          `R<sub>kabel</sub> = ρ × 2L / A = 1,68×10⁻⁸ × ${2 * length} / (${area.replace('.', ',')}×10⁻⁶) = <b>${formatFixed(r.wireResistance, 3)} Ω</b>` +
          `<br>ΔV = I × R<sub>kabel</sub> = <b>${formatFixed(r.voltageDrop, 2)} V</b>` +
          `<br>P<sub>rugi</sub> = I² × R<sub>kabel</sub> = <b>${formatFixed(r.wireLoss, 2)} W</b>`,
        items: [
          { label: 'Hambatan kabel (pergi dan pulang)', value: formatFixed(r.wireResistance, 3), unit: 'Ω' },
          { label: 'Arus', value: formatFixed(r.current, 2), unit: 'A' },
          { label: 'Tegangan jatuh di kabel', value: formatFixed(r.voltageDrop, 2), unit: 'V' },
          { label: 'Tegangan di beban', value: formatFixed(atLoad, 1), unit: 'V' },
          { label: 'Daya terbuang di kabel', value: formatNumber(r.wireLoss, 2), unit: 'W' },
        ],
        note: 'Beban dianggap resistor yang dayanya sesuai slider bila diberi 220 V penuh.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
