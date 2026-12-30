// Lanjut level: a white dwarf that gains gas until it ignites, the nickel light curve, distances from a standard peak, and the
// energy budgets of the two kinds of supernova.
import { brightest, burnEnergy, chain, collapseEnergy, COLLAPSE_SHARES, DAY, decayPower, distanceParsec, IGNITION_DENSITY, ignitionMass, lightAt, lightCurve, magnitude, quickDwarf, STANDARD_MAGNITUDE } from '../../../core/physics/white-dwarf';
import { LIGHT_YEAR, PARSEC, SUN_LUMINOSITY } from '../../../core/physics/stars';
import { formatNumber, formatSci } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, disc, dot, fraction, glow, glowColor, graph, hash, mix, notes, stage, texts } from './view';

interface Values { topic: 'grow' | 'light' | 'candle' | 'compare'; rate: '-8' | '-7' | '-6'; start: number; nickel: number; trap: number; seen: number }
const END = 8; // s
const DAYS = 100; // days in the light film
const CORE = { mass: 1.4, radius: 1.2e4 }; // example neutron star
const KINDS = [['nikel', '#4ade80'], ['kobalt', '#60a5fa'], ['besi', '#fb923c']] as const;

export const yearsToIgnite = (start: number, rate: string) => (ignitionMass() - start) / 10 ** Number(rate);
export function timeText(years: number): string { return years >= 1e6 ? `${formatNumber(Number((years / 1e6).toPrecision(3)), 2)} juta tahun` : `${formatNumber(Number((years / 1e3).toPrecision(3)), 0)} ribu tahun`; }
export function lightWay(parsec: number): string { const ly = (parsec * PARSEC) / LIGHT_YEAR; return ly >= 1e9 ? `${formatNumber(Number((ly / 1e9).toPrecision(3)), 2)} miliar` : `${formatNumber(Number((ly / 1e6).toPrecision(3)), 2)} juta`; }
export const lightEnergy = (nickel: number, trap: number) => lightCurve(trap).reduce((sum, p) => sum + p * nickel * 0.25 * DAY, 0);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 146, scale: 1, yaw: 0.3, pitch: 0.35 };
  const { kit, view, svg } = stage(host, 'Katai putih yang menarik gas dari pasangannya, awan ledakan yang bersinar, cahaya supernova yang menyebar, atau dua jenis supernova', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.12, 0.8] });
  let v: Values = { topic: 'grow', rate: '-7', start: 1, nickel: 0.6, trap: 14, seen: 10 };
  let played: number | null = null;

  const cloud = (center: Vec3, radius: number, count: number, size: number, color: (k: number) => string, opacity: number, bias = 0, seed = 0) => {
    for (let k = 0; k < count; k += 1) {
      const [u, f] = [2 * hash(k + seed) - 1, 2 * Math.PI * hash(k + seed + 90)];
      const c = Math.sqrt(1 - u * u);
      const r = radius * Math.cbrt(0.15 + 0.85 * hash(k + seed + 180));
      view.ball([center[0] + r * c * Math.cos(f), center[1] + r * u, center[2] + r * c * Math.sin(f)], size, color(k), { opacity, bias });
    }
  };

  const grow = (time: number): Readout => {
    const goal = ignitionMass();
    const u = clamp(time / 5.5);
    const mass = v.start + (goal - v.start) * u;
    const burst = clamp((time - 5.5) / 2.3);
    const star = quickDwarf(mass);
    const here: [number, number, number] = [-48, 0, 0];
    const r = 5 + (15 * star.radius) / 7.2e6;
    if (!burst) {
      for (let k = 0; k < 54; k += 1) { // disc: inner parts turn faster
        const d = r + 6 + 24 * hash(k);
        const f = 2 * Math.PI * hash(k + 60) + time * 60 / d ** 0.9;
        view.ball([here[0] + d * Math.cos(f), 0, d * Math.sin(f)], 1.7, mix('#fde68a', '#f97316', hash(k)));
      }
      for (let k = 0; k < 16; k += 1) { // stream from the companion, bending into the disc
        const w = fraction(k / 16 + time * 0.35);
        view.ball([34 - 62 * w, 0, 26 * Math.sin(Math.PI * w * 0.9)], 1.9, '#fdba74');
      }
      glow(view, camera, here, r, glowColor(20000), 1);
      view.label([here[0], 0, 0], 'k-text', 'katai putih', { dy: -40 });
    } else {
      disc(view, here, 10 + 36 * burst, '#fde68a', 0.35 * (1 - burst * 0.6), -20);
      cloud(here, 8 + 36 * burst, 60, 3.4, (k) => mix('#ffffff', '#fb923c', hash(k + 7) * 0.6 + 0.4 * burst), 0.9);
    }
    litBall(view, camera, [64, 0, 0], 31, 'glow', '#f97316');
    view.label([64, 31, 0], 'k-text', 'bintang pasangan', { dy: -10, dx: -8 });
    view.paint(kit.layer);

    const { X, Y, curve } = graph(kit, [0.8, 1.45], [9.5, 13], [[0.8, '0,8'], [1.1, '1,1'], [1.4, '1,4']], [[10, '10¹⁰'], [11, '10¹¹'], [12, '10¹²'], [13, '10¹³']], 'massa (Matahari)', 'massa jenis pusat (kg/m³)');
    kit.path(curve((m) => Math.log10(quickDwarf(m).central), 0.8, 1.445, 90), COLORS.curve, 2.2);
    kit.line(X(0.8), Y(Math.log10(IGNITION_DENSITY)), X(1.45), Y(Math.log10(IGNITION_DENSITY)), COLORS.bad, 1.2, '4 3');
    dot(kit, X(mass), Y(Math.log10(star.central)));
    notes(kit, ['merah: karbon menyala', COLORS.bad]);

    const need = yearsToIgnite(v.start, v.rate);
    texts(kit, burst ? 'Karbon menyala: supernova tipe Ia' : 'Menimbun gas dari pasangannya', `${formatNumber(mass, 2)} Matahari`, `perlu ${timeText(need)} sampai menyala`, burst ? 'Seluruh katai habis terbakar, tidak ada sisa' : u > 0.8 ? 'Pusatnya makin padat: hampir menyala' : 'Massa bertambah, bola mengecil, pusat memadat', 'Tidak berskala. Salah satu jalan yang diduga; masih diperdebatkan.', burst ? 'bad' : u > 0.8 ? 'warn' : 'good');
    return {
      formulaHtml: `waktu = (M<sub>nyala</sub> − M<sub>awal</sub>) / laju = (${formatNumber(goal, 3)} − ${formatNumber(v.start, 2)}) M☉ / 10<sup>−${v.rate.slice(1)}</sup> M☉ per tahun = <b>${timeText(need)}</b>`,
      items: [
        { label: 'Massa jenis di pusat', value: formatSci(star.central, 1), unit: 'kg/m³' },
        { label: 'Jari-jari sekarang', value: formatNumber(Math.round(star.radius / 1e4) * 10, 0), unit: 'km' },
        { label: 'Massa saat menyala', value: formatNumber(goal, 3), unit: 'M☉' },
      ],
      note: 'Karbon dianggap menyala saat pusatnya mencapai 2 × 10¹² kg/m³ (nilai contoh) dan semua gas tertahan. Sebagian gas sungguhan terlempar lagi sebagai nova. Banyak supernova tipe Ia mungkin berasal dari dua katai putih yang bergabung.',
    };
  };

  const light = (time: number): Readout => {
    const top = brightest(v.trap);
    const day = played === null ? top.days : (DAYS * time) / END;
    const now = v.nickel * lightAt(v.trap, day);
    const share = lightAt(v.trap, day) / top.power;
    const parts = chain(day * DAY);
    const r = 12 + 66 * Math.sqrt(day / DAYS);
    disc(view, [0, 0, 0], r * 1.2, '#fde68a', 0.08 + 0.32 * share, -100);
    disc(view, [0, 0, 0], r, mix('#7c2d12', '#fff7ed', share), 0.12 + 0.5 * share, -90);
    cloud([0, 0, 0], r, 60, 3, (k) => { const q = (k + 0.5) / 60; return KINDS[q < parts.iron ? 2 : q < parts.iron + parts.cobalt ? 1 : 0][1]; }, 0.95, 0, 300);
    view.paint(kit.layer);
    const [ni, co] = [Math.round(100 * parts.nickel), Math.round(100 * parts.cobalt)];
    KINDS.forEach(([name, color], i) => kit.text(12 + 78 * i, 250, `${name} ${[ni, co, 100 - ni - co][i]}%`, 'k-muted', 'start', color));

    const suns = (p: number) => p / SUN_LUMINOSITY / 1e9;
    const { X, Y, curve } = graph(kit, [0, DAYS], [0, 8], [[0, '0'], [50, '50'], [100, '100']], [[0, '0'], [4, '4'], [8, '8']], 'hari sejak meledak', 'terang (miliar Matahari)');
    kit.path(curve((d) => suns(v.nickel * decayPower(d * DAY)), 0, DAYS, 75, true), '#94a3b8', 1.2);
    kit.path(curve((d) => suns(v.nickel * lightAt(v.trap, d)), 0, DAYS, 80), COLORS.curve, 2.2);
    dot(kit, X(day), Y(suns(now)));
    notes(kit, ['putus-putus: daya peluruhan', '#cbd5e1']);

    const peak = magnitude(v.nickel * top.power);
    const status = day < top.days - 1 ? 'Cahaya masih terjebak: makin hari makin terang' : day <= top.days + 1 ? `Puncaknya, ${formatNumber(suns(v.nickel * top.power), 1)} miliar kali Matahari` : day < 45 ? 'Lewat puncak: nikel menipis, kobalt mengambil alih' : 'Ekor redup: kobalt perlahan menjadi besi';
    texts(kit, `Hari ke-${formatNumber(day, 0)}: ${formatNumber(suns(now), 1)} miliar Matahari`, `M ${formatNumber(peak, 1).replace('-', '−')}`, `${formatNumber(v.nickel, 1)} massa Matahari nikel-56, puncak hari ke-${formatNumber(top.days, 0)}`, status, 'Titik: inti atom, warnanya menunjukkan unsurnya. Tidak berskala.', day < 45 ? 'good' : 'warn');
    return {
      formulaHtml: `<sup>56</sup>Ni → <sup>56</sup>Co (6,1 hari) → <sup>56</sup>Fe (77 hari); &nbsp; puncak M = <b>${formatNumber(peak, 1).replace('-', '−')}</b>`,
      items: [
        { label: 'Daya cahaya sekarang', value: formatSci(now, 1), unit: 'W' },
        { label: 'Daya peluruhan sekarang', value: formatSci(v.nickel * decayPower(day * DAY), 1), unit: 'W' },
        { label: 'Magnitudo mutlak puncak', value: formatNumber(peak, 1).replace('-', '−') },
      ],
      note: 'Model satu lapis (Arnett): cahaya merembes keluar dari awan yang mengembang. Waktu terjebak dan kebocoran sinar gama setelah sekitar 40 hari adalah nilai contoh. M di sini untuk semua warna cahaya.',
    };
  };

  const candle = (time: number): Readout => {
    const d = distanceParsec(v.seen);
    const run = played === null ? 1 : clamp(time / 6);
    const [from, to] = [-92, 68];
    const reach = from + (to - from) * run;
    const wide = (x: number) => 4 + (30 * (x - from)) / (to - from);
    glow(view, camera, [from, 0, 0], 7, '#fde68a', 1, 20);
    for (const share of [1 / 3, 2 / 3, 1]) {
      const x = from + (to - from) * share;
      const h = wide(x);
      if (x > reach + 0.1) continue;
      view.face([[x, -h, -h], [x, h, -h], [x, h, h], [x, -h, h]], '#fde68a', { opacity: 0.42 / (share * 3) ** 1.3, stroke: '#fde68a' });
      view.label([x, h, 0], 'k-text', ['1×', '1/4', '1/9'][Math.round(share * 3) - 1], { dy: -14 });
    }
    for (const [a, b] of [[-1, -1], [-1, 1], [1, 1], [1, -1]]) view.line([[from, 0, 0], [reach, a * wide(reach), b * wide(reach)]], '#fbbf24', 1);
    if (run < 1) { const h = wide(reach); view.face([[reach, -h, -h], [reach, h, -h], [reach, h, h], [reach, -h, h]], '#fffbeb', { opacity: 0.6 }); }
    litBall(view, camera, [to + 24, 0, 0], 7, 'lamp', COLORS.earth);
    view.label([to + 24, 0, 0], 'k-text', 'Bumi', { dy: 24 });
    view.label([from, 0, 0], 'k-text', 'supernova', { dy: 24 });
    view.paint(kit.layer);
    kit.text(12, 236, 'cahaya yang sama menyebar ke luas', 'k-muted');
    kit.text(12, 250, '4 kali pada jarak 2 kali, 9 kali pada 3 kali', 'k-muted');

    const { X, Y, curve } = graph(kit, [6, 9], [22, 6], [[6, '1'], [7, '10'], [8, '100'], [9, '1.000']], [[6, '6'], [14, '14'], [22, '22']], 'jarak (juta parsec)', 'magnitudo tampak m');
    kit.path(curve((x) => STANDARD_MAGNITUDE + 5 * (x - 1), 6, 9), COLORS.curve, 2.2);
    kit.line(X(6), Y(6.5), X(9), Y(6.5), COLORS.second, 1.2, '4 3');
    dot(kit, X(Math.log10(d)), Y(v.seen));
    notes(kit, ['biru: batas mata telanjang', COLORS.second]);

    const far = d >= 3e8;
    texts(kit, `${lightWay(d)} tahun cahaya`, `m = ${formatNumber(v.seen, 1)}`, `${formatNumber(Number((d / 1e6).toPrecision(3)), 2)} juta parsec, terang aslinya M = −19,3`, far ? 'Sangat jauh: pemuaian ruang ikut diperhitungkan' : 'Tampak makin redup berarti makin jauh', 'Gambar tidak berskala. Tiap naik 5 magnitudo, jaraknya 10 kali.', far ? 'warn' : 'good');
    return {
      formulaHtml: `d = 10 pc × 10<sup>(m − M)/5</sup> = 10 pc × 10<sup>${formatNumber((v.seen - STANDARD_MAGNITUDE) / 5, 2)}</sup> = <b>${formatNumber(Number((d / 1e6).toPrecision(3)), 2)} juta pc</b>`,
      items: [
        { label: 'Modulus jarak m − M', value: formatNumber(v.seen - STANDARD_MAGNITUDE, 1) },
        { label: 'Jarak', value: formatNumber(Number((d / 1e6).toPrecision(3)), 2), unit: 'juta pc' },
        { label: 'Bila M meleset 0,15, jarak meleset', value: formatNumber(100 * (10 ** 0.03 - 1), 0), unit: '%' },
      ],
      note: 'M = −19,3 adalah puncak yang lazim untuk tipe Ia setelah disesuaikan dengan laju redupnya. Debu dianggap tidak ada. Untuk supernova yang sangat jauh, d ini adalah jarak luminositas.',
    };
  };

  const compare = (time: number): Readout => {
    const t = clamp(time / END);
    const [a, b] = [-56, 52];
    const boom = clamp((t - 0.2) / 0.8);
    if (!boom) {
      glow(view, camera, [a, 0, 0], 10, glowColor(20000), 1);
      litBall(view, camera, [b, 0, 0], 32, 'glow', '#ef4444');
      glow(view, camera, [b, 0, 0], 9 - 6 * clamp(t / 0.2), '#fde68a', 1, 60);
    } else {
      cloud([a, 0, 0], 8 + 34 * boom, 34, 3, (k) => mix('#ffffff', '#fb923c', hash(k)), 0.95 - 0.35 * boom);
      for (let k = 0; k < 40; k += 1) { // neutrinos leave first, at almost light speed
        const [u, f] = [2 * hash(k + 11) - 1, 2 * Math.PI * hash(k + 51)];
        const c = Math.sqrt(1 - u * u);
        const r = 6 + 260 * boom * (0.6 + 0.4 * hash(k + 5));
        if (r < 50) view.ball([b + r * c * Math.cos(f), r * u, r * c * Math.sin(f)], 1.4, '#a5f3fc', { bias: 20 });
      }
      const shell = clamp((boom - 0.15) / 0.85);
      if (!shell) litBall(view, camera, [b, 0, 0], 32, 'glow', '#ef4444');
      else cloud([b, 0, 0], 26 + 18 * shell, 34, 3, (k) => mix('#fca5a5', '#ef4444', hash(k)), 0.9 - 0.3 * shell, 0, 400);
      glow(view, camera, [b, 0, 0], 3, '#c4b5fd', 1, 60);
    }
    view.paint(kit.layer);
    kit.text(12, 236, 'kiri: tipe Ia, katai habis terbakar', 'k-muted', 'start', '#fdba74');
    kit.text(12, 250, 'kanan: inti runtuh, sisa bintang neutron', 'k-muted', 'start', '#c4b5fd');

    const burn = burnEnergy(v.nickel);
    const shine = lightEnergy(v.nickel, v.trap);
    const fall = collapseEnergy(CORE.mass, CORE.radius);
    const { X, Y } = graph(kit, [0, 5], [41, 47], [1, 2, 3, 4, 5].map((n) => [n - 0.5 + (n > 2 ? 0.1 : 0), `${n}`]), [[42, '10⁴²'], [44, '10⁴⁴'], [46, '10⁴⁶']], '', 'energi (J)');
    ([[burn, '#fb923c'], [shine, '#fde68a'], [fall * COLLAPSE_SHARES.neutrinos, '#a5f3fc'], [fall * COLLAPSE_SHARES.motion, '#fca5a5'], [fall * COLLAPSE_SHARES.light, '#fde68a']] as const).forEach(([e, color], i) => { const y = Y(Math.log10(e)); kit.rect(X(i + 0.18 + (i > 1 ? 0.12 : 0)), y, 13, Y(41) - y, color, 'none', 1); });
    notes(kit, ['tipe Ia: 1 bakar, 2 cahaya', '#fdba74'], ['runtuh: 3 neutrino, 4 gerak, 5 cahaya', '#c4b5fd']);
    kit.line(X(2.05), Y(47), X(2.05), Y(41), '#475569', 1, '2 3');

    texts(kit, 'Dua jenis supernova', `${formatNumber(v.nickel, 1)} M☉ nikel-56`, `energi runtuhan inti ${formatNumber(Number((fall / burn).toPrecision(2)), 0)} kali energi tipe Ia`, t < 0.2 ? 'Katai putih, dan inti bintang besar yang mulai runtuh' : 'Runtuhan inti: 99% energinya pergi bersama neutrino', 'Batang memakai skala pangkat sepuluh. Gambar tidak berskala.');
    return {
      formulaHtml: `inti runtuh: E ≈ 3GM²/(5R) = <b>${formatSci(fall, 1)} J</b>; &nbsp; tipe Ia: E = Δm c² = <b>${formatSci(burn, 1)} J</b>`,
      items: [
        { label: 'Tipe Ia: energi pembakaran', value: formatSci(burn, 1), unit: 'J' },
        { label: 'Tipe Ia: cahaya selama 120 hari', value: formatSci(shine, 1), unit: 'J' },
        { label: 'Inti runtuh: dibawa neutrino', value: formatSci(fall * COLLAPSE_SHARES.neutrinos, 1), unit: 'J' },
      ],
      note: 'Contoh: inti 1,4 M☉ runtuh menjadi bola berjari-jari 12 km, sekitar 1% menjadi gerak dan 0,01% menjadi cahaya. Untuk tipe Ia hanya karbon dan oksigen yang menjadi nikel yang dihitung.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const readout = v.topic === 'grow' ? grow(played ?? 0) : v.topic === 'light' ? light(played ?? 0) : v.topic === 'candle' ? candle(played ?? END) : compare(played ?? 3.2);
    return { ...readout, done: played !== null && played >= END };
  };
  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
