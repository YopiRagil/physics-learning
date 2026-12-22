// Menengah level: appliances in parallel behind one MCB; the total current is compared with the breaker rating.
import { MAINS_VOLTAGE, loadCurrent } from '../../../core/physics/household';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { APPLIANCES } from './data';

export interface CircuitValues {
  led: string;
  iron: string;
  pump: string;
  ac: string;
  extra: number;
  mcb: string;
}

export function createScene(host: HTMLElement): Scene<CircuitValues> {
  const kit = createKit(host, 'Instalasi rumah: alat tersambung paralel pada 220 volt di belakang satu MCB');
  let readout: Readout;
  return {
    update(values: CircuitValues) {
      const branches = (['led', 'iron', 'pump', 'ac'] as const).map((id) => ({ ...APPLIANCES[id], on: values[id] === 'on' }));
      branches.push({ name: 'Beban lain', watts: values.extra, on: values.extra > 0 });
      const power = branches.reduce((sum, b) => sum + (b.on ? b.watts : 0), 0);
      const total = loadCurrent(power);
      const rating = Number(values.mcb);
      const tripped = total > rating;
      const live = tripped ? '#64748b' : '#facc15';

      kit.clear();
      kit.line(20, 60, 380, 60, live, 3);
      kit.line(20, 220, 380, 220, '#94a3b8', 3);
      kit.text(20, 34, `${MAINS_VOLTAGE} V`, 'k-strong');
      kit.rect(56, 46, 70, 28, tripped ? '#f87171' : '#4ade80');
      kit.text(91, 64, `MCB ${rating} A`, 'k-strong', 'middle', '#0f172a');
      kit.text(91, 90, tripped ? 'PUTUS' : 'tersambung', 'k-strong', 'middle', tripped ? '#f87171' : '#4ade80');
      branches.forEach((b, i) => {
        const x = 150 + i * 56;
        const flows = b.on && !tripped;
        kit.line(x, 60, x, 120, flows ? '#facc15' : '#64748b', 2, b.on ? undefined : '4 4');
        kit.rect(x - 22, 120, 44, 44, flows ? '#38bdf8' : '#334155', '#94a3b8');
        kit.line(x, 164, x, 220, flows ? '#facc15' : '#64748b', 2, b.on ? undefined : '4 4');
        kit.text(x, 138, `${b.watts}`, 'k-strong', 'middle');
        kit.text(x, 153, 'W', 'k-muted', 'middle');
        kit.text(x, 178 + (i % 2) * 14, b.name, 'k-muted', 'middle');
        kit.text(x, 238, flows ? `${formatFixed(loadCurrent(b.watts), 2)} A` : '0 A', 'k-text', 'middle');
      });
      kit.text(8, 268, `Arus total yang diminta: ${formatFixed(total, 2)} A, batas MCB: ${rating} A`, 'k-strong');
      kit.text(8, 288, tripped ? 'Arus melebihi batas, MCB memutus semua alat.' : 'Setiap alat mendapat 220 V penuh karena paralel.', 'k-muted');

      readout = {
        formulaHtml:
          `I = P / V = ${formatNumber(power, 0)} W / 220 V = <b>${formatFixed(total, 2)} A</b>` +
          `<br>${tripped ? 'I > batas MCB, maka MCB <b>putus</b>' : 'I ≤ batas MCB, maka MCB <b>tetap tersambung</b>'}`,
        items: [
          { label: 'Daya total yang diminta', value: formatNumber(power, 0), unit: 'W' },
          { label: 'Arus total yang diminta', value: formatFixed(total, 2), unit: 'A' },
          { label: 'Batas MCB', value: rating, unit: 'A' },
          { label: 'Sisa daya sampai batas', value: formatNumber(rating * MAINS_VOLTAGE - power, 0), unit: 'W' },
        ],
        note: 'Model sederhana: MCB asli tidak putus seketika, dan daya sambungan (VA) dianggap sama dengan watt.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
