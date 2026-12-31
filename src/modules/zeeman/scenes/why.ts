// Menengah level: nine jumps that give only three colours, and the light of the moving charges seen from any direction.
import { CADMIUM, CADMIUM_JUMPS, type Filter, seen, shift, step } from '../../../core/physics/zeeman';
import type { Camera, Vec3 } from '../../../core/view3d';
import { clocked, colorOf, COLORS, ease, END, eyepiece, half, legend, num, photon, shelf, stage, texts } from './view';

interface Values {
  topic: 'levels' | 'view';
  field: number; // T
  angle: number; // deg from the field
  filter: Filter;
}

const TALL = 7; // px per tesla and step of m
const WIDTH = 5; // pm
const UPPER = 58;
const LOWER = -52;
const RAY = 98;

export function createScene(host: HTMLElement) {
  const ladder: Camera = { cx: 128, cy: 152, scale: 1, yaw: 0.25, pitch: 0.28 };
  const camera: Camera = { ...ladder };
  const { kit, view, svg } = stage(host, 'Tingkat energi yang terbelah di medan magnet, atau cahaya atom dilihat dari berbagai arah', camera);

  const levels = (v: Values, time: number, playing: boolean) => {
    const moved = shift(CADMIUM, v.field) * 1000;
    const gap = step(v.field);
    for (let m = -2; m <= 2; m += 1) {
      shelf(view, m, UPPER + TALL * v.field * m, COLORS.shelf);
      view.label([m * 38, UPPER + TALL * v.field * m, 0], 'k-muted', `m ${half(m)}`, { dy: -13 });
    }
    for (let m = -1; m <= 1; m += 1) {
      shelf(view, m, LOWER + TALL * v.field * m, COLORS.low);
      view.label([m * 38, LOWER + TALL * v.field * m, 17], 'k-muted', `m ${half(m)}`, { dy: 17 });
    }
    const place = (upper: boolean, m: number): Vec3 => [m * 38, (upper ? UPPER : LOWER) + TALL * v.field * m + 5, 0];
    const beat = END / 9.5;
    const count = playing ? Math.min(9, Math.floor(time / beat)) : 9;
    const line = (i: number, opacity: number, width: number) => {
      const jump = CADMIUM_JUMPS[i];
      const [a, b] = [place(true, jump.from), place(false, jump.to)];
      view.line([[a[0], a[1] - 8, 0], b], colorOf(jump.from - jump.to), width, { opacity, bias: 40 });
    };
    CADMIUM_JUMPS.forEach((_, i) => line(i, !playing ? 0.9 : i < count ? 0.45 : 0.08, 1.8));
    let now = 'sembilan loncatan, tiga warna';
    if (playing && count < 9) {
      const u = time / beat - count;
      const jump = CADMIUM_JUMPS[count];
      const [a, b] = [place(true, jump.from), place(false, jump.to)];
      const s = ease((u - 0.2) / 0.4);
      view.ball([a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, 0], 5, COLORS.electron, { bias: 120 });
      if (u > 0.4) photon(view, (a[0] + b[0]) / 2 + 20 + 90 * (u - 0.4), 6, 20, colorOf(jump.from - jump.to), time * 20);
      now = `loncatan ${count + 1} dari 9: m ${half(jump.from)} ke ${half(jump.to)}`;
    }
    view.paint(kit.layer);

    const sum = (q: number) => CADMIUM_JUMPS.reduce((all, j, i) => all + (i < count && j.from - j.to === q ? j.strength : 0), 0) * (q ? 0.5 : 1) * 0.6;
    eyepiece(kit, [-1, 0, 1].map((q) => ({ at: -q * moved, weight: sum(q), color: colorOf(q) })), WIDTH, 80, [[-60, '−60'], [0, '0'], [60, '60']], 'pergeseran (pm)', 'cahaya terkumpul', v.field === 0 ? 2 : 1);
    legend(kit, 0, 'biru: m turun 1', COLORS.short);
    legend(kit, 1, 'kuning: m tetap', COLORS.same);
    legend(kit, 2, 'merah: m naik 1', COLORS.long);
    const flat = v.field === 0;
    texts(kit, 'Tingkat energi menjadi tangga', `${num(v.field, 2)} T`, now, flat ? 'Tanpa medan semua loncatan sama besar' : `Jarak anak tangga ${num(gap, 1)} µeV, sama di atas dan di bawah`, 'Tinggi tangga sangat dilebihkan. Warna hanya penanda, aslinya merah.', flat ? COLORS.idle : COLORS.good);
    return {
      formulaHtml: `ΔE = μ<sub>B</sub> B = 57,88 × ${num(v.field, 2)} = <b>${num(gap, 1)} µeV</b>`,
      items: [
        { label: 'Geseran garis luar (Δλ)', value: num(moved, 1), unit: 'pm' },
        { label: 'Daya pisah minimal (λ/Δλ)', value: flat ? 'tak perlu' : num(Number(((CADMIUM * 1000) / moved).toPrecision(2)), 0) },
        { label: 'Energi foton', value: '1,93', unit: 'eV' },
      ],
      note: 'Garis kadmium 643,8 nm dari samping medan. Tiap tingkat atas dianggap berisi atom sama banyak.',
    };
  };

  const direction = (v: Values, time: number, playing: boolean) => {
    const angle = (v.angle * Math.PI) / 180;
    const { pi, sigma } = seen(angle, v.filter);
    const moved = shift(CADMIUM, v.field) * 1000;
    const phase = playing ? time * 4 : 0.7;
    view.arrow([-96, 0, 0], [-42, 0, 0], COLORS.field, 5, { bias: -20 });
    view.line([[-42, 0, 0], [96, 0, 0]], COLORS.field, 1, { dash: '3 4', bias: -30 });
    view.label([-76, 0, 0], 'k-muted', 'medan B', { dy: -10, fill: COLORS.field });
    // the light seems to come from a charge along the field and from two charges that circle it in opposite senses
    const ring = (r: number, x: number): Vec3[] => Array.from({ length: 33 }, (_, i) => [x, r * Math.cos((i * Math.PI) / 16), r * Math.sin((i * Math.PI) / 16)] as const);
    const spin = (r: number, x: number, turn: number, color: string) => { view.line(ring(r, x), color, 1.3, { bias: 2 }); view.ball([x, r * Math.cos(turn), r * Math.sin(turn)], 4.5, color, { bias: 14 }); };
    spin(36, 0, phase * 1.12, COLORS.short);
    spin(25, 0, -phase * 0.88, COLORS.long);
    view.line([[-19, 0, 0], [19, 0, 0]], COLORS.same, 1.6, { bias: 6 });
    view.ball([19 * Math.cos(phase), 0, 0], 4.5, COLORS.same, { bias: 16 });

    const k: Vec3 = [Math.cos(angle), 0, Math.sin(angle)];
    const e: Vec3 = [Math.sin(angle), 0, -Math.cos(angle)];
    const on = (s: number, a: number, b: number): Vec3 => [k[0] * s + e[0] * a, b, k[2] * s + e[2] * a];
    view.line([on(42, 0, 0), on(RAY, 0, 0)], '#e2e8f0', 1.2, { bias: 20 });
    view.box(on(RAY + 8, 0, 0), [14, 14, 14], '#64748b', { bias: 30 });
    view.label(on(RAY + 8, 0, 0), 'k-muted', 'pengamat', { dy: 22 });
    view.paint(kit.layer);

    eyepiece(kit, [-1, 0, 1].map((q) => ({ at: -q * moved, weight: q ? sigma : pi, color: colorOf(q) })), WIDTH, 80, [[-60, '−60'], [0, '0'], [60, '60']], 'pergeseran (pm)', 'yang dilihat pengamat');
    // how each light vibrates as the observer sees it: sideways is along the drawn field, upright is across it
    const cos = Math.cos(angle);
    const wide = v.filter === 'across' ? 0 : 1;
    const high = v.filter === 'along' ? 0 : 1;
    ([[300, -1], [332, 0], [364, 1]] as const).forEach(([x, side]) => {
      const q = -side; // shorter waves on the left
      const [a, b] = q === 0 ? [9 * Math.sin(angle) * wide, 0] : [9 * cos * wide, 9 * high];
      if (a < 0.3 && b < 0.3) { kit.text(x, 236, 'gelap', 'k-muted', 'middle'); return; }
      const d = Array.from({ length: 25 }, (_, i) => `${i ? 'L' : 'M'} ${(x + a * Math.sin((i * Math.PI) / 12)).toFixed(1)} ${(232 - b * Math.cos((i * Math.PI) / 12)).toFixed(1)}`).join(' ');
      kit.path(d, colorOf(q), 1.8);
      // the wave of the electron that circles counter-clockwise for a viewer facing the field is the shorter one
      const t = q === 0 ? phase : -q * phase;
      kit.circle(x + a * Math.sin(t), 232 - b * Math.cos(t), 2.6, '#ffffff');
    });
    kit.text(332, 255, 'arah getar', 'k-muted', 'middle');

    const count = (pi > 0.005 ? 1 : 0) + (sigma > 0.005 ? 2 : 0);
    const shape = v.filter !== 'none' ? 'filter meluruskan getarannya' : cos > 0.996 ? 'garis luar bergetar melingkar' : cos < 0.004 ? 'semua bergetar lurus' : 'garis luar bergetar lonjong';
    const status = v.field === 0 ? 'Tanpa medan semuanya menyatu menjadi satu garis' : count === 0 ? 'Tidak ada cahaya yang lolos' : `Tampak ${count === 1 ? 'satu garis' : count === 2 ? 'dua garis' : 'tiga garis'}, ${shape}`;
    const pct = (x: number) => (x < 0.0005 ? '0' : num(100 * x, 1));
    texts(kit, 'Dari arah mana kita melihat?', `${v.angle}°`, v.angle === 0 ? 'melihat searah medan' : v.angle === 90 ? 'melihat dari samping medan' : 'melihat miring terhadap medan', status, 'Gerak muatan diperlambat, beda lajunya dilebihkan. Warna hanya penanda.', v.field === 0 ? COLORS.idle : COLORS.good);
    return {
      formulaHtml: v.filter === 'none' ? `garis tengah = sin² θ = <b>${pct(pi)}%</b>, garis luar = ½(1 + cos² θ) = <b>${pct(sigma)}%</b>` : v.filter === 'along' ? `garis tengah = sin² θ = <b>${pct(pi)}%</b>, garis luar = ½ cos² θ = <b>${pct(sigma)}%</b>` : 'garis tengah = <b>0%</b>, garis luar = <b>50%</b>',
      items: [
        { label: 'Terang garis tengah', value: pct(pi), unit: '%' },
        { label: 'Terang tiap garis luar', value: pct(sigma), unit: '%' },
        { label: 'Geseran garis luar', value: num(moved, 1), unit: 'pm' },
      ],
      note: '100% adalah terang garis tengah bila dilihat dari samping tanpa filter. Muatan bergerak ini gambaran klasik Lorentz. Hasilnya sama dengan hitungan kuantum untuk garis tanpa spin.',
    };
  };

  return clocked<Values>(kit, svg, camera, { topic: 'levels', field: 1.5, angle: 90, filter: 'none' }, () => 0, (v, time, playing) => (v.topic === 'view' ? direction : levels)(v, time, playing), { yaw: 0.25, pitch: [0.1, 0.7] });
}
