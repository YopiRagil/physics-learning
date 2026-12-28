// Dasar level: five shapes of pure carbon, splitting graphite down to one layer, and rolling a sheet into a tube.
import { BOND, bondsOf, buckyball, C60_DIAMETER, DIAMOND_BOND, diamondCell, halvings, LATTICE, layersIn, sheet, SPACING, tube, tubeBonds, type Atom } from '../../../core/physics/graphene';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, curve, ease, GRAPH, molecule, niceMax, runner, span, stage } from './view';

type Form = 'diamond' | 'graphite' | 'graphene' | 'tube' | 'ball';
interface Values { topic: 'forms' | 'peel' | 'roll'; form: Form; thickness: number; rings: number }

const HALF = 0.8; // s on screen for one split
const ROLL = 4; // s on screen to roll the sheet

const flat = (atoms: [number, number][], y: number): Atom[] => atoms.map(([x, z]) => [x, y, z]);

/** Ball-and-stick shapes in nm; tubes come as ready bonds. */
function build(): Record<Form, { atoms: Atom[]; bonds: [number, number][]; scale: number; layers: number[] }> {
  const make = (atoms: Atom[], reach: number, scale: number, layers = atoms.map(() => 0)) => ({ atoms, bonds: bondsOf(atoms, reach), scale, layers });
  const tubeAtoms: Atom[] = [];
  const { around } = tube(5, 5, 2.8);
  for (const bond of tubeBonds(5, 5, 1.12)) {
    for (const [u, w] of bond) {
      const angle = (2 * Math.PI * u) / around;
      const r = around / (2 * Math.PI);
      const p: Atom = [w - 0.56, r * Math.cos(angle), r * Math.sin(angle)];
      if (!tubeAtoms.some((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) < 0.02)) tubeAtoms.push(p);
    }
  }
  const [a, b] = [sheet(0.45, 0.33), sheet(0.45, 0.33, [BOND, 0])];
  const stack = [...flat(a, SPACING), ...flat(b, 0), ...flat(a, -SPACING)];
  // corner atoms whose neighbours all lie outside the cube are left out
  const cell = diamondCell();
  const held = new Set(bondsOf(cell, DIAMOND_BOND * 1.1).flat());
  return {
    diamond: make(cell.filter((_, i) => held.has(i)), DIAMOND_BOND * 1.1, 270),
    graphite: make(stack, BOND * 1.1, 130, stack.map((p) => Math.round(p[1] / SPACING))),
    graphene: make(flat(sheet(0.6, 0.5), 0), BOND * 1.1, 140),
    tube: make(tubeAtoms, BOND * 1.1, 130),
    ball: make(buckyball(), 0.16, 170),
  };
}

