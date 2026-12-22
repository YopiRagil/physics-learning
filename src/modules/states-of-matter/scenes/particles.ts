// Dasar level: the same 48 water particles as solid, liquid or gas. Positions are an illustration, not to scale.
import { phaseAt } from '../../../core/physics/states';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const COUNT = 48;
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
  const kit = createKit(host, 'Partikel air di dalam wadah pada suhu terpilih');
  let celsius = 25;
  let time = 0;

  const draw = (): Readout => {
    const phase = phaseAt(celsius);
    const t = TEXT[phase];
    const speed = Math.sqrt((celsius + 273.15) / 300);
    kit.clear();
    kit.rect(60, 30, 280, 220, 'none', '#94a3b8');
    for (let i = 0; i < COUNT; i++) {
      let x: number;
      let y: number;
      const wobble = (k: number) => Math.sin(time * 9 * speed + hash(i, k) * 6.28);
      if (phase === 'padat') {
        const amp = 1 + (3 * (celsius + 50)) / 50;
        x = 128 + (i % 8) * 20 + wobble(1) * amp;
        y = 135 + Math.floor(i / 8) * 20 + wobble(2) * amp;
      } else if (phase === 'cair') {
        x = 80 + (i % 12) * 22 + Math.sin(time * speed * 1.5 + hash(i, 3) * 6.28) * 14 + wobble(1) * 2;
        y = 170 + Math.floor(i / 12) * 20 + Math.cos(time * speed * 1.2 + hash(i, 4) * 6.28) * 10 + wobble(2) * 2;
      } else {
        x = 70 + 260 * bounce(hash(i, 5) * 2 + time * speed * (0.2 + 0.4 * hash(i, 6)));
        y = 40 + 200 * bounce(hash(i, 7) * 2 + time * speed * (0.2 + 0.4 * hash(i, 8)));
      }
      kit.circle(x, y, 8, '#38bdf8', '#e0f2fe');
    }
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
      draw();
    },
    destroy: kit.destroy,
  };
}
