// Lanjut level: thermal flips of one grain over its energy barrier, bits on a disk after ten years, and the onset of spikes.
import { barrier, blockingDiameter, blockingTemperature, criticalField, criticalPull, diskVolume, FLUID, layer, logFlip, MAGNETITE, MEASURE, rippleSquare, sphere, spikeSpacing, surfacePull, turned, YEAR } from '../../../core/physics/magnetic-nanoparticles';
import { formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { axes, clamp, COLORS, curve, GRAPH, hash, lasting, lattice, niceMax, runner, span, spike, stage } from './view';

interface Values { topic: 'flip' | 'disk' | 'ripple'; size: number; temperature: number; bit: number; aniso: number; field: number; tension: number }

const FILM = 10; // s on screen for one recording or for ten years
const TEN = 10 * YEAR;
const SAFE = 60; // K V / kT with margin
const LIMIT = Math.log(TEN / 1e-9); // K V / kT for a mean time of ten years

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 206, scale: 1, yaw: 0.35, pitch: 0.32 };
  const { kit, view, svg } = stage(host, 'Satu butir magnet di atas bukit energinya, butir pada piringan hard disk, atau permukaan cairan magnet yang mulai berduri, dan grafiknya', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.55, pitch: [0.12, 0.7] });

  const flip = (v: Values, t: number): Readout => {
    camera.cy = 206;
    const ratio = barrier(MAGNETITE.anisotropy, sphere(v.size * 1e-9), v.temperature);
    const log = logFlip(ratio);
    const tau = 10 ** log;
    const window = Math.min(10 * tau, MEASURE);
    const s = clamp(t / FILM);
    // flips at random moments with mean time tau, from a fixed list of random numbers
    let [at, count, last] = [0, 0, -1];
    for (let i = 0; i < 60; i += 1) {
      at += (-Math.log(1 - 0.9999 * hash(i + 168)) * tau) / window;
      if (at > s) break;
      count += 1;
      last = at;
    }
    const blocked = log >= Math.log10(MEASURE);
    const moving = last < 0 ? 1 : clamp(((s - last) * FILM) / 0.25);
    const from = (count + 1) % 2;
    const place = count === 0 ? 0 : from + (count % 2 - from) * moving; // 0 = left well, 1 = right well
    // energy hill: K V sin^2(theta) with theta along x
    const tall = Math.min(78, 2.1 * ratio);
    const height = (q: number) => 8 + tall * Math.sin(Math.PI * q) ** 2;
    const [wide, deep] = [88, 26];
    const q = (x: number) => (x + 58) / 116; // wells at x = -58 and 58
    const xs = span(-wide, wide, 44);
    for (let i = 0; i < 44; i += 1) {
      const [a, b] = [xs[i], xs[i + 1]];
      view.face([[a, height(q(a)), -deep], [b, height(q(b)), -deep], [b, height(q(b)), deep], [a, height(q(a)), deep]], i % 2 ? '#6d5a94' : '#66548b', { bias: -300 });
      view.face([[a, 0, deep], [b, 0, deep], [b, height(q(b)), deep], [a, height(q(a)), deep]], '#3f3560', { bias: -200 });
    }
    const jitter = 0.05 * Math.sin(t * 9) + 0.03 * Math.sin(t * 14.3);
    const spot = clamp(place + jitter, -0.12, 1.12);
    view.ball([-58 + 116 * spot, height(spot) + 6, 8], 6, COLORS.arrow, { bias: 300 });
    view.label([-58, 0, deep], 'k-text', 'ke atas', { dy: 15 });
    view.label([58, 0, deep], 'k-text', 'ke bawah', { dy: 15 });
    // the grain itself, above the hill
    const radius = 7 + 0.35 * v.size;
    const angle = Math.PI * spot;
    const [dx, dy] = [Math.sin(angle) * (radius + 9), Math.cos(angle) * (radius + 9)];
    view.ball([0, 122, 0], radius, COLORS.grain, { bias: 400 });
    view.arrow([-dx, 122 - dy, 0], [dx, 122 + dy, 0], COLORS.arrow, 4, { bias: 500 });
    view.paint(kit.layer);

    const box = GRAPH;
    const [low, high] = [-9, 11];
    const X = (d: number) => box.x + ((d - 10) / 26) * box.width;
    const Y = (l: number) => box.y + box.height * (1 - (l - low) / (high - low));
    kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
    kit.text(box.x - 20, box.y - 12, 'waktu membalik', 'k-muted');
    for (const [l, name] of [[-9, '1 ns'], [-3, '1 ms'], [2, '100 s'], [Math.log10(TEN), '10 th']] as const) kit.text(box.x - 5, Y(l) + 3.5, name, 'k-muted', 'end');
    for (const d of [10, 23, 36]) kit.text(X(d), 210, String(d), 'k-muted', 'middle');
    kit.text(332, 224, 'garis tengah (nm)', 'k-muted', 'middle');
    const logAt = (d: number) => logFlip(barrier(MAGNETITE.anisotropy, sphere(d * 1e-9), v.temperature));
    kit.path(curve(span(10, 36, 90).filter((d) => logAt(d) <= high).map((d) => [X(d), Y(logAt(d))])), COLORS.arrow, 2.4);
    kit.line(X(10), Y(2), X(36), Y(2), COLORS.good, 1.6, '5 3');
    if (log <= high) kit.circle(X(v.size), Y(log), 4, '#ffffff', '#0f172a');
    else kit.text(382, 186, 'di atas grafik', 'k-muted', 'end');
    kit.text(332, 240, 'hijau: lama pengukuran', 'k-muted', 'middle', COLORS.good);
    kit.text(332, 254, '100 detik (contoh)', 'k-muted', 'middle', COLORS.good);
    kit.text(12, 18, `Membalik rata-rata tiap ${lasting(log)}`, 'k-strong');
    kit.text(388, 18, `KV = ${formatNumber(ratio, 1)} kT`, 'k-strong', 'end', blocked ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `butir ${v.size} nm, ${v.temperature} K`, 'k-text');
    kit.text(12, 50, `${s > 0 ? lasting(Math.log10(window * s)) : '0'} dari ${lasting(Math.log10(window))}: ${count === 0 ? 'belum' : `${count} kali`} membalik`, 'k-muted');
    const often = 10 * tau <= MEASURE;
    kit.text(200, 272, blocked ? 'Terkunci: biasanya bertahan selama 100 detik' : often ? 'Sering membalik: selama 100 detik rata-ratanya nol' : 'Di perbatasan: membalik beberapa kali dalam 100 detik', 'k-strong', 'middle', blocked ? COLORS.good : often ? COLORS.warn : undefined);
    kit.text(200, 288, tall >= 78 ? 'Tinggi bukit sebanding KV/kT, puncaknya dipotong di gambar.' : 'Tinggi bukit sebanding KV/kT. Rekaman diputar dalam 10 detik.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ = 1 ns × e<sup>${formatNumber(ratio, 1)}</sup> = <b>${lasting(log)}</b>`,
      items: [
        { label: 'Bukit energi KV', value: formatSci(MAGNETITE.anisotropy * sphere(v.size * 1e-9), 2), unit: 'J' },
        { label: 'Mulai terkunci di bawah suhu', value: formatNumber(blockingTemperature(v.size * 1e-9), 0), unit: 'K' },
        { label: `Terkunci pada ${v.temperature} K bila lebih besar dari`, value: formatNumber(blockingDiameter(v.temperature) * 1e9, 1), unit: 'nm' },
      ],
      note: 'K = 13,5 kJ/m³ untuk magnetit dan τ₀ = 1 ns. Butir sungguhan sering punya K efektif lebih besar.',
    };
  };

  const disk = (v: Values, t: number): Readout => {
    camera.cy = 206;
    const s = clamp(t / FILM);
    const at = (d: number) => barrier(v.aniso * 1000, diskVolume(d * 1e-9), v.temperature);
    const ratio = at(v.bit);
    const log = logFlip(ratio);
    const lost = turned(TEN, log);
    const now = turned(TEN * s, log);
    view.box([0, -5, 0], [208, 10, 104], COLORS.base, { bias: -900 });
    const radius = 1.5 + 0.48 * v.bit;
    let wrong = 0;
    for (let i = 0; i < 60; i += 1) {
      const [col, row] = [i % 12, Math.floor(i / 12)];
      const up = Math.floor(col / 3) % 2 === 0;
      const over = hash(i * 1.7 + 12) < now;
      if (over) wrong += 1;
      const north = up !== over;
      const [x, z] = [(col - 5.5) * 16.6 + (hash(i) - 0.5) * 2, (row - 2) * 18 + (hash(i + 70) - 0.5) * 2];
      view.cylinder([x, 0, z], radius, 20, north ? COLORS.north : COLORS.south);
      if (over) view.ball([x, 24, z], 3, '#ffffff', { bias: 60 });
    }
    ['1', '0', '1', '0'].forEach((name, i) => view.label([(i * 3 + 1 - 5.5) * 16.6, 20, -45], 'k-strong', name, { dy: -14 }));
    view.paint(kit.layer);

    const yMax = Math.max(80, niceMax(at(12)));
    const { X, Y } = axes(kit, GRAPH, 12, yMax, 'garis tengah butir (nm)', 'KV / kT');
    kit.path(curve(span(5, 12).map((d) => [X(d), Y(at(d))])), COLORS.arrow, 2.4);
    kit.line(X(0), Y(SAFE), X(12), Y(SAFE), COLORS.good, 1.6, '5 3');
    kit.line(X(0), Y(LIMIT), X(12), Y(LIMIT), COLORS.warn, 1.6, '5 3');
    kit.circle(X(v.bit), Y(ratio), 4, '#ffffff', '#0f172a');
    kit.text(332, 240, 'hijau: 60 (patokan)', 'k-muted', 'middle', COLORS.good);
    kit.text(332, 254, `jingga: ${formatNumber(LIMIT, 1)}, 10 tahun`, 'k-muted', 'middle', COLORS.warn);
    const share = (p: number) => (p < 1e-12 ? 'praktis 0' : p < 1e-4 ? formatSci(p, 1) : `${formatNumber(p * 100, p < 0.01 ? 2 : 1)}%`);
    const [status, tone] = ratio >= SAFE ? ['Di atas 60: data aman dengan cadangan', COLORS.good]
      : ratio >= LIMIT ? ['Rata-rata bertahan lebih dari 10 tahun, cadangannya tipis', COLORS.warn]
        : ['Terlalu kecil: banyak butir membalik sebelum 10 tahun', COLORS.bad];
    kit.text(12, 18, `KV = ${formatNumber(ratio, 1)} kT`, 'k-strong');
    kit.text(388, 18, `tahun ke-${formatNumber(10 * s, 1)}`, 'k-strong', 'end');
    kit.text(12, 34, `butir ${formatNumber(v.bit, 1)} nm, K ${v.aniso} kJ/m³, ${v.temperature} K`, 'k-text');
    kit.text(12, 50, `berubah: ${wrong} dari 60 butir`, 'k-muted');
    kit.text(200, 272, status, 'k-strong', 'middle', tone);
    kit.text(200, 288, 'Merah: ke atas. Biru: ke bawah. Titik putih: butir yang sudah berubah.', 'k-muted', 'middle');
    return {
      formulaHtml: `τ = 1 ns × e<sup>${formatNumber(ratio, 1)}</sup> = <b>${lasting(log)}</b>`,
      items: [
        { label: 'Waktu membalik rata-rata satu butir', value: lasting(log) },
        { label: 'Butir yang berubah setelah 10 tahun', value: share(lost) },
        { label: 'Volume butir (tinggi 15 nm)', value: formatNumber(diskVolume(v.bit * 1e-9) * 1e27, 0), unit: 'nm³' },
      ],
      note: 'K dan tinggi butir adalah contoh. Medan dari butir tetangga dan sebaran ukuran diabaikan; karena itu dipakai cadangan sampai 60.',
    };
  };

  const ripple = (v: Values, t: number): Readout => {
    camera.cy = 188;
    const tension = v.tension / 1000;
    const field = v.field / 1000;
    const pull = surfacePull(field);
    const limit = criticalPull(tension);
    const onset = criticalField(tension) * 1000;
    const grows = pull > limit;
    const spacing = spikeSpacing(tension);
    const PX = 2200; // px per metre
    const [halfX, halfZ] = [92, 50];
    view.box([0, 7, 0], [2 * halfX, 14, 2 * halfZ], COLORS.fluid, { bias: -600 });
    const rise = 1 - Math.exp(-1.1 * t);
    const tall = grows ? 26 * (1 - Math.exp(-1.2 * Math.sqrt(pull / limit - 1))) * rise : 0;
    const gap = spacing * PX;
    if (tall > 0.4) for (const [x, z] of lattice(gap, halfX, halfZ, (a, b) => Math.abs(a) < halfX - gap / 2.4 && Math.abs(b) < halfZ - gap / 3)) spike(view, camera, [x, 14, z], gap * 0.42, tall, COLORS.fluid);
    if (v.field > 0) for (const x of [-60, 0, 60]) view.arrow([x, -12 - 0.28 * v.field, halfZ], [x, -3, halfZ], COLORS.field, 3.5, { bias: 400 });
    view.label([0, 0, halfZ], 'k-text', `${grows ? 'jarak puncak' : 'jarak puncak bila berduri'} ${formatNumber(spacing * 1000, 1)} mm`, { dy: -118, fill: grows ? undefined : 'var(--c-stage-muted)' });
    view.paint(kit.layer);

    const box = GRAPH;
    const [kMax, yMax] = [1600, 20];
    const X = (k: number) => box.x + (k / kMax) * box.width;
    const Y = (w: number) => box.y + box.height * (0.5 - clamp(w, -yMax, yMax) / (2 * yMax));
    kit.path(`M ${box.x} ${box.y} V ${box.y + box.height}`, 'var(--c-stage-muted)', 1);
    kit.line(X(0), Y(0), X(kMax), Y(0), 'var(--c-stage-muted)', 1);
    kit.text(box.x - 20, box.y - 12, 'ω² (1.000/s²)', 'k-muted');
    for (const w of [-yMax, 0, yMax]) kit.text(box.x - 5, Y(w) + 3.5, String(w).replace('-', '−'), 'k-muted', 'end');
    for (const k of [800, 1600]) kit.text(X(k), 210, formatNumber(k, 0), 'k-muted', 'middle');
    kit.text(332, 224, 'k = 2π/λ (per m)', 'k-muted', 'middle');
    const w = (k: number) => rippleSquare(k, field, tension) / 1000;
    const ks = span(0, kMax, 80).filter((k) => Math.abs(w(k)) <= yMax);
    kit.path(curve(ks.map((k) => [X(k), Y(w(k))])), COLORS.arrow, 2.4);
    const kc = (2 * Math.PI) / spacing;
    kit.line(X(kc), box.y, X(kc), box.y + box.height, COLORS.good, 1.4, '4 3');
    kit.text(332, 240, 'hijau: k = √(ρg/σ)', 'k-muted', 'middle', COLORS.good);
    kit.text(332, 254, 'di bawah 0: tumbuh', 'k-muted', 'middle');
    kit.text(12, 18, `Tarikan magnet ${formatNumber(pull, 1)} Pa`, 'k-strong');
    kit.text(388, 18, `batas ${formatNumber(limit, 1)} Pa`, 'k-strong', 'end', grows ? COLORS.good : COLORS.warn);
    kit.text(12, 34, `medan ${v.field} mT, σ ${v.tension} mN/m`, 'k-text');
    kit.text(200, 272, grows ? 'Magnet menang: tonjolan kecil tumbuh menjadi duri' : 'Berat dan tegangan permukaan menang: tetap rata', 'k-strong', 'middle', grows ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Jarak antarduri dihitung. Tinggi dan laju tumbuhnya gambaran.', 'k-muted', 'middle');
    return {
      formulaHtml: `μ₀M²/(1 + 1/r) = <b>${formatNumber(pull, 1)} Pa</b> ${grows ? '&gt;' : '&lt;'} 2√(ρgσ) = ${formatNumber(limit, 1)} Pa`,
      items: [
        { label: 'Magnetisasi cairan M', value: formatNumber(layer(field).magnetisation / 1000, 2), unit: 'kA/m' },
        { label: 'Medan saat duri mulai', value: formatNumber(onset, 1), unit: 'mT' },
        { label: 'Jarak puncak 2π√(σ/ρg)', value: formatNumber(spacing * 1000, 1), unit: 'mm' },
      ],
      note: `Cairan contoh: butir 10 nm sebanyak ${formatNumber(FLUID.share * 100, 0)}% volume, massa jenis 1.200 kg/m³, lapisan yang dalam, medan merata.`,
    };
  };

  const run = runner<Values>({ topic: 'flip', size: 20, temperature: 300, bit: 8, aniso: 300, field: 25, tension: 25 }, (v) => (v.topic === 'ripple' ? 4 : FILM * 0.4), (v, t) => {
    kit.clear();
    return v.topic === 'flip' ? flip(v, t) : v.topic === 'disk' ? disk(v, t) : ripple(v, t);
  }, orbit.reset, kit.destroy);
  return run.scene;
}
