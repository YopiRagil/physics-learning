// Menengah level: atoms at the outside of a gold cluster, and one ball against many small ones with the same mass in a reaction.
import { areaPerKg, cluster, GOLD, skinShare } from '../../../core/physics/nano-world';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { type Atom, axes, clusterAtoms, COLORS, curve, GRAPH, hash, part, runner, span, stage } from './view';

interface Values { topic: 'atoms' | 'react'; shells: number; split: number }

const PX = 40; // px per nm in the cluster picture
const GROW = 0.8; // s per shell
const BIG = 20; // nm, the undivided ball
const RATE = 0.1; // example: molecules per nm² per second
const GOAL = 1000; // molecules
const BPX = 2.7; // px per nm in the reaction picture

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.45, pitch: 0.42 };
  const { kit, view, svg } = stage(host, 'Gugus atom emas yang dibuka seperdelapannya, atau butiran emas dalam reaksi, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.1, 0.8] });
  const shown = new Map<number, Atom[]>();

  /** Atoms that can be seen when the front upper eighth is taken away: the outer shell and the walls of the opening. */
  const visible = (n: number): Atom[] => {
    const known = shown.get(n);
    if (known) return known;
    const open = ([x, y, z]: Atom['at']) => x < -0.1 && y > 0.1 && z > 0.1;
    const list = clusterAtoms(n).filter((a) => !open(a.at) && (a.shell === n || (a.at[0] <= 0.8 && a.at[1] >= -0.8 && a.at[2] >= -0.8)));
    shown.set(n, list);
    return list;
  };

  const atoms = (v: Values, t: number): Readout => {
    kit.clear();
    const total = v.shells * GROW;
    const n = Math.max(1, Math.min(v.shells, 1 + Math.floor(t / GROW)));
    const c = cluster(n);
    const a = GOLD.atom * 1e9 * PX;
    const [sy, cy, sp, cp] = [Math.sin(camera.yaw), Math.cos(camera.yaw), Math.sin(camera.pitch), Math.cos(camera.pitch)];
    for (const { at: [x, y, z], shell } of visible(n)) {
      const toward = (-x * sy + z * cy) * cp + y * sp;
      if (toward < -0.35 * n && shell === n) continue; // far side, hidden
      view.ball([x * a, y * a, z * a], Number((a / 2).toFixed(1)), shell === n ? COLORS.gold : COLORS.inner);
    }
    view.paint(kit.layer);
    kit.path(`M 20 236 H ${20 + PX} M 20 232 V 240 M ${20 + PX} 232 V 240`, COLORS.mark, 1.5);
    kit.text(67, 240, '1 nm', 'k-text', 'start', COLORS.mark);

    const { X, Y } = axes(kit, GRAPH, 20, 100, 'garis tengah (nm)', 'atom di luar (%)');
    kit.path(curve(span(0.6, 20, 60).map((d) => [X(d), Y(100 * skinShare(d * 1e-9))])), COLORS.gold, 2.2);
    kit.circle(X(c.size * 1e9), Y(100 * c.share), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'garis: taksiran bola', 'k-muted', 'middle', COLORS.gold);
    kit.text(332, 254, 'titik: dihitung satu-satu', 'k-muted', 'middle');

    const share = formatNumber(100 * c.share, 1);
    const d = formatNumber(c.size * 1e9, 2);
    const done = t >= total;
    kit.text(12, 18, `${formatNumber(c.atoms, 0)} atom emas`, 'k-strong');
    kit.text(388, 18, `di luar ${share}%`, 'k-strong', 'end', COLORS.gold);
    kit.text(12, 34, `${n} lapis mengelilingi satu atom, ${d} nm`, 'k-text');
    kit.text(200, 272, c.share > 0.5 ? 'Lebih dari separuh atomnya ada di permukaan' : 'Kini lebih banyak atom di dalam daripada di permukaan', 'k-strong', 'middle', c.share > 0.5 ? COLORS.mark : COLORS.inner);
    kit.text(200, 288, 'Emas: atom di luar. Biru: di dalam. Seperdelapan bagian dibuka.', 'k-muted', 'middle');
    return {
      done,
      formulaHtml: `bagian di luar = (10n² + 2) / N = ${c.outer} / ${formatNumber(c.atoms, 0)} = <b>${share}%</b>`,
      items: [
        { label: 'Atom di permukaan', value: formatNumber(c.outer, 0), unit: 'atom' },
        { label: 'Atom di dalam', value: formatNumber(c.atoms - c.outer, 0), unit: 'atom' },
        { label: 'Taksiran bola berkulit satu atom', value: formatNumber(100 * skinShare(c.size), 1), unit: '%' },
      ],
      note: 'Atom dihitung sebagai atom luar bila ada di lapis terakhir. Garis tengah = (2n + 1) × 0,288 nm. Bentuk kuboktahedron dan lapis yang penuh adalah susunan ideal.',
    };
  };

  const react = (v: Values, t: number): Readout => {
    kit.clear();
    const k = v.split;
    const d = BIG / k;
    const one = Math.PI * BIG ** 2; // nm²
    const speed = RATE * one;
    const last = GOAL / speed;
    const time = Math.min(t, last);
    const slow = Math.min(GOAL, speed * time);
    const fast = Math.min(GOAL, speed * k * time);
    view.box([0, -52, 0], [196, 6, 104], COLORS.ground, { bias: -900 });
    const spots = (kk: number, cx: number): Vec3[] => {
      const pitch = ((BIG * BPX) / kk) * 1.3;
      return Array.from({ length: kk ** 3 }, (_, i): Vec3 => [cx + ((i % kk) - (kk - 1) / 2) * pitch, -46 + (BIG * BPX) / kk / 2 + (Math.floor(i / kk) % kk) * pitch, (Math.floor(i / kk / kk) - (kk - 1) / 2) * pitch]);
    };
    ([[1, -58, slow], [k, 48, fast]] as const).forEach(([kk, cx, made], lane) => {
      const list = spots(kk, cx);
      const r = (BIG * BPX) / kk / 2;
      for (const p of list) view.ball(p, Number(r.toFixed(1)), COLORS.gold);
      if (made < GOAL) for (let i = 0; i < 4 * kk; i += 1) { // a molecule arrives red, touches the metal and leaves green
        const beat = t * 0.7 + hash(i + lane * 90);
        const u = part(beat);
        const seed = i + lane * 90 + 7 * Math.floor(beat);
        const p = list[Math.floor(hash(seed) * list.length)];
        const turn = 2 * Math.PI * hash(seed + 31);
        const high = 0.2 + 0.7 * hash(seed + 57);
        const far = r + 2 + 34 * Math.abs(1 - 2 * u);
        const flat = Math.sqrt(1 - high * high);
        view.ball([p[0] + far * flat * Math.cos(turn + (u > 0.5 ? 0.9 : 0)), p[1] + far * high, p[2] + far * flat * Math.sin(turn + (u > 0.5 ? 0.9 : 0))], 2.4, u < 0.5 ? COLORS.bad : COLORS.good, { bias: 60 });
      }
      view.label([cx, -49, 55], 'k-text', lane ? `${kk ** 3} butir` : '1 butir', { dy: 15 });
      view.label([cx, -49, 55], 'k-text', `${formatNumber(BIG / kk, 1)} nm`, { dy: 28 });
    });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 8, GOAL, 'waktu (detik)', 'molekul berubah');
    const line = (rate: number, color: string) => {
      const end = Math.min(8, GOAL / rate);
      kit.path(`M ${X(0)} ${Y(0)} L ${X(end).toFixed(1)} ${Y(rate * end).toFixed(1)} H ${X(8)}`, color, 2);
    };
    line(speed, COLORS.hot);
    line(speed * k, COLORS.good);
    kit.circle(X(time), Y(slow), 3.6, COLORS.hot, '#0f172a');
    kit.circle(X(time), Y(fast), 3.6, COLORS.good, '#0f172a');
    kit.text(332, 240, 'jingga: 1 butir', 'k-muted', 'middle', COLORS.hot);
    kit.text(332, 254, `hijau: ${k ** 3} butir`, 'k-muted', 'middle', COLORS.good);

    const gram = areaPerKg(d * 1e-9) / 1000;
    const need = (rate: number) => formatFixed(GOAL / rate, 1);
    kit.text(12, 18, `Luas tiap gram ${formatNumber(gram, 1)} m²`, 'k-strong');
    kit.text(388, 18, k === 1 ? 'sama luas' : `${k} kali luasnya`, 'k-strong', 'end', k === 1 ? COLORS.mark : COLORS.good);
    kit.text(12, 34, `emas yang sama banyak, detik ke-${formatFixed(time, 1)}`, 'k-text');
    kit.text(200, 272, k === 1 ? 'Keduanya sama, jadi sama cepat' : slow >= GOAL ? `Selesai: ${need(speed * k)} detik lawan ${need(speed)} detik` : fast >= GOAL ? 'Butiran kecil sudah selesai, butir besar belum' : `Butiran kecil bekerja ${k} kali lebih cepat`, 'k-strong', 'middle', k === 1 ? COLORS.mark : COLORS.good);
    kit.text(200, 288, 'Merah: molekul awal. Hijau: sudah berubah. Banyaknya hanya gambaran.', 'k-muted', 'middle');
    return {
      done: t >= last,
      formulaHtml: `luas tiap gram = 6 / (ρ d) = 6 / (19.300 kg/m³ × ${formatNumber(d, 1)} nm) = <b>${formatNumber(gram, 1)} m²/g</b>`,
      items: [
        { label: 'Waktu 1 butir untuk 1.000 molekul', value: need(speed), unit: 's' },
        { label: 'Waktu butiran kecil', value: need(speed * k), unit: 's' },
        { label: 'Molekul berubah oleh butiran kecil', value: formatNumber(fast, 0) },
      ],
      note: 'Laju 0,1 molekul tiap nm² tiap detik adalah angka contoh, dan molekulnya dianggap selalu cukup sampai 1.000 berubah.',
    };
  };

  const run = runner<Values>({ topic: 'atoms', shells: 3, split: 3 }, (v) => (v.topic === 'atoms' ? 1e6 : 1.2), (v, t) => (v.topic === 'atoms' ? atoms(v, t) : react(v, t)), orbit.reset, kit.destroy);
  return run.scene;
}
