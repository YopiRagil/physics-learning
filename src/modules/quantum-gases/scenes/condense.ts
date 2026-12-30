// Lanjut level: matter waves of a cooled uniform gas that come to overlap, and the velocity picture of a trapped gas with its peak.
import { condensed, criticalTrap, criticalUniform, thermalSpeed, velocityPicture, waveLength } from '../../../core/physics/quantum-gases';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, niceMax, part, percent, runner, stage } from './view';

interface Values { topic: 'waves' | 'trap'; temperature: number; density: number; atoms: number; frequency: number }

const END = 11; // s
const COOLED = 8; // s
const SIDE = 114; // px, box of 27 atoms
const PER = 5; // px per mm/s
const EDGE = 17; // mm/s
const FLOOR = -58; // px, base of the velocity picture
const BLUR = 1.2; // mm/s, drawn half width of the condensate peak

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.4, pitch: 0.36 };
  const { kit, view, svg } = stage(host, 'Gas atom rubidium yang didinginkan sampai menjadi kondensat Bose–Einstein', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.45, pitch: [0.2, 0.65] });
  /** Temperature in nK during the cooling. */
  const cooling = (goal: number, critical: number, time: number): number => {
    const start = Math.max(1.8 * critical, 1.3 * goal);
    return start * (goal / start) ** clamp(time / COOLED);
  };

  const graph = (critical: number, now: number, goal: number, power: number) => {
    const most = niceMax(Math.max(1.5 * critical, goal));
    const { X, Y } = axes(kit, GRAPH, most, 100, 'suhu (nK)', 'kondensat (%)');
    kit.path(curve(Array.from({ length: 81 }, (_, i): [number, number] => [X((most * i) / 80), Y(100 * condensed((most * i) / 80 / critical, power))])), COLORS.boson, 2.2);
    kit.line(X(critical), Y(0), X(critical), Y(100), COLORS.line, 1, '3 3');
    if (now <= most) kit.circle(X(now), Y(100 * condensed(now / critical, power)), 4, '#ffffff', '#0f172a');
    kit.text(336, 236, `putus-putus: ${formatNumber(critical, 0)} nK`, 'k-muted', 'middle');
  };

  const drawWaves = (v: Values, time: number): Readout => {
    const critical = criticalUniform(v.density * 1e18) * 1e9;
    const now = cooling(v.temperature, critical, time);
    const wave = waveLength(now * 1e-9) * 1e9; // nm
    const apart = (v.density * 1e18) ** (-1 / 3) * 1e9; // nm
    const crowding = (wave / apart) ** 3;
    const share = condensed(now / critical, 1.5);
    kit.clear();
    const h = SIDE / 2;
    const corner = (a: number, b: number, c: number): Vec3 => [a * h, b * h, c * h];
    for (const a of [-1, 1]) for (const b of [-1, 1]) {
      view.line([corner(-1, a, b), corner(1, a, b)], '#64748b', 1, { bias: -300 });
      view.line([corner(a, -1, b), corner(a, 1, b)], '#64748b', 1, { bias: -300 });
      view.line([corner(a, b, -1), corner(a, b, 1)], '#64748b', 1, { bias: -300 });
    }
    const halo = Math.min(42, ((wave / apart) * SIDE) / 6);
    const many = Math.round(27 * share);
    if (many) view.ball([0, 0, 0], h * 0.95, COLORS.boson, { opacity: 0.12 + 0.3 * share, bias: -200 });
    for (let i = 0; i < 27; i += 1) {
      const joined = i < many;
      const speed = 0.13 * Math.sqrt(now / 200);
      const at = [0, 1, 2].map((axis) => {
        const u = part(hash(i * 3 + axis) + (hash(i * 5 + axis + 90) - 0.5) * 2 * speed * time);
        return (h - 6) * (1 - 4 * Math.abs(u - 0.5));
      });
      if (!joined) view.ball([at[0], at[1], at[2]], halo, COLORS.cloud, { opacity: 0.16 });
      view.ball([at[0], at[1], at[2]], 3.2, joined ? COLORS.boson : COLORS.cloud, { bias: 100 });
    }
    view.paint(kit.layer);
    graph(critical, now, v.temperature, 1.5);
    kit.text(12, 18, `Suhu ${formatNumber(now, 0)} nK`, 'k-strong');
    kit.text(388, 18, share ? `kondensat ${percent(share)}` : 'belum ada kondensat', 'k-strong', 'end', share ? COLORS.boson : COLORS.cloud);
    kit.text(12, 34, `gelombang ${formatNumber(wave, 0)} nm, jarak atom ${formatNumber(apart, 0)} nm`, 'k-text');
    kit.text(200, 272, share ? 'Gelombang bertumpang tindih: sebagian atom satu keadaan' : crowding < 0.3 ? 'Gelombang jauh lebih pendek: seperti gas biasa' : 'Gelombang mulai bersentuhan, belum mengembun', 'k-strong', 'middle', share ? COLORS.boson : COLORS.cloud);
    kit.text(200, 288, 'Biru: gelombang tiap atom. Kuning: atom kondensat. Gerak diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: `n λ³ = <b>${formatNumber(crowding, 2)}</b> &nbsp;(mengembun mulai 2,612), &nbsp; λ = h / √(2π m k T)`,
      items: [
        { label: 'Panjang gelombang termal λ', value: formatNumber(wave, 0), unit: 'nm' },
        { label: 'Suhu kritis', value: formatNumber(critical, 0), unit: 'nK' },
        { label: 'Bagian kondensat', value: percent(share) },
      ],
      note: 'Gas ideal rubidium-87 yang rata. Tolakan antaratom diabaikan. Gelombang yang sangat panjang digambar lebih pendek supaya muat.',
    };
  };

  const drawTrap = (v: Values, time: number): Readout => {
    const critical = criticalTrap(v.atoms * 1000, v.frequency) * 1e9;
    const now = cooling(v.temperature, critical, time);
    const ratio = now / critical;
    const share = condensed(ratio, 3);
    const picture = velocityPicture(ratio, now * 1e-9, BLUR);
    const wide = thermalSpeed(now * 1e-9) * 1e3;
    const tall = (value: number) => 122 * Math.sqrt(value * 2 * Math.PI * BLUR ** 2);
    kit.clear();
    view.box([0, FLOOR - 3, 0], [2 * EDGE * PER + 6, 5, 2 * EDGE * PER * 0.7 + 6], '#1e293b', { bias: -300 });
    for (let j = 0; j <= 16; j += 1) {
      const vz = -EDGE + (2 * EDGE * j) / 16;
      const point = (i: number): Vec3 => { const vx = -EDGE + (EDGE * i) / 17; return [vx * PER, FLOOR + tall(picture(Math.hypot(vx, vz))), vz * PER * 0.7]; };
      const line = Array.from({ length: 35 }, (_, i) => point(i));
      const z = vz * PER * 0.7;
      const bias = z * 4; // slices strictly from back to front
      view.face([...line, [EDGE * PER, FLOOR, z], [-EDGE * PER, FLOOR, z]], '#12324d', { bias, stroke: COLORS.cloud });
      if (share > 0 && Math.abs(vz) < 2.6 * BLUR) {
        const inner = Array.from({ length: 9 }, (_, i) => point(13 + i));
        view.face([...inner, [4 * PER, FLOOR, z], [-4 * PER, FLOOR, z]], '#a16207', { bias: bias + 0.5, stroke: COLORS.boson });
      }
    }
    view.label([0, FLOOR - 3, EDGE * PER * 0.7], 'k-text', 'kecepatan ke samping', { dy: 20 });
    view.paint(kit.layer);
    graph(critical, now, v.temperature, 3);
    kit.text(12, 18, `Suhu ${formatNumber(now, 0)} nK`, 'k-strong');
    kit.text(388, 18, share ? `kondensat ${percent(share)}` : 'belum ada kondensat', 'k-strong', 'end', share ? COLORS.boson : COLORS.cloud);
    kit.text(12, 34, `${formatNumber(v.atoms, 0)}.000 atom rubidium, perangkap ${v.frequency} Hz`, 'k-text');
    kit.text(200, 272, share > 0.9 ? 'Hampir semua atom berada di puncak yang sempit' : share ? 'Puncak sempit muncul di tengah awan yang lebar' : 'Satu awan lebar: kecepatan atom masih beragam', 'k-strong', 'middle', share ? COLORS.boson : COLORS.cloud);
    kit.text(200, 288, 'Tinggi digambar sebagai akar jumlah atom. Lebar puncak dibesarkan.', 'k-muted', 'middle');
    return {
      formulaHtml: `T<sub>c</sub> = 0,94 ħω N<sup>1/3</sup>/k = <b>${formatNumber(critical, 0)} nK</b>, &nbsp; N<sub>0</sub>/N = 1 − (T/T<sub>c</sub>)³`,
      items: [
        { label: 'Bagian kondensat', value: percent(share) },
        { label: 'Sebaran kecepatan awan panas', value: formatFixed(wide, 1), unit: 'mm/s' },
        { label: 'T dibagi suhu kritis', value: formatFixed(ratio, 2) },
      ],
      note: 'Gas ideal dalam perangkap berbentuk mangkuk, dilihat dari satu sisi. Tolakan antaratom dan jumlah atom yang terbatas diabaikan; keduanya menggeser suhu kritis beberapa persen.',
    };
  };

  const { scene, redraw } = runner<Values>({ topic: 'waves', temperature: 150, density: 40, atoms: 100, frequency: 100 }, END, () => {}, (v, t) => (v.topic === 'waves' ? drawWaves(v, t) : drawTrap(v, t)), () => orbit.reset(), kit.destroy);
  return scene;
}
