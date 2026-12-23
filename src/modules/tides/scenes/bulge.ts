// Dasar level: the Earth turns under two water bulges; the coastal point sees two high and two low tides. Drawn in 3D.
import { formatFixed } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { drawEarth, waterHeight } from './earth';
import { litBall } from '../../../core/globe3d';

/** A point fixed to the Earth meets the Moon again after about 24 h 50 min. */
const LUNAR_DAY = 24.84;
const MOON_AT: Vec3 = [200, 0, 0];

export function createScene(host: HTMLElement): Scene<{ hour: number }> {
  const camera: Camera = { cx: 150, cy: 134, scale: 1, yaw: 0, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Bumi berotasi di bawah dua tonjolan air pasang yang searah dan berlawanan dengan Bulan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.35, 1.2] });
  let start = 0;
  let hour = 0;

  const draw = (): Readout => {
    const angle = (hour / LUNAR_DAY) * 2 * Math.PI;
    const h = waterHeight(angle, null);
    const state = h > 0.2 ? 'pasang' : h < -0.08 ? 'surut' : 'peralihan';
    kit.clear();
    drawEarth(view, camera, null, angle);
    litBall(view, camera, MOON_AT, 18, 'lamp', '#cbd5e1');
    view.label(MOON_AT, 'k-muted', 'Bulan', { dy: 35 });
    view.paint(kit.layer);
    kit.text(200, 24, `Titik kuning (pantai): ${state}`, 'k-strong', 'middle');
    kit.text(200, 252, `Jam ke-${formatFixed(hour, 1)}`, 'k-text', 'middle');
    kit.text(200, 270, 'Bumi dan air laut digambar terpotong di ekuator.', 'k-muted', 'middle');
    kit.text(200, 285, 'Tonjolan air dan jarak Bulan sangat dilebih-lebihkan.', 'k-muted', 'middle');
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
