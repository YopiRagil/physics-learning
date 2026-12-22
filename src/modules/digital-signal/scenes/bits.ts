// Menengah level: each sample is rounded to one of 2^n levels.
import { quantLevels, quantize } from '../../../core/physics/signals';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';
import { X, Y, axis, curve } from './plot';

const COUNT = 32;

export function createScene(host: HTMLElement): Scene<{ bits: number }> {
  const kit = createKit(host, 'Sinyal dibulatkan ke tingkat-tingkat sesuai jumlah bit');
  return animatedScene(kit, { bits: 3 }, ({ bits }, time) => {
    const f = (t: number) => 0.95 * Math.sin(2 * Math.PI * t);
    const levels = quantLevels(bits);
    const shown = time === 0 ? COUNT : Math.floor((time * 8) % (COUNT + 1));
    kit.clear();
    axis(kit);
    if (levels <= 32) for (let i = 0; i < levels; i++) kit.line(20, Y(-1 + ((i + 0.5) * 2) / levels), 380, Y(-1 + ((i + 0.5) * 2) / levels), '#334155', 0.6);
    kit.path(curve(f), '#64748b', 1.5);
    for (let i = 0; i < shown; i++) {
      const value = quantize(f((i + 0.5) / COUNT), bits);
      kit.line(X(i / COUNT), Y(value), X((i + 1) / COUNT), Y(value), '#facc15', 2.5);
    }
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
  });
}
