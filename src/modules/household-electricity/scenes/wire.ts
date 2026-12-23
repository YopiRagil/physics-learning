// Lanjut level: a load fed through a long copper cable; voltage drop and heat lost in the cable.
import { MAINS_VOLTAGE, wireLosses } from '../../../core/physics/household';
import { formatFixed, formatNumber } from '../../../core/format';
import { createPicture3d, floor } from '../../../core/picture3d';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drum } from './models';

export interface WireValues {
  power: number;
  length: number;
  area: string;
}

export function createScene(host: HTMLElement): Scene<WireValues> {
  const kit = createKit(host, 'Sumber 220 volt menyuplai beban lewat dua kabel tembaga panjang yang ikut menjadi panas');
  let readout: Readout;
  let current: { values: WireValues; atLoad: number } | null = null;
  const svg = kit.layer.ownerSVGElement as SVGSVGElement;
  const picture = createPicture3d(svg, { cx: 200, cy: 138, scale: 1, yaw: 0.2, pitch: 0.25 }, (view) => {
    if (!current) return;
    floor(view, -186, 186, -58, 84, '#1f3147');
    view.box([-146, -4, 0], [62, 108, 44], '#475569', { bias: -30 });
    view.box([146, -4, 0], [66, 108, 44], '#38bdf8', { bias: 10 });
    const radius = 1 + Number(current.values.area) * 0.8;
    for (const y of [34, -34]) drum(view, [-115, y, 0], [113, y, 0], radius, '#fb923c');
    view.label([-146, 6, 22], 'k-text', 'Sumber');
    view.label([-146, -11, 22], 'k-strong', '220 V');
    view.label([146, 6, 22], 'k-strong', 'Beban');
    view.label([146, -11, 22], 'k-strong', `${formatFixed(current.atLoad, 1)} V`);
  }, 'k-halo', { yaw: 0.5, pitch: [0.1, 0.5] });
  return {
    update(values: WireValues) {
      const { power, length, area } = values;
      const a = Number(area);
      const r = wireLosses(power, length, a);
      const atLoad = MAINS_VOLTAGE - r.voltageDrop;
      current = { values, atLoad };
      kit.clear();
      picture.redraw();
      kit.text(200, 84, `${length} m, ${area.replace('.', ',')} mm²`, 'k-text', 'middle');
      kit.text(200, 142, `I = ${formatFixed(r.current, 2)} A`, 'k-strong', 'middle');
      kit.text(200, 230, `panas di kabel: ${formatFixed(r.wireLoss, 1)} W`, 'k-strong', 'middle', '#fb923c');
      kit.text(8, 268, 'Kabel lebih panjang atau lebih tipis: hambatannya lebih besar.', 'k-muted');
      kit.text(8, 288, 'Tebal kabel menggambarkan luas penampang, bukan skala sebenarnya.', 'k-muted');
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
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy: kit.destroy,
  };
}
