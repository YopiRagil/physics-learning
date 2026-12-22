// Lanjut level: tidal acceleration around the Earth (gravity at the point minus gravity at the centre), for a chosen Moon distance.
import { MOON, SUN, tidalAcceleration } from '../../../core/physics/tides';
import { formatFixed, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

export function createScene(host: HTMLElement): Scene<{ distance: number }> {
  const kit = createKit(host, 'Panah percepatan pasang surut di sekeliling Bumi: meregang searah Bulan dan menekan dari samping');
  let factor = 1;
  let time = 0;

  const draw = (): Readout => {
    const moon = { mass: MOON.mass, distance: MOON.distance * factor };
    const a = tidalAcceleration(moon);
    const scale = (34 * a) / tidalAcceleration(MOON);
    const pulse = 0.75 + 0.25 * Math.sin(time * 3);
    kit.clear();
    kit.circle(170, 140, 60, '#3f6212', '#a3e635');
    for (let i = 0; i < 16; i++) {
      const t = (i / 16) * 2 * Math.PI;
      const x = 170 + 64 * Math.cos(t);
      const y = 140 - 64 * Math.sin(t);
      // Tidal field in the Moon-Earth frame: +2 along the line, -1 across it.
      const dx = Math.cos(t) * scale * pulse;
      const dy = (Math.sin(t) / 2) * scale * pulse;
      const x2 = x + dx;
      const y2 = y + dy;
      kit.line(x, y, x2, y2, '#facc15', 2);
      kit.circle(x2, y2, 3, '#facc15');
    }
    kit.circle(360, 140, 16, '#cbd5e1');
    kit.text(360, 172, 'Bulan', 'k-muted', 'middle');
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
      draw();
    },
    destroy: kit.destroy,
  };
}
