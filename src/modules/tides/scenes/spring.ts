// Menengah level: Moon plus Sun. The graph shows the water height at the coast during one turn of the Earth.
import { formatFixed } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';
import { drawEarth, waterHeight } from './earth';

export function createScene(host: HTMLElement): Scene<{ angle: number }> {
  const kit = createKit(host, 'Gabungan pasang akibat Bulan dan Matahari, dengan grafik tinggi air di pantai');
  let sun = 0;
  let turn = 0;

  const draw = (): Readout => {
    const values: number[] = [];
    for (let i = 0; i <= 360; i++) values.push(waterHeight((i * Math.PI) / 180, sun));
    const range = Math.max(...values) - Math.min(...values);
    const x = (i: number) => 230 + (i / 360) * 160;
    const y = (h: number) => 150 - h * 180;
    kit.clear();
    drawEarth(kit, 115, 140, sun, turn);
    // The Moon sits inside the Sun's orbit so both stay visible when they line up.
    kit.circle(205, 140, 8, '#cbd5e1');
    kit.text(205, 166, 'Bulan', 'k-muted', 'middle');
    const sx = 115 + 104 * Math.cos(sun);
    const sy = 140 - 104 * Math.sin(sun);
    kit.circle(sx, sy, 9, '#facc15');
    kit.text(Math.max(28, sx), sy - 14, 'Matahari', 'k-muted', 'middle');
    kit.line(230, 150, 390, 150, 'var(--c-stage-muted)', 0.6, '3 3');
    kit.path(values.map((h, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(h).toFixed(1)}`).join(' '), '#38bdf8', 2);
    const deg = (((turn * 180) / Math.PI) % 360 + 360) % 360;
    kit.circle(x(deg), y(waterHeight(turn, sun)), 5, '#facc15');
    kit.text(310, 40, 'Tinggi air, satu putaran', 'k-muted', 'middle');
    const deg0 = Math.round((sun * 180) / Math.PI);
    const kind = deg0 <= 15 || deg0 >= 165 ? 'Pasang purnama (besar)' : deg0 >= 75 && deg0 <= 105 ? 'Pasang perbani (kecil)' : 'Di antara keduanya';
    kit.text(200, 270, `${kind}: selisih pasang dan surut ${formatFixed(range, 2)} m`, 'k-strong', 'middle');
    kit.text(200, 290, 'Jarak Bulan dan Matahari tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `h = h<sub>Bulan</sub> + h<sub>Matahari</sub>, selisih pasang–surut = <b>${formatFixed(range, 2)} m</b>`,
      items: [
        { label: 'Sudut Matahari–Bulan', value: deg0, unit: '°' },
        { label: 'Selisih pasang–surut (model)', value: formatFixed(range, 2), unit: 'm' },
        { label: 'Jenis', value: kind },
      ],
      note: 'Purnama dan bulan baru memberi pasang besar; bulan seperempat memberi pasang kecil.',
    };
  };

  return {
    update(values) {
      sun = (values.angle * Math.PI) / 180;
      return draw();
    },
    tick(dt) {
      turn += dt * 1.2;
      return draw();
    },
    reset() {
      turn = 0;
      draw();
    },
    destroy: kit.destroy,
  };
}