const FACTS: Record<Form, { name: string; near: number; bond: number; gap: number | null; fact: string; text: string }> = {
  diamond: { name: 'Intan', near: 4, bond: DIAMOND_BOND, gap: null, fact: 'tersambung ke segala arah', text: 'Tiap atom memegang 4 tetangga: kaku ke segala arah' },
  graphite: { name: 'Grafit', near: 3, bond: BOND, gap: SPACING, fact: 'lembaran bertumpuk', text: 'Antarlapis berjauhan: lapisannya mudah bergeser' },
  graphene: { name: 'Grafena', near: 3, bond: BOND, gap: null, fact: 'satu lembar, setebal satu atom', text: 'Satu lapis grafit saja: itulah grafena' },
  tube: { name: 'Nanotabung', near: 3, bond: BOND, gap: null, fact: 'lembaran yang tergulung', text: 'Pola segi enam yang sama, tetapi melingkar' },
  ball: { name: 'Bola C₆₀', near: 3, bond: 0.144, gap: null, fact: `garis tengah ${formatNumber(C60_DIAMETER, 2)} nm`, text: '12 segi lima membuat lembaran menutup menjadi bola' },
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.35, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Bentuk-bentuk karbon: intan, grafit, grafena, nanotabung, dan bola karbon', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.6, pitch: [0.15, 0.9] });
  const shapes = build();

  const forms = (v: Values, t: number): Readout => {
    const shape = shapes[v.form];
    const fact = FACTS[v.form];
    const [c, s] = [Math.cos(0.4 * t), Math.sin(0.4 * t)];
    const place = ([x, y, z]: Atom): Vec3 => [(x * c + z * s) * shape.scale, y * shape.scale, (z * c - x * s) * shape.scale];
    const points = shape.atoms.map(place);
    if (v.form === 'graphite') {
      for (const layer of [-1, 0, 1]) {
        const map = new Map<number, number>();
        const own: Vec3[] = [];
        shape.layers.forEach((l, i) => { if (l === layer) { map.set(i, own.length); own.push(points[i]); } });
        const pairs = shape.bonds.filter(([i, j]) => map.has(i) && map.has(j)).map(([i, j]): [number, number] => [map.get(i)!, map.get(j)!]);
        molecule(view, own, pairs, 3.4, layer === 0 ? COLORS.other : COLORS.atom, layer * 200);
      }
    } else molecule(view, points, shape.bonds, v.form === 'diamond' ? 6.5 : 4);
    view.paint(kit.layer);
    // ruler
    const ruler = 0.2 * shape.scale;
    kit.path(`M ${122 - ruler / 2} 240 h ${ruler.toFixed(1)} M ${122 - ruler / 2} 236 v 8 M ${(122 + ruler / 2).toFixed(1)} 236 v 8`, COLORS.other, 1.4);
    kit.text(122, 256, '0,2 nm', 'k-muted', 'middle');
    // distances as two bars
    const { x, y, width, height } = GRAPH;
    const Y = (nm: number) => y + height * (1 - nm / 0.4);
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'jarak (nm)', 'k-muted');
    for (const nm of [0.2, 0.4]) kit.text(x - 5, Y(nm) + 3.5, formatNumber(nm, 1), 'k-muted', 'end');
    const bar = (left: number, nm: number | null, name: string, color: string) => {
      if (nm !== null) kit.rect(left, Y(nm), 28, y + height - Y(nm), color, 'none', 2);
      kit.text(left + 14, nm === null ? y + height - 8 : Y(nm) - 6, nm === null ? '–' : formatNumber(nm, 3), 'k-text', 'middle');
      kit.text(left + 14, y + height + 14, name, 'k-muted', 'middle');
    };
    bar(x + 12, fact.bond, 'ikatan', COLORS.bond);
    bar(x + 62, fact.gap, 'antarlapis', COLORS.warn);
    kit.text(12, 18, fact.name, 'k-strong');
    kit.text(388, 18, `${fact.near} tetangga tiap atom`, 'k-strong', 'end', fact.near === 4 ? COLORS.warn : COLORS.good);
    kit.text(12, 34, fact.fact, 'k-text');
    kit.text(200, 272, fact.text, 'k-strong', 'middle');
    kit.text(200, 288, 'Semua bola adalah atom karbon. Bola dan garis hanya lambang.', 'k-muted', 'middle');
    return {
      formulaHtml: `${fact.name}: tiap atom karbon terikat pada <b>${fact.near} atom</b> lain`,
      items: [
        { label: 'Panjang ikatan', value: formatNumber(fact.bond, 3), unit: 'nm' },
        { label: 'Jarak antarlapis', value: fact.gap === null ? 'tidak berlapis' : formatNumber(fact.gap, 3), unit: fact.gap === null ? undefined : 'nm' },
      ],
      note: 'Atom di tepi gambar tampak punya tetangga lebih sedikit karena potongannya kecil. Pada C₆₀ ada dua panjang ikatan, 0,140 dan 0,146 nm; angka di sini rata-ratanya.',
    };
  };

  const peel = (v: Values, t: number): Readout => {
    const total = Math.round(layersIn(v.thickness * 1e-3));
    const steps = halvings(total);
    const at = Math.min(steps, Math.floor(t / HALF));
    const left = (k: number) => Math.max(1, Math.ceil(total / 2 ** k));
    const now = left(at);
    const going = at < steps ? ease(t / HALF - at) : 0;
    // the drawn height follows the number of halvings that are still possible
    const tall = (k: number) => 3 + ((steps - k) / 23) * 74;
    const [low, whole] = [tall(at + 1), tall(at)];
    const floor = -46;
    view.box([0, floor - 5, 0], [190, 8, 100], '#334155', { bias: -500 });
    const slab = (y: number, high: number, bias: number, x = 0) => {
      view.box([x, y + high / 2, 0], [110, high, 66], COLORS.slab, { bias });
      const lines = Math.min(6, Math.floor(high / 6));
      for (let i = 1; i <= lines; i += 1) view.line([[x - 55, y + (high * i) / (lines + 1), 33.4], [x + 55, y + (high * i) / (lines + 1), 33.4]], COLORS.other, 0.8, { bias: bias + 60 });
    };
    if (at < steps) {
      slab(floor, low, -200);
      const upper = Math.max(3, whole - low);
      const rise = going * 46;
      slab(floor + low + rise, upper, 0);
      view.box([0, floor + low + rise + upper + 2, 0], [128, 3, 74], COLORS.tape, { opacity: 0.85, bias: 120 });
    } else {
      const k = 88;
      const atoms = flat(sheet(0.62, 0.38), 0).map(([x, y, z]): Vec3 => [x * k, floor + 6 + y, z * k]);
      const base = flat(sheet(0.62, 0.38), 0);
      molecule(view, atoms, bondsOf(base, BOND * 1.1), 3.4);
    }
    view.paint(kit.layer);
    // layers left on a scale of powers of ten
    const { x, y, width, height } = GRAPH;
    const X = (k: number) => x + (k / 24) * width;
    const Y = (n: number) => y + height * (1 - Math.log10(n) / 7);
    kit.path(`M ${x} ${y} V ${y + height} H ${x + width}`, 'var(--c-stage-muted)', 1);
    kit.text(x - 20, y - 12, 'lapis tersisa', 'k-muted');
    for (const [n, name] of [[1, '1'], [1000, '10³'], [1e6, '10⁶']] as const) kit.text(x - 5, Y(n) + 3.5, name, 'k-muted', 'end');
    for (const k of [12, 24]) kit.text(X(k), y + height + 14, String(k), 'k-muted', 'middle');
    kit.text(x + width / 2, y + height + 28, 'belahan ke-', 'k-muted', 'middle');
    kit.path(curve(span(0, steps, steps).map((k) => [X(k), Y(left(Math.round(k)))])), COLORS.bond, 2);
    kit.circle(X(at), Y(now), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, now === 1 ? 'Tinggal 1 lapis: grafena' : `Tersisa ${formatNumber(now, 0)} lapis`, 'k-strong', 'start', now === 1 ? COLORS.good : undefined);
    kit.text(388, 18, `belahan ${at} dari ${steps}`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, `grafit awal ${formatNumber(v.thickness, 1)} mm`, 'k-text');
    kit.text(200, 272, now === 1 ? 'Satu lapis tersisa, tebalnya 0,335 nm' : 'Pita perekat membelah tumpukan menjadi dua', 'k-strong', 'middle', now === 1 ? COLORS.good : undefined);
    kit.text(200, 288, 'Tinggi balok bukan skala: berkurang sama banyak tiap belahan.', 'k-muted', 'middle');
    return {
      formulaHtml: `banyak lapis = tebal / 0,335 nm = <b>${formatNumber(total / 1e6, 2)} juta</b>`,
      items: [
        { label: 'Lapis di awal', value: formatNumber(total / 1e6, 2), unit: 'juta' },
        { label: 'Belahan sampai satu lapis', value: steps, unit: 'kali' },
        { label: 'Tebal yang tersisa', value: now * SPACING >= 1000 ? formatNumber((now * SPACING) / 1000, 1) : formatNumber(now * SPACING, now === 1 ? 3 : 1), unit: now * SPACING >= 1000 ? 'µm' : 'nm' },
      ],
      note: 'Di sini tiap belahan dianggap tepat separuh. Pita sungguhan membelah tidak rata, jadi serpihan satu lapis harus dicari dengan mikroskop.',
      done: t >= steps * HALF + 1.5,
    };
  };

  const roll = (v: Values, t: number): Readout => {
    const n = v.rings;
    const { around, diameter } = tube(n, 0, 2.8);
    const f = ease(t / ROLL);
    const scale = 54;
    const length = 0.86;
    const bend = (f * 2 * Math.PI) / around;
    const spot = ([u, w]: [number, number]): Vec3 => {
      const s = u - around / 2;
      const [x, y] = bend < 1e-6 ? [s, 0] : [Math.sin(bend * s) / bend, (1 - Math.cos(bend * s)) / bend];
      return [x * scale, y * scale - 34, (w - length / 2) * scale];
    };
    const seen = new Set<string>();
    for (const [a, b] of tubeBonds(n, 0, length)) {
      const [p, q] = [spot(a), spot(b)];
      view.line([p, q], COLORS.bond, 1.8);
      for (const [end, at] of [[a, p], [b, q]] as const) {
        const key = `${Math.round(end[0] * 50)},${Math.round(end[1] * 50)}`;
        if (!seen.has(key)) view.ball(at, 2.6, COLORS.atom, { bias: 1 });
        seen.add(key);
      }
    }
    // the two edges that will meet
    for (const u of [0, around]) view.line([spot([u, 0]), spot([u, length])], COLORS.light, 2.4, { bias: 5, dash: f > 0.999 ? undefined : '4 3' });
    view.paint(kit.layer);
    const { X, Y } = axes(kit, GRAPH, 16, niceMax(1.2), 'segi enam keliling', 'garis tengah (nm)');
    kit.path(curve([[0, 0], [16, tube(16, 0, 2.8).diameter]].map(([a, b]) => [X(a), Y(b)])), COLORS.bond, 2);
    kit.circle(X(n), Y(diameter), 4, '#ffffff', '#0f172a');
    kit.text(12, 18, f <= 0 ? 'Lembaran datar' : f < 1 ? 'Lembaran digulung' : 'Nanotabung', 'k-strong');
    kit.text(388, 18, `${f < 1 ? 'nanti' : 'garis tengah'} ${formatNumber(diameter, 2)} nm`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, `${n} segi enam di sekeliling tabung`, 'k-text');
    kit.text(200, 272, f <= 0 ? 'Tekan Mulai untuk menggulung lembaran' : f < 1 ? 'Kedua tepi kuning makin dekat' : 'Kedua tepi bertemu: tabung tanpa sambungan', 'k-strong', 'middle', f >= 1 ? COLORS.good : undefined);
    kit.text(200, 288, 'Hanya gambaran bentuk: tabung sungguhan tumbuh langsung melingkar.', 'k-muted', 'middle');
    return {
      formulaHtml: `garis tengah = keliling / π = ${n} × ${formatNumber(LATTICE, 3)} / π = <b>${formatNumber(diameter, 2)} nm</b>`,
      items: [
        { label: 'Keliling', value: formatNumber(around, 2), unit: 'nm' },
        { label: 'Garis tengah', value: formatNumber(diameter, 2), unit: 'nm' },
        { label: 'Lebar satu segi enam', value: formatNumber(LATTICE, 3), unit: 'nm' },
      ],
      note: 'Garis tengah diukur dari inti ke inti. Yang digambar hanya potongan pendek tabungnya.',
      done: t >= ROLL + 2,
    };
  };

  const run = runner<Values>({ topic: 'forms', form: 'graphite', thickness: 1, rings: 10 }, (v) => (v.topic === 'roll' ? 0 : v.topic === 'peel' ? 0.4 : 0), (v, t) => {
    kit.clear();
    return v.topic === 'peel' ? peel(v, t) : v.topic === 'roll' ? roll(v, t) : forms(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
