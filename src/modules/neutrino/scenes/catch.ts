// Menengah level: rare hits in a large water tank, the light cone of a particle faster than light in water, and its ring on the wall.
import { catchesPerDay, coneAngle, crossSection, ELECTRON_MEV, kinetic, MUON_MEV, tankChance, THRESHOLD, WATER_INDEX } from '../../../core/physics/neutrino';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, events, flash, fraction, GRAPH, hash, niceMax, runner, stage, texts } from './view';

interface Values {
  topic: 'count' | 'cone' | 'ring';
  mass: number; // thousand tonnes
  energy: number; // MeV
  beta: number;
  kind: 'muon' | 'electron';
  distance: number; // m
  tilt: number; // degrees
}

const END = 8; // s
const FIRST: Values = { topic: 'count', mass: 22.5, energy: 10, beta: 0.98, kind: 'muon', distance: 7, tilt: 0 };
const RAD = Math.PI / 180;
const M = 4.4; // px per m in the ring picture
const HALF = 13; // m, half the drawn piece of wall
const PHOTONS = 420;

/** Hits (m) on the wall x = distance; [height, sideways, moment 0..1]. The electron makes a shower: many tracks, slightly turned. */
function ring(kind: 'muon' | 'electron', distance: number, tilt: number): [number, number, number][] {
  const open = Math.acos(1 / WATER_INDEX);
  const list: [number, number, number][] = [];
  for (let k = 0; k < PHOTONS; k += 1) {
    const along = kind === 'muon' ? 2 * hash(k + 0.5) : 0.4 * hash(k + 0.5);
    const wild = kind === 'muon' ? 0 : 0.12 * Math.sqrt(-2 * Math.log(1 - 0.999 * hash(k + 300)));
    const turn = 2 * Math.PI * hash(k + 600);
    const a = tilt * RAD + wild * Math.cos(turn);
    const b = wild * Math.sin(turn);
    const d: Vec3 = [Math.cos(a) * Math.cos(b), Math.sin(a) * Math.cos(b), Math.sin(b)];
    const up: Vec3 = [-Math.sin(a), Math.cos(a), 0];
    const side: Vec3 = [-Math.cos(a) * Math.sin(b), -Math.sin(a) * Math.sin(b), Math.cos(b)];
    const phi = 2 * Math.PI * hash(k + 900);
    const ray = [0, 1, 2].map((i) => Math.cos(open) * d[i] + Math.sin(open) * (Math.cos(phi) * up[i] + Math.sin(phi) * side[i]));
    if (ray[0] < 0.05) continue;
    const start = [Math.cos(tilt * RAD) * along, Math.sin(tilt * RAD) * along];
    const go = (distance - start[0]) / ray[0];
    list.push([start[1] + go * ray[1], go * ray[2], hash(k + 1200)]);
  }
  return list;
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 148, scale: 1, yaw: 0.4, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Tangki air raksasa penangkap neutrino, kerucut cahaya Cherenkov, dan cincin di dinding', camera);
  const orbit = attachOrbit(svg, camera, () => redraw(), { yaw: 0.4, pitch: [0.1, 0.8] });

  const count = (v: Values, time: number): Readout => {
    const daily = catchesPerDay(v.mass, v.energy);
    const one = Math.max(1, Math.ceil(daily / 60)); // hits per drawn flash
    const hits = events(daily / one, 21);
    const seen = hits.filter((t) => t * END <= time).length;
    const size = 0.55 + 0.45 * Math.cbrt(v.mass / 50);
    view.cylinder([0, -52 * size, 0], 50 * size, 104 * size, COLORS.water, { opacity: 0.55, bias: -200 });
    for (let k = 0; k < 40; k += 1) view.ball([-108 + 216 * fraction(time * 0.25 + hash(k + 0.2)), (hash(k + 40) - 0.5) * 110, (hash(k + 80) - 0.5) * 70], 1.8, COLORS.electron, { bias: 60 });
    for (const [i, t] of hits.entries()) flash(view, camera, [(hash(i + 5) - 0.5) * 60 * size, (hash(i + 9) - 0.5) * 80 * size, (hash(i + 13) - 0.5) * 50 * size], time - t * END);
    view.label([0, -52 * size, 0], 'k-text', `${formatNumber(v.mass, 1)} ribu ton air`, { dy: 26 });
    view.paint(kit.layer);
    const top = niceMax(catchesPerDay(v.mass, 15));
    const { X, Y } = axes(kit, GRAPH, 15, top, 'energi neutrino (MeV)', 'tabrakan per hari');
    kit.path(curve(Array.from({ length: 31 }, (_, i) => [X(i / 2), Y(i ? catchesPerDay(v.mass, i / 2) : 0)])), COLORS.electron, 2.2);
    kit.circle(X(v.energy), Y(daily), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, `jam ke-${formatNumber((time / END) * 24, 0)}: ${seen * one} tabrakan`, 'k-muted', 'middle', COLORS.hit);
    const chance = tankChance(v.energy);
    texts(kit, 'Menunggu tabrakan', `${formatNumber(daily, daily < 10 ? 1 : 0)} per hari`, `neutrino Matahari, ${formatNumber(v.energy, 1)} MeV`, daily >= 20 ? 'Air sebanyak ini memberi cukup tabrakan untuk diteliti' : 'Terlalu sedikit: tambah air atau tunggu lebih lama', `Satu kilatan = ${one} tabrakan. Satu hari dalam 8 detik.`, daily >= 20);
    return {
      formulaHtml: `N = φ σ n t = <b>${formatNumber(daily, daily < 10 ? 1 : 0)} tabrakan tiap hari</b>`,
      items: [
        { label: 'Penampang tabrakan σ', value: formatSci(crossSection(v.energy), 2), unit: 'cm²' },
        { label: 'Peluang satu neutrino menabrak dalam 40 m air', value: formatSci(chance, 1) },
      ],
      note: 'Hanya tabrakan dengan elektron yang dihitung, karena pentalan inti atom terlalu lemah untuk bercahaya. Semua neutrino dianggap berenergi sama dan berjenis elektron. Yang benar-benar terlihat jauh lebih sedikit, karena banyak elektron terlalu lemah dan sebagian neutrino sudah berganti jenis.',
    };
  };

  const cone = (v: Values, time: number): Readout => {
    const angle = coneAngle(v.beta);
    const head = -96 + 190 * clamp(time / END);
    view.box([0, 0, 0], [206, 118, 60], COLORS.water, { opacity: 0.28, bias: -300 });
    view.line([[-96, 0, 0], [head, 0, 0]], '#e2e8f0', 1.4, { bias: 10 });
    for (let x = -96; x < head; x += 13) {
      const r = (head - x) / (WATER_INDEX * v.beta); // distance the light has gone meanwhile
      if (r > 110) continue;
      // only the part of the wave that is still in the water
      let part: Vec3[] = [];
      const finish = () => { if (part.length > 1) view.line(part, COLORS.light, 1, { opacity: 0.55, bias: 5 }); part = []; };
      for (let i = 0; i <= 48; i += 1) {
        const p: Vec3 = [x + r * Math.cos((i * Math.PI) / 24), r * Math.sin((i * Math.PI) / 24), 0];
        if (Math.abs(p[0]) < 103 && Math.abs(p[1]) < 59) part.push(p); else finish();
      }
      finish();
    }
    if (angle !== null) {
      const t = angle * RAD;
      const back = Math.min((head + 96) * Math.sin(t) ** 2, 52 * Math.tan(t)); // the oldest light, kept inside the water
      const wide = back / Math.tan(t);
      const rim = (i: number): Vec3 => [head - back, wide * Math.cos((i * Math.PI) / 9), wide * Math.sin((i * Math.PI) / 9)];
      if (back > 1) for (let i = 0; i < 18; i += 1) view.face([[head, 0, 0], rim(i), rim(i + 1)], COLORS.light, { opacity: 0.2, bias: 20 });
      if (back > 14) view.arrow([head - back / 2, wide / 2, 0], [head - back / 2 + 30 * Math.cos(t), wide / 2 + 30 * Math.sin(t), 0], COLORS.hit, 3, { bias: 90 });
    }
    view.ball([head, 0, 0], 5, '#f8fafc', { bias: 100 });
    view.paint(kit.layer);
    const [low, high] = [0.6, 1];
    const { X, Y } = axes(kit, GRAPH, high - low, 50, 'laju / laju cahaya', 'sudut cahaya (°)', false);
    for (const b of [0.6, 0.8, 1]) kit.text(X(b - low), 210, formatNumber(b, 1), 'k-muted', 'middle');
    kit.path(curve([[X(0), Y(0)], [X(THRESHOLD - low), Y(0)], ...Array.from({ length: 41 }, (_, i): [number, number] => [X(THRESHOLD + ((1 - THRESHOLD) * (i / 40) ** 2) - low), Y(coneAngle(THRESHOLD + (1 - THRESHOLD) * (i / 40) ** 2) ?? 0)])]), COLORS.light, 2.2);
    kit.circle(X(v.beta - low), Y(angle ?? 0), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, `ambang: ${formatNumber(THRESHOLD, 3)}`, 'k-muted', 'middle');
    texts(kit, 'Lebih cepat daripada cahaya di air', angle === null ? 'tanpa cahaya' : `sudut ${formatNumber(angle, 1)}°`, `laju ${formatNumber(v.beta, 2)} c; cahaya di air ${formatNumber(1 / WATER_INDEX, 2)} c`,
      angle === null ? 'Terlalu lambat: gelombangnya tidak bertumpuk' : 'Gelombangnya bertumpuk menjadi kerucut cahaya', 'Lingkaran: cahaya dari tiap titik jalur. Sangat diperlambat.', angle !== null);
    return {
      formulaHtml: angle === null ? `cos θ = 1/(nβ) = 1/(1,33 × ${formatNumber(v.beta, 2)}) &gt; 1, jadi <b>tidak ada kerucut</b>` : `cos θ = 1/(nβ) = 1/(1,33 × ${formatNumber(v.beta, 2)}), jadi <b>θ = ${formatNumber(angle, 1)}°</b>`,
      items: [
        { label: 'Energi gerak elektron pada laju ini', value: formatNumber(kinetic(v.beta, ELECTRON_MEV), 2), unit: 'MeV' },
        { label: 'Energi gerak muon pada laju ini', value: formatNumber(kinetic(v.beta, MUON_MEV), 0), unit: 'MeV' },
      ],
      note: 'Tidak melanggar relativitas: partikelnya tetap lebih lambat daripada c, yaitu laju cahaya di ruang hampa. Indeks bias air dianggap 1,33 untuk semua warna.',
    };
  };

  const rings = (v: Values, time: number): Readout => {
    const { distance: D, tilt } = v;
    const wall = 74;
    const start: Vec3 = [wall - D * M, 0, 0];
    const run = v.kind === 'muon' ? 2 : 0.4;
    const reach = clamp(time / 2.5); // light flying to the wall
    const lit = clamp((time - 2) / 4.5);
    view.face([[wall, -HALF * M, -HALF * M], [wall, HALF * M, -HALF * M], [wall, HALF * M, HALF * M], [wall, -HALF * M, HALF * M]], '#1e293b', { stroke: '#64748b', bias: -300 });
    const hits = ring(v.kind, D, tilt).filter(([y, z]) => Math.abs(y) < HALF && Math.abs(z) < HALF);
    const shown = hits.filter(([, , t]) => t <= lit);
    shown.slice(0, 110).forEach(([y, z]) => view.line([[wall, y * M, z * M], [wall, y * M + 1.6, z * M]], COLORS.hit, 2.2, { bias: -100 }));
    const aim: Vec3 = [Math.cos(tilt * RAD), Math.sin(tilt * RAD), 0];
    hits.slice(0, 14).forEach(([y, z]) => view.line([start, [start[0] + (wall - start[0]) * reach, y * M * reach, z * M * reach]], COLORS.light, 0.8, { opacity: 0.6 }));
    view.arrow([start[0] - 34 * aim[0], -34 * aim[1], 0], [start[0] + run * M * aim[0], run * M * aim[1], 0], v.kind === 'muon' ? '#f8fafc' : COLORS.electron, 3.4, { bias: 200 });
    view.label([start[0] - 34 * aim[0], -34 * aim[1], 0], 'k-text', v.kind === 'muon' ? 'muon' : 'elektron', { dy: 20 });
    view.label([wall, -HALF * M, 0], 'k-muted', 'dinding 26 × 26 m', { dy: 18 });
    view.paint(kit.layer);

    const [size, x0, y0] = [108, 276, 66];
    const [mx, my] = [(z: number) => x0 + size / 2 + (z / HALF) * (size / 2), (y: number) => y0 + size / 2 - (y / HALF) * (size / 2)];
    kit.rect(x0, y0, size, size, '#0b1220', '#64748b', 0);
    if (shown.length) kit.path(shown.map(([y, z]) => `M ${mx(z).toFixed(1)} ${my(y).toFixed(1)} h 1.8`).join(' '), COLORS.hit, 1.8);
    const hit = D * Math.tan(tilt * RAD);
    kit.path(`M ${mx(0) - 4} ${my(hit)} h 8 M ${mx(0)} ${my(hit) - 4} v 8`, '#f472b6', 1.6);
    kit.text(330, 54, 'dinding dari depan', 'k-muted', 'middle');
    kit.text(330, 190, 'kuning: sensor menyala', 'k-muted', 'middle', COLORS.hit);
    kit.text(330, 203, 'silang: arah partikel', 'k-muted', 'middle', '#f472b6');
    const radius = D * Math.tan(Math.acos(1 / WATER_INDEX));
    if (tilt === 0) kit.text(330, 222, `jari-jari ${formatNumber(radius, 1)} m`, 'k-text', 'middle');
    texts(kit, 'Cincin di dinding tangki', v.kind === 'muon' ? 'muon' : 'elektron', `${D} m dari dinding, arah naik ${tilt}°`, v.kind === 'muon' ? 'Tepi luar tajam: lintasan muon hampir lurus' : 'Tepi kabur: elektron memicu banyak jejak kecil', 'Cahaya diperlambat. Titik dari urutan acak yang tetap.', true);
    return {
      formulaHtml: `jari-jari = jarak × tan θ = ${D} m × tan 41,2° = <b>${formatNumber(radius, 1)} m</b>${tilt ? ' (bila tegak lurus dinding)' : ''}`,
      items: [
        { label: 'Arah partikel jatuh di dinding', value: formatNumber(hit, 1), unit: 'm di atas tengah' },
        { label: 'Jejak bercahaya', value: v.kind === 'muon' ? 'satu, 2 m' : 'banyak, menyebar' },
      ],
      note: 'Contoh: muon memancar sepanjang 2 m dengan laju hampir c. Jejak elektron dianggap menyimpang 0,12 rad ke tiap arah samping. Detektor sungguhan menghitung bentuk cincin dengan jauh lebih teliti.',
    };
  };

  const { scene, redraw } = runner(FIRST, 7, END, (v, time) => {
    kit.clear();
    return v.topic === 'count' ? count(v, time) : v.topic === 'cone' ? cone(v, time) : rings(v, time);
  }, orbit.reset, kit.destroy);
  return scene;
}
