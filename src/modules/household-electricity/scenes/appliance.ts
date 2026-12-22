// Dasar level: one appliance, its 30-day energy and cost, with bars comparing all appliances at the same hours per day.
import { energyKwh } from '../../../core/physics/household';
import { formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { APPLIANCES } from './data';

export interface ApplianceValues {
  appliance: string;
  hours: number;
  tariff: number;
}

export function createScene(host: HTMLElement): Scene<ApplianceValues> {
  const kit = createKit(host, 'Diagram batang energi 30 hari beberapa alat listrik rumah, dengan alat terpilih disorot');
  let readout: Readout;
  return {
    update({ appliance, hours, tariff }: ApplianceValues) {
      const chosen = APPLIANCES[appliance];
      const energy = energyKwh(chosen.watts, hours, 30);
      const cost = energy * tariff;
      const all = Object.entries(APPLIANCES);
      const max = Math.max(1, ...all.map(([, a]) => energyKwh(a.watts, hours, 30)));
      kit.clear();
      kit.text(8, 16, `Energi 30 hari, masing-masing ${formatNumber(hours, 1)} jam per hari`, 'k-muted');
      all.forEach(([id, a], i) => {
        const y = 30 + i * 32;
        const e = energyKwh(a.watts, hours, 30);
        const on = id === appliance;
        kit.text(8, y + 12, `${a.name} (${a.watts} W)`, on ? 'k-strong' : 'k-muted');
        kit.rect(140, y, (200 * e) / max, 18, on ? '#facc15' : '#64748b');
        kit.text(145 + (200 * e) / max, y + 13, `${formatNumber(e, 1)}`, on ? 'k-strong' : 'k-muted');
      });
      kit.text(8, 272, `${chosen.name}: ${formatNumber(energy, 1)} kWh, Rp${formatNumber(cost, 0)} per 30 hari`, 'k-strong');
      kit.text(8, 290, 'Angka di ujung batang dalam kWh. Tarif hanya contoh.', 'k-muted');
      readout = {
        formulaHtml:
          `E = P × t = ${chosen.watts} W × ${formatNumber(hours, 1)} jam × 30 / 1000 = <b>${formatNumber(energy, 2)} kWh</b>` +
          `<br>Biaya = E × tarif = ${formatNumber(energy, 2)} × Rp${formatNumber(tariff, 0)} = <b>Rp${formatNumber(cost, 0)}</b>`,
        items: [
          { label: 'Daya (P)', value: chosen.watts, unit: 'W' },
          { label: 'Energi 30 hari (E)', value: formatNumber(energy, 2), unit: 'kWh' },
          { label: 'Energi 30 hari', value: formatNumber(energy * 3.6, 1), unit: 'MJ' },
          { label: 'Biaya 30 hari', value: `Rp${formatNumber(cost, 0)}` },
        ],
        note: 'Tarif adalah angka contoh. Lihat tagihan atau token listrik di rumahmu untuk tarif sebenarnya.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
