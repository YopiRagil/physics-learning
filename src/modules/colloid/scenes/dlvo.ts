// Lanjut level: attraction against electric repulsion between two particles, clumping in time, and a river meeting the sea.
import { criticalSalt, debye, energy, fastHalfTime, hill, stability, type Pair } from '../../../core/physics/colloid';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, digits, duration, frame, GRAPH, hash, niceMax, runner, span, stage, tremble } from './view';

interface Values { topic: 'energy' | 'clump' | 'river'; salt: number; volts: number; radius: number }

const FILM = 10;
const KICK = 5; // kT, example of a strong thermal push
const COUNT = 48;

interface Merge { a: number; b: number }
/** Example clumping: each step joins the two nearest clumps, sliding both together until two of their particles touch. */
const STORY = (() => {
  const touch = 11;
  let spots: Vec3[] = [];
  for (let i = 0; spots.length < COUNT; i += 1) {
    const p: Vec3 = [-92 + 184 * hash(i + 1), 8 + 124 * hash(i + 501), -36 + 72 * hash(i + 901)];
    if (spots.every((q) => Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) > 15)) spots = [...spots, p];
  }
  const frames = [spots];
  const groups = [spots.map((_, i) => i)];
  const sub = (p: Vec3, q: Vec3): Vec3 => [p[0] - q[0], p[1] - q[1], p[2] - q[2]];
  while (new Set(groups[groups.length - 1]).size > 3) {
    const now = frames[frames.length - 1];
    const id = groups[groups.length - 1];
    let best: Merge & { gap: number } = { a: 0, b: 0, gap: Infinity };
    for (let i = 0; i < COUNT; i += 1) for (let j = 0; j < i; j += 1) if (id[i] !== id[j]) {
      const gap = Math.hypot(...sub(now[i], now[j]));
      if (gap < best.gap) best = { a: i, b: j, gap };
    }
    const way = sub(now[best.b], now[best.a]);
    const [ga, gb] = [id[best.a], id[best.b]];
    const na = id.filter((g) => g === ga).length;
    const nb = id.filter((g) => g === gb).length;
    const slide = 1 - touch / best.gap;
    frames.push(now.map((p, i): Vec3 => {
      const share = id[i] === ga ? (slide * nb) / (na + nb) : id[i] === gb ? (-slide * na) / (na + nb) : 0;
      return [p[0] + way[0] * share, p[1] + way[1] * share, p[2] + way[2] * share];
    }));
    groups.push(id.map((g) => (g === gb ? ga : g)));
  }
  return { frames, groups };
})();

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 206, scale: 1, yaw: 0.25, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Dua partikel koloid dengan awan ion yang saling mendekat, partikel yang menggumpal, atau lumpur sungai yang bertemu air laut', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.6, pitch: [0.08, 0.55] });

  /** Gap in nm while the pair approaches: from far away to the turning point, or into contact. */
  const approach = (p: Pair, t: number): { gap: number; stuck: boolean } => {
    const top = hill(p);
    const far = 10;
    const bounce = top !== null && top.height > KICK;
    let turn = 0.3;
    if (bounce && top) { // outermost gap where the energy reaches the push
      turn = top.gap * 1e9;
      for (let h = far; h > turn; h -= 0.02) if (energy(p, h * 1e-9).total >= KICK) { turn = h; break; }
    }
    if (!bounce) return { gap: Math.max(0.3, far - (far - 0.3) * clamp(t / 3) ** 1.5), stuck: t >= 3 };
    const phase = Math.abs(((t / 3 + 1) % 2) - 1); // 0 far, 1 at the turning point
    return { gap: far - (far - turn) * Math.sin((phase * Math.PI) / 2), stuck: false };
  };

  const drawEnergy = (v: Values, p: Pair, t: number): Readout => {
    const top = hill(p);
    const cloud = debye(p.molar) * 1e9;
    const { gap, stuck } = approach(p, t);
    const e = energy(p, gap * 1e-9);
    const NM = 7; // px per nm for the gap and the cloud
    const R = 30;
    const y = 66;
    const half = R + (gap * NM) / 2;
    view.box([0, -6, 0], [224, 6, 84], '#1e293b', { bias: -900 });
    for (const side of [-1, 1]) {
      const c: Vec3 = [side * half, y, 0];
      view.ball(c, R + Math.min(26, cloud * NM), COLORS.push, { opacity: 0.16, bias: -100 });
      view.ball(c, R, '#94a3b8', { bias: 20 });
      for (let i = 0; i < 9; i += 1) { // negative surface
        const a = (2 * Math.PI * i) / 9;
        const q: Vec3 = [c[0] + 0.72 * R * Math.cos(a), y + 0.72 * R * Math.sin(a), 0];
        const s = view.at(q);
        view.line([[q[0] - 2.4, q[1], 0], [q[0] + 2.4, q[1], 0]], '#0f172a', 1.8, { bias: 60 + s.depth * 0 });
      }
      const ions = Math.round(10 + 22 * Math.sqrt(p.molar));
      for (let i = 0; i < ions; i += 1) {
        const seed = i + (side > 0 ? 60 : 0);
        const a = 2 * Math.PI * hash(seed) + 0.25 * tremble(seed, t);
        const r = R + 3 + Math.min(40, -cloud * NM * Math.log(1 - 0.95 * hash(seed + 20))) + 1.5 * tremble(seed + 9, t);
        const z = 24 * (hash(seed + 40) - 0.5);
        view.ball([c[0] + r * Math.cos(a), y + r * Math.sin(a), z], 2.2, '#fb923c', { bias: 30 });
      }
    }
    const strong = Math.abs(e.total) > 0.5;
    if (strong && !stuck) for (const side of [-1, 1]) {
      const out = e.total > 0 ? 1 : -1;
      const x = side * (half + 6);
      view.arrow([x - out * side * 11, y + R + 12, 0], [x + out * side * 11, y + R + 12, 0], out > 0 ? COLORS.push : COLORS.pull, 4, { bias: 200 });
    }
    view.label([0, 0, 0], 'k-text', stuck ? 'menempel' : `celah ${formatNumber(gap, 1)} nm`, { dy: 22 });
    view.paint(kit.layer);

    const peak = top ? niceMax(Math.max(10, 1.15 * top.height)) : 20;
    const dip = Math.min(...span(top ? top.gap * 1e9 : 1, 10, 100).map((h) => energy(p, h * 1e-9).total));
    const low = dip < -0.45 * peak ? -peak : -peak / 2;
    const { X, Y } = frame(kit, [0, 10], [low, peak], [[5, '5'], [10, '10']], [[low, digits(low)], [0, '0'], [peak, digits(peak)]], 'celah h (nm)', 'energi (kT)');
    kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), 'var(--c-stage-muted)', 0.8, '3 3');
    const lineOf = (pick: 'push' | 'pull' | 'total', color: string, width: number) => {
      const points = span(0.05, 10, 400).map((h): [number, number] => [h, energy(p, h * 1e-9)[pick]]).filter(([, w]) => w >= low && w <= peak);
      if (points.length > 1) kit.path(curve(points.map(([h, w]) => [X(h), Y(w)])), color, width);
    };
    lineOf('push', COLORS.push, 1.3);
    lineOf('pull', COLORS.pull, 1.3);
    lineOf('total', '#ffffff', 2.2);
    if (!stuck && e.total >= low && e.total <= peak) kit.circle(X(gap), Y(e.total), 4, '#fde047', '#0f172a');
    kit.text(GRAPH.x + 48, 240, 'biru: tolak, pink: tarik', 'k-muted', 'middle');
    kit.text(GRAPH.x + 48, 254, 'putih: jumlahnya', 'k-muted', 'middle', '#ffffff');
    const height = top ? digits(Number(top.height.toPrecision(3))) : '';
    kit.text(12, 18, top ? `Bukit energi ${height} kT` : 'Tidak ada bukit di atas nol', 'k-strong', 'start', top && top.height > 20 ? COLORS.good : top ? '#fde047' : COLORS.bad);
    kit.text(388, 18, `awan ion ${formatNumber(cloud, 2)} nm`, 'k-strong', 'end', '#fb923c');
    kit.text(12, 34, `garam ${v.salt} mM, permukaan −${v.volts} mV, jari-jari ${v.radius} nm`, 'k-text');
    const [text, tone] = !top ? ['Tanpa bukit di atas nol: pertemuan langsung menempel', COLORS.bad] : top.height > 20 ? ['Bukit tinggi: partikel terpental dan tetap terpisah', COLORS.good] : top.height > KICK ? ['Bukit rendah: sering terpental, sesekali lolos', '#fde047'] : ['Bukit sangat rendah: mudah dilewati lalu menempel', COLORS.warn];
    kit.text(200, 272, text, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Celah dan awan ion diperbesar terhadap partikel. Dorongan contoh 5 kT.', 'k-muted', 'middle');
    return {
      formulaHtml: `V(h) = tolak e<sup>−κh</sup> − A a/(12 h); di celah ${formatNumber(gap, 1)} nm: ${digits(e.push)} − ${digits(-e.pull)} = <b>${digits(e.total)} kT</b>`,
      items: [
        { label: 'Tinggi bukit', value: top ? height : 'tidak ada', unit: top ? 'kT' : undefined },
        { label: 'Panjang Debye 1/κ', value: formatNumber(cloud, 2), unit: 'nm' },
        { label: 'Garam yang menghapus bukit', value: digits(criticalSalt(p.volts) * 1000), unit: 'mM' },
      ],
      note: 'Konstanta Hamaker 1,3 × 10⁻²⁰ J (contoh: polistirena di air). Pada celah di bawah 1 nm model ini hanya perkiraan kasar.',
    };
  };

  const drawClump = (v: Values, p: Pair, t: number): Readout => {
    const slow = stability(p); // log10 W
    const fast = fastHalfTime(p.radius);
    const tau = fast * 10 ** Math.min(slow, 200);
    const now = clamp(t, 0, FILM) * fast; // one second on screen is one fast half-time
    const left = 1 / (1 + now / tau);
    const pieces = clamp(COUNT * left, 48 - STORY.frames.length + 1, 48);
    const at = COUNT - pieces;
    const i = Math.min(STORY.frames.length - 2, Math.floor(at));
    const u = clamp(at - i);
    const id = STORY.groups[i];
    const TINT = ['#7dd3fc', '#c4b5fd', '#f9a8d4', '#fde047', '#86efac', '#fdba74'];
    view.box([0, -4, 0], [206, 6, 92], '#1e293b', { bias: -900 });
    const [w, h, z] = [100, 142, 44];
    for (const sx of [-w, w]) for (const sz of [-z, z]) view.line([[sx, 0, sz], [sx, h, sz]], COLORS.glass, 1, { opacity: 0.6, bias: sz > 0 ? 200 : -200 });
    for (const sz of [-z, z]) view.line([[-w, h, sz], [w, h, sz]], COLORS.glass, 1, { opacity: 0.6, bias: sz > 0 ? 200 : -200 });
    for (const sx of [-w, w]) view.line([[sx, h, -z], [sx, h, z]], COLORS.glass, 1, { opacity: 0.6 });
    for (let k = 0; k < COUNT; k += 1) {
      const [a, b] = [STORY.frames[i][k], STORY.frames[i + 1][k]];
      const g = id[k];
      const mates = id.filter((q) => q === g).length;
      const sway = 5 / Math.cbrt(mates);
      const grow = Math.min(1, t); // trembling fades in, so the start is still
      view.ball([a[0] + (b[0] - a[0]) * u + grow * sway * tremble(g, t), a[1] + (b[1] - a[1]) * u + grow * sway * tremble(g + 70, t), a[2] + (b[2] - a[2]) * u], 5.5, mates > 1 ? TINT[g % TINT.length] : '#cbd5e1');
    }
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [0, FILM], [0, 100], [[5, digits(5 * fast)], [10, digits(10 * fast)]], [[50, '50'], [100, '100']], 'waktu (detik)', 'jumlah gumpalan (%)');
    kit.path(curve(span(0, FILM).map((s) => [X(s), Y(100 / (1 + s))])), COLORS.bad, 1.3);
    kit.path(curve(span(0, FILM).map((s) => [X(s), Y(100 / (1 + (s * fast) / tau))])), '#ffffff', 2.2);
    kit.circle(X(clamp(t, 0, FILM)), Y(100 * left), 4, '#fde047', '#0f172a');
    kit.text(GRAPH.x + 48, 240, 'putih: campuran ini', 'k-muted', 'middle', '#ffffff');
    kit.text(GRAPH.x + 48, 254, 'merah: tanpa bukit', 'k-muted', 'middle', COLORS.bad);
    const wText = slow < 3 ? digits(10 ** slow) : power(slow);
    kit.text(12, 18, `Tinggal separuh: ${duration(tau)}`, 'k-strong');
    kit.text(388, 18, `W = ${wText}`, 'k-strong', 'end', slow < 1 ? COLORS.bad : COLORS.good);
    kit.text(12, 34, `garam ${v.salt} mM, permukaan −${v.volts} mV, jari-jari ${v.radius} nm`, 'k-text');
    const [text, tone] = slow < 0.05 ? ['Hampir setiap pertemuan menempel: cepat menggumpal', COLORS.bad] : tau < 300 * fast ? ['Sebagian pertemuan menempel: menggumpal pelan', COLORS.warn] : tau < 86400 * 30 ? ['Tampak tenang di sini, tetapi lama-lama menggumpal', '#fde047'] : ['Stabil: lebih dari sebulan pun belum tinggal separuh', COLORS.good];
    kit.text(200, 272, text, 'k-strong', 'middle', tone);
    kit.text(200, 288, `1 detik di layar = ${duration(fast)}. Urutan penggabungan hanya contoh.`, 'k-muted', 'middle');
    return {
      formulaHtml: `t<sub>½</sub> = W × 3η/(4 kT n) = ${wText} × ${duration(fast)} = <b>${duration(tau)}</b>`,
      items: [
        { label: 'Pertemuan untuk satu kali menempel, W', value: wText },
        { label: 'Waktu paruh tanpa bukit', value: duration(fast) },
        { label: 'Gumpalan yang tersisa sekarang', value: formatNumber(100 * left, 1), unit: '%' },
      ],
      note: 'Partikel mengisi 0,01% volume (contoh). Aliran air di celah sempit dan pengendapan gumpalan tidak dihitung.',
      done: t >= FILM,
    };
  };

  const drawRiver = (v: Values, p: Pair, t: number): Readout => {
    const SEA = 600; // mM
    const critical = criticalSalt(p.volts) * 1000;
    const place = critical / SEA; // share of the way to the sea where the hill is gone
    const inside = place <= 1;
    const [x0, x1] = [-108, 112];
    const X3 = (u: number) => x0 + (x1 - x0) * u;
    const floor = (u: number) => 58 - 46 * u; // the bed slopes down to the sea
    const top = 82;
    const cells = 16;
    for (let i = 0; i < cells; i += 1) {
      const [a, b] = [i / cells, (i + 1) / cells];
      view.face([[X3(a), 0, 38], [X3(b), 0, 38], [X3(b), floor(b), 38], [X3(a), floor(a), 38]], '#57534e', { bias: 100 });
      view.face([[X3(a), floor(a), -38], [X3(b), floor(b), -38], [X3(b), floor(b), 38], [X3(a), floor(a), 38]], '#78716c', { bias: -400 });
      const mix = (c: number, d: number) => Math.round(c + (d - c) * a).toString(16).padStart(2, '0');
      const tint = `#${mix(150, 14)}${mix(140, 100)}${mix(110, 200)}`;
      view.face([[X3(a), top, -38], [X3(b), top, -38], [X3(b), top, 38], [X3(a), top, 38]], tint, { opacity: 0.45, bias: -100 });
      view.face([[X3(a), floor(a), 38], [X3(b), floor(b), 38], [X3(b), top, 38], [X3(a), top, 38]], tint, { opacity: 0.28, bias: 150 });
    }
    const pace = 0.12; // share of the way per second on screen
    const grown = inside ? clamp((t - (place + 0.1) / pace + 4) / 12) : 0;
    if (grown > 0.02) {
      const heap = span(0, 1, 10).map((s): [number, number] => { const u = clamp(place + 0.02 + 0.3 * s, 0, 1); return [X3(u), floor(u) + 24 * grown * Math.sin(Math.PI * s)]; });
      for (let i = 0; i < 10; i += 1) {
        const [a, b] = [heap[i], heap[i + 1]];
        if (b[0] - a[0] < 0.5) continue;
        view.face([[a[0], a[1], -36], [b[0], b[1], -36], [b[0], b[1], 36], [a[0], a[1], 36]], '#b45309', { bias: -300 });
        const base = (x: number) => floor((x - x0) / (x1 - x0));
        view.face([[a[0], base(a[0]), 37], [b[0], base(b[0]), 37], [b[0], b[1], 37], [a[0], a[1], 37]], '#92400e', { bias: 90 });
      }
    }
    for (let i = 0; i < 54; i += 1) {
      const lane = hash(i + 300);
      const u = (hash(i) + pace * t) % 1;
      const past = inside ? clamp((u - place) / 0.18) : 0;
      const y0 = floor(u) + 5 + (top - 9 - floor(u)) * lane;
      const y = y0 + (floor(u) + 3 - y0) * past ** 1.6;
      const z = -32 + 64 * hash(i + 600);
      if (past >= 1) continue; // now part of the bed
      const c: Vec3 = [X3(u), y + tremble(i, t), z];
      view.ball(c, 2, '#fdba74', { bias: 120 });
      if (past > 0) for (const [dx, dy] of [[3, 1], [-2, 3], [1, -3]]) view.ball([c[0] + dx, c[1] + dy, c[2]], 2, '#fdba74', { bias: 120 });
    }
    view.label([x0, top, 0], 'k-text', 'sungai', { dx: 24, dy: -34 });
    view.label([x1, top, 0], 'k-text', 'laut', { dx: -16, dy: -34, fill: COLORS.push });
    if (inside) {
      view.line([[X3(place), floor(place), 38], [X3(place), top, 38], [X3(place), top, -38]], '#fde047', 1.6, { dash: '4 3', bias: 300 });
    }
    view.paint(kit.layer);

    const heights = span(5, SEA, 120).map((c): [number, number] => [c, hill({ ...p, molar: c / 1000 })?.height ?? 0]);
    const peak = niceMax(Math.max(10, heights[0][1]));
    const { X, Y } = frame(kit, [0, SEA], [0, peak], [[300, '300'], [600, '600']], [[peak / 2, digits(peak / 2)], [peak, digits(peak)]], 'garam (mM)', 'bukit energi (kT)');
    kit.path(curve(heights.filter(([, e]) => e <= peak).map(([c, e]) => [X(c), Y(e)])), '#ffffff', 2);
    if (inside) kit.circle(X(critical), Y(0), 4, '#fde047', '#0f172a');
    const c = digits(critical);
    kit.text(GRAPH.x + 48, 240, inside ? 'kuning: bukit habis' : 'bukit tidak habis', 'k-muted', 'middle', '#fde047');
    kit.text(12, 18, inside ? `Menggumpal mulai ${c} mM` : 'Tidak sampai menggumpal cepat', 'k-strong', 'start', inside ? '#fde047' : COLORS.good);
    kit.text(388, 18, 'laut 600 mM', 'k-strong', 'end', COLORS.push);
    kit.text(12, 34, `permukaan −${v.volts} mV, jari-jari ${v.radius} nm`, 'k-text');
    kit.text(200, 272, inside ? 'Garam menghapus bukit: lumpur menggumpal lalu turun' : `Bukit baru habis di ${c} mM, lebih asin daripada laut`, 'k-strong', 'middle', inside ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Bentuk muara, laju air, dan endapan hanya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `bukit habis saat κ = 12 Z/(e A), jadi garam kritis = <b>${c} mM</b>`,
      items: [
        { label: 'Garam kritis', value: c, unit: 'mM' },
        { label: 'Bukit di air sungai (5 mM)', value: digits(Number(heights[0][1].toPrecision(3))), unit: 'kT' },
      ],
      note: 'Air laut dianggap larutan garam dapur 600 mM. Ion kalsium dan magnesium di laut sungguhan membuat lumpur lebih mudah menggumpal.',
    };
  };

  const sup = (n: number) => String(n).split('').map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('');

  /** 10^x as "4,6 × 10³". */
  const power = (x: number) => {
    let whole = Math.floor(x);
    let front = Math.round(10 ** (x - whole) * 10) / 10;
    if (front >= 10) [whole, front] = [whole + 1, 1];
    return `${formatNumber(front, 1)} × 10${sup(whole)}`;
  };

  const draw = (v: Values, t: number): Readout => {
    kit.clear();
    const p: Pair = { radius: v.radius * 1e-9, volts: v.volts / 1000, molar: v.salt / 1000 };
    return v.topic === 'energy' ? drawEnergy(v, p, t) : v.topic === 'clump' ? drawClump(v, p, t) : drawRiver(v, p, t);
  };

  const run = runner<Values>({ topic: 'energy', salt: 10, volts: 30, radius: 100 }, (v) => (v.topic === 'energy' ? 2.2 : v.topic === 'clump' ? 3 : 8), draw, orbit.reset, kit.destroy);
  return run.scene;
}
