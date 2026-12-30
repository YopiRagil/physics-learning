// Menengah level: heavier white dwarfs are smaller, up to a limit; and the pressure of squeezed electrons that explains it.
import { dwarf, EARTH_RADIUS, fastPressure, limitMass, pressure, quickDwarf, sequence, slowPressure, slowRadius, stiffness, topSpeed } from '../../../core/physics/white-dwarf';
import { formatNumber, formatSci } from '../../../core/format';
import { litBall } from '../../../core/globe3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, dot, glow, glowColor, graph, hash, lightShare, mix, notes, stage, texts } from './view';

interface Values { topic: 'radius' | 'gas'; mass: number; density: number } // solar masses, power of ten of kg/m^3
const END = 8; // s
const LIGHT = 0.2; // solar masses, start of the film
const FIRST = 6; // power of ten of the density at the start
const SUP: Record<string, string> = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
const power = (n: number) => `10${String(n).split('').map((c) => SUP[c]).join('')}`;
const km = (metres: number) => formatNumber(Math.round(metres / 1e4) * 10, 0);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 148, scale: 1, yaw: 0.4, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Katai putih yang mengecil saat massanya bertambah, atau kotak berisi elektron yang makin terdesak', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.45, pitch: [0.1, 0.8] });
  let v: Values = { topic: 'radius', mass: 0.6, density: 9 };
  let played: number | null = null;

  const radius = (time: number): Readout => {
    const top = limitMass();
    const over = v.mass >= top;
    const target = over ? top : v.mass;
    const u = played === null ? 1 : clamp(time / 6);
    const mass = LIGHT + (target - LIGHT) * u;
    const fallen = over && u >= 1; // past the limit nothing balances
    const star = u >= 1 ? (over ? null : dwarf(v.mass)) : quickDwarf(Math.min(mass, top - 2e-3));
    const r = star ? star.radius : 0;
    const U = 46 / 1.4658e7;
    const drawn = Math.max(2, r * U);
    glow(view, camera, [-40, 0, 0], drawn, glowColor(15000), 1);
    litBall(view, camera, [70, 0, 0], EARTH_RADIUS * U, 'lamp', COLORS.earth);
    view.label([70, -EARTH_RADIUS * U, 0], 'k-text', 'Bumi', { dy: 18 });
    for (let k = 0; k < 4; k += 1) {
      const f = (k * Math.PI) / 2;
      const [c, s] = [Math.cos(f), Math.sin(f)];
      const point = (d: number, side: number): Vec3 => [-40 + c * d - s * side, s * d + c * side, 0];
      view.arrow(point(drawn + 24, 5), point(drawn + 5, 5), COLORS.gas, 3, { bias: 80 });
      if (!fallen) view.arrow(point(drawn + 5, -5), point(drawn + 24, -5), COLORS.second, 3, { bias: 80 });
    }
    view.paint(kit.layer);
    kit.text(12, 236, 'merah muda: gravitasi', 'k-muted', 'start', COLORS.gas);
    kit.text(12, 250, 'biru: tekanan elektron', 'k-muted', 'start', COLORS.second);

    const { X, Y, curve } = graph(kit, [0, 1.6], [0, 16], [[0.4, '0,4'], [0.8, '0,8'], [1.2, '1,2'], [1.6, '1,6']], [[0, '0'], [8, '8'], [16, '16']], 'massa (Matahari)', 'jari-jari (ribu km)');
    kit.path(curve((m) => slowRadius(m) / 1e6, 0.18, 1.6, 50, true), '#94a3b8', 1.2);
    kit.path(sequence().filter((d) => d.mass > 0.18).map((d, i) => `${i ? 'L' : 'M'} ${X(d.mass).toFixed(1)} ${Y(d.radius / 1e6).toFixed(1)}`).join(' '), COLORS.curve, 2.2);
    kit.line(X(top), Y(16), X(top), Y(0), COLORS.bad, 1.2, '3 3');
    dot(kit, X(fallen ? v.mass : mass), Y(r / 1e6));
    notes(kit, ['merah: batas massa', COLORS.bad], ['putus-putus: elektron lambat', '#cbd5e1']);

    const c = star ? topSpeed(star.central) : 1;
    const status = fallen ? 'Melewati batas: tidak ada ukuran yang seimbang' : mass > 1.38 ? 'Hampir di batas: sedikit tambahan, jauh lebih kecil' : mass > 1 ? 'Elektronnya mendekati laju cahaya: tekanan kewalahan' : 'Seimbang. Makin berat, makin kecil';
    texts(kit, fallen ? 'Tidak ada katai putih seberat ini' : `Jari-jari ${km(r)} km`, `${formatNumber(fallen ? v.mass : mass, 2)} Matahari`, fallen ? `batas model ini ${formatNumber(top, 2)} massa Matahari` : `${formatNumber(r / EARTH_RADIUS, 2)} kali jari-jari Bumi`, status, 'Ukuran kedua bola sebanding. Panah hanya menunjukkan arah.', fallen ? 'bad' : mass > 1 ? 'warn' : 'good');
    return {
      formulaHtml: fallen ? `M &gt; M<sub>batas</sub> = <b>${formatNumber(top, 2)} M☉</b>` : `elektron lambat: R ∝ M<sup>−1/3</sup> memberi ${km(slowRadius(mass))} km; hitungan lengkap <b>${km(r)} km</b>`,
      items: [
        { label: 'Jari-jari', value: fallen ? 'tidak ada' : km(r), unit: fallen ? undefined : 'km' },
        { label: 'Massa jenis di pusat', value: star ? formatSci(star.central, 1) : 'tidak ada', unit: star ? 'kg/m³' : undefined },
        { label: 'Elektron tercepat di pusat', value: star ? lightShare(c) : 'tidak ada', unit: star ? '% laju cahaya' : undefined },
      ],
      note: 'Bola karbon dan oksigen yang dingin dan tidak berputar. Koreksi seperti gaya listrik antarinti dan relativitas umum menurunkan batasnya sedikit, sehingga buku sering menulis 1,4 atau 1,44.',
    };
  };

  const gas = (time: number): Readout => {
    const level = played === null ? v.density : FIRST + (v.density - FIRST) * clamp(time / 6);
    const density = 10 ** level;
    const beta = topSpeed(density);
    const side = 100 - 9.5 * (level - FIRST);
    const h = side / 2;
    const corners = [-h, h];
    view.face([[-h, -h, -h], [h, -h, -h], [h, -h, h], [-h, -h, h]], '#1e293b', { bias: -200 });
    for (const a of corners) for (const b of corners) { view.line([[-h, a, b], [h, a, b]], '#64748b', 1); view.line([[a, -h, b], [a, h, b]], '#64748b', 1); view.line([[a, b, -h], [a, b, h]], '#64748b', 1); }
    const bounce = (w: number) => { const f = w - 2 * Math.floor(w / 2); return f < 1 ? f : 2 - f; }; // 0..1..0
    const x = beta / Math.sqrt(1 - beta * beta);
    for (let k = 0; k < 20; k += 1) {
      const p = x * Math.cbrt((k + 0.5) / 20); // momenta fill a ball evenly up to the largest
      const speed = p / Math.hypot(1, p);
      const [u, f] = [2 * hash(k + 3) - 1, 2 * Math.PI * hash(k + 33)];
      const c = Math.sqrt(1 - u * u);
      const way = (time * speed * 62) / side;
      const at = [c * Math.cos(f), u, c * Math.sin(f)].map((d, i) => (bounce(hash(k + 60 + 20 * i) * 2 + d * way) - 0.5) * (side - 8)) as [number, number, number];
      view.ball(at, 3.2, speed < 0.5 ? mix('#60a5fa', '#facc15', speed * 2) : mix('#facc15', '#ef4444', speed * 2 - 1));
    }
    const wall = 6 + 3.2 * (Math.log10(pressure(density)) - 16);
    for (const s of [-1, 1]) view.arrow([s * (h + 3), 0, 0], [s * (h + 3 + Math.min(34, wall)), 0, 0], COLORS.gas, 4, { bias: 90 });
    view.paint(kit.layer);
    kit.text(12, 236, 'biru: lambat, merah: hampir laju cahaya', 'k-muted');
    kit.text(12, 250, 'panah: tekanan (skala pangkat sepuluh)', 'k-muted', 'start', COLORS.gas);

    const { X, Y, curve } = graph(kit, [6, 12], [16, 28], [[6, power(6)], [9, power(9)], [12, power(12)]], [[16, power(16)], [22, power(22)], [28, power(28)]], 'massa jenis (kg/m³)', 'tekanan (Pa)');
    kit.path(curve((d) => Math.log10(slowPressure(10 ** d)), 6, 12, 50, true), COLORS.second, 1.2);
    kit.path(curve((d) => Math.log10(fastPressure(10 ** d)), 6, 12, 50, true), COLORS.bad, 1.2);
    kit.path(curve((d) => Math.log10(pressure(10 ** d))), COLORS.curve, 2.2);
    dot(kit, X(level), Y(Math.log10(pressure(density))));
    notes(kit, ['biru: pangkat 5/3', COLORS.second], ['merah: pangkat 4/3', COLORS.bad]);

    const n = stiffness(density);
    texts(kit, `Tekanan ${formatSci(pressure(density), 1)} Pa`, `pangkat ${formatNumber(n, 2)}`, `massa jenis ${formatSci(density, 1)} kg/m³, tercepat ${lightShare(beta)}% laju cahaya`, beta < 0.3 ? 'Elektron masih lambat: tekanan naik cepat' : beta < 0.9 ? 'Elektron makin cepat: kenaikan tekanan melunak' : 'Hampir laju cahaya: pangkatnya mendekati 4/3', 'Kotak dan gerak elektron tidak berskala.', beta < 0.3 ? 'good' : beta < 0.9 ? 'plain' : 'warn');
    return {
      formulaHtml: `P ∝ ρ<sup>n</sup>, sekarang n = <b>${formatNumber(n, 2)}</b> (5/3 = 1,67 bila lambat, 4/3 = 1,33 bila secepat cahaya)`,
      items: [
        { label: 'Tekanan elektron', value: formatSci(pressure(density), 1), unit: 'Pa' },
        { label: 'Elektron tercepat', value: lightShare(beta), unit: '% laju cahaya' },
        { label: 'Bila dipadatkan 2 kali, tekanan naik', value: formatNumber(pressure(2 * density) / pressure(density), 2), unit: 'kali' },
      ],
      note: 'Dua nukleon tiap elektron, seperti pada karbon dan oksigen. Suhunya dianggap nol; pada katai putih sungguhan panas hampir tidak mengubah tekanan ini.',
    };
  };

  const draw = (): Readout => {
    kit.clear();
    const readout = v.topic === 'radius' ? radius(played ?? END) : gas(played ?? 0.4);
    return { ...readout, done: played !== null && played >= END };
  };
  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
