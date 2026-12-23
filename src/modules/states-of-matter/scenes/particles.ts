// Dasar level: the same 48 water particles as solid, liquid or gas. Positions are an illustration, not to scale.
import { phaseAt } from '../../../core/physics/states';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

const COUNT = 48;
/** Container, px; the origin is the middle of its floor. */
const BOX = { width: 200, height: 190, depth: 100 };
const R = 8; // px, drawn radius of a particle
const TEXT = {
  padat: { name: 'Padat (es)', arrange: 'Rapat dan teratur', motion: 'Bergetar di tempat' },
  cair: { name: 'Cair (air)', arrange: 'Rapat tetapi tidak teratur', motion: 'Bisa berpindah dan bergeser' },
  gas: { name: 'Gas (uap air)', arrange: 'Berjauhan', motion: 'Bergerak bebas ke segala arah' },
};
/** Fixed pseudo-random number in 0..1 for particle i. */
const hash = (i: number, k: number): number => {
  const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Triangle wave that keeps a freely moving particle inside 0..1. */
const bounce = (v: number): number => 1 - Math.abs((((v % 2) + 2) % 2) - 1);

export function createScene(host: HTMLElement): Scene<{ celsius: number }> {
  const camera: Camera = { cx: 200, cy: 236, scale: 1, yaw: -0.3, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Partikel air di dalam wadah pada suhu terpilih', camera);
  let celsius = 25;
  let time = 0;

  const draw = (): Readout => {
    const phase = phaseAt(celsius);
    const t = TEXT[phase];
    const speed = Math.sqrt((celsius + 273.15) / 300);
    kit.clear();
    const [w, h, d] = [BOX.width / 2, BOX.height, BOX.depth / 2];
    const corner = (x: number, y: number, z: number): Vec3 => [x * w, y * h, z * d];
    const ring = (y: number): Vec3[] => [corner(-1, y, -1), corner(1, y, -1), corner(1, y, 1), corner(-1, y, 1), corner(-1, y, -1)];
    view.face(ring(0), '#334155', { bias: -3000 });
    view.box([0, h / 2, 0], [BOX.width, h, BOX.depth], '#e2e8f0', { opacity: 0.1, bias: 1000 });
    for (const y of [0, 1]) view.line(ring(y), '#94a3b8', 1.3, { bias: y ? 1001 : -2999 });
    for (const [x, z] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) view.line([corner(x, 0, z), corner(x, 1, z)], '#94a3b8', 1.3);
    for (let i = 0; i < COUNT; i++) {
      const wobble = (k: number) => Math.sin(time * 9 * speed + hash(i, k) * 6.28);
      let place: Vec3;
      if (phase === 'padat') {
        // a block of 4 x 4 x 3 particles
        const amp = 0.5 + (1.5 * (celsius + 50)) / 50;
        place = [(i % 4) * 20 - 30 + wobble(1) * amp, R + 4 + (Math.floor(i / 4) % 4) * 20 + wobble(2) * amp, Math.floor(i / 16) * 20 - 20 + wobble(9) * amp];
      } else if (phase === 'cair') {
        // two loose layers of 8 x 3 particles that slide past each other
        const drift = (k: number, rate: number) => Math.sin(time * speed * rate + hash(i, k) * 6.28);
        place = [
          (i % 8) * 23 - 80.5 + drift(3, 1.5) * 9 + wobble(1) * 2,
          R + 8 + Math.floor(i / 24) * 21 + drift(4, 1.2) * 6 + wobble(2) * 2,
          (Math.floor(i / 8) % 3) * 28 - 28 + drift(10, 1.3) * 9,
        ];
      } else {
        const free = (k: number) => bounce(hash(i, k) * 2 + time * speed * (0.2 + 0.4 * hash(i, k + 1)));
        place = [(w - R) * (2 * free(5) - 1), R + (h - 2 * R) * free(7), (d - R) * (2 * free(11) - 1)];
      }
      view.ball(place, R, '#38bdf8');
    }
    view.paint(kit.layer);
    kit.text(200, 20, `${t.name} pada ${celsius} °C`, 'k-strong', 'middle');
    kit.text(200, 272, `${t.arrange}. ${t.motion}.`, 'k-text', 'middle');
    kit.text(200, 290, 'Gambar ilustrasi: ukuran dan jarak partikel tidak sesuai skala.', 'k-muted', 'middle');
    return {
      formulaHtml: `Wujud: <b>${t.name}</b> (tekanan 1 atm)`,
      items: [
        { label: 'Suhu', value: celsius, unit: '°C' },
        { label: 'Susunan partikel', value: t.arrange },
        { label: 'Gerak partikel', value: t.motion },
      ],
      note: 'Makin tinggi suhu, makin cepat gerak partikel. Tepat di 0 °C dan 100 °C dua wujud bisa ada bersamaan; di sini dipilih salah satu.',
    };
  };

  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.1, 0.32] });

  return {
    update(values) {
      celsius = values.celsius;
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
