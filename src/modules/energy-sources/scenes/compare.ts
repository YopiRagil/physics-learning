// Lanjut level: life-cycle emissions of each source and the average of a chosen example mix.
import { SOURCES, mixResult } from '../../../core/physics/energy-sources';
import { formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<Record<string, number>> {
  const kit = createKit(host, 'Emisi daur hidup tiap sumber listrik dan rata-rata campuran yang dipilih');
  let readout: Readout;
  return {
    update(shares: Record<string, number>) {
      const result = mixResult(shares);
      const average = result ? `${formatNumber(result.emission, 1)} g CO₂-eq/kWh` : '–';
      kit.clear();
      kit.text(8, 16, 'Emisi daur hidup (g CO₂-eq/kWh), median IPCC 2014', 'k-muted');
      SOURCES.forEach((s, i) => {
        const y = 28 + i * 29;
        kit.text(8, y + 13, `${s.name} ${shares[s.id]}%`, 'k-text');
        kit.rect(175, y, (180 * s.emission) / 820, 18, s.renewable ? '#4ade80' : '#94a3b8');
        kit.text(180 + (180 * s.emission) / 820, y + 13, String(s.emission), 'k-muted');
      });
      if (result) {
        const x = 175 + (180 * result.emission) / 820;
        kit.line(x, 24, x, 232, '#facc15', 2, '5 3');
      }
      kit.text(8, 256, `Rata-rata campuran (garis kuning): ${average}`, 'k-strong');
      kit.text(8, 274, result ? `Porsi terbarukan: ${formatNumber(result.renewableShare * 100, 1)}%` : 'Isi porsi minimal satu sumber.', 'k-strong');
      kit.text(8, 292, 'Hijau: terbarukan. Abu-abu: tak terbarukan.', 'k-muted');
      readout = {
        formulaHtml: `Rata-rata = Σ(porsi × emisi) / Σ porsi = <b>${average}</b>`,
        items: [
          { label: 'Emisi rata-rata', value: result ? formatNumber(result.emission, 1) : '–', unit: 'g CO₂-eq/kWh' },
          { label: 'Porsi terbarukan', value: result ? formatNumber(result.renewableShare * 100, 1) : '–', unit: '%' },
        ],
        note: 'Campuran ini contoh, bukan data bauran listrik Indonesia. Porsi dinormalkan bila jumlahnya bukan 100%.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {},
    destroy: kit.destroy,
  };
}
