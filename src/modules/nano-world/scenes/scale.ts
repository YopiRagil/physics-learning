// Dasar level: a dive from a hair down to one atom, and a 1 cm cube cut again and again.
import { cutCube, THINGS } from '../../../core/physics/nano-world';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, clusterAtoms, COLORS, curve, GRAPH, logAxes, MUTED, runner, smooth, span, stage } from './view';

interface Values { topic: 'zoom' | 'cut'; thing: string; cuts: number }

const FOCUS = 84; // drawn size of the thing in focus, px
const STEP = 2.4; // s per thing
const CUT = 1; // s per cut
const SIDE = 84; // drawn edge of the cube, px

const size = (nm: number) => (nm >= 1000 ? `${formatNumber(nm / 1000, 1)} µm` : `${formatNumber(nm, 2)} nm`);
const length = (m: number) => (m >= 1e-3 ? `${formatNumber(m * 1e3, 2)} mm` : m >= 1e-6 ? `${formatNumber(m * 1e6, 1)} µm` : `${formatNumber(m * 1e9, 1)} nm`);
const area = (m2: number) => (m2 < 0.1 ? `${formatNumber(m2 * 1e4, 0)} cm²` : `${formatNumber(m2, m2 < 10 ? 2 : 0)} m²`);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 160, scale: 1, yaw: 0.35, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Benda dari rambut sampai atom, atau kubus yang dipotong makin kecil, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.5, pitch: [0.1, 0.8] });
  const lump = clusterAtoms(2).filter((a) => a.shell === 2);

  /** One thing with drawn size `px`, centred in the picture. */
  const thing = (index: number, px: number, opacity: number, bias: number) => {
    if (px < 3) { view.ball([0, 0, 0], 1.6, [COLORS.hair, COLORS.cell, COLORS.virus, COLORS.gold, COLORS.gold][index], { bias, opacity }); return; }
    if (index === 0) { // a piece of hair along x
      const ring = (x: number, i: number): Vec3 => [x, (px / 2) * Math.cos((i * Math.PI) / 9), (px / 2) * Math.sin((i * Math.PI) / 9)];
      const half = Math.max(20, Math.min(104, px * 1.24));
      for (const x of [-half, half]) view.face(Array.from({ length: 18 }, (_, i) => ring(x, i)), '#78350f', { opacity, bias: bias - 1 });
      for (let i = 0; i < 18; i += 1) {
        const face = Math.cos(((i + 0.5) * Math.PI) / 9 - 1.1);
        if (face > -0.3) view.face([ring(-half, i), ring(half, i), ring(half, i + 1), ring(-half, i + 1)], face > 0.6 ? '#b45309' : face > 0.1 ? '#92400e' : '#5f2a0a', { opacity, bias });
      }
    } else if (index === 1) { // rod-shaped bacterium: its width is a third of its length
      for (let i = 0; i <= 8; i += 1) view.ball([(i / 8 - 0.5) * px * 0.64, 0, 0], px * 0.18, COLORS.cell, { opacity, bias: bias + i * 0.01 });
    } else if (index === 2) {
      view.ball([0, 0, 0], px * 0.4, COLORS.virus, { opacity, bias });
      for (let i = 0; i < 26; i += 1) { // knobs spread evenly over the ball
        const y = 1 - (2 * i + 1) / 26;
        const r = Math.sqrt(1 - y * y);
        const p: Vec3 = [r * Math.cos(i * 2.4) * px * 0.44, y * px * 0.44, r * Math.sin(i * 2.4) * px * 0.44];
        view.ball(p, px * 0.05, '#e879f9', { opacity, bias: bias + p[2] * 0.01 });
      }
    } else if (index === 3) for (const a of lump) view.ball([a.at[0] * px * 0.2, a.at[1] * px * 0.2, a.at[2] * px * 0.2], px * 0.1, COLORS.gold, { opacity, bias });
    else view.ball([0, 0, 0], px / 2, COLORS.gold, { opacity, bias });
  };

  const zoom = (v: Values, t: number): Readout => {
    kit.clear();
    camera.cy = 146;
    const start = Math.max(0, THINGS.findIndex((x) => x.id === v.thing));
    const end = start === THINGS.length - 1 ? 0 : THINGS.length - 1; // an atom zooms out again
    const passed = Math.min(Math.abs(end - start), t / STEP);
    const whole = Math.floor(passed);
    const place = start + Math.sign(end - start) * (whole + smooth((passed - whole - 0.35) / 0.65));
    const at = Math.min(THINGS.length - 2, Math.floor(place));
    const focus = 10 ** (Math.log10(THINGS[at].size) + (place - at) * Math.log10(THINGS[at + 1].size / THINGS[at].size));
    THINGS.forEach((x, i) => {
      const px = (FOCUS * x.size) / focus;
      // what we have dived into stays as a faint backdrop until the next thing is reached
      const opacity = Math.max(clamp(1 - (px - 110) / 150), i === at ? 0.22 * (1 - (place - at) ** 4) : 0);
      if (px >= (i === at + 1 ? 0.05 : 3) && opacity > 0) thing(i, Math.min(px, 200), opacity, i * 300);
    });
    const near = THINGS[Math.round(place)];
    const still = Math.abs(place - Math.round(place)) < 1e-6;
    view.paint(kit.layer);
    kit.path(`M 76 214 H 160 M 76 210 V 218 M 160 210 V 218`, COLORS.mark, 1.5);
    kit.text(118, 230, size(Number(focus.toPrecision(3))), 'k-strong', 'middle', COLORS.mark);

    // ladder of sizes, each step ten times
    const Y = (nm: number) => 56 + (168 * (5 - Math.log10(nm))) / 6;
    kit.rect(306, Y(100), 88, Y(1) - Y(100), '#14532d');
    kit.path(`M 306 ${Y(1e5)} V ${Y(0.1)}`, MUTED, 1);
    for (const [nm, name] of [[1e5, '100 µm'], [1e4, '10 µm'], [1e3, '1 µm'], [100, '100 nm'], [10, '10 nm'], [1, '1 nm'], [0.1, '0,1 nm']] as const) {
      kit.path(`M 302 ${Y(nm).toFixed(1)} H 306`, MUTED, 1);
      kit.text(298, Y(nm) + 3.5, name, 'k-muted', 'end');
    }
    THINGS.forEach((x) => kit.text(314, Y(x.size) + 3.5, x.name, x === near ? 'k-strong' : 'k-muted', 'start', x === near ? COLORS.mark : undefined));
    kit.circle(306, Y(focus), 4, '#ffffff', '#0f172a');
    kit.text(388, 248, 'hijau: dunia nano, 1–100 nm', 'k-muted', 'end', COLORS.good);

    const ratio = THINGS[0].size / near.size;
    const times = formatNumber(Number(ratio.toPrecision(2)), 0);
    kit.text(12, 18, `${near.name}: ${near.id === 'atom' ? 'sekitar 0,3 nm' : `sekitar ${size(near.size)}`}`, 'k-strong');
    kit.text(12, 34, near.id === 'hair' ? 'lebar sehelai rambut kepala' : near.id === 'cell' ? 'panjang bakteri kecil' : near.id === 'virus' ? 'garis tengah virus berukuran sedang' : near.id === 'nano' ? 'butiran emas, garis tengahnya' : 'jarak dua atom yang bersentuhan', 'k-text');
    const done = passed >= Math.abs(end - start);
    kit.text(200, 272, !still ? (end > start ? 'Memperbesar gambar: masuk ke yang lebih kecil' : 'Mengecilkan gambar: keluar ke yang lebih besar') : near.id === 'hair' ? 'Titik kecil di tengah rambut: bakteri' : `${times} kali lebih kecil daripada lebar rambut`, 'k-strong', 'middle', still ? COLORS.good : COLORS.mark);
    kit.text(200, 288, 'Ukurannya sebanding, kecuali titik yang sangat kecil. Bentuk hanya gambaran.', 'k-muted', 'middle');
    return {
      done,
      formulaHtml: `1 nm = 10<sup>−9</sup> m = <b>sepersemiliar meter</b>`,
      items: [
        { label: near.name, value: size(near.size).split(' ')[0], unit: size(near.size).split(' ')[1] },
        { label: 'Berjajar selebar rambut', value: times, unit: near.id === 'hair' ? 'helai' : 'buah' },
      ],
      note: 'Ukuran rambut, bakteri, dan virus sangat beragam. Angka di sini nilai bulat yang mewakili.',
    };
  };

  const cut = (v: Values, t: number): Readout => {
    kit.clear();
    camera.cy = 146;
    const last = Math.max(0, v.cuts - 1) * CUT + 0.45;
    const now = Math.min(t, last);
    const round = v.cuts ? Math.min(v.cuts - 1, Math.floor(now / CUT)) : 0;
    const u = now / CUT - round;
    const open = v.cuts ? smooth(u / 0.4) : 0;
    const grow = v.cuts ? smooth((u - 0.5) / 0.5) : 0;
    const count = v.cuts ? round + (open > 0.02 ? 1 : 0) : 0;
    const cube = cutCube(count);

    view.box([0, -70, 0], [170, 6, 120], COLORS.ground, { bias: -900 });
    const q = SIDE / 4 + 9 * open;
    const scale = 1 + grow;
    if (count === 0) view.box([0, 0, 0], [SIDE, SIDE, SIDE], COLORS.cube);
    else for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) {
      const kept = x < 0 && y > 0 && z > 0; // this piece fills the picture in the next round
      const place = (s: number) => q * s * scale;
      const p: Vec3 = kept ? [x * q * (1 - grow), y * q * (1 - grow), z * q * (1 - grow)] : [place(x) + grow * x * 30, place(y), place(z)];
      const opacity = kept ? 1 : 1 - grow;
      const side = (SIDE / 2) * (kept ? scale : 1);
      if (opacity > 0.03) view.box(p, [side, side, side], kept ? '#7dd3fc' : COLORS.cube, { opacity, bias: kept ? 40 * grow : 0 });
    }
    view.label([0, -73, 60], 'k-text', `rusuk tiap potong ${length(cube.edge)}`, { dy: 20 });
    view.paint(kit.layer);

    const { X, Y } = logAxes(kit, GRAPH, 20, [-4, 3], [[1e-4, '1 cm²'], [1e-2, '100 cm²'], [1, '1 m²'], [100, '100 m²']], 'banyak pemotongan', 'luas seluruhnya');
    kit.path(curve(span(0, 20, 20).map((k) => [X(k), Y(cutCube(k).area)])), COLORS.cube, 2.2);
    kit.circle(X(count), Y(cube.area), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'tiap garis: 100 kali', 'k-muted', 'middle');

    const times = formatNumber(2 ** count, 0);
    const pieces = cube.pieces < 1e7 ? formatNumber(cube.pieces, 0) : formatSci(cube.pieces, 1);
    const done = t >= last || v.cuts === 0;
    kit.text(12, 18, `${pieces} potong`, 'k-strong');
    kit.text(388, 18, `luas ${area(cube.area)}`, 'k-strong', 'end', COLORS.cube);
    kit.text(12, 34, `dipotong ${count} kali, volume tetap 1 cm³`, 'k-text');
    kit.text(200, 272, count === 0 ? 'Belum dipotong: luas permukaannya 6 cm²' : cube.edge < 1e-7 ? `Sudah berukuran nano: luasnya ${times} kali semula` : `Volumenya tetap, luasnya ${times} kali semula`, 'k-strong', 'middle', count === 0 ? COLORS.mark : COLORS.good);
    kit.text(200, 288, 'Setiap kali, satu potong diperbesar sampai memenuhi gambar.', 'k-muted', 'middle');
    return {
      done,
      formulaHtml: `luas = 6 cm² × 2<sup>${count}</sup> = <b>${area(cube.area)}</b>`,
      items: [
        { label: 'Rusuk tiap potong', value: length(cube.edge).split(' ')[0], unit: length(cube.edge).split(' ')[1] },
        { label: 'Banyak potong', value: pieces },
        { label: 'Luas seluruhnya', value: area(cube.area).split(' ')[0], unit: area(cube.area).split(' ')[1] },
      ],
      note: 'Sekali memotong berarti semua rusuk dibagi dua, sehingga setiap kubus menjadi 8 kubus kecil. Lapangan basket luasnya 28 m × 15 m = 420 m².',
    };
  };

  const run = runner<Values>({ topic: 'zoom', thing: 'hair', cuts: 3 }, (v) => (v.topic === 'zoom' ? 0 : 1e6), (v, t) => (v.topic === 'zoom' ? zoom(v, t) : cut(v, t)), orbit.reset, kit.destroy);
  return run.scene;
}
