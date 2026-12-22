// Dasar level: the Earth turns under two water bulges; the coastal point sees two high and two low tides.
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawEarth, waterHeight } from './earth';

/** A point fixed to the Earth meets the Moon again after about 24 h 50 min. */
const LUNAR_DAY = 24.84;

export function createScene(host: HTMLElement): Scene<{ hour: number }> {
  const kit = createKit(host, 'Bumi berotasi di bawah dua tonjolan air pasang yang searah dan berlawanan dengan Bulan');
  let start = 0;
  let hour = 0;

  const draw = (): Readout => {
    const angle = (hour / LUNAR_DAY) * 2 * Math.PI;
    const h = waterHeight(angle, null);
    const state = h > 0.2 ? 'pasang' : h < -0.08 ? 'surut' : 'peralihan';
    kit.clear();
    drawEarth(kit, 150, 140, null, angle);
    kit.circle(350, 140, 18, '#cbd5e1');
    kit.text(350, 175, 'Bulan', 'k-muted', 'middle');
    kit.text(150, 40, `Titik kuning (pantai): ${state}`, 'k-strong', 'middle');
    kit.text(200, 260, `Jam ke-${formatFixed(hour, 1)}`, 'k-text', 'middle');
    kit.text(200, 278, 'Tonjolan air dan jarak Bulan sangat dilebih-lebihkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `Dua pasang dalam sekitar 24 jam 50 menit: selang antarpasang ≈ <b>12 jam 25 menit</b>`,
      items: [
        { label: 'Waktu', value: formatFixed(hour, 1), unit: 'jam' },
        { label: 'Tinggi air terhadap rata-rata', value: formatFixed(h, 2).replace('-', '−'), unit: 'm' },
        { label: 'Keadaan', value: state },
      ],
      note: 'Hanya pengaruh Bulan, pada Bumi yang seluruhnya tertutup air. Pantai asli bisa jauh berbeda.',
    };
  };

  return {
    update(values) {
      start = hour = values.hour;
      return draw();
    },
    tick(dt) {
      hour = (hour + dt * 2) % LUNAR_DAY;
      return draw();
    },
    reset() {
      hour = start;
      draw();
    },
    destroy: kit.destroy,
  };
}
