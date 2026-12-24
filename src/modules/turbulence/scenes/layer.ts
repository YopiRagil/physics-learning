// Lanjut level: air slowed by a flat plate, air leaving a golf ball, and vortices shed by a pole.
import { AIR, ballDrag, dragForce, GOLF, layer, PLATE_LIMIT, reynolds, separation, shedding, STROUHAL_RANGE, turningPoint, type Skin } from '../../../core/physics/turbulence';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, hash, niceMax, stage, wobble, wrap } from './view';

interface Values {
  mode: 'plate' | 'ball' | 'pole';
  wind: number; // m/s
  place: number; // cm from the front edge
  skin: Skin;
  pole: number; // mm
}

const LENGTH = 8;
const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const three = (x: number) => formatNumber(x, x >= 100 ? 0 : x >= 10 ? 1 : x >= 0.1 ? 2 : 3);
const big = (x: number) => (x >= 1e4 ? formatSci(x, 2) : formatNumber(x, 0));

/** Small forces are shown in millinewton so that they never read as zero. */
const newtons = (force: number) => (force < 0.01 ? { value: three(force * 1000), unit: 'mN' } : { value: three(force), unit: 'N' });

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 126, cy: 150, scale: 1, yaw: 0.28, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Udara di atas pelat, di sekitar bola golf, atau di belakang tiang, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.6, pitch: [0.08, 0.8] });
  let v: Values = { mode: 'plate', wind: 10, place: 50, skin: 'dimpled', pole: 20 };
  let played: number | null = null;
  const curve = (points: [number, number][]) => `M ${points.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')}`;

  const plate = (t: number): Readout => {
    const [left, long, up] = [-104, 208, 1.6]; // px of the front edge, px per metre, px per mm
    const X = (m: number) => left + long * m;
    const turn = turningPoint(v.wind);
    // drawn edge of the layer: the jump between the two formulas is spread over a short stretch
    const edge = (m: number) => {
      const thin = (5000 * m) / Math.sqrt(Math.max(1, reynolds(AIR, v.wind, m)));
      const thick = (370 * m) / Math.max(1, reynolds(AIR, v.wind, m)) ** 0.2;
      const mix = clamp((m - turn) / 0.08);
      return up * (thin * (1 - mix) + thick * mix);
    };
    view.box([0, -4, 0], [long, 8, 64], '#475569', { bias: -200 });
    const steps = Array.from({ length: 41 }, (_, i) => i / 40);
    view.face([[left, 0, 0], ...steps.map((m): Vec3 => [X(m), edge(m), 0]), [X(1), 0, 0]], COLORS.slow, { opacity: 0.22, stroke: 'none', bias: 10 });
    view.line(steps.map((m): Vec3 => [X(m), edge(m), 0]), COLORS.slow, 1.8, { bias: 20 });
    // streaks: slower deep in the layer
    for (let k = 0; k < 44; k += 1) {
      const y = 0.8 + 62 * hash(k) ** 1.6;
      const z = (hash(k + 70) - 0.5) * 50;
      // each marker moves with one speed, taken from where it enters the picture's middle
      const deep = clamp(y / Math.max(1, edge(0.6)));
      const pace = 26 + 70 * (turn < 0.6 ? deep ** (1 / 7) : deep * (2 - deep));
      const m = wrap(hash(k + 140) + (pace * t) / long);
      const inside = y < edge(m);
      const rough = inside && m > turn ? 5 : 0;
      const from: Vec3 = [X(m), Math.max(1, y + rough * wobble(X(m), t * 2, k)), z];
      view.line([[from[0] - 3 - pace * 0.08, from[1], z], from], inside ? COLORS.slow : COLORS.wind, 1.5, { opacity: 0.9, bias: 30 });
    }
    if (turn < 1) for (let k = 0; k < 7; k += 1) {
      const m = turn + 0.04 + wrap(hash(k + 11) + t * 0.22) * (0.96 - turn);
      if (m > 0.99) continue;
      const size = Math.min(8, edge(m) * 0.42);
      view.line(Array.from({ length: 12 }, (_, i): Vec3 => [X(m) + (size * i * Math.cos(i * 0.6 - t * 4)) / 11, edge(m) * 0.5 + (size * i * Math.sin(i * 0.6 - t * 4)) / 11, 4]), COLORS.churning, 1.2, { bias: 40 });
    }
    const here = layer(v.wind, v.place / 100);
    view.line([[X(v.place / 100), 0, 0], [X(v.place / 100), 74, 0]], COLORS.between, 1.2, { dash: '4 3', bias: 60 });
    view.label([X(v.place / 100), 74, 0], 'k-text', `${formatNumber(v.place, 0)} cm`, { dy: -5, fill: COLORS.between });
    view.label([left, -8, 32], 'k-text', 'tepi depan', { dy: 16, anchor: 'start' });
    view.paint(kit.layer);

    const top = niceMax(Math.max(layer(v.wind, 1).thickness, layer(v.wind, Math.min(1, turn * 0.999)).thickness) * 1000);
    const { X: GX, Y } = axes(kit, GRAPH, 100, top, 'jarak dari tepi (cm)', 'tebal lapisan (mm)');
    const part = (from: number, to: number) => curve(Array.from({ length: 41 }, (_, i) => from + ((to - from) * i) / 40).map((m) => [GX(m * 100), Y(layer(v.wind, m).thickness * 1000)]));
    kit.path(part(0, Math.min(1, turn * 0.9999)), COLORS.smooth, 2.2);
    if (turn < 1) kit.path(part(turn * 1.0001, 1), COLORS.churning, 2.2);
    kit.circle(GX(v.place), Y(here.thickness * 1000), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'hijau: tenang', 'k-muted', 'middle', COLORS.smooth);
    if (turn < 1) kit.text(326, 254, 'jingga: bergolak', 'k-muted', 'middle', COLORS.churning);
    kit.text(12, 18, `Tebal lapisan ${formatNumber(here.thickness * 1000, 1)} mm`, 'k-strong');
    kit.text(388, 18, here.churning ? 'bergolak' : 'tenang', 'k-strong', 'end', here.churning ? COLORS.churning : COLORS.smooth);
    kit.text(12, 34, `angin ${formatNumber(v.wind, 0)} m/s, ${formatNumber(v.place, 0)} cm dari tepi`, 'k-text');
    kit.text(200, 272, here.churning ? 'Di titik ini lapisannya sudah bergolak' : 'Di titik ini lapisannya masih tenang', 'k-strong', 'middle', here.churning ? COLORS.churning : COLORS.smooth);
    kit.text(200, 288, 'Tebal lapisan diperbesar hampir 8 kali. Golakannya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: here.churning ? `δ ≈ 0,37 x / Re<sub>x</sub><sup>1/5</sup> = <b>${formatNumber(here.thickness * 1000, 1)} mm</b>` : `δ ≈ 5,0 x / √Re<sub>x</sub> = <b>${formatNumber(here.thickness * 1000, 1)} mm</b>`,
      items: [
        { label: 'Bilangan Reynolds di titik itu', value: big(here.re) },
        { label: 'Mulai bergolak pada jarak', value: turn >= 10 ? formatNumber(turn, 1) : formatNumber(turn * 100, 0), unit: turn >= 10 ? 'm' : 'cm' },
      ],
      note: `Batas Re = ${formatNumber(PLATE_LIMIT, 0)} adalah contoh yang lazim. Batas sebenarnya bergantung pada kekasaran pelat dan golakan udara yang datang, dan perubahannya tidak mendadak.`,
    };
  };

  const ball = (t: number): Readout => {
    const R = 30;
    const cx = -30;
    const re = reynolds(AIR, v.wind, GOLF);
    const drag = ballDrag(re, v.skin);
    const angle = (separation(re, v.skin) * Math.PI) / 180;
    const leave = -R * Math.cos(angle);
    // distance from the axis of ideal flow that starts `b` from the axis: b² = q² (1 − R³/r³)
    const ideal = (b: number, x: number) => {
      let [low, high] = [Math.sqrt(Math.max(0, R * R - x * x)), b + R];
      for (let i = 0; i < 26; i += 1) {
        const q = (low + high) / 2;
        if (q * q * (1 - R ** 3 / Math.hypot(x, q) ** 3) < b * b) low = q;
        else high = q;
      }
      return high;
    };
    /** After the air has left the ball it keeps its direction for about one radius. */
    const stream = (b: number) => {
      const start = ideal(b, leave);
      const slope = (start - ideal(b, leave - 1)) / 1;
      return (x: number) => (x < leave ? ideal(b, x) : start + slope * R * (1 - Math.exp(-(x - leave) / R)));
    };
    const planes = [0, Math.PI, 0.9, Math.PI + 0.9];
    [6, 17, 30].forEach((b, n) => {
      const path = stream(b);
      const xs = Array.from({ length: 45 }, (_, i) => -72 + i * 4.8);
      for (const a of planes) {
        const at = (x: number): Vec3 => [cx + x, path(x) * Math.cos(a), path(x) * Math.sin(a)];
        view.line(xs.map(at), COLORS.wind, 1.1, { opacity: 0.55, bias: Math.sin(a) >= 0 ? 20 : -20 });
        for (let k = 0; k < 4; k += 1) view.ball(at(-72 + wrap(k / 4 + n * 0.13 + t * 0.3) * 211), 1.8, '#e0f2fe', { bias: 40 });
      }
    });
    const wake = stream(1);
    for (let k = 0; k < 60; k += 1) {
      const x = leave + 8 + wrap(hash(k) + t * 0.1) * (138 - leave - 8);
      const wide = wake(x) * 0.85 * Math.sqrt(hash(k + 60));
      const a = 2 * Math.PI * hash(k + 200) + 1.2 * wobble(k * 9, t * 2, k);
      const p: Vec3 = [cx + x + 4 * wobble(k * 17, t * 2, k + 3), wide * Math.cos(a), wide * Math.sin(a)];
      if (Math.hypot(p[0] - cx, p[1], p[2]) > R + 2) view.ball(p, 1.5, COLORS.churning, { opacity: 0.85, bias: 10 });
    }
    view.ball([cx, 0, 0], R, '#e2e8f0');
    if (v.skin === 'dimpled') for (let k = 0; k < 90; k += 1) {
      const y = 1 - (2 * (k + 0.5)) / 90;
      const a = k * 2.39996;
      const r = Math.sqrt(1 - y * y);
      const n: Vec3 = [r * Math.cos(a), y, r * Math.sin(a)];
      const toward = (-n[0] * Math.sin(camera.yaw) + n[2] * Math.cos(camera.yaw)) * Math.cos(camera.pitch) + n[1] * Math.sin(camera.pitch);
      if (toward > 0.2) view.ball([cx + n[0] * R, n[1] * R, n[2] * R], 2, '#94a3b8', { bias: 5, opacity: 0.8 });
    }
    for (const side of [1, -1]) view.ball([cx + leave, side * R * Math.sin(angle), 0], 3, COLORS.between, { bias: 60 });
    view.label([cx + leave, R * Math.sin(angle), 0], 'k-text', 'udara lepas', { dy: -26, fill: COLORS.between });
    view.label([cx + 95, -44, 0], 'k-text', 'daerah golakan', { dy: 12, fill: COLORS.churning });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 2, 0.6, 'bilangan Reynolds (10⁵)', 'koefisien hambat');
    for (const [skin, color] of [['smooth', '#94a3b8'], ['dimpled', COLORS.smooth]] as const) kit.path(curve(Array.from({ length: 61 }, (_, i) => i / 30).map((n) => [X(n), Y(ballDrag(n * 1e5, skin)) + (skin === 'smooth' ? -1 : 1)])), color, 2);
    kit.circle(X(re / 1e5), Y(drag), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'abu-abu: bola halus', 'k-muted', 'middle');
    kit.text(326, 254, 'hijau: bola berlekuk', 'k-muted', 'middle', COLORS.smooth);
    const force = dragForce(drag, v.wind);
    const late = separation(re, v.skin) > 90;
    kit.text(12, 18, `Bola golf ${v.skin === 'smooth' ? 'halus' : 'berlekuk'}, ${formatNumber(v.wind, 0)} m/s`, 'k-strong');
    kit.text(388, 18, `hambatan ${newtons(force).value} ${newtons(force).unit}`, 'k-strong', 'end', late ? COLORS.smooth : COLORS.churning);
    kit.text(12, 34, `udara lepas sekitar ${formatNumber(separation(re, v.skin), 0)}° dari depan`, 'k-text');
    kit.text(200, 272, late ? 'Udara lepas lebih ke belakang: hambatan mengecil' : v.skin === 'dimpled' ? 'Terlalu lambat: lekukannya belum menolong' : 'Udara lepas lebih awal: daerah golakan lebar', 'k-strong', 'middle', late ? COLORS.smooth : COLORS.churning);
    kit.text(200, 288, 'Garis arus disederhanakan. Titik jingga hanya gambaran golakan.', 'k-muted', 'middle');
    return {
      formulaHtml: `F = ½ ρ v² C<sub>d</sub> A = <b>${newtons(force).value} ${newtons(force).unit}</b>`,
      items: [
        { label: 'Bilangan Reynolds', value: big(re) },
        { label: 'Koefisien hambat', value: formatNumber(drag, 2) },
        { label: 'Hambatan bola halus', ...newtons(dragForce(ballDrag(re, 'smooth'), v.wind)) },
      ],
      note: 'Kurva koefisien hambat adalah contoh yang disederhanakan. Nilai sebenarnya bergantung pada bentuk dan dalamnya lekukan. Putaran bola tidak dihitung.',
    };
  };

  const pole = (t: number): Readout => {
    const d = v.pole / 1000;
    const re = reynolds(AIR, v.wind, d);
    const valid = re >= STROUHAL_RANGE[0] && Math.round(re) <= STROUHAL_RANGE[1];
    const f = shedding(v.wind, d);
    const cx = -72;
    const r = 11;
    view.cylinder([cx, -46, 0], r, 92, '#94a3b8');
    const period = 2; // s in the picture for one pair
    const gap = 46; // px between two of a pair
    // alternate vortices drift away; each belongs to one side
    const newest = Math.floor((t + 40) / (period / 2));
    for (let k = newest; k > newest - 6; k -= 1) {
      const age = t + 40 - (k * period) / 2;
      const x = cx + 14 + (gap * age) / (period / 2) * 0.72;
      if (x > 108) continue;
      const side = k % 2 ? 1 : -1;
      const size = 5 + 9 * clamp(age / 1.5);
      const spin = t * 5 * side;
      for (const y of [-26, 26]) view.line(Array.from({ length: 22 }, (_, i): Vec3 => { const q = (size * i) / 21; return [x + q * Math.cos(-side * i * 0.55 + spin), y, side * 13 + q * Math.sin(-side * i * 0.55 + spin)]; }), side > 0 ? COLORS.slow : COLORS.wind, 1.8, { bias: 20 });
      view.line([[x, -26, side * 13], [x, 26, side * 13]], side > 0 ? COLORS.slow : COLORS.wind, 1, { opacity: 0.5, dash: '3 3' });
    }
    for (const z of [-34, 34]) for (let k = 0; k < 5; k += 1) {
      const x = -104 + wrap(k / 5 + t * 0.3) * 200;
      view.line([[x, 0, z], [x + 9, 0, z]], '#e0f2fe', 1.4, { opacity: 0.7 });
    }
    // the side force swings once per pair
    const push = Math.cos((2 * Math.PI * (t + 40)) / period);
    if (Math.abs(push) > 0.25) view.arrow([cx, 52, 0], [cx, 52, 30 * push], COLORS.between, 3, { bias: 100 });
    view.label([cx, 52, 0], 'k-text', 'dorongan ke samping', { dy: -16, fill: COLORS.between });
    view.paint(kit.layer);

    const top = niceMax(shedding(70, d));
    const { X, Y } = axes(kit, GRAPH, 70, top, 'angin (m/s)', 'pusaran per detik (Hz)');
    const [from, to] = STROUHAL_RANGE.map((n) => Math.min(70, (n * AIR.viscosity) / (AIR.density * d)));
    kit.path(curve([[X(from), Y(shedding(from, d))], [X(to), Y(shedding(to, d))]]), COLORS.wind, 2.2);
    if (valid) kit.circle(X(v.wind), Y(f), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, valid ? 'garis: f = 0,2 v / d' : 'di luar garis: tidak dihitung', 'k-muted', 'middle', COLORS.wind);
    kit.text(12, 18, `Tiang ${formatNumber(v.pole, 0)} mm, angin ${formatNumber(v.wind, 0)} m/s`, 'k-strong');
    kit.text(388, 18, valid ? `${three(f)} Hz` : 'di luar rumus', 'k-strong', 'end', valid ? COLORS.wind : COLORS.churning);
    kit.text(12, 34, `Re = ${big(re)}`, 'k-text');
    kit.text(200, 272, !valid ? 'Re di atas 10⁵: angka 0,2 tidak bisa dipakai' : f >= 20 && f <= 20000 ? 'Pusaran bergantian, bisa terdengar sebagai dengung' : 'Pusaran bergantian, terlalu lambat untuk didengar', 'k-strong', 'middle', valid ? COLORS.smooth : COLORS.churning);
    kit.text(200, 288, 'Pusaran hanya gambaran dan waktunya diperlambat.', 'k-muted', 'middle');
    return {
      formulaHtml: valid ? `f = St v / d = 0,2 × ${formatNumber(v.wind, 0)} / ${formatNumber(d, 3)} = <b>${three(f)} Hz</b>` : 'f = St v / d hanya untuk Re antara 200 dan 10⁵',
      items: [
        { label: 'Bilangan Reynolds', value: big(re) },
        { label: 'Waktu satu pasang pusaran', value: valid ? three(1000 / f) : 'tidak dihitung', unit: valid ? 'ms' : '' },
      ],
      note: 'Bilangan Strouhal dibulatkan menjadi 0,2 untuk tiang bundar yang halus dan diam. Tebal tiang di gambar selalu sama.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const t = played ?? LENGTH;
    return { ...{ plate, ball, pole }[v.mode](t), done: played !== null && played >= LENGTH };
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= LENGTH) played = 0;
      played = Math.min(LENGTH, played + dt);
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
