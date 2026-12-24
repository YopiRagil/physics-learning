// Dasar level: every measurement finds the electron at one point; many measurements build a cloud. The planet picture is there
// to compare: it would always give the same distance.
import { A0_PM, cloud, draws, likeliestRadius, radiusFor, type State } from '../../../core/physics/hydrogen-orbitals';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, CENTER, COLORS, dots, expected, GRAPH, histogram, niceMax, nucleus, REACH, ring, scaled, stage } from './view';

type Shape = 's' | 'p' | 'd';
interface Values {
  picture: 'cloud' | 'planet';
  shape: Shape;
  count: number;
}

const STATES: Record<Shape, State> = { s: { n: 1, l: 0, m: 0 }, p: { n: 2, l: 1, m: 0 }, d: { n: 3, l: 2, m: 1 } };
const RESULT: Record<Shape, string> = {
  s: 'Bentuk s: awan bulat, paling rapat di dekat inti',
  p: 'Bentuk p: dua balon, kosong di bidang tengah',
  d: 'Bentuk d: empat balon, kosong di dua bidang',
};
const FAR: Record<Shape, number> = { s: 240, p: 600, d: 1200 }; // right end of the graph, pm
const LENGTH = 12; // s for all measurements
const BINS = 18;
const TILT: Vec3 = [0, Math.sin(0.9), Math.cos(0.9)];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { ...CENTER, scale: 1, yaw: 0.35, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Titik-titik tempat elektron ditemukan di sekitar inti, dan grafik jaraknya dari inti', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { picture: 'cloud', shape: 's', count: 500 };
  let played: number | null = null;

  const draw = (): Readout => {
    const state = STATES[v.shape];
    const planet = v.picture === 'planet';
    const time = played ?? LENGTH;
    const done = time >= LENGTH ? v.count : Math.min(v.count, Math.floor(v.count * (time / LENGTH) ** 2 + 2 * time));
    const px = REACH / radiusFor(state.n, state.l, 0.98);
    const orbitR = state.n ** 2; // Bohr radius of this n, a0
    const onRing = (angle: number): Vec3 => [Math.cos(angle) * orbitR * px, Math.sin(angle) * orbitR * px * TILT[1], Math.sin(angle) * orbitR * px * TILT[2]];
    const found = cloud(state, v.count);
    const place = (i: number): Vec3 => (planet ? onRing(2 * Math.PI * draws(i, 3)) : scaled(found[i].p, px));
    const radius = (i: number) => (planet ? orbitR : found[i].r) * A0_PM;

    kit.clear();
    const layer = dots(view, kit.layer, Array.from({ length: done }, (_, i) => ({ p: place(i), color: COLORS.plus })));
    layer.back();
    nucleus(view);
    if (planet) {
      view.line(ring(orbitR * px, [1, 0, 0], TILT), COLORS.node, 1, { dash: '4 4', bias: -300 });
      view.ball(onRing(time * 1.6), 5, COLORS.warn, { bias: 200 });
    }
    view.paint(kit.layer);
    layer.front();
    if (done) {
      const last = view.at(place(done - 1));
      if (Math.hypot(last.x - camera.cx, last.y - camera.cy) < 100) kit.circle(last.x, last.y, 3.6, COLORS.last, '#0f172a');
    }

    const xMax = FAR[v.shape];
    const radii = Array.from({ length: done }, (_, i) => radius(i));
    const bars = histogram(radii, xMax, BINS);
    const top = planet ? v.count : Math.max(...expected(state.n, state.l, xMax / A0_PM, BINS)) * v.count * 1.25;
    const { X, Y } = axes(kit, GRAPH, xMax, niceMax(top), 'jarak dari inti (pm)', 'banyak temuan');
    bars.forEach((n, i) => {
      const y = Math.max(GRAPH.y - 4, Y(n));
      if (n) kit.rect(X((i * xMax) / BINS) + 0.5, y, GRAPH.width / BINS - 1, GRAPH.y + GRAPH.height - y, COLORS.bar, 'none', 0);
    });

    kit.text(12, 18, planet ? 'Model planet (keliru)' : `Orbital bentuk ${v.shape}`, 'k-strong');
    kit.text(388, 18, `${formatNumber(done, 0)} pengukuran`, 'k-strong', 'end', COLORS.plus);
    kit.text(12, 34, done ? `terakhir ditemukan ${formatNumber(radius(done - 1), 0)} pm dari inti` : 'belum ada pengukuran', 'k-text');
    kit.text(330, 246, 'kuning: temuan terakhir', 'k-muted', 'middle', COLORS.last);
    const status = !done ? 'Pengukuran pertama sedang dilakukan'
      : planet ? 'Jarak selalu sama. Percobaan tidak cocok dengan ini'
      : done < 100 ? 'Titik masih sedikit, bentuknya belum jelas'
      : done < v.count ? 'Titik bertambah, awannya makin jelas'
      : RESULT[v.shape];
    kit.text(200, 272, status, 'k-strong', 'middle', planet ? COLORS.warn : done < 100 ? undefined : COLORS.good);
    kit.text(200, 288, planet ? 'Bola jingga: elektron yang dibayangkan mengorbit.' : 'Satu titik = satu pengukuran pada satu atom.', 'k-muted', 'middle');
    const near = radii.filter((r) => r < orbitR * A0_PM).length;
    return {
      formulaHtml: planet
        ? `Bila elektron seperti planet, jaraknya selalu <b>${formatNumber(orbitR * A0_PM, 0)} pm</b>`
        : `Jarak yang paling sering ditemukan: sekitar <b>${formatNumber(likeliest[v.shape], 0)} pm</b>`,
      items: [
        { label: 'Pengukuran', value: formatNumber(done, 0), unit: 'kali' },
        { label: `Lebih dekat dari ${formatNumber(orbitR * A0_PM, 0)} pm`, value: planet || !done ? '0' : formatNumber((100 * near) / done, 0), unit: '%' },
        { label: 'Jarak terjauh yang ditemukan', value: done ? formatNumber(radii.reduce((a, b) => Math.max(a, b), 0), 0) : '–', unit: 'pm' },
      ],
      note: '1 pm (pikometer) = sepersatu triliun meter. Setiap pengukuran memakai atom baru yang disiapkan sama, karena mengukur mengubah keadaan atom. Titik yang sangat jauh tidak digambar. Hasil acaknya sama setiap kali diulang.',
      done: played !== null && played >= LENGTH,
    };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LENGTH) played = 0;
      played = Math.min(LENGTH, played + dt);
      return draw();
    },
    reset() {
      played = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}

const likeliest = Object.fromEntries(Object.entries(STATES).map(([shape, s]) => [shape, likeliestRadius(s.n, s.l) * A0_PM])) as Record<Shape, number>;
