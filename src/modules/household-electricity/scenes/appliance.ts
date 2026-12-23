// Dasar level: one appliance, its 30-day energy and cost, with solid bars behind the appliances comparing all of them at the same hours per day.
import { energyKwh } from '../../../core/physics/household';
import { formatNumber } from '../../../core/format';
import { createPicture3d, floor } from '../../../core/picture3d';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { APPLIANCES } from './data';
import { drawAppliance } from './models';

export interface ApplianceValues {
  appliance: string;
  hours: number;
  tariff: number;
}

const SLOT = 54; // px between two appliances
const STEP = 46; // px, height of the upper step
const BAR_HEIGHT = 104; // px, the largest energy

export function createScene(host: HTMLElement): Scene<ApplianceValues> {
  const kit = createKit(host, 'Diagram batang energi 30 hari beberapa alat listrik rumah, dengan alat terpilih disorot');
  let readout: Readout;
  let current: ApplianceValues;
  const svg = kit.layer.ownerSVGElement as SVGSVGElement;
  // every appliance stands on the lower step, in front of the bar of its energy
  const picture = createPicture3d(svg, { cx: 200, cy: 156, scale: 1, yaw: 0.07, pitch: 0.28 }, (view) => {
    const all = Object.entries(APPLIANCES);
    const energies = all.map(([, a]) => energyKwh(a.watts, current.hours, 30));
    const max = Math.max(1, ...energies);
    floor(view, -188, 188, -STEP, 74, '#1f3147', 12);
    floor(view, -188, 188, 0, 28, '#27405c', -24, STEP);
    all.forEach(([id, a], i) => {
      const x = (i - (all.length - 1) / 2) * SLOT;
      const on = id === current.appliance;
      const h = (BAR_HEIGHT * energies[i]) / max;
      view.box([x, h / 2, -24], [26, h, 18], on ? '#facc15' : '#64748b');
      view.label([x, h, -24], on ? 'k-strong' : 'k-muted', formatNumber(energies[i], 1), { dy: -9 });
      drawAppliance(view, id, [x, -STEP, 14], on);
      view.label([x, -STEP, 49], on ? 'k-strong' : 'k-muted', `${a.watts} W`, { dy: 10 });
      view.label([x, -STEP, 49], on ? 'k-strong' : 'k-muted', a.name, { dy: i % 2 === 0 ? 22 : 33 });
    });
  }, 'k-halo', { yaw: 0.12, pitch: [0.15, 0.36] });
  return {
    update(values: ApplianceValues) {
      current = values;
      const { appliance, hours, tariff } = values;
      const chosen = APPLIANCES[appliance];
      const energy = energyKwh(chosen.watts, hours, 30);
      const cost = energy * tariff;
      kit.clear();
      kit.text(8, 16, `Energi 30 hari, masing-masing ${formatNumber(hours, 1)} jam per hari`, 'k-muted');
      picture.redraw();
      kit.text(8, 272, `${chosen.name}: ${formatNumber(energy, 1)} kWh, Rp${formatNumber(cost, 0)} per 30 hari`, 'k-strong');
      kit.text(8, 290, 'Angka di atas batang dalam kWh. Tarif hanya contoh.', 'k-muted');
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
    reset() {
      picture.resetView();
      if (current) picture.redraw();
    },
    destroy: kit.destroy,
  };
}
