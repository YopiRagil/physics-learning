// Menengah level: diffraction orders of the mask that must fit through the lens, water between lens and wafer, and the depth in
// which the picture stays sharp.
import { focusDepth, kOne, LIGHTS, orders, SILICA, smallest, tilt, WATER, type Aim, type LightId } from '../../../core/physics/lithography';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, fraction, GRAPH, niceMax, stage } from './view';

interface Values {
  topic: 'orders' | 'water' | 'focus';
  light: LightId;
  na: number;
  half: number; // nm
  aim: Aim;
  shift: number; // nm
}

const END = 6; // s
const NA_MAX = 1.4;
const nm = (value: number) => formatNumber(value, value < 20 ? 1 : 0);
const small = (value: number) => (value < 0.1 ? formatFixed(value, 3) : formatFixed(value, 2));

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 150, scale: 1, yaw: 0.25, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Orde difraksi dari topeng yang masuk ke lensa, cahaya yang masuk ke air, atau titik fokus di atas wafer', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.08, 0.8] });
  let v: Values = { topic: 'orders', light: 'arf', na: 0.9, half: 110, aim: 'straight', shift: 0 };
  let played: number | null = null;

  /** Dots moving along a path of equal-speed pieces. */
  const flow = (path: Vec3[], time: number, color: string, count = 4) => {
    if (played === null) return;
    const pieces = path.length - 1;
    for (let i = 0; i < count; i += 1) {
      const u = pieces * fraction(time * 0.4 + i / count);
      const j = Math.min(pieces - 1, Math.floor(u));
      const [a, b] = [path[j], path[j + 1]];
      view.ball([a[0] + (b[0] - a[0]) * (u - j), a[1] + (b[1] - a[1]) * (u - j), a[2] + (b[2] - a[2]) * (u - j)], 2.3, color, { bias: 120 });
    }
  };
  const top = (title: string, right: string, line: string, color = COLORS.light) => {
    kit.text(12, 18, title, 'k-strong');
    kit.text(388, 18, right, 'k-strong', 'end', color);
    kit.text(12, 34, line, 'k-text');
  };
  const status = (text: string, good: boolean, caption: string) => {
    kit.text(200, 272, text, 'k-strong', 'middle', good ? COLORS.good : COLORS.warn);
    kit.text(200, 288, caption, 'k-muted', 'middle');
  };

  const fan = (time: number): Readout => {
    const light = LIGHTS[v.light];
    const possible = v.na < light.n;
    const k1 = kOne(v.half, light.nm, v.na);
    const lean = tilt(v.half, light.nm, v.na, v.aim);
    const list = orders(v.half, light.nm, v.na, lean).filter((o) => o.m === 0 || o.m % 2); // equal lines and gaps have no order 2
    const through = list.filter((o) => o.passes);
    const image = possible && through.length > 1;
    const more = through.some((o) => Math.abs(o.m) === 3); // higher orders are not listed
    const [mask, lens, wafer] = [64, 0, -58];
    const S = 68; // drawn distance in the lens for n sin = 1
    const R = v.na * S;
    view.box([0, wafer - 4, 0], [120, 8, 56], COLORS.wafer, { bias: -200 });
    // mask
    view.box([0, mask + 3, 0], [120, 3, 50], COLORS.glass, { opacity: 0.35, bias: 30 });
    for (let i = -3; i <= 3; i += 1) view.box([i * 17, mask, 0], [8.5, 2.4, 50], COLORS.chrome, { bias: 160 });
    // lens as a disc whose radius is NA
    view.cylinder([0, lens - 3, 0], R, 6, possible ? COLORS.glass : '#64748b', { opacity: 0.45, bias: -60 });
    // incoming light
    for (const x of [-18, 0, 18]) view.arrow([x - 26 * lean, mask + 32, 0], [x, mask + 6, 0], COLORS.light, 2.2, { bias: 260 });
    for (const o of list) {
      const x = o.s * S;
      const ok = o.passes && possible;
      if (Math.abs(x) > 108) { // leaves the picture: draw only its start
        const u = 0.42;
        view.arrow([0, mask, 0], [Math.sign(x) * 108 * u, mask - (mask - lens) * u * Math.min(1, 108 / Math.abs(x)), 0], '#64748b', 1.4, { bias: 40 });
        continue;
      }
      const path: Vec3[] = [[0, mask, 0], [x, lens, 0]];
      if (ok) path.push([0, wafer, 0]);
      view.line(path, ok ? COLORS.light : '#64748b', o.m === 0 ? 2.6 : 2, { opacity: ok ? 0.95 : 0.7, bias: 70, dash: ok ? undefined : '4 3' });
      if (!ok) for (const s of [-4, 4]) view.line([[x - s, lens - 4, 0], [x + s, lens + 4, 0]], '#f87171', 2, { bias: 80 });
      flow(path, time, ok ? COLORS.light : '#94a3b8', o.m === 0 ? 4 : 3);
    }
    // order numbers from the outside in, skipping those that would cover an earlier one
    const taken: number[] = [];
    for (const o of [...list].sort((a, b) => Math.abs(b.s) - Math.abs(a.s))) {
      const x = o.s * S;
      const at = x + (x < 0 ? -9 : 9);
      if (Math.abs(x) > 108 || taken.some((t) => Math.abs(t - at) < 18)) continue;
      taken.push(at);
      view.label([x, lens, 0], 'k-text', o.m > 0 ? `+${o.m}` : o.m < 0 ? `−${-o.m}` : '0', { dx: at - x, dy: 13 });
    }
    // image on the wafer
    if (image) for (let i = -2; i <= 2; i += 1) view.face([[i * 17 - 4.2, wafer + 0.6, -24], [i * 17 + 4.2, wafer + 0.6, -24], [i * 17 + 4.2, wafer + 0.6, 24], [i * 17 - 4.2, wafer + 0.6, 24]], COLORS.light, { bias: -20, stroke: 'none' });
    else if (possible) view.face([[-42, wafer + 0.6, -24], [42, wafer + 0.6, -24], [42, wafer + 0.6, 24], [-42, wafer + 0.6, 24]], COLORS.light, { opacity: 0.35, bias: -20, stroke: 'none' });
    view.label([-60, mask, 0], 'k-muted', 'topeng', { dy: -16 });
    view.label([60, wafer - 8, 28], 'k-muted', 'wafer', { dy: 12 });
    view.paint(kit.layer);

    const yMax = niceMax((0.5 * light.nm) / 0.3);
    const { X, Y } = axes(kit, GRAPH, NA_MAX, yMax, 'NA lensa', 'setengah jarak (nm)');
    const curve = (k: number) => Array.from({ length: 45 }, (_, i) => { const na = 0.3 + (i / 44) * (Math.min(light.n, NA_MAX) - 0.3); return `${i ? 'L' : 'M'} ${X(na).toFixed(1)} ${Y(smallest(k, light.nm, na)).toFixed(1)}`; }).join(' ');
    kit.path(curve(0.5), COLORS.glass, 1.8);
    kit.path(curve(0.25), COLORS.good, 1.8);
    if (v.half <= yMax) kit.circle(X(v.na), Y(v.half), 4, '#ffffff', '#0f172a');
    else kit.text(388, GRAPH.y + 12, `${v.half} nm: di atas grafik`, 'k-muted', 'end');
    kit.text(330, 238, 'biru: k₁ = 0,5 (lurus)', 'k-muted', 'middle');
    kit.text(330, 251, 'hijau: k₁ = 0,25 (batas)', 'k-muted', 'middle');

    top(`Garis ${v.half} nm`, possible ? `k₁ = ${small(k1)}` : 'k₁ –', `cahaya ${light.name}, NA ${formatFixed(v.na, 2)}, ${v.aim === 'straight' ? 'datang lurus' : 'datang miring'}`);
    const [text, good] = !possible ? [`NA ${formatFixed(v.na, 2)} mustahil: di ${light.gap} NA selalu di bawah 1`, false]
      : image ? [`${more ? 'Sedikitnya ' : ''}${through.length} orde masuk lensa: garis tercetak`, true]
        : k1 >= 0.25 - 1e-9 ? ['Hanya orde 0 yang masuk: miringkan cahayanya', false]
          : ['k₁ di bawah 0,25: mustahil dengan sekali cetak', false];
    status(text as string, good as boolean, 'Miring dan jarak orde digambar menurut sisi wafer. Lebar garis tidak.');
    return {
      formulaHtml: `k₁ = CD × NA / λ = ${v.half} × ${formatFixed(v.na, 2)} / ${formatNumber(light.nm, 1)} = <b>${possible ? small(k1) : '–'}</b>`,
      items: [
        { label: 'Terkecil, cahaya lurus (k₁ = 0,5)', value: possible ? nm(smallest(0.5, light.nm, v.na)) : '–', unit: 'nm' },
        { label: 'Terkecil, cahaya miring (k₁ = 0,25)', value: possible ? nm(smallest(0.25, light.nm, v.na)) : '–', unit: 'nm' },
        { label: 'Orde yang masuk lensa', value: possible ? through.map((o) => (o.m > 0 ? `+${o.m}` : o.m < 0 ? `−${-o.m}` : '0')).join(', ') + (more ? ', …' : '') : '–' },
      ],
      note: 'CD di sini setengah jarak antargaris: lebar garis sama dengan lebar celah. Tidak semua gabungan cahaya dan NA pernah dibuat.',
    };
  };

  const wet = (time: number): Readout => {
    const NM = LIGHTS.arf.nm;
    const inside = (Math.asin(Math.min(1, v.na / SILICA)) * 180) / Math.PI;
    const angle = (n: number) => (v.na < n ? (Math.asin(v.na / n) * 180) / Math.PI : null);
    const side = (centre: number, n: number, name: string) => {
      const color = n > 1 ? COLORS.water : '#64748b';
      const out = angle(n);
      view.box([centre, 34, 0], [100, 40, 46], COLORS.glass, { opacity: 0.35, bias: -40 });
      view.box([centre, -16, 0], [100, 60, 46], color, { opacity: n > 1 ? 0.35 : 0.12, bias: -50 });
      view.box([centre, -50, 0], [100, 8, 50], COLORS.wafer, { bias: -100 });
      view.line([[centre - 10, 40, 0], [centre - 10, -10, 0]], COLORS.idle, 1, { dash: '3 3', bias: 40 });
      const g = (inside * Math.PI) / 180;
      const enter: Vec3 = [centre - 10, 14, 0];
      const long = Math.min(38 / Math.cos(g), 36 / Math.max(0.05, Math.sin(g)));
      const from: Vec3 = [enter[0] - long * Math.sin(g), 14 + long * Math.cos(g), 0];
      const w = out === null ? g : (out * Math.PI) / 180;
      const reach = out === null ? long : Math.min(58 / Math.cos(w), 54 / Math.max(0.05, Math.sin(w)));
      const end: Vec3 = out === null ? [enter[0] + reach * Math.sin(g), 14 + reach * Math.cos(g), 0] : [enter[0] + reach * Math.sin(w), 14 - reach * Math.cos(w), 0];
      view.line([from, enter, end], out === null ? '#f87171' : COLORS.light, 2.6, { bias: 60 });
      // wave crests: one drawn wavelength in vacuum is 13 units, shorter by n
      const crests = (a: Vec3, b: Vec3, index: number, start: number) => {
        const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
        const step = 13 / index;
        const [ux, uy] = [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
        for (let s = fraction(start) * step; s < size; s += step) view.line([[a[0] + ux * s - uy * 6, a[1] + uy * s + ux * 6, 0], [a[0] + ux * s + uy * 6, a[1] + uy * s - ux * 6, 0]], '#ede9fe', 1.6, { bias: 70 });
      };
      const glassSize = Math.hypot(enter[0] - from[0], enter[1] - from[1]);
      crests(from, enter, SILICA, time);
      crests(enter, end, out === null ? SILICA : n, time - (glassSize * SILICA) / 13);
      view.label([centre, -30, 23], 'k-text', name);
      view.label([centre, 54, 0], 'k-muted', 'kaca lensa', { dy: -8 });
    };
    side(-54, 1, 'udara');
    side(54, WATER, 'air');
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 1.5, 90, 'NA', 'sudut keluar (°)');
    for (const [n, color] of [[1, COLORS.idle], [WATER, COLORS.water]] as const) {
      kit.path(Array.from({ length: 61 }, (_, i) => { const na = (n * i) / 60; return `${i ? 'L' : 'M'} ${X(na).toFixed(1)} ${Y((Math.asin(na / n) * 180) / Math.PI).toFixed(1)}`; }).join(' '), color, 2);
      const a = angle(n);
      if (a !== null) kit.circle(X(v.na), Y(a), 4, color, '#0f172a');
    }
    kit.line(X(v.na), GRAPH.y, X(v.na), Y(0), COLORS.idle, 1, '3 3');
    kit.text(330, 240, 'abu-abu: udara, biru: air', 'k-muted', 'middle');
    const [air, water] = [angle(1), angle(WATER) as number];
    top(`NA ${formatFixed(v.na, 2)}, cahaya 193 nm`, `terkecil ${nm(smallest(0.25, NM, v.na))} nm`, `di dalam kaca lensa cahaya miring ${formatFixed(inside, 1)}°`);
    status(air === null ? 'Di udara cahaya memantul balik, di air bisa keluar' : `Bisa di udara (${formatFixed(air, 1)}°) dan di air (${formatFixed(water, 1)}°)`, true, 'Diperbesar di tepi lensa. Garis-garis pendek: puncak gelombang.');
    return {
      formulaHtml: `NA = n sin θ: di air ${formatFixed(v.na, 2)} = ${formatFixed(WATER, 2)} × sin <b>${formatFixed(water, 1)}°</b>`,
      items: [
        { label: 'Sudut keluar di udara', value: air === null ? 'memantul' : formatFixed(air, 1), unit: air === null ? undefined : '°' },
        { label: 'Sudut keluar di air', value: formatFixed(water, 1), unit: '°' },
        { label: 'Panjang gelombang di dalam air', value: formatNumber(NM / WATER, 0), unit: 'nm' },
      ],
      note: `Garis terkecil dihitung dengan k₁ = 0,25${air === null ? ' dan hanya tercapai lewat air' : ''}. Pantulan sebagian di batas kaca tidak digambar.`,
    };
  };

  const focus = (time: number): Readout => {
    const light = LIGHTS[v.light];
    const possible = v.na < light.n;
    const depth = focusDepth(light.nm, v.na, light.n);
    const shift = played === null ? v.shift : 300 * Math.sin((2 * Math.PI * time) / END);
    const sharp = Math.abs(shift) <= depth / 2;
    const U = 50 / 300; // drawn units per nm
    const slope = possible ? Math.tan(Math.asin(v.na / light.n)) : 0;
    const waist = Math.min(62, (0.25 * light.nm * U) / v.na);
    const radius = (y: number) => Math.min(88, Math.hypot(waist, y * slope));
    const Y3 = (y: number) => y - 4;
    if (possible) {
      const reach = Math.min(60, Math.sqrt(88 * 88 - waist * waist) / slope); // stay inside the picture
      const levels = Array.from({ length: 25 }, (_, i) => reach * (1 - i / 12));
      for (const s of [-1, 1]) view.line(levels.map((y): Vec3 => [s * radius(y), Y3(y), 0]), COLORS.light, 1.8, { bias: 40 });
      for (const y of [1, 0.66, 0.33, 0, -0.33, -0.66, -1].map((k) => k * reach)) view.line(Array.from({ length: 25 }, (_, i): Vec3 => [radius(y) * Math.cos((i / 24) * 2 * Math.PI), Y3(y), radius(y) * 0.5 * Math.sin((i / 24) * 2 * Math.PI)]), COLORS.light, 0.9, { opacity: 0.45, bias: 30 });
      const h = Math.min(120, depth * U);
      view.box([0, Y3(0), 0], [196, h, 60], COLORS.good, { opacity: 0.16, bias: -60 });
      if (played !== null) for (const s of [-1, 1]) for (let i = 0; i < 4; i += 1) { const y = reach * (1 - 2 * fraction(time * 0.4 + i / 4)); view.ball([s * radius(y), Y3(y), 0], 2.2, COLORS.light, { bias: 80 }); }
    }
    const y = shift * U;
    view.box([0, Y3(y) - 2, 0], [196, 3, 76], COLORS.wafer, { opacity: 0.85, bias: 10 });
    if (possible) {
      const r = radius(y);
      view.face(Array.from({ length: 24 }, (_, i): Vec3 => [r * Math.cos((i / 24) * 2 * Math.PI), Y3(y), r * 0.5 * Math.sin((i / 24) * 2 * Math.PI)]), sharp ? COLORS.good : COLORS.warn, { opacity: 0.75, bias: 60 });
    }
    view.label([-98, Y3(y), 38], 'k-muted', 'wafer', { dx: 10, dy: 14 });
    view.paint(kit.layer);

    const yMax = niceMax(focusDepth(light.nm, 0.3, light.n));
    const { X, Y } = axes(kit, GRAPH, NA_MAX, yMax, 'NA lensa', 'kedalaman fokus (nm)');
    kit.path(Array.from({ length: 45 }, (_, i) => { const na = 0.3 + (i / 44) * (Math.min(light.n, NA_MAX) - 0.3); return `${i ? 'L' : 'M'} ${X(na).toFixed(1)} ${Y(focusDepth(light.nm, na, light.n)).toFixed(1)}`; }).join(' '), COLORS.good, 2);
    if (possible) kit.circle(X(v.na), Y(depth), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'NA besar: dangkal', 'k-muted', 'middle');
    top(`Wafer bergeser ${shift < -0.5 ? '−' : shift > 0.5 ? '+' : ''}${formatNumber(Math.abs(shift), 0)} nm`, possible ? `tajam sedalam ${nm(depth)} nm` : 'tidak ada fokus', `cahaya ${light.name}, NA ${formatFixed(v.na, 2)}`, COLORS.good);
    status(!possible ? `NA ${formatFixed(v.na, 2)} mustahil: di ${light.gap} NA selalu di bawah 1` : sharp ? 'Wafer masih di dalam daerah tajam' : 'Wafer di luar daerah tajam: gambar buram', possible && sharp, possible && depth * U > 120 ? 'Hijau: daerah tajam, lebih tebal daripada gambar ini.' : 'Hijau: daerah tajam. Tegak dan mendatar memakai skala yang sama.');
    return {
      formulaHtml: `DOF = k₂ n λ / NA² = 1 × ${formatNumber(light.n, 2)} × ${formatNumber(light.nm, 1)} / ${formatFixed(v.na, 2)}² = <b>${possible ? nm(depth) : '–'} nm</b>`,
      items: [
        { label: 'Kedalaman fokus', value: possible ? nm(depth) : '–', unit: 'nm' },
        { label: 'Boleh naik atau turun', value: possible ? `±${nm(depth / 2)}` : '–', unit: 'nm' },
        { label: 'Garis terkecil (k₁ = 0,25)', value: possible ? nm(smallest(0.25, light.nm, v.na)) : '–', unit: 'nm' },
      ],
      note: 'k₂ = 1 untuk tebal seluruhnya, dari syarat beda lintasan seperempat gelombang. Untuk NA besar rumus ini hanya taksiran.',
    };
  };

  const draw = (): Readout => {
    const time = played ?? 0;
    kit.clear();
    const readout = v.topic === 'orders' ? fan(time) : v.topic === 'water' ? wet(time) : focus(time);
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= END) played = 0;
      played = Math.min(END, played + dt);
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
