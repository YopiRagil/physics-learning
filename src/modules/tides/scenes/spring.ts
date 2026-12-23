// Menengah level: Moon plus Sun, drawn in 3D. The flat graph shows the water height at the coast during one turn of the Earth.
import { formatFixed } from '../../../core/format';
import { around } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { drawEarth, waterHeight } from './earth';
import { litBall } from '../../../core/globe3d';

/** The Moon sits inside the Sun's place so both stay visible when they line up. */
const MOON_AT: Vec3 = [83, 0, 0];
const SUN_DISTANCE = 104;

export function createScene(host: HTMLElement): Scene<{ angle: number }> {
  const camera: Camera = { cx: 115, cy: 140, scale: 1, yaw: 0, pitch: 0.8 };
  const { kit, view, svg } = stage(host, 'Gabungan pasang akibat Bulan dan Matahari, dengan grafik tinggi air di pantai', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.35, 1.2] });
  let sun = 0;
  let turn = 0;

  const draw = (): Readout => {
    const values: number[] = [];
    for (let i = 0; i <= 360; i++) values.push(waterHeight((i * Math.PI) / 180, sun));
    const range = Math.max(...values) - Math.min(...values);
    const x = (i: number) => 230 + (i / 360) * 160;
    const y = (h: number) => 150 - h * 180;
    kit.clear();
    drawEarth(view, camera, sun, turn, 0.86);
    litBall(view, camera, MOON_AT, 7, 'lamp', '#cbd5e1');
    view.label(MOON_AT, 'k-muted', 'Bulan', { dy: 20 });
    const sunAt = around([0, 0, 0], SUN_DISTANCE, sun, 'level');
    litBall(view, camera, sunAt, 9, 'glow', '#facc15');
    view.label(sunAt, 'k-muted', 'Matahari', { dy: -14 });
    view.paint(kit.layer);
    kit.line(230, 150, 390, 150, 'var(--c-stage-muted)', 0.6, '3 3');
    kit.path(values.map((h, i) => `${i ? 'L' : 'M'} ${x(i).toFixed(1)} ${y(h).toFixed(1)}`).join(' '), '#38bdf8', 2);
    const deg = (((turn * 180) / Math.PI) % 360 + 360) % 360;
    kit.circle(x(deg), y(waterHeight(turn, sun)), 5, '#facc15');
    kit.text(310, 40, 'Tinggi air, satu putaran', 'k-muted', 'middle');
    const deg0 = Math.round((sun * 180) / Math.PI);
    const kind = deg0 <= 15 || deg0 >= 165 ? 'Pasang purnama (besar)' : deg0 >= 75 && deg0 <= 105 ? 'Pasang perbani (kecil)' : 'Di antara keduanya';
    kit.text(200, 258, `${kind}: selisih pasang dan surut ${formatFixed(range, 2)} m`, 'k-strong', 'middle');
    kit.text(200, 274, 'Bumi dan air laut digambar terpotong di ekuator.', 'k-muted', 'middle');
    kit.text(200, 289, 'Jarak Bulan dan Matahari tidak sesuai skala.', 'k-muted', 'middle');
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
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
