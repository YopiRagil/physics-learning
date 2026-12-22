// Lanjut level: power from work per cycle, engine speed and number of cylinders.
import { enginePower, ottoEfficiency } from '../../../core/physics/otto';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

type V = { heat: number; ratio: number; rpm: number; cylinders: string };

export function createScene(host: HTMLElement): Scene<V> {
  const kit = createKit(host, 'Beberapa silinder bekerja bergantian');
  return animatedScene<V>(kit, { heat: 1000, ratio: 8, rpm: 3000, cylinders: '4' }, (v, time) => {
    const n = Number(v.cylinders);
    const work = ottoEfficiency(v.ratio) * v.heat;
    const power = enginePower(work, v.rpm, n);
    kit.clear();
    for (let i = 0; i < n; i++) {
      const width = 340 / n;
      const x = 30 + i * width;
      const phase = time * (v.rpm / 600) + i * ((4 * Math.PI) / n);
      const top = 80 + 35 * (1 - Math.cos(phase));
      const fire = Math.floor((phase % (4 * Math.PI)) / Math.PI) === 2;
      kit.rect(x + 8, 70, width - 16, top - 70, fire ? 'rgba(251,146,60,0.7)' : 'rgba(56,189,248,0.25)', 'none', 0);
      kit.path(`M ${x + 8} 190 L ${x + 8} 70 L ${x + width - 8} 70 L ${x + width - 8} 190`, '#cbd5e1', 2);
      kit.rect(x + 10, top, width - 20, 20, '#94a3b8');
      kit.line(x + width / 2, top + 20, x + width / 2, 215, '#e2e8f0', 4);
    }
    kit.line(30, 215, 370, 215, '#64748b', 6);
    kit.text(200, 260, `daya ${formatFixed(power / 1000, 1)} kW`, 'k-strong', 'middle');
    kit.text(200, 282, `${n} silinder, ${formatNumber(v.rpm, 0)} putaran per menit`, 'k-muted', 'middle');
    return {
      formulaHtml: `W = η Q = <b>${formatNumber(work, 0)} J</b> per siklus<br>P = W × (rpm/2/60) × silinder = <b>${formatFixed(power / 1000, 1)} kW</b>`,
      items: [
        { label: 'Usaha per siklus per silinder', value: formatNumber(work, 0), unit: 'J' },
        { label: 'Daya', value: formatFixed(power / 1000, 1), unit: 'kW' },
      ],
      note: 'Daya ideal; mesin nyata menghasilkan jauh lebih kecil. Gerak piston diperlambat.',
    };
  });
}
