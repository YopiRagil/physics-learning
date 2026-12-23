// Menengah level: each sample is rounded to one of 2^n levels, drawn as stairs of solid tiles beside the smooth ribbon.
import { quantLevels, quantize } from '../../../core/physics/signals';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND } from '../../../core/picture3d';
import type { Scene } from '../../../core/types';
import { LIMITS, X, Y, curve, ribbon, signalCamera, turnableScene, zeroPlate } from './plot';

const COUNT = 32;

export function createScene(host: HTMLElement): Scene<{ bits: number }> {
  return turnableScene(host, 'Sinyal dibulatkan ke tingkat-tingkat sesuai jumlah bit, seperti anak tangga', signalCamera(), (view, kit, { bits }, time) => {
    const f = (t: number) => 0.95 * Math.sin(2 * Math.PI * t);
    const levels = quantLevels(bits);
    const shown = time === 0 ? COUNT : Math.floor((time * 8) % (COUNT + 1));
    zeroPlate(view, 44);
    // the allowed levels on a wall behind the signal
    if (levels <= 32) for (let i = 0; i < levels; i++) {
      const y = Y(-1 + ((i + 0.5) * 2) / levels);
      view.line([[X(0), y, -22], [X(1), y, -22]], '#475569', 0.8, { bias: BEHIND });
    }
    ribbon(view, curve(f, -6), 12, '#64748b');
    for (let i = 0; i < shown; i++) {
      const value = quantize(f((i + 0.5) / COUNT), bits);
      view.box([X((i + 0.5) / COUNT), Y(value), 6], [X(1 / COUNT) - X(0), 2.6, 18], '#facc15', { bias: 20 });
    }
    view.paint(kit.layer);
    kit.text(200, 270, `${bits} bit: ${formatNumber(levels, 0)} tingkat`, 'k-strong', 'middle');
    kit.text(200, 290, `galat pembulatan paling besar ${formatFixed(100 / levels, 2)}% dari amplitudo`, 'k-muted', 'middle');
    return {
      formulaHtml: `tingkat = 2<sup>n</sup> = 2<sup>${bits}</sup> = <b>${formatNumber(levels, 0)}</b>`,
      items: [
        { label: 'Jumlah bit (n)', value: bits },
        { label: 'Jumlah tingkat', value: formatNumber(levels, 0) },
        { label: 'Galat terbesar', value: formatFixed(100 / levels, 2), unit: '% amplitudo' },
      ],
      note: 'Tiap tambahan satu bit menggandakan jumlah tingkat dan memperkecil galat setengahnya.',
    };
  }, LIMITS);
}
