// Lanjut level: the state as a landscape over position and momentum (Wigner function). A packet is one hill that circles like a
// classical point; a single level is a set of rings that stays put.
import { level, levelMap, packetEnergy, packetMap, packetShare, packetSpread, product, pureSpread, turningPoint } from '../../../core/physics/quantum-oscillator';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, GRAPH, niceMax, stage, trace } from './view';

interface Values {
  state: 'packet' | 'level';
  graph: 'spread' | 'shares';
  start: number; // x0
  width: number; // ground state widths
  n: number;
}

const TURN = 5; // s on screen for one swing
const REACH = 6.5; // x0 from the centre to the edge of the map
const PX = 14; // px per x0
const HILL = 190; // px per unit of the Wigner function
const CELLS = { packet: 22, level: 34 }; // cells across the drawn part; the rings of a level need more
const BARS = 11;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 168, scale: 1, yaw: 0.5, pitch: 0.6 };
  const { kit, view, svg } = stage(host, 'Bukit di atas bidang letak dan momentum yang berputar mengikuti titik klasik, dan grafik ketidakpastian atau isi tingkat', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.25, 0.8] });
  let v: Values = { state: 'packet', graph: 'spread', start: 2.5, width: 1, n: 1 };
  let shares: number[] = [];
  let time = 0;

  const share = () => {
    shares = Array.from({ length: BARS }, (_, n) => (v.state === 'packet' ? packetShare(v.start, v.width, n) : n === v.n ? 1 : 0));
  };

  const draw = (): Readout => {
    const packet = v.state === 'packet';
    const t = (2 * Math.PI * time) / TURN;
    const s = packet ? packetSpread(v.start, v.width, t) : pureSpread(v.n);
    const energy = packet ? packetEnergy(v.start, v.width) : level(v.n);
    const both = product(s);
    const f = packet ? (x: number, p: number) => packetMap(s, x, p) : (x: number, p: number) => levelMap(v.n, x, p);

    kit.clear();
    // position to the right, momentum away from the viewer
    const put = (x: number, p: number, w = 0): Vec3 => [x * PX, w * HILL, -p * PX];
    const R = REACH;
    view.face([put(-R, -R), put(R, -R), put(R, R), put(-R, R)], '#13233d', { bias: -900 });
    for (const q of [-4, -2, 0, 2, 4]) {
      const strong = q === 0;
      view.line([put(-R, q), put(R, q)], strong ? '#94a3b8' : '#334155', strong ? 1.2 : 0.8, { bias: -890 });
      view.line([put(q, -R), put(q, R)], strong ? '#94a3b8' : '#334155', strong ? 1.2 : 0.8, { bias: -890 });
    }
    view.label(put(R, 0), 'k-muted', 'letak x', { dy: 12 });
    view.label(put(0, R), 'k-muted', 'momentum p', { dy: -6 });
    const radius = packet ? v.start : turningPoint(v.n);
    if (radius > 0) view.line(Array.from({ length: 61 }, (_, i) => put(radius * Math.cos((i * Math.PI) / 30), radius * Math.sin((i * Math.PI) / 30))), COLORS.mark, 1.2, { dash: '4 3', bias: -880 });

    const [hx, hp] = packet ? [3 * Math.sqrt(s.xx), 3 * Math.sqrt(s.pp)] : [turningPoint(v.n) + 1.6, turningPoint(v.n) + 1.6];
    const cells = CELLS[v.state];
    const grid = Array.from({ length: cells + 1 }, (_, i) => Array.from({ length: cells + 1 }, (_, k) => {
      const [x, p] = [s.x - hx + (2 * hx * i) / cells, s.p - hp + (2 * hp * k) / cells];
      return { at: put(x, p, f(x, p)), w: f(x, p) };
    }));
    for (let i = 0; i < cells; i += 1)
      for (let k = 0; k < cells; k += 1) {
        const corners = [grid[i][k], grid[i + 1][k], grid[i + 1][k + 1], grid[i][k + 1]];
        const w = (corners[0].w + corners[1].w + corners[2].w + corners[3].w) / 4;
        const size = Math.min(1, Math.abs(w) * Math.PI);
        if (size < 0.02) continue;
        const slope = Math.max(-1, Math.min(1, (corners[0].w - corners[1].w) * 9)); // light from the left
        const glow = Math.round(38 + 22 * size + 9 * slope);
        view.face(corners.map((c) => c.at), w > 0 ? `hsl(199 85% ${glow}%)` : `hsl(24 90% ${glow}%)`, { opacity: 0.92 });
      }
    // the classical ball with the same start or the same energy
    const ball = put(radius * Math.cos(t), -radius * Math.sin(t));
    view.paint(kit.layer);
    const q = view.at(ball);
    kit.circle(q.x, q.y, 4, COLORS.mark, '#0f172a');

    if (v.graph === 'spread') {
      const spread = (u: number) => (packet ? packetSpread(v.start, v.width, u * 2 * Math.PI) : s);
      const top = packet ? 2 : Math.max(1, niceMax(level(v.n) * 1.2));
      const { X, Y } = axes(kit, GRAPH, 2, top, 'waktu (ayunan)', 'ketidakpastian');
      kit.line(X(0), Y(0.5), X(2), Y(0.5), COLORS.wall, 1, '3 3');
      kit.path(trace((u) => Math.sqrt(spread(u).xx), 0, 2, X, Y), COLORS.quantum, 3.4);
      kit.path(trace((u) => Math.sqrt(spread(u).pp), 0, 2, X, Y), COLORS.photon, 1.6);
      kit.path(trace((u) => product(spread(u)), 0, 2, X, Y), '#ffffff', 2);
      kit.circle(X((time / TURN) % 2), Y(both), 3.8, COLORS.mark, '#0f172a');
      kit.text(330, 240, 'biru: Δx, merah muda: Δp', 'k-muted', 'middle');
      kit.text(330, 253, 'putih: Δx Δp', 'k-muted', 'middle', '#ffffff');
    } else {
      const top = niceMax(Math.max(...shares) * 100);
      const { Y } = axes(kit, GRAPH, BARS, top, 'tingkat n', 'isi tingkat (%)', false);
      const w = GRAPH.width / BARS;
      shares.forEach((part, n) => {
        const y = Y(part * 100);
        if (part > 0.0005) kit.path(`M ${GRAPH.x + n * w + 1} ${GRAPH.y + GRAPH.height} V ${y} h ${w - 2} V ${GRAPH.y + GRAPH.height} Z`, COLORS.quantum, 0.5, COLORS.quantum);
        if (n % 5 === 0) kit.text(GRAPH.x + (n + 0.5) * w, GRAPH.y + GRAPH.height + 14, String(n), 'k-muted', 'middle');
      });
      kit.text(330, 240, 'tetap selama berayun', 'k-muted', 'middle');
      if (shares.reduce((sum, part) => sum + part, 0) < 0.99) kit.text(330, 253, 'n di atas 10 tidak tampak', 'k-muted', 'middle');
    }

    const coherent = v.width === 1;
    kit.text(12, 18, packet ? (coherent ? 'Paket koheren' : `Paket, lebar awal ${formatNumber(v.width, 2)} kali`) : `Tingkat murni n = ${v.n}`, 'k-strong');
    kit.text(388, 18, `Δx Δp = ${formatFixed(both, 2)} ħ`, 'k-strong', 'end');
    kit.text(12, 34, `energi rata-rata ${formatNumber(energy, 2)} hf, Δx = ${formatFixed(Math.sqrt(s.xx), 2)} x₀`, 'k-text');
    const status = !packet
      ? v.n === 0 ? 'Tingkat terendah: satu bukit yang diam, ΔxΔp terkecil' : 'Tingkat murni: gambarnya diam, hanya bola klasik berputar'
      : coherent ? (v.start === 0 ? 'Tanpa ayunan: ini tingkat terendah, lebarnya tetap' : 'Berayun seperti bola biasa, lebarnya tidak berubah')
      : s.xp > 0.02 ? 'Paketnya sedang melebar di arah x' : s.xp < -0.02 ? 'Paketnya sedang menyempit di arah x' : s.xx > s.pp ? 'Lebarnya di arah x sedang paling besar' : 'Lebarnya di arah x sedang paling kecil';
    kit.text(200, 272, status, 'k-strong', 'middle', packet && !coherent ? COLORS.warn : COLORS.good);
    kit.text(200, 288, packet ? 'Titik dan lingkaran kuning: bola klasik dengan awal yang sama.' : v.n > 0 ? 'Biru positif, jingga negatif. Kuning: bola klasik seenergi.' : 'Titik dan lingkaran kuning: bola klasik dengan energi yang sama.', 'k-muted', 'middle');
    const mean = v.start ** 2 / 2;
    return {
      formulaHtml: packet
        ? coherent ? `α = x_awal/(√2 x₀) = <b>${formatNumber(v.start / Math.SQRT2, 2)}</b>, ⟨n⟩ = |α|² = <b>${formatNumber(mean, 2)}</b>` : `Δx Δp = <b>${formatFixed(both, 2)} ħ</b> ≥ ½ħ`
        : `Δx Δp = (n + ½)ħ = <b>${formatNumber(level(v.n), 1)} ħ</b>, â†ψ<sub>${v.n}</sub> = √${v.n + 1} ψ<sub>${v.n + 1}</sub>`,
      items: [
        { label: 'Ketidakpastian letak Δx', value: formatFixed(Math.sqrt(s.xx), 2), unit: 'x₀' },
        { label: 'Ketidakpastian momentum Δp', value: formatFixed(Math.sqrt(s.pp), 2), unit: 'ħ/x₀' },
        { label: 'Energi rata-rata', value: formatNumber(energy, 2), unit: 'hf' },
        { label: 'Isi tingkat terendah', value: formatNumber(shares[0] * 100, 1), unit: '%' },
      ],
      note: 'x₀ = √(ħ/mω) adalah satuan panjang alami osilator. Bukitnya adalah fungsi Wigner. Karena nilainya bisa negatif, fungsi ini bukan peluang biasa; peluang letak didapat dengan menjumlahkannya di sepanjang arah momentum.',
    };
  };

  return {
    update(values) {
      v = values;
      share();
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
