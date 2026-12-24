// Menengah level: the quantum numbers n, l, m, the empty surfaces (nodes) and the radial distribution.
import { A0_PM, allowed, cloud, energy, likeliestRadius, nodeCosines, nodeRadii, radialChance, radialNodes, radiusFor, statesIn, type State } from '../../../core/physics/hydrogen-orbitals';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, CENTER, COLORS, curve, dots, expected, GRAPH, histogram, minus, niceMax, nucleus, REACH, ring, scaled, stage, turned, type Dot } from './view';

interface Values extends State {
  look: 'whole' | 'slice';
}

const LETTERS = 'spdf';
const DOTS = 900;
const SLICE_DOTS = 4500; // measured, only those in the slice are drawn
const HALF_SLICE = 0.09; // of the picture radius
const GROW = 6; // s until all dots are there
const SPIN = 0.35; // rad/s
const BINS = 22;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { ...CENTER, scale: 1, yaw: 0.3, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Awan elektron untuk bilangan kuantum n, l, m, dan grafik peluang terhadap jarak dari inti', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { n: 2, l: 1, m: 0, look: 'whole' };
  let time: number | null = null;

  const draw = (): Readout => {
    const s = allowed(v);
    const clamped = s.l !== v.l || s.m !== v.m;
    const slice = v.look === 'slice';
    const far = radiusFor(s.n, s.l, 0.98);
    const px = REACH / far;
    const part = time === null ? 1 : Math.min(1, time / GROW);
    const all = slice ? SLICE_DOTS : DOTS;
    const found = cloud(s, all).slice(0, Math.ceil(all * part));
    // the slice goes through the fattest lobes; the whole cloud is turned slowly to show its depth
    const angle = slice ? (s.m < 0 ? Math.PI / (2 * -s.m) : 0) : (time ?? 0) * SPIN;
    const cloudDots: Dot[] = [];
    for (const f of found) {
      const p = turned(f.p, angle);
      if (slice && Math.abs(p[2]) > HALF_SLICE * far) continue;
      cloudDots.push({ p: scaled(p, px), color: f.sign > 0 ? COLORS.plus : COLORS.minus });
    }

    kit.clear();
    const layer = dots(view, kit.layer, cloudDots);
    layer.back();
    nucleus(view);
    view.line([[0, -REACH - 6, 0], [0, REACH + 6, 0]], COLORS.node, 0.8, { bias: -300 });
    const spheres = nodeRadii(s.n, s.l);
    // empty spheres as circles facing the camera, empty cones and planes as rings
    const right: Vec3 = [Math.cos(camera.yaw), 0, Math.sin(camera.yaw)];
    const up: Vec3 = [Math.sin(camera.pitch) * Math.sin(camera.yaw), Math.cos(camera.pitch), -Math.sin(camera.pitch) * Math.cos(camera.yaw)];
    for (const r of spheres) view.line(slice ? ring(r * px, [1, 0, 0], [0, 1, 0]) : ring(r * px, right, up), COLORS.last, 1.2, { dash: '4 3', bias: 300 });
    view.paint(kit.layer);
    layer.front();

    const xMax = niceMax(radiusFor(s.n, s.l, 0.995));
    const peak = likeliestRadius(s.n, s.l);
    const yMax = niceMax(radialChance(s.n, s.l, peak) * 1.1);
    const { X, Y } = axes(kit, GRAPH, xMax, yMax, 'jarak r (a₀)', 'peluang per a₀');
    const bars = histogram(found.map((f) => f.r), xMax, BINS);
    const share = expected(s.n, s.l, xMax, BINS);
    bars.forEach((n, i) => {
      const y = Math.max(GRAPH.y, Y((n / all) * (BINS / xMax)));
      if (n && share[i] > 0) kit.rect(X((i * xMax) / BINS) + 0.4, y, GRAPH.width / BINS - 0.8, GRAPH.y + GRAPH.height - y, 'rgba(56,189,248,0.35)', 'none', 0);
    });
    for (const r of spheres) kit.line(X(r), GRAPH.y, X(r), GRAPH.y + GRAPH.height, COLORS.last, 1, '4 3');
    kit.path(curve((r) => radialChance(s.n, s.l, r), xMax, X, Y), COLORS.good, 2);
    kit.circle(X(peak), Y(radialChance(s.n, s.l, peak)), 3.5, COLORS.good, '#0f172a');

    const radial = radialNodes(s);
    const flat = nodeCosines(s.l, s.m).length;
    kit.text(12, 18, `Orbital ${s.n}${LETTERS[s.l]}, m = ${minus(s.m, 0)}`, 'k-strong');
    kit.text(388, 18, `E = ${minus(energy(s.n), 2)} eV`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `n = ${s.n}, l = ${s.l}: ${statesIn(s.n)} keadaan untuk n ini`, 'k-text');
    kit.text(330, 240, 'biru +, jingga −', 'k-muted', 'middle');
    kit.text(330, 254, spheres.length ? 'kuning: bola kosong' : 'tanpa bola kosong', 'k-muted', 'middle', COLORS.last);
    const status = clamped
      ? s.l !== v.l ? `l paling besar n − 1, jadi dipakai l = ${s.l}, m = ${minus(s.m, 0)}` : `m hanya dari −l sampai l, jadi dipakai m = ${minus(s.m, 0)}`
      : s.n === 1 ? 'Keadaan dasar: tidak ada tempat kosong di antara awan'
      : `Simpul: ${radial} bola, ${s.l} bidang atau kerucut`;
    kit.text(200, 272, status, 'k-strong', 'middle', clamped ? COLORS.warn : COLORS.good);
    kit.text(200, 288, slice ? 'Irisan tipis lewat inti. Garis tegak: sumbu ukur.' : 'Gambarnya yang diputar, bukan elektronnya.', 'k-muted', 'middle');
    return {
      formulaHtml: `E = −13,6 eV/n² = −13,6/${s.n ** 2} = <b>${minus(energy(s.n), 2)} eV</b>, simpul = n − 1 = <b>${s.n - 1}</b>`,
      items: [
        { label: 'Simpul bola (n − l − 1)', value: String(radial) },
        { label: 'Simpul sudut (l)', value: String(s.l) },
        { label: 'Jarak paling mungkin', value: `${formatNumber(peak, 2)} a₀ = ${formatNumber(peak * A0_PM, 0)}`, unit: 'pm' },
        { label: 'Jumlah keadaan (2n²)', value: String(statesIn(s.n)) },
      ],
      note: `Simpul sudut di sini: ${flat} kerucut atau bidang datar dan ${Math.abs(s.m)} bidang tegak. Untuk m yang bukan nol digambar bentuk nyata (gabungan +m dan −m), seperti di buku kimia. Ukuran gambar disesuaikan untuk setiap n.`,
    };
  };

  return {
    update(values) {
      v = values;
      time = null;
      return draw();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return draw();
    },
    reset() {
      time = null;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
