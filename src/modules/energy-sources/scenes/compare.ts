// Lanjut level: life-cycle emissions of each source and the average of a chosen example mix.
import { SOURCES, mixResult } from '../../../core/physics/energy-sources';
import { formatNumber } from '../../../core/format';
import { BEHIND, createPicture3d } from '../../../core/picture3d';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import type { Vec3 } from '../../../core/view3d';

const PX_PER_GRAM = 180 / 820;

export function createScene(host: HTMLElement): Scene<Record<string, number>> {
  const kit = createKit(host, 'Emisi daur hidup tiap sumber listrik dan rata-rata campuran yang dipilih');
  let readout: Readout;
  let average: number | null = null; // g CO2-eq/kWh of the mix
  const svg = kit.layer.ownerSVGElement as SVGSVGElement;
  // solid bars that start at x = 0 on a thin board; the average of the mix is a clear yellow sheet across all bars
  const picture = createPicture3d(svg, { cx: 175, cy: 128, scale: 1, yaw: -0.24, pitch: 0.2 }, (view) => {
    const half = 104;
    view.box([98, 0, -17], [200, 2 * half + 4, 4], '#1b2a3d', { bias: BEHIND });
    SOURCES.forEach((s, i) => {
      const y = 87 - i * 29.5;
      const length = s.emission * PX_PER_GRAM;
      view.box([length / 2, y, -4], [length, 18, 20], s.renewable ? '#4ade80' : '#94a3b8', { bias: i * 0.01 });
      view.label([length, y, 0], 'k-text', String(s.emission), { dx: 9, dy: 4, anchor: 'start' });
    });
    if (average !== null) {
      const x = average * PX_PER_GRAM;
      const sheet: Vec3[] = [[x, -half, -15], [x, half, -15], [x, half, 14], [x, -half, 14]];
      view.face(sheet, '#facc15', { opacity: 0.3, bias: 200 });
      view.line([...sheet, sheet[0]], '#facc15', 1.8, { bias: 201 });
    }
  }, 'k-halo', { yaw: 0.35, pitch: [0.1, 0.35] });
  return {
    update(shares: Record<string, number>) {
      const result = mixResult(shares);
      average = result ? result.emission : null;
      const averageText = result ? `${formatNumber(result.emission, 1)} g CO₂-eq/kWh` : '–';
      kit.clear();
      kit.text(8, 16, 'Emisi daur hidup (g CO₂-eq/kWh), median IPCC 2014', 'k-muted');
      SOURCES.forEach((s, i) => {
        const y = 30 + i * 29;
        kit.text(8, y + 13, `${s.name} ${shares[s.id]}%`, 'k-text');
      });
      picture.redraw();
      kit.text(8, 256, `Rata-rata campuran (bidang kuning): ${averageText}`, 'k-strong');
      kit.text(8, 274, result ? `Porsi terbarukan: ${formatNumber(result.renewableShare * 100, 1)}%` : 'Isi porsi minimal satu sumber.', 'k-strong');
      kit.text(8, 292, 'Hijau: terbarukan. Abu-abu: tak terbarukan.', 'k-muted');
      readout = {
        formulaHtml: `Rata-rata = Σ(porsi × emisi) / Σ porsi = <b>${averageText}</b>`,
        items: [
          { label: 'Emisi rata-rata', value: result ? formatNumber(result.emission, 1) : '–', unit: 'g CO₂-eq/kWh' },
          { label: 'Porsi terbarukan', value: result ? formatNumber(result.renewableShare * 100, 1) : '–', unit: '%' },
        ],
        note: 'Campuran ini contoh, bukan data bauran listrik Indonesia. Porsi dinormalkan bila jumlahnya bukan 100%.',
      };
      return readout;
    },
    tick: () => readout,
    reset() {
      picture.resetView();
      if (readout) picture.redraw();
    },
    destroy: kit.destroy,
  };
}
