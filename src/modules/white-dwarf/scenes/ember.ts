// Dasar level: what a Sun-like star leaves behind, how heavy a teaspoon of it is, and how it cools without fuel.
import { coolingLuminosity, coolingTemperature, dwarf, EARTH_RADIUS, meanDensity } from '../../../core/physics/white-dwarf';
import { formatNumber } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { clamp, COLORS, disc, dot, glow, glowColor, glowName, graph, hash, mix, notes, stage, texts } from './view';

interface Values { topic: 'size' | 'spoon' | 'cool'; mass: number; age: number } // solar masses, billion years
const END = 8; // s
const YOUNG = 20000; // K, example surface temperature of a young white dwarf
const SPOON = 5e-6; // m^3
const FIRST = 0.1; // billion years, start of the cooling film
const thousands = (metres: number) => formatNumber(Math.round((2 * metres) / 1e5) * 100, 0); // diameter in km, rounded to 100
const degrees = (t: number) => formatNumber(Math.round(t / 100) * 100, 0);
export const spoonTonnes = (mass: number) => (meanDensity(dwarf(mass)!) * SPOON) / 1000;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 150, scale: 1, yaw: 0.35, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Katai putih di samping Bumi, timbangan berisi sesendok katai putih, atau katai putih yang perlahan mendingin', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.1, 0.8] });
  let v: Values = { topic: 'size', mass: 0.6, age: 10 };
  let played: number | null = null;

  const size = (time: number): Readout => {
    const star = dwarf(v.mass)!;
    const U = 40 / 8.841e6;
    const gone = clamp((time - 1.6) / 3); // the outer layers fly away
    const near = clamp((time - 4.6) / 1.6); // then we move closer
    const small = 3 + (star.radius * U - 3) * near ** 2;
    const x = -56 * near;
    if (time < 4.9) {
      const swell = 34 + 20 * clamp(time / 1.6);
      if (!gone) litBall(view, camera, [0, 0, 0], swell, 'glow', mix('#fbbf24', '#ef4444', clamp(time / 1.6)));
      else if (gone < 1) disc(view, [0, 0, 0], swell * (1 - 0.35 * gone), mix('#fbbf24', '#ef4444', clamp(time / 1.6)), 1 - gone, 5);
      if (gone > 0) for (let k = 0; k < 44; k += 1) {
        const [u, f] = [2 * hash(k) - 1, 2 * Math.PI * hash(k + 70)];
        const r = (swell * 0.7 + 52 * gone * (0.6 + 0.4 * hash(k + 140)));
        const c = Math.sqrt(1 - u * u);
        view.ball([r * c * Math.cos(f), r * u * 0.85, r * c * Math.sin(f)], 3.4, k % 3 ? '#f472b6' : '#34d399', { opacity: 0.75 * (1 - near) * Math.min(1, 3 * gone) });
      }
    }
    if (gone > 0.15 || time >= 4.6) glow(view, camera, [x, 0, 0], small, glowColor(YOUNG), 1, 60);
    if (near > 0) {
      litBall(view, camera, [62, 0, 0], EARTH_RADIUS * U * near ** 2 + 0.5, 'lamp', COLORS.earth);
      if (near >= 1) {
        view.label([x, -small, 0], 'k-text', 'katai putih', { dy: 20 });
        view.label([62, -EARTH_RADIUS * U, 0], 'k-text', 'Bumi', { dy: 20 });
      }
    }
    view.paint(kit.layer);

    const top = 24;
    const { X, Y } = graph(kit, [0, 3], [0, top], [], [[0, '0'], [12, '12'], [24, '24']], '', 'garis tengah (ribu km)');
    const bars: [string, number, string][] = [['katai', star.radius, glowColor(YOUNG)], ['Bumi', EARTH_RADIUS, COLORS.earth]];
    bars.forEach(([name, r, color], i) => { const y = Y((2 * r) / 1e6); kit.rect(X(0.4 + 1.3 * i), y, 30, Y(0) - y, color, 'none', 1); kit.text(X(0.4 + 1.3 * i) + 15, Y(0) + 14, name, 'k-muted', 'middle'); kit.text(X(0.4 + 1.3 * i) + 15, y - 5, formatNumber((2 * r) / 1e6, 1), 'k-text', 'middle'); });
    notes(kit, ['Matahari: 1.391 ribu km', COLORS.curve]);

    const ratio = star.radius / EARTH_RADIUS;
    const status = time < 1.6 ? 'Bahan bakar inti habis: bintang mengembang' : time < 4.6 ? 'Lapisan luar lepas, inti panasnya tertinggal' : ratio > 1.04 ? 'Seberat bintang, tetapi hanya sebesar planet' : v.mass < 0.95 ? 'Hampir seberat Matahari, tetapi hanya sebesar Bumi' : v.mass < 1.05 ? 'Seberat Matahari, tetapi lebih kecil dari Bumi' : 'Lebih berat dari Matahari, tetapi lebih kecil dari Bumi';
    texts(kit, time < 4.6 ? 'Akhir bintang seperti Matahari' : 'Yang tertinggal: katai putih', `${formatNumber(v.mass, 1)} Matahari`, time < 4.6 ? 'gambar bintang ini tidak berskala' : `garis tengah ${thousands(star.radius)} km, ${formatNumber(ratio, 2)} kali Bumi`, status, time < 4.6 ? 'Prosesnya ribuan tahun, di sini beberapa detik.' : 'Ukuran kedua bola sebanding. Jaraknya tidak.');
    return {
      formulaHtml: `garis tengah katai ÷ garis tengah Bumi = <b>${formatNumber(ratio, 2)}</b>`,
      items: [
        { label: 'Garis tengah katai putih', value: thousands(star.radius), unit: 'km' },
        { label: 'Garis tengah Bumi', value: thousands(EARTH_RADIUS), unit: 'km' },
        { label: 'Massa dibanding Bumi', value: formatNumber(Math.round((v.mass * 332946) / 1000) * 1000, 0), unit: 'kali' },
      ],
      note: 'Ukuran katai putih dihitung untuk bola karbon dan oksigen yang dingin. Katai yang masih muda dan panas sedikit lebih besar.',
    };
  };

  const spoon = (time: number): Readout => {
    const tonnes = spoonTonnes(v.mass);
    const count = Math.ceil(tonnes);
    const pace = 6 / count;
    const placed = Math.min(count, Math.floor(time / pace + 1e-6));
    const falling = placed < count ? time / pace - placed : 0;
    const lean = clamp((tonnes - placed) / tonnes, -0.25, 1) * 0.2; // left side down while the spoon is heavier
    const arm = 66;
    const left: [number, number] = [-arm * Math.cos(lean), 42 - arm * Math.sin(lean)];
    const right: [number, number] = [arm * Math.cos(lean), 42 + arm * Math.sin(lean)];
    view.box([0, -52, 0], [46, 6, 36], COLORS.plate, { bias: -60 });
    view.box([0, -4, 0], [6, 92, 6], '#64748b', { bias: -30 });
    view.line([[left[0], left[1], 0], [0, 42, 0], [right[0], right[1], 0]], '#cbd5e1', 4, { bias: 20 });
    const drop = 40;
    for (const [px, py] of [left, right]) {
      for (const dz of [-14, 14]) view.line([[px, py, 0], [px, py - drop, dz]], '#94a3b8', 1);
      view.box([px, py - drop - 2, 0], [48, 3, 32], '#475569', { bias: -10 });
    }
    // the spoon: a small bowl with a handle
    const [sx, sy] = [left[0], left[1] - drop];
    view.line([[sx + 4, sy + 5, 0], [sx + 24, sy + 14, 0]], '#cbd5e1', 3, { bias: 10 });
    disc(view, [sx - 2, sy + 6, 0], 8, '#94a3b8', 1, 20);
    glow(view, camera, [sx - 2, sy + 8, 0], 5, glowColor(YOUNG), 1, 30);
    const [wide, high] = count > 16 ? [7, 4] : [10, 8];
    const [across, deep] = count > 16 ? [5, 3] : [4, 1];
    const spot = (k: number): [number, number, number] => { const layer = Math.floor(k / (across * deep)); const i = k % across; const j = Math.floor(k / across) % deep; return [right[0] + (i - (across - 1) / 2) * (wide + 0.6), right[1] - drop + high / 2 + layer * (high + 0.6), (j - (deep - 1) / 2) * (wide + 0.6)]; };
    for (let k = 0; k < placed; k += 1) view.box(spot(k), [wide, high, wide], '#fb923c', { bias: 5 });
    if (placed < count) { const [x, y, z] = spot(placed); view.box([x, y + 46 * (1 - falling) ** 1, z], [wide, high, wide], '#fdba74', { bias: 8 }); }
    view.label([left[0], left[1] - drop, 0], 'k-text', 'satu sendok teh', { dy: 24 });
    view.label([right[0], right[1] - drop, 0], 'k-text', `${placed} ton`, { dy: 24 });
    view.paint(kit.layer);

    const { X, Y, curve } = graph(kit, [0.5, 1.2], [0, 40], [[0.5, '0,5'], [1.2, '1,2']], [[0, '0'], [20, '20'], [40, '40']], 'massa (Matahari)', 'massa sesendok (ton)');
    kit.path(curve((m) => spoonTonnes(Number(m.toFixed(3))), 0.5, 1.2, 14), COLORS.curve, 2.2);
    dot(kit, X(v.mass), Y(tonnes));
    notes(kit, ['balok jingga: 1 ton', '#fdba74']);

    const done = placed >= count;
    texts(kit, `Satu sendok teh: ${formatNumber(tonnes, 1)} ton`, `${formatNumber(v.mass, 1)} Matahari`, 'isi sendok 5 mililiter, bahannya karbon dan oksigen', done ? `Baru terangkat setelah ${count} balok` : 'Sendoknya masih lebih berat: tambah balok', 'Khayalan: tanpa tekanan bintangnya, isi sendok akan meledak.', done ? 'good' : 'warn');
    return {
      formulaHtml: `massa = massa jenis × isi = ${formatNumber(meanDensity(dwarf(v.mass)!) / 1e6, 0)} ton/L × 0,005 L = <b>${formatNumber(tonnes, 1)} ton</b>`,
      items: [
        { label: 'Massa jenis rata-rata', value: formatNumber(meanDensity(dwarf(v.mass)!) / 1e9, 2), unit: 'juta ton/m³' },
        { label: 'Sesendok air', value: '5', unit: 'gram' },
        { label: 'Balok yang diperlukan', value: count, unit: 'buah' },
      ],
      note: 'Massa jenis di sini rata-rata seluruh bintang. Bagian tengahnya jauh lebih padat, bagian luarnya lebih renggang.',
    };
  };

  const cool = (time: number): Readout => {
    const age = played === null ? v.age : FIRST * (Math.max(v.age, FIRST + 1e-9) / FIRST) ** clamp(time / (END - 1));
    const t = coolingTemperature(v.mass, age * 1e9);
    const light = coolingLuminosity(v.mass, age * 1e9);
    const r = dwarf(v.mass)!.radius * (52 / 8.841e6);
    for (let k = 0; k < 26; k += 1) disc(view, [-105 + 215 * hash(k), -80 + 165 * hash(k + 40), -70], 0.7 + hash(k + 9) * 0.6, '#cbd5e1', 0.7, -200);
    glow(view, camera, [0, 0, 0], r, mix('#1c1917', glowColor(t), 0.62 + 0.38 * clamp((Math.log10(light) + 5) / 2.5)), clamp((Math.log10(light) + 5.2) / 2.2));
    view.paint(kit.layer);

    const top = coolingTemperature(v.mass, FIRST * 1e9) > 20000 ? 40 : 20;
    const { X, Y, curve } = graph(kit, [0, 13.5], [0, top], [[0, '0'], [13.5, '13,5']], [[0, '0'], [top / 2, `${top / 2}`], [top, `${top}`]], 'umur (miliar tahun)', 'suhu (ribu K)');
    kit.path(curve((a) => coolingTemperature(v.mass, a * 1e9) / 1000, FIRST, 13.5, 80), COLORS.curve, 2.2);
    kit.line(X(0), Y(5.772), X(13.5), Y(5.772), COLORS.second, 1.2, '4 3');
    dot(kit, X(age), Y(t / 1000));
    notes(kit, ['biru: suhu Matahari', COLORS.second]);

    const name = glowName(t);
    texts(kit, `Suhu permukaan ${degrees(t)} K`, name, `umur ${formatNumber(age, age < 1 ? 2 : 1)} miliar tahun sebagai katai putih`, t > 10000 ? 'Masih muda: panas dan putih kebiruan' : t > 5772 ? 'Mendingin, tetapi masih lebih panas dari Matahari' : 'Sudah lebih dingin dari Matahari, dan makin redup', 'Waktu dipercepat. Kecerahan di gambar tidak berskala.', t > 5772 ? 'good' : 'warn', mix(glowColor(t), '#ffffff', 0.15));
    const share = `1/${formatNumber(Number((1 / light).toPrecision(2)), 0)}`;
    return {
      formulaHtml: `tidak ada bahan bakar: cahaya yang keluar = panas yang berkurang, <b>${share}</b> cahaya Matahari`,
      items: [
        { label: 'Suhu permukaan', value: degrees(t), unit: 'K' },
        { label: 'Terang dibanding Matahari', value: share },
        { label: 'Warna', value: name },
      ],
      note: 'Hitungan pendinginan yang sederhana (Mestel). Katai sungguhan membeku di dalam dan mendingin dengan irama yang sedikit berbeda, jadi umurnya bisa meleset miliaran tahun pada katai yang tua.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const time = played ?? END;
    const readout = v.topic === 'size' ? size(time) : v.topic === 'spoon' ? spoon(time) : cool(time);
    return { ...readout, done: played !== null && played >= END };
  };
  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
