// Lanjut level: a gold particle that melts early, and a crowd of particles in which the large grow at the cost of the small.
import { GOLD, KELVIN, kelvinLength, meltingPoint, RIPEN, ripen, solubility, summary } from '../../../core/physics/nano-world';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, clusterAtoms, COLORS, curve, GRAPH, hash, MUTED, niceMax, part, runner, span, stage } from './view';

interface Values { topic: 'melt' | 'ripen'; size: number; temp: number; mean: number; spread: number }

const HEAT = 150; // °C per second on screen
const PACE = 2; // hours per second on screen
const BULK = GOLD.melt - KELVIN; // °C

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 121, cy: 156, scale: 1, yaw: 0.35, pitch: 0.45 };
  const { kit, view, svg } = stage(host, 'Butir emas kecil di samping batang emas yang dipanaskan, atau butiran yang saling memakan, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.45, pitch: [0.2, 0.9] });
  const shell = clusterAtoms(4).filter((a) => a.shell === 4);
  let key = '';
  let story: number[][] = [];

  const melt = (v: Values, t: number, started: boolean): Readout => {
    kit.clear();
    const temp = started ? Math.min(v.temp, 25 + HEAT * t) : v.temp;
    const limit = meltingPoint(v.size * 1e-9) - KELVIN;
    const small = temp >= limit;
    const large = temp >= BULK;
    const flow = small ? Math.max(0.5, clamp((temp - limit) / 20)) : 0;
    view.box([0, -52, 0], [200, 6, 104], COLORS.ground, { bias: -900 });
    // the particle: its outer atoms tremble in place, or wander over a round drop once molten
    const R = 42;
    const shake = 1.6 * Math.sqrt((temp + KELVIN) / GOLD.melt);
    if (small) view.ball([-52, 0, 0], R * 0.9, '#c2410c', { bias: -60 });
    shell.forEach((a, i) => {
      const w = (k: number) => Math.sin(t * (9 + 5 * hash(i + k)) + 6.28 * hash(i + k + 40));
      const slow = (k: number) => Math.sin(t * (1 + hash(i + k)) + 6.28 * hash(i + k + 80));
      const home: Vec3 = [(a.at[0] / 4) * R, (a.at[1] / 4) * R, (a.at[2] / 4) * R];
      const loose: Vec3 = [a.at[0] / 4 + 0.32 * slow(1), a.at[1] / 4 + 0.32 * slow(2), a.at[2] / 4 + 0.32 * slow(3)];
      const len = Math.hypot(...loose) || 1;
      const p = home.map((h, j) => (1 - flow) * h + (flow * loose[j] * R * 0.92) / len + shake * w(5 + j)) as unknown as Vec3;
      const toward = (-p[0] * Math.sin(camera.yaw) + p[2] * Math.cos(camera.yaw)) * Math.cos(camera.pitch) + p[1] * Math.sin(camera.pitch);
      if (toward > -12) view.ball([p[0] - 52, p[1], p[2]], 5.2, small ? COLORS.hot : COLORS.gold);
    });
    if (large) view.cylinder([56, -49, 0], 42, 7, COLORS.hot);
    else view.box([56, -32, 0], [66, 34, 38], COLORS.gold);
    view.label([-52, -49, 55], 'k-text', `butir ${formatNumber(v.size, 1)} nm`, { dy: 14 });
    view.label([56, -49, 55], 'k-text', 'emas batangan', { dy: 14 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 20, 1200, 'garis tengah (nm)', 'suhu leleh (°C)');
    kit.line(X(0), Y(BULK), X(20), Y(BULK), COLORS.gold, 1.4, '4 3');
    kit.path(curve(span(1.2, 20, 80).map((d) => [X(d), Y(meltingPoint(d * 1e-9) - KELVIN)])), COLORS.hot, 2.2);
    kit.circle(X(v.size), Y(temp), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'putus: emas batangan', 'k-muted', 'middle', COLORS.gold);
    kit.text(332, 254, 'putih: suhu sekarang', 'k-muted', 'middle');

    const lower = formatNumber(BULK - limit, 0);
    kit.text(12, 18, `Suhu ${formatNumber(temp, 0)} °C`, 'k-strong');
    kit.text(388, 18, `butir leleh di ${formatNumber(limit, 0)} °C`, 'k-strong', 'end', COLORS.hot);
    kit.text(12, 34, 'emas batangan leleh di 1.064 °C', 'k-text');
    kit.text(200, 272, large ? 'Keduanya sudah cair' : small ? 'Butir nano sudah cair, emas batangan masih padat' : 'Keduanya masih padat', 'k-strong', 'middle', small ? COLORS.hot : COLORS.mark);
    kit.text(200, 288, 'Ukuran gambar butir tetap. Getaran atom dilebihkan dan diperlambat.', 'k-muted', 'middle');
    return {
      done: started && t >= (v.temp - 25) / HEAT + 2,
      formulaHtml: `T<sub>leleh</sub> = 1.337 K × (1 − 0,88 nm / ${formatNumber(v.size, 1)} nm) = ${formatNumber(limit + KELVIN, 0)} K = <b>${formatNumber(limit, 0)} °C</b>`,
      items: [
        { label: 'Lebih rendah daripada emas batangan', value: lower, unit: '°C' },
        { label: 'Keadaan butir', value: small ? 'cair' : 'padat' },
      ],
      note: v.size < 3 ? 'Di bawah kira-kira 3 nm rumus ini hanya perkiraan kasar: butirnya tinggal beberapa ratus atom atau kurang.' : 'Rumus Gibbs–Thomson dengan σ = 0,27 J/m² yang dianggap tidak bergantung pada ukuran.',
    };
  };

  const crowd = (v: Values, t: number): Readout => {
    kit.clear();
    const now = `${v.mean}/${v.spread}`;
    if (now !== key) { key = now; story = ripen(v.mean, v.spread / 100); }
    const frames = story.length - 1;
    const hour = Math.min(RIPEN.hours, t * PACE);
    const at = (hour / RIPEN.hours) * frames;
    const f = Math.min(frames - 1, Math.floor(at));
    const sizes = story[f].map((d, i) => d + (story[f + 1][i] - d) * (at - f));
    const s = summary(sizes);
    const first = summary(story[0]);
    view.box([0, -6, 0], [186, 6, 140], COLORS.board, { bias: -900 });
    const spot = (i: number): Vec3 => { const c = (i * 20 + 11) % 49; return [((c % 7) - 3) * 25, 0, (Math.floor(c / 7) - 3) * 18.5]; };
    sizes.forEach((d, i) => { if (d > 0.3) { const [x, , z] = spot(i); view.ball([x, d * 0.75 - 3, z], Number((d * 0.75).toFixed(1)), d > s.mean ? COLORS.good : COLORS.bad); } });
    if (hour < RIPEN.hours) for (let i = 0; i < 14; i += 1) { // dissolved atoms on their way from a small to a large particle
      const beat = t * 0.6 + hash(i);
      const u = part(beat);
      const seed = i + 17 * Math.floor(beat);
      const givers = sizes.map((d, j) => (d > 0.3 && d < s.mean ? j : -1)).filter((j) => j >= 0);
      const takers = sizes.map((d, j) => (d > s.mean ? j : -1)).filter((j) => j >= 0);
      if (!givers.length || !takers.length) break;
      const [a, b] = [spot(givers[Math.floor(hash(seed + 5) * givers.length)]), spot(takers[Math.floor(hash(seed + 9) * takers.length)])];
      view.ball([a[0] + (b[0] - a[0]) * u, 6 + 14 * Math.sin(Math.PI * u), a[2] + (b[2] - a[2]) * u], 1.6, COLORS.mark, { bias: 20 });
    }
    view.paint(kit.layer);

    const top = niceMax(Math.max(...story[frames]));
    const { X, Y } = axes(kit, GRAPH, RIPEN.hours, top, 'waktu (jam)', 'garis tengah (nm)');
    for (let i = 0; i < RIPEN.count; i += 4) {
      const track: [number, number][] = [];
      for (let k = 0; k <= f; k += 4) { track.push([X((k / frames) * RIPEN.hours), Y(story[k][i])]); if (story[k][i] <= 0) break; }
      if (track.length > 1) kit.path(curve(track), sizes[i] > s.mean ? COLORS.good : COLORS.bad, 0.9);
    }
    kit.path(curve(story.filter((_, k) => k % 6 === 0).map((row, k) => [X(((k * 6) / frames) * RIPEN.hours), Y(summary(row).mean)])), '#ffffff', 1.8);
    kit.circle(X(hour), Y(s.mean), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'putih: rata-rata', 'k-muted', 'middle');
    kit.text(332, 254, 'hijau tumbuh, merah susut', 'k-muted', 'middle', MUTED);

    const mean = formatNumber(s.mean, 1);
    const lost = 100 * (1 - s.area / first.area);
    const area = lost > 0 && lost < 1 ? 'kurang dari 1' : formatNumber(lost, 0);
    kit.text(12, 18, `Tersisa ${s.count} dari ${RIPEN.count} butir`, 'k-strong');
    kit.text(388, 18, `rata-rata ${mean} nm`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `jam ke-${formatNumber(hour, 1)}, volume seluruhnya tetap`, 'k-text');
    kit.text(200, 272, hour >= RIPEN.hours ? (s.count < RIPEN.count ? `Setelah 24 jam ${RIPEN.count - s.count} butir habis larut` : 'Setelah 24 jam belum ada butir yang habis') : 'Yang kecil larut, yang besar bertambah besar', 'k-strong', 'middle', COLORS.mark);
    kit.text(200, 288, '1 detik di layar = 2 jam. Butir sesuai skala, jaraknya tidak.', 'k-muted', 'middle');
    return {
      done: hour >= RIPEN.hours,
      formulaHtml: `dr/dt = (K / r) (1/r<sub>kritis</sub> − 1/r), d<sub>kritis</sub> = rata-rata = <b>${mean} nm</b>`,
      items: [
        { label: 'Garis tengah terbesar', value: formatNumber(Math.max(...sizes), 1), unit: 'nm' },
        { label: 'Luas permukaan berkurang', value: area, unit: '%' },
        { label: `Kelarutan butir ${formatNumber(v.mean, 0)} nm dibanding bongkahan`, value: formatNumber(solubility(v.mean * 1e-9), 2), unit: 'kali' },
      ],
      note: `K = 5 nm³ tiap jam dan panjang kelarutan ${formatNumber(kelvinLength() * 1e9, 1)} nm adalah angka contoh. Butir dianggap bola yang berjauhan. Rata-rata meloncat naik setiap kali satu butir habis, lalu turun lagi sedikit.`,
    };
  };

  const run = runner<Values>({ topic: 'melt', size: 5, temp: 900, mean: 5, spread: 20 }, (v) => (v.topic === 'melt' ? 0 : 3), (v, t, started) => (v.topic === 'melt' ? melt(v, t, started) : crowd(v, t)), orbit.reset, kit.destroy);
  return run.scene;
}
