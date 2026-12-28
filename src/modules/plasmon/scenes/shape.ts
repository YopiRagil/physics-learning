// Lanjut level: a gold rod with two resonances, the field in the gap of a pair of spheres, and the warmth around a lit sphere.
import { field, fieldAt, KAPPA, LASER, longAxis, MEDIA, PAIR, peak, period, rod, settle, sphere, sway, warming, warmShare, WIDTH } from '../../../core/physics/plasmon';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, dashed, ellipsoid, fraction, GRAPH, hash, mix, niceMax, stage, textColor, texts, waveAxes, waveColor } from './view';

interface Values {
  topic: 'rod' | 'gap' | 'heat';
  aspect: number;
  angle: number; // deg between light field and long axis
  gap: number; // nm
  diameter: number; // nm
  power: number; // mW per square micrometre
}

const END = 8; // s
const SLOW = 1e15;
const RAD = Math.PI / 180;
const WATER = MEDIA.water.n;
const SPAN = 100; // settling times shown

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.3, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Batang emas yang muatannya berayun, celah di antara dua bola emas, atau air yang menghangat di sekitar bola emas', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.4, pitch: [0.1, 0.9] });
  let v: Values = { topic: 'rod', aspect: 3, angle: 0, gap: 10, diameter: 40, power: 0.5 };
  let played: number | null = null;

  const rods = (time: number): Readout => {
    const L = longAxis(v.aspect);
    const ball = v.aspect < 1.05;
    const long = peak((nm) => rod(nm, v.aspect, 0), 480, 1000);
    const short = peak((nm) => rod(nm, v.aspect, 90), 480, 600);
    const nm = ball ? short : peak((w) => rod(w, v.aspect, v.angle), 480, 1000);
    const across = Math.abs(nm - long) > Math.abs(nm - short);
    const phase = (2 * Math.PI * time) / (period(nm) * SLOW);
    const [x, y] = [sway('gold', nm, WATER, L), sway('gold', nm, WATER, (1 - L) / 2)];
    const px = x.strength * Math.cos(v.angle * RAD) * Math.cos(phase - x.lag * RAD);
    const py = y.strength * Math.sin(v.angle * RAD) * Math.cos(phase - y.lag * RAD);
    const full = Math.hypot(x.strength * Math.cos(v.angle * RAD), y.strength * Math.sin(v.angle * RAD));
    const wide = 17;
    ellipsoid(view, [0, 0, 0], wide * v.aspect, wide, (nx, ny) => { const q = (px * nx + py * ny) / full; return q >= 0 ? mix(COLORS.gold, '#ef4444', q * 1.3) : mix(COLORS.gold, '#3b82f6', -q * 1.3); });
    const light = Math.cos(phase);
    const [cx, cy] = [Math.cos(v.angle * RAD), Math.sin(v.angle * RAD)];
    const base: Vec3 = [-52, 52, 0];
    view.line([[base[0] - 26 * cx, base[1] - 26 * cy, 0], [base[0] + 26 * cx, base[1] + 26 * cy, 0]], '#64748b', 1, { bias: 50, dash: '3 3' });
    if (Math.abs(light) > 0.08) view.arrow(base, [base[0] + 26 * cx * light, base[1] + 26 * cy * light, 0], textColor(nm), 3, { bias: 60 });
    view.label([-10, 52, 0], 'k-muted', 'medan cahaya', { dx: 2, dy: 4, anchor: 'start' });
    view.label([0, -wide, 0], 'k-text', `${formatNumber(WIDTH * v.aspect, 0)} × ${WIDTH} nm`, { dy: 24 });
    view.paint(kit.layer);

    const nm2 = (w: number) => rod(w, v.aspect, v.angle) * 1e18;
    const yMax = niceMax(nm2(nm));
    const { X, Y, curve } = waveAxes(kit, 400, 1000, yMax, [[0, '0'], [yMax / 2, formatNumber(yMax / 2, 0)], [yMax, formatNumber(yMax, 0)]], 'penampang (nm²)', [400, 700, 1000]);
    kit.path(curve(nm2), COLORS.gold, 2.2);
    kit.circle(X(nm), Y(nm2(nm)), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'merah tua: tak terlihat', 'k-muted', 'middle');

    const status = ball ? 'Bola: semua arah sama, hanya ada satu puncak' : across ? v.angle === 90 ? 'Ayunan melintang saja: puncaknya tetap di sekitar hijau' : 'Ayunan melintang lebih menonjol: puncaknya di sekitar hijau' : long > 700 ? 'Ayunan memanjang beresonansi di inframerah dekat' : 'Puncak ayunan memanjang bergeser ke arah merah';
    texts(kit, ball ? 'Bola emas 20 nm' : `Batang emas, lonjong ${formatNumber(v.aspect, 1)}`, `puncak ${nm} nm`, `medan cahaya ${v.angle}° dari sumbu panjang`, status, 'Diperlambat 10¹⁵ kali. Merah: muatan positif. Biru: negatif.', true, textColor(nm));
    return {
      formulaHtml: `α = V (ε − ε<sub>m</sub>) / [ε<sub>m</sub> + L (ε − ε<sub>m</sub>)], &nbsp; L panjang = <b>${formatFixed(L, 3)}</b>`,
      items: [
        { label: 'Puncak ayunan memanjang', value: long, unit: 'nm' },
        { label: 'Puncak ayunan melintang', value: short, unit: 'nm' },
        { label: 'L memanjang / melintang', value: `${formatFixed(L, 3)} / ${formatFixed((1 - L) / 2, 3)}` },
      ],
      note: 'Batang dianggap elips putar kecil di air (teori Gans). Batang sungguhan berujung tumpul, jadi puncaknya bisa bergeser puluhan nm.',
    };
  };

  const [CELLS, ROWS] = [26, 13];
  const map = (value: (x: number, y: number) => number | null, unit: number, color: (value: number) => string) => {
    const [w, h] = [208 / CELLS, 104 / ROWS];
    for (let i = 0; i < CELLS; i += 1) for (let j = 0; j < ROWS; j += 1) {
      const [x, y] = [-104 + (i + 0.5) * w, -52 + (j + 0.5) * h];
      const level = value(x / unit, y / unit);
      if (level === null) continue;
      view.face([[x - w / 2, y - h / 2, 0], [x + w / 2, y - h / 2, 0], [x + w / 2, y + h / 2, 0], [x - w / 2, y + h / 2, 0]], color(level), { bias: -100 });
    }
  };

  const gaps = (time: number): Readout => {
    const nm = peak((w) => field(w, v.gap).middle, 500, 700);
    const alone = peak((w) => field(w, v.gap).single, 500, 700);
    const { middle } = field(nm, v.gap);
    const { single } = field(alone, v.gap);
    const beat = Math.abs(Math.cos((2 * Math.PI * time) / (period(nm) * SLOW)));
    const U = 1.35; // drawn units per nm
    const R = PAIR * U;
    const X0 = (PAIR + v.gap / 2) * U;
    map((x, y) => {
      const c = Math.sign(x || 1) * (PAIR + v.gap / 2);
      const r = Math.hypot(x - c, y);
      const s = r < PAIR * 1.02 ? (PAIR * 1.02) / Math.max(r, 0.01) : 1; // cells under a sphere take the value at its edge
      return fieldAt(nm, v.gap, c + (x - c) * s, y * s);
    }, U, (e) => { const s = Math.min(1, (e * (0.35 + 0.65 * beat)) / 9); return s < 0.5 ? mix('#0f172a', '#be185d', s * 2) : mix('#be185d', '#fde68a', s * 2 - 1); });
    for (const side of [-1, 1]) view.ball([side * X0, 0, 0], R, COLORS.gold, { bias: 40 });
    view.label([0, -34, 0], 'k-text', `celah ${v.gap} nm`, { dy: 14 });
    view.arrow([-24, 62, 0], [24, 62, 0], waveColor(nm), 2.5, { bias: 60 });
    view.arrow([24, 62, 0], [-24, 62, 0], waveColor(nm), 2.5, { bias: 60 });
    view.label([0, 62, 0], 'k-muted', 'arah medan cahaya', { dy: -10 });
    view.paint(kit.layer);

    const yMax = 16;
    const { X, Y } = axes(kit, GRAPH, 40, yMax, 'celah (nm)', 'medan (kali)');
    const at = (gap: number) => field(peak((w) => field(w, gap).middle, 500, 700), gap).middle;
    if (!gapLine) gapLine = Array.from({ length: 19 }, (_, i) => { const gap = 4 + 2 * i; return `${i ? 'L' : 'M'} ${X(gap).toFixed(1)} ${Y(at(gap)).toFixed(1)}`; }).join(' ');
    kit.path(gapLine, '#f472b6', 2.2);
    kit.line(GRAPH.x, Y(single), GRAPH.x + GRAPH.width, Y(single), COLORS.gold, 1.2, '4 3');
    kit.circle(X(v.gap), Y(middle), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, 'merah muda: tengah celah', 'k-muted', 'middle', '#f472b6');
    kit.text(330, 253, 'kuning: tepi satu bola', 'k-muted', 'middle', COLORS.gold);

    const strong = middle > single;
    const digits = Math.abs(middle - single) < 0.1 ? 2 : 1;
    texts(kit, `Medan di tengah celah ${formatNumber(middle, digits)} kali`, `${nm} nm`, `tepi satu bola sendirian: ${formatNumber(single, digits)} kali`, strong ? 'Dua bola bekerja sama: medan memusat di celah' : 'Celah lebar: tengahnya lebih lemah daripada tepi satu bola', v.gap < PAIR ? 'Terang: medan kuat. Celah di bawah 20 nm: perkiraan kasar.' : 'Terang: medan kuat. Kedipannya diperlambat 10¹⁵ kali.', strong, textColor(nm));
    return {
      formulaHtml: 'g = (ε − ε<sub>m</sub>)/(ε + 2ε<sub>m</sub>), &nbsp; g′ = g / [1 − 2g (a/d)³], &nbsp; E/E₀ = |1 + 4g′ (2a/d)³|',
      items: [
        { label: 'Medan di tengah celah', value: formatNumber(middle, digits), unit: '× medan cahaya' },
        { label: 'Intensitas di tengah celah', value: formatNumber(middle ** 2, 0), unit: '× cahaya datang' },
        { label: 'Panjang gelombang terbaik', value: nm, unit: 'nm' },
      ],
      note: 'Dua bola emas 40 nm di air, masing-masing dianggap satu dipol. Untuk celah yang lebih sempit daripada jari-jari (20 nm), model ini hanya perkiraan kasar.',
    };
  };
  let gapLine = '';

  const heat = (time: number): Readout => {
    const a = v.diameter / 2;
    const rise = warming(a, v.power);
    const tau = played === null ? Infinity : (SPAN * time) / END;
    const U = 0.95;
    map((x, y) => rise * warmShare(Math.hypot(x, y) / a, tau), U, (t) => mix('#0c2f4a', '#f97316', Math.sqrt(t / 60)));
    view.ball([0, 0, 0], a * U, COLORS.gold, { bias: 40 });
    const beam = Math.round(3 + 8 * v.power);
    for (let k = 0; k < beam; k += 1) { const u = fraction(time * 0.6 + hash(k)); view.ball([-100 + (100 - a * U) * u, (hash(k + 20) - 0.5) * a * 1.4, 6], 2.4, waveColor(LASER), { bias: 90 }); }
    view.label([-84, 52, 0], 'k-muted', 'laser 532 nm', { dy: -8 });
    view.label([0, -a * U, 0], 'k-text', `emas ${v.diameter} nm`, { dy: 18 });
    view.paint(kit.layer);

    const yMax = niceMax(Math.max(2, rise));
    const { X, Y } = axes(kit, GRAPH, 200, yMax, 'jarak dari pusat (nm)', 'kenaikan suhu (°C)');
    const line = (when: number) => Array.from({ length: 51 }, (_, i) => `${i ? 'L' : 'M'} ${X(4 * i).toFixed(1)} ${Y(rise * warmShare((4 * i) / a, when)).toFixed(1)}`).join(' ');
    kit.path(dashed(line(Infinity)), '#e2e8f0', 1.2);
    kit.path(line(tau), COLORS.heat, 2.2);
    kit.text(330, 240, 'putus-putus: setelah tetap', 'k-muted', 'middle');

    const s = sphere('gold', LASER, WATER, a);
    const slow = END / (SPAN * settle(a));
    const digits = rise < 20 ? 1 : 0;
    const status = rise < 1 ? 'Hampir tidak menghangat: terlalu sedikit cahaya yang ditelan' : 'Setelah tetap: di jarak 2 jari-jari tinggal separuh';
    texts(kit, `Akhirnya permukaan naik ${formatNumber(rise, digits)} °C`, `${formatNumber(v.power, 1)} mW/µm²`, played === null ? 'keadaan tetap' : `${formatNumber(tau * settle(a) * 1e9, 0)} ns, sudah ${formatNumber(100 * warmShare(1, tau), 0)}% dari akhirnya`, status, `Air makin jingga: makin hangat. Diperlambat sekitar ${formatNumber(Number((slow / 1e6).toPrecision(2)), 1)} juta kali.`, rise >= 1, textColor(LASER));
    return {
      formulaHtml: `ΔT = σ<sub>telan</sub> I / (4π κ a) = <b>${formatNumber(rise, digits)} °C</b>`,
      items: [
        { label: 'Penampang telan', value: formatNumber(s.absorbed * 1e18, 0), unit: 'nm²' },
        { label: 'Daya yang ditelan', value: formatNumber(s.absorbed * v.power * 1e9 * 1e6, 2), unit: 'µW' },
        { label: 'Di jarak 2 jari-jari dari pusat', value: formatNumber(rise / 2, digits), unit: '°C' },
      ],
      note: `Satu bola saja, κ air ${formatNumber(KAPPA, 1)} W/(m·K). Kapasitas panas emas dan hambatan di permukaannya diabaikan. Banyak bola berdekatan memanaskan air jauh lebih merata.`,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const time = played ?? 0.3;
    const readout = v.topic === 'rod' ? rods(time) : v.topic === 'gap' ? gaps(played ?? 0) : heat(time);
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
