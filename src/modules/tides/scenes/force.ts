// Lanjut level: tidal acceleration around the Earth (gravity at the point minus gravity at the centre), for a chosen Moon distance.
// The field has the same shape in every plane through the line to the Moon, so the arrows are drawn on an upright and a level circle.
import { MOON, SUN, tidalAcceleration } from '../../../core/physics/tides';
import { formatFixed, formatSci } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { litBall, parallel, surfaceLine } from '../../../core/globe3d';

const ORIGIN: Vec3 = [0, 0, 0];
const MOON_AT: Vec3 = [190, 0, 0];
const EARTH_PX = 60;
const ARROWS = 16; // on each circle

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const camera: Camera = { cx: 170, cy: 136, scale: 1, yaw: 0.15, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Panah percepatan pasang surut di sekeliling Bumi: meregang searah Bulan dan menekan dari samping', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.1, 0.9] });
  let factor = 1;
  let time = 0;

  const draw = (): Readout => {
    const moon = { mass: MOON.mass, distance: MOON.distance * factor };
    const a = tidalAcceleration(moon);
    const scale = (34 * a) / tidalAcceleration(MOON);
    const pulse = 0.75 + 0.25 * Math.sin(time * 3);
    kit.clear();
    litBall(view, camera, ORIGIN, EARTH_PX, 'lamp', '#4d7c0f');
    for (const latitude of [-60, -30, 0, 30, 60]) surfaceLine(view, camera, ORIGIN, EARTH_PX, parallel([0, 1, 0], (latitude * Math.PI) / 180), '#a3e635', latitude ? 0.6 : 1.2, { opacity: 0.6 });
    const arrowAt = (t: number, upright: boolean) => {
      // Tidal field in the Moon-Earth frame: +2 along the line, -1 across it.
      const along = Math.cos(t) * scale * pulse;
      const across = (-Math.sin(t) / 2) * scale * pulse;
      const [x, side] = [(EARTH_PX + 4) * Math.cos(t), (EARTH_PX + 4) * Math.sin(t)];
      const place = (a: number, s: number): Vec3 => (upright ? [a, s, 0] : [a, 0, s]);
      view.arrow(place(x, side), place(x + along, side + across), '#facc15', 2.5, { bias: 16 });
    };
    for (let i = 0; i < ARROWS; i++) {
      const t = (i / ARROWS) * 2 * Math.PI;
      arrowAt(t, true);
      if (i % (ARROWS / 2)) arrowAt(t, false); // both circles meet on the line to the Moon
    }
    litBall(view, camera, MOON_AT, 16, 'lamp', '#cbd5e1');
    view.label(MOON_AT, 'k-muted', 'Bulan', { dy: 32 });
    view.paint(kit.layer);
    kit.text(200, 262, `Jarak Bulan ${formatFixed(factor, 2)} × rata-rata`, 'k-strong', 'middle');
    kit.text(200, 282, 'Meregang searah Bulan (dua sisi), menekan dari samping.', 'k-text', 'middle');
    return {
      formulaHtml: `a ≈ 2GMR / d³ = <b>${formatSci(a, 2)} m/s²</b>`,
      items: [
        { label: 'Percepatan pasang surut dari Bulan', value: formatSci(a, 2), unit: 'm/s²' },
        { label: 'Dibanding jarak rata-rata', value: formatFixed(a / tidalAcceleration(MOON), 2), unit: 'kali' },
        { label: 'Matahari dibanding Bulan (jarak rata-rata)', value: formatFixed(tidalAcceleration(SUN) / tidalAcceleration(MOON), 2), unit: 'kali' },
      ],
      note: 'Karena bergantung pada 1/d³, Matahari yang jauh lebih berat tetap memberi pengaruh kurang dari setengah Bulan.',
    };
  };

  return {
    update(values) {
      factor = values.distance;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
