// Lanjut level: two metal plates with a liquid between them. A fast plate floats on the film.
import { oilFilm } from '../../../core/physics/friction';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, stage } from './view';

interface Values {
  liquid: 'water' | 'light' | 'thick';
  speed: 'v0.001' | 'v0.01' | 'v0.1' | 'v1' | 'v10'; // m/s
  load: number; // MPa
}

const LIQUIDS = { water: { name: 'Air', viscosity: 0.001, color: '#38bdf8' }, light: { name: 'Oli encer', viscosity: 0.05, color: '#eab308' }, thick: { name: 'Oli kental', viscosity: 0.3, color: '#ca8a04' } } as const;
const [SLOW, FAST] = [-3, 1]; // powers of ten, m/s
const MOST = 0.14;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 116, cy: 156, scale: 1, yaw: 0.35, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Dua pelat logam kasar dengan lapisan cairan di antaranya, serta grafik koefisien gesek terhadap laju', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { liquid: 'light', speed: 'v0.1', load: 5 };
  let time = 0;

  const draw = (): Readout => {
    const liquid = LIQUIDS[v.liquid];
    const speed = Number(v.speed.slice(1));
    const at = (u: number) => oilFilm(liquid.viscosity, u, v.load * 1e6);
    const now = at(speed);

    kit.clear();
    const microns = now.film * 1e6;
    const gap = 1 + 9 * Math.log10(1 + microns);
    const run = time * (14 + 9 * Math.log10(speed / 0.001));
    const bumps = (q: number) => 3 * Math.sin(q * 0.23) + 2 * Math.sin(q * 0.57 + 1);
    const xs = Array.from({ length: 61 }, (_, i) => -90 + i * 3);
    const low = (x: number) => bumps(x);
    const high = (x: number) => gap + 1 + bumps(x + run + 40);
    const Z = 30;
    view.box([0, -26, 0], [180, 36, 2 * Z], '#64748b', { bias: -300 });
    view.face([...xs.map((x): Vec3 => [x, low(x), Z]), [90, -44, Z], [-90, -44, Z]], '#64748b', { bias: 100 });
    view.face([...xs.map((x): Vec3 => [x, low(x), Z]), ...[...xs].reverse().map((x): Vec3 => [x, Math.max(low(x), high(x)), Z])], liquid.color, { bias: 90, opacity: 0.8 });
    view.box([0, gap + 26, 0], [180, 34, 2 * Z], '#94a3b8', { bias: 50 });
    view.face([...xs.map((x): Vec3 => [x, Math.max(low(x), high(x)), Z]), [90, gap + 43, Z], [-90, gap + 43, Z]], '#94a3b8', { bias: 101 });
    let hits = 0;
    for (const x of xs) if (high(x) < low(x) + 1 && now.touching > 0.05 && hits < 8) {
      hits += 1;
      view.ball([x, low(x), Z], 3, COLORS.bad, { bias: 200 });
      view.ball([x - 4 - ((time * 30 + x) % 9), low(x) + 4, Z], 1.3, '#fde047', { bias: 201 });
    }
    // the liquid near the moving plate runs fastest
    for (let i = 0; i < 14; i += 1) {
      const f = ((i * 0.618) % 1) * 0.9 + 0.05;
      const x = 88 - ((run * f + i * 37) % 176);
      if (gap > 9) view.ball([x, low(x) + 2 + (high(x) - low(x) - 4) * f, Z], 1.6, '#ffffff', { bias: 150, opacity: 0.85 });
    }
    view.arrow([30, gap + 26, Z + 2], [-30, gap + 26, Z + 2], COLORS.good, 6, { bias: 250 });
    view.arrow([0, gap + 43 + 14 + v.load * 1.2, 0], [0, gap + 45, 0], COLORS.force, 6, { bias: 250 });
    view.paint(kit.layer);

    // friction against speed on a scale of powers of ten
    const X = (u: number) => GRAPH.x + (GRAPH.width * (Math.log10(u) - SLOW)) / (FAST - SLOW);
    const Y = (mu: number) => GRAPH.y + GRAPH.height * (1 - mu / MOST);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height} H ${GRAPH.x + GRAPH.width}`, 'var(--c-stage-muted)', 1);
    for (const [power, name] of [[-3, '0,001'], [-1, '0,1'], [1, '10']] as const) kit.text(X(10 ** power), GRAPH.y + GRAPH.height + 13, name, 'k-muted', power === 1 ? 'end' : 'middle');
    for (const mu of [0, 0.05, 0.1]) kit.text(GRAPH.x - 4, Y(mu) + 3.5, formatNumber(mu, 2), 'k-muted', 'end');
    kit.text(GRAPH.x + GRAPH.width / 2, GRAPH.y + GRAPH.height + 28, 'laju (m/s)', 'k-muted', 'middle');
    kit.text(GRAPH.x - 26, GRAPH.y - 12, 'koefisien gesek', 'k-muted');
    kit.path(`M ${Array.from({ length: 101 }, (_, i) => i / 100).map((q) => 10 ** (SLOW + q * (FAST - SLOW))).map((s) => `${X(s).toFixed(1)} ${Y(at(s).friction).toFixed(1)}`).join(' L ')}`, COLORS.rub, 2.2);
    kit.circle(X(speed), Y(now.friction), 4.5, '#ffffff', '#0f172a');

    const state = now.touching > 0.8 ? 0 : now.touching > 0.05 ? 1 : 2;
    kit.text(12, 18, `Koefisien gesek ${formatNumber(now.friction, 4)}`, 'k-strong', 'start', COLORS.rub);
    kit.text(388, 18, liquid.name, 'k-strong', 'end', liquid.color);
    kit.text(12, 34, `tebal lapisan ${formatNumber(microns, 1)} mikrometer`, 'k-text');
    kit.text(200, 272, ['Logam masih saling menggesek: cepat aus', 'Sebagian logam masih bersentuhan', 'Pelat mengambang di atas lapisan cairan'][state], 'k-strong', 'middle', [COLORS.bad, COLORS.warn, COLORS.good][state]);
    kit.text(200, 288, 'Hijau: arah gerak pelat atas. Merah: puncak yang bersentuhan.', 'k-muted', 'middle');
    return {
      formulaHtml: `h = √(0,96 η v L / P) = √(0,96 × ${formatNumber(liquid.viscosity, 3)} × ${formatNumber(speed, 3)} × 0,02 / ${formatNumber(v.load, 0)}.000.000) = <b>${formatNumber(microns, 1)} μm</b>`,
      items: [
        { label: 'Koefisien gesek', value: formatNumber(now.friction, 4), unit: '' },
        { label: 'Tebal lapisan', value: formatNumber(microns, 1), unit: 'μm' },
        { label: 'Beban yang ditahan logam', value: formatFixed(100 * now.touching, 0), unit: '%' },
      ],
      note: 'Kekentalan, kekasaran (1 μm), dan pembagian beban antara logam dan cairan adalah model contoh. Tebal lapisan dan tonjolan tidak digambar sesuai skala.',
    };
  };

  return {
    update(values) {
      v = values;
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
