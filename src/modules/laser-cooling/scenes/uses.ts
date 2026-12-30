// Lanjut level: a bead held in focused light (stiffness from its jitter, force from its shift) and the fountain clock with cold caesium.
import { CESIUM, drag, flight, FOUNTAIN, fringeWidth, HEAT, normals, returning, shiftFor, spread, TWEEZERS, tweezers } from '../../../core/physics/laser-cooling';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, curve, digits3, frame, GRAPH, hash, legend, roughly, runner, span, stage, texts } from './view';

interface Values {
  topic: 'jitter' | 'pull' | 'clock';
  power: number; // mW
  radius: number; // nm
  force: number; // pN
  height: number; // m
  heat: number; // µK
}

const SAMPLES = 400;
const PACE = 50; // samples per second on screen
const NOISE = normals(3 * SAMPLES);
const SHAKE = [NOISE.slice(0, SAMPLES), NOISE.slice(SAMPLES, 2 * SAMPLES), NOISE.slice(2 * SAMPLES)];
const NM = 1e-9;
const BINS = 15;
const TRIP = 5; // s on screen for one flight
const CLOUD = 40;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 118, cy: 150, scale: 1, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Manik di dalam sinar laser yang difokuskan, dan air mancur atom sesium untuk jam atom', camera);
  const orbit = attachOrbit(svg, camera, () => run.redraw(), { yaw: 0.4, pitch: [0.08, 0.5] });

  /** Light narrowing to the focus at the origin; the lens sits below. */
  const focus = () => {
    const wide = (y: number) => Math.hypot(13, y * 0.52);
    const [cos, sin] = [Math.cos(camera.yaw), Math.sin(camera.yaw)];
    const levels = span(-74, 74, 20);
    const edge = (y: number, k: number): Vec3 => [wide(y) * k * cos, y, wide(y) * k * sin];
    view.face([...levels.map((y) => edge(y, 1)), ...levels.map((y) => edge(y, -1)).reverse()], '#7f1d1d', { opacity: 0.45, bias: -60 });
    view.face([...levels.map((y) => edge(y, 0.5)), ...levels.map((y) => edge(y, -0.5)).reverse()], '#ef4444', { opacity: 0.35, bias: -55 });
    view.cylinder([0, -86, 0], 48, 8, '#94a3b8', { bias: -80, opacity: 0.8 });
    view.label([50, -84, 0], 'k-muted', 'lensa', { dx: 6, dy: 4, anchor: 'start' });
  };

  const jitter = (v: Values, t: number): Readout => {
    const held = tweezers(v.power / 1000, v.radius * NM);
    const sigma = Math.sqrt(HEAT / held.stiffness) / NM; // nm
    const depth = held.depth / HEAT;
    const taken = Math.min(SAMPLES, Math.max(1, Math.floor(t * PACE) + 1));
    const scale = 0.55; // px per nm, limited for the weakest traps
    // the bead visits every fifth record, ten a second, gliding from one to the next
    const step = Math.floor(t * 10);
    const glide = t * 10 - step;
    const ease = glide * glide * (3 - 2 * glide);
    const place = SHAKE.map((axis, i) => {
      const [from, to] = [axis[(step * 5) % SAMPLES], axis[((step + 1) * 5) % SAMPLES]];
      return clamp((from + (to - from) * ease) * sigma * scale, i === 1 ? -48 : -70, i === 1 ? 48 : 70);
    });
    focus();
    const bead: Vec3 = [place[0], place[1], place[2]];
    view.line([[-90, 0, 0], [90, 0, 0]], COLORS.muted, 1, { dash: '3 3', bias: -40 });
    view.ball(bead, 6 + v.radius / 12, COLORS.bead, { bias: 60 });
    view.paint(kit.layer);

    const limit = 3 * sigma;
    const counts = Array.from({ length: BINS }, () => 0);
    let [sum, squares] = [0, 0];
    for (let i = 0; i < taken; i += 1) {
      const x = SHAKE[0][i];
      sum += x; squares += x * x;
      const bin = Math.floor(((x + 3) / 6) * BINS);
      if (bin >= 0 && bin < BINS) counts[bin] += 1;
    }
    const variance = taken > 1 ? squares / taken - (sum / taken) ** 2 : 0;
    const measured = variance > 0 ? HEAT / (variance * (sigma * NM) ** 2) : null;
    const peak = (6 / BINS) / Math.sqrt(2 * Math.PI);
    const { X, Y } = frame(kit, [-limit, limit], [0, 0.22], ['geseran (nm)', 'bagian catatan'], [[-limit, `−${digits3(limit)}`], [0, '0'], [limit, digits3(limit)]], [[0, '0'], [0.1, '10%'], [0.2, '20%']]);
    counts.forEach((n, i) => { const h = Math.min(0.22, n / taken); if (n) kit.rect(X(-limit + (i * 2 * limit) / BINS) + 0.5, Y(h), GRAPH.width / BINS - 1, Y(0) - Y(h), COLORS.line, 'none', 0); });
    kit.path(curve(span(-3, 3, 50).map((z) => [X(z * sigma), Y(peak * Math.exp((-z * z) / 2))])), COLORS.mark, 1.8);
    legend(kit, 0, 'biru: catatan, kuning: teori');
    const firm = depth >= 9.95; // shown as 10
    texts(kit, `Manik bergetar ±${digits3(sigma)} nm`, `catatan ${taken}`, `laser ${v.power} mW, jari-jari manik ${v.radius} nm`,
      firm ? 'Jebakan jauh lebih dalam daripada dorongan panas' : 'Jebakan dangkal: manik mudah lepas karena panas',
      `Geseran diperbesar sekitar 21 kali terhadap sinar${sigma * 3 * scale > 48 ? ', dibatasi tepi gambar' : ''}.`, firm ? COLORS.good : COLORS.warn);
    return {
      formulaHtml: `k = k<sub>B</sub>T / ⟨x²⟩ = <b>${measured === null || taken < 20 ? 'menunggu 20 catatan' : `${digits3(measured * 1e6)} pN/µm`}</b>`,
      items: [
        { label: 'Kekakuan menurut rumus jebakan', value: digits3(held.stiffness * 1e6), unit: 'pN/µm' },
        { label: 'Kedalaman jebakan', value: digits3(depth), unit: 'kT' },
        { label: 'Waktu kembali ke tengah', value: digits3((drag(v.radius * NM) / held.stiffness) * 1e6), unit: 'µs' },
      ],
      note: 'Gambar manik hanya menampilkan satu dari lima catatan, dan ukuran manik tidak berskala. Tiap catatan diambil terpisah cukup lama sehingga tidak saling bergantung. Air 25 °C, laser 1.064 nm, jari-jari fokus 0,5 µm (contoh).',
    };
  };

  const pull = (v: Values, t: number): Readout => {
    const held = tweezers(v.power / 1000, v.radius * NM);
    const shift = shiftFor(v.power / 1000, v.radius * NM, v.force * 1e-12);
    const u = clamp((t % 8) / 3);
    const applied = v.force * u;
    const here = shiftFor(v.power / 1000, v.radius * NM, applied * 1e-12);
    const waist = TWEEZERS.waist / NM;
    const reach = held.strongest * 1e12;
    const scale = 0.2; // px per nm
    let x = here === null ? 0 : here * 1e9 * scale;
    if (here === null) x = Math.min(92, (waist / 2) * scale + ((t % 8) - (3 * reach) / v.force) * 45);
    focus();
    if (v.force > 0) for (let k = 0; k < 14; k += 1) {
      const px = -92 + ((hash(k) * 184 + t * (8 + 14 * applied)) % 184);
      view.ball([px, 60 * (hash(k + 40) - 0.5), 60 * (hash(k + 80) - 0.5)], 1.8, '#7dd3fc', { opacity: 0.7 });
    }
    view.ball([x, 0, 0], 6 + v.radius / 12, COLORS.bead, { bias: 60 });
    if (applied > 0) view.arrow([x + 18, 0, 0], [x + 26 + Math.min(30, 10 * applied), 0, 0], '#7dd3fc', 4, { bias: 70 });
    view.paint(kit.layer);

    const high = Math.max(reach, v.force) * 1.15;
    const { X, Y } = frame(kit, [0, waist], [0, high], ['geseran (nm)', 'gaya jebakan (pN)'], [[0, '0'], [waist / 2, '250'], [waist, '500']], reach > 0.08 * high ? [[0, '0'], [reach, digits3(reach)]] : [[reach, digits3(reach)]]);
    const back = (s: number) => held.stiffness * s * NM * Math.exp(-2 * (s / waist) ** 2) * 1e12;
    kit.path(curve(span(0, waist, 50).map((s) => [X(s), Y(back(s))])), COLORS.line, 2.2);
    kit.line(X(0), Y(applied), X(waist), Y(applied), '#7dd3fc', 1, '4 3');
    if (here !== null) kit.circle(X(here * 1e9), Y(applied), 4.5, COLORS.mark);
    legend(kit, 0, 'putus-putus: gaya aliran');
    const lost = shift === null;
    const straight = v.force * 1e-12 / held.stiffness / NM;
    const bent = !lost && v.force > 0 && straight < 0.9 * shift * 1e9;
    texts(kit, here === null ? 'Manik terlepas' : `Manik bergeser ${digits3(here * 1e9)} nm`, `gaya ${formatNumber(applied, 2)} pN`, `laser ${v.power} mW, jari-jari manik ${v.radius} nm`,
      lost && here !== null ? 'Gaya aliran masih naik, jebakan masih menahan' : lost ? `Gaya melampaui batas jebakan (sekitar ${digits3(reach)} pN)` : v.force === 0 ? 'Tanpa aliran, manik diam di tengah' : bent ? 'Tertahan, tetapi sudah tidak seperti pegas lurus' : 'Tertahan: geseran menunjukkan besar gaya',
      'Gaya aliran naik selama 3 detik. Geseran diperbesar sekitar 8 kali.', here === null ? COLORS.bad : lost || bent ? COLORS.warn : COLORS.good, '#7dd3fc');
    return {
      formulaHtml: lost ? `F<sub>maks</sub> = 2U₀/(w√e) = <b>${digits3(reach)} pN</b>` : `F ≈ k x: ${formatNumber(v.force, 1)} pN / ${digits3(held.stiffness * 1e6)} pN/µm = <b>${digits3(straight)} nm</b>`,
      items: [
        { label: 'Geseran sebenarnya', value: lost ? 'terlepas' : digits3(shift * 1e9), unit: lost ? undefined : 'nm' },
        { label: 'Gaya terbesar yang tertahan', value: digits3(reach), unit: 'pN' },
        { label: 'Laju air untuk gaya ini', value: digits3((v.force * 1e-12 / drag(v.radius * NM)) * 1e6), unit: 'µm/s' },
      ],
      note: 'Getaran panas tidak digambar, dan ukuran manik tidak berskala. Gaya aliran F = 6π η a v, dengan η air 0,89 mPa·s.',
    };
  };

  const clock = (v: Values, t: number): Readout => {
    const time = flight(v.height);
    const width = fringeWidth(time);
    const u = clamp((t % (TRIP + 1.5)) / TRIP);
    const back = returning(v.heat * 1e-6, time);
    const now = returning(v.heat * 1e-6, time * u);
    const base = -44;
    const tall = 20 + 86 * v.height;
    const y = base + tall * 4 * u * (1 - u);
    const wide = 10; // px for the 5 mm opening
    view.box([0, -86, 0], [120, 8, 70], COLORS.slab, { bias: -300 });
    view.cylinder([0, base - 9, 0], 38, 16, '#b45309', { opacity: 0.55 });
    view.line(span(0, 2 * Math.PI, 24).map((a): Vec3 => [wide * Math.cos(a), base + 7, wide * Math.sin(a)]), COLORS.mark, 1.6, { bias: 60 });
    view.line([[-58, base, 0], [-58, base + tall, 0]], COLORS.muted, 1.2);
    view.label([-58, base + tall, 0], 'k-text', `${formatNumber(v.height, 2)} m`, { dy: -6 });
    view.label([38, base, 0], 'k-muted', 'rongga', { dx: 6, dy: 4, anchor: 'start' });
    const px = Math.min(70, (now.size / FOUNTAIN.opening) * wide);
    for (let k = 0; k < CLOUD; k += 1) {
      const [a, b, c] = [SHAKE[0][k], SHAKE[1][k], SHAKE[2][k]];
      view.ball([clamp(a * px, -100, 100), y + clamp(b * px * 0.4, -26, 26), clamp(c * px, -60, 60)], 2.6, COLORS.atom, { bias: 30 });
    }
    view.paint(kit.layer);

    const { X, Y } = frame(kit, [-3, 3], [0, 1], ['beda frekuensi (Hz)', 'atom berpindah (%)'], [[-3, '−3'], [0, '0'], [3, '3']], [[0, '0'], [0.5, '50'], [1, '100']]);
    kit.path(curve(span(-3, 3, 240).map((f) => [X(f), Y(0.5 * (1 + Math.cos(2 * Math.PI * f * time)))])), COLORS.line, 1.5);
    kit.line(X(-width / 2), Y(0.5), X(width / 2), Y(0.5), COLORS.mark, 3);
    legend(kit, 0, `kuning: lebar ${formatNumber(width, 2)} Hz`);
    const share = back.part * 100;
    const [good, fair] = [share >= 20, share >= 5];
    texts(kit, `Terbang bebas ${formatNumber(time, 3)} detik`, `${formatNumber(v.heat, 0)} µK`, `awan sesium dilontarkan ${formatNumber(v.height, 2)} m di atas rongga`,
      `${formatNumber(share, share < 10 ? 1 : 0)}% atom kembali ke lubang rongga${good ? '' : fair ? ': sinyal lemah' : ': terlalu sedikit'}`,
      `Diperlambat sekitar ${roughly(TRIP / time)} kali. Lebar awan berskala dengan lubang, tingginya tidak.`, good ? COLORS.good : fair ? COLORS.warn : COLORS.bad);
    return {
      formulaHtml: `Δf = 1/(2T) = 1/(2 × ${formatNumber(time, 3)} s) = <b>${formatNumber(width, 2)} Hz</b>`,
      items: [
        { label: 'Lebar dibandingkan frekuensi jam', value: `1 : ${formatNumber(CESIUM.clock / width / 1e9, 1)} miliar` },
        { label: 'Laju khas satu arah', value: formatNumber(spread(CESIUM.mass, v.heat * 1e-6) * 100, 2), unit: 'cm/s' },
        { label: 'Jari-jari awan saat kembali', value: formatNumber(back.size * 1000, 1), unit: 'mm' },
      ],
      note: 'Batas "lemah" 20% dan "terlalu sedikit" 5% adalah pilihan contoh. Awan mulai dengan jari-jari 2 mm. Pola dihitung untuk pulsa yang sangat singkat dan semua atom sama lama terbangnya.',
    };
  };

  const run = runner<Values>(
    { topic: 'jitter', power: 100, radius: 100, force: 1, height: 0.5, heat: 2 },
    (v) => (v.topic === 'jitter' ? SAMPLES / PACE : v.topic === 'pull' ? 3 : 1.4),
    (v, t) => { kit.clear(); return v.topic === 'jitter' ? jitter(v, t) : v.topic === 'pull' ? pull(v, t) : clock(v, t); },
    orbit.reset,
    kit.destroy,
  );
  return run.scene;
}
