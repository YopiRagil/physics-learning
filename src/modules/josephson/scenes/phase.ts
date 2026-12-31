// Menengah level: the phase as a pendulum, a ball on a tilted wavy slope (hysteresis), and voltage steps under microwaves.
import { EXAMPLE, hysteresis, JOSEPHSON, LOOP, meanVoltage, phaseRun, retrapping, shapiro, STEPS, stepVoltage, stewart } from '../../../core/physics/josephson';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { clamp, COLORS, END, graph, legend, marker, stage, texts, timed } from './view';

interface Values {
  topic: 'pendulum' | 'slope' | 'steps';
  current: number; // % of Ic
  capacitance: number; // pF
  frequency: number; // GHz
  power: number; // % of Ic, amplitude of the microwave current
}

const SHOWN = 50e-12; // s of the junction in one show
const POINTS = 400;
const UNIT = EXAMPLE.critical * EXAMPLE.resistance * 1e6; // µV
const between = (list: number[], place: number) => { const i = Math.min(list.length - 2, Math.floor(place)); return list[i] + (list[i + 1] - list[i]) * (place - i); };

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 146, scale: 1, yaw: 0.4, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Bandul yang menggambarkan fase sambungan, bola di lereng bergelombang, atau anak tangga tegangan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.35, pitch: [0.12, 0.9] });
  const cache = new Map<string, unknown>();
  const keep = <T>(key: string, make: () => T): T => { if (!cache.has(key)) { if (cache.size > 8) cache.clear(); cache.set(key, make()); } return cache.get(key) as T; };

  const pendulum = (v: Values, time: number): Readout => {
    const share = v.current / 100;
    const run = keep(`p${v.current}`, () => phaseRun(share, SHOWN, POINTS));
    const phase = between(run, (time / END) * POINTS);
    const volts = UNIT * (share - Math.sin(phase));
    const mean = meanVoltage(share * EXAMPLE.critical, EXAMPLE.critical) * 1e6;
    const rate = mean * 1e-6 * JOSEPHSON;
    const tip: Vec3 = [58 * Math.sin(phase), -58 * Math.cos(phase), 0];
    view.line(Array.from({ length: 49 }, (_, i): Vec3 => [58 * Math.sin((i * Math.PI) / 24), -58 * Math.cos((i * Math.PI) / 24), 0]), '#334155', 1, { bias: -60, dash: '3 3' });
    view.box([0, 0, -22], [8, 8, 36], '#94a3b8', { bias: -30 });
    view.line([[0, 0, 0], [0, -58, 0]], '#475569', 1.2, { bias: -20, dash: '3 3' });
    view.line([[0, 0, 0], tip], '#cbd5e1', 4, { bias: 10 });
    view.ball(tip, 9, COLORS.barrier, { bias: 20 });
    // the twist that stands for the current
    if (share > 0) {
      const sweep = 0.5 + 1.1 * share;
      const arc = Array.from({ length: 17 }, (_, i): Vec3 => { const a = -0.6 + (sweep * i) / 16; return [22 * Math.sin(a), -22 * Math.cos(a), 6]; });
      view.line(arc, COLORS.right, 3, { bias: 30 });
      const [a, b] = [arc[15], arc[16]];
      view.arrow(a, [b[0] + 3 * (b[0] - a[0]), b[1] + 3 * (b[1] - a[1]), 6], COLORS.right, 4, { bias: 31 });
    }
    view.label([0, -58, 0], 'k-muted', 'fase 0', { dy: 24 });
    view.paint(kit.layer);
    kit.text(12, 252, 'hijau: arus = puntiran pada bandul', 'k-muted', 'start', '#86efac');

    const top = share > 1 ? 600 : 400;
    const { X, Y, curve } = graph(kit, [0, 50], [0, top], [[0, '0'], [25, '25'], [50, '50']], [[0, '0'], [top / 2, String(top / 2)], [top, String(top)]], 'waktu (ps)', 'tegangan (µV)');
    if (mean > 0) kit.line(X(0), Y(mean), X(50), Y(mean), COLORS.warn, 1.2, '4 3');
    kit.path(curve(run.filter((_, i) => i % 2 === 0).map((f, i) => [(50 * i) / (POINTS / 2), UNIT * (share - Math.sin(f))] as [number, number])), COLORS.left, 2);
    marker(kit, X((50 * time) / END), Y(volts));
    if (mean > 0) legend(kit, 0, `rata-rata ${formatNumber(mean, 0)} µV`, '#fdba74');
    else legend(kit, 0, 'akhirnya nol');

    const lean = (Math.asin(clamp(share)) * 180) / Math.PI;
    const status = v.current === 0 ? 'Tanpa arus: bandul menggantung diam' : share < 1 ? `Bandul berhenti miring ${formatNumber(lean, 0)}°, tegangan menjadi nol` : v.current === 100 ? 'Tepat di batas: merayap ke 90°' : 'Bandul berputar terus: ada tegangan';
    texts(kit, 'Fase sebagai bandul', mean > 0 ? `${formatNumber(rate / 1e9, 1)} GHz` : 'fase diam', `arus ${v.current}% dari batas 100 µA`, status, 'Diperlambat 200 miliar kali. Bandul adalah gambaran fase.', mean > 0 ? COLORS.warn : share === 0 ? COLORS.idle : COLORS.good);
    return {
      formulaHtml: mean > 0 ? `f = V / Φ₀ = ${formatNumber(mean, 1)} µV × 483,6 GHz/mV = <b>${formatNumber(rate / 1e9, 1)} GHz</b>` : `I = I<sub>c</sub> sin φ, jadi φ = <b>${formatNumber(lean, 1)}°</b>`,
      items: [
        { label: 'Putaran sejak awal', value: formatNumber(phase / (2 * Math.PI), 2) },
        { label: 'Tegangan saat ini', value: formatNumber(volts, 0).replace('-', '−'), unit: 'µV' },
        { label: 'Tegangan rata-rata', value: formatNumber(mean, 1), unit: 'µV' },
      ],
      note: 'Sambungan contoh 100 µA dan 2 Ω, dengan redaman kuat (kapasitansi diabaikan). Yang ditayangkan 50 pikodetik pertama sejak arus dinyalakan.',
    };
  };

  const slope = (v: Values, time: number): Readout => {
    const beta = stewart(v.capacitance * 1e-12);
    const loop = keep(`s${v.capacitance}`, () => hysteresis(beta));
    const place = (time / END) * (loop.length - 1);
    const at = Math.min(loop.length - 1, Math.round(place));
    const { share, volts } = loop[at];
    const rolling = volts > 0;
    // rolling distance: only its pace is a picture, the state itself comes from the calculation
    let turned = 0;
    for (let i = 0; i < at; i += 1) turned += loop[i].volts * 0.6;
    const rest = Math.asin(clamp(share));
    const phase = rolling ? turned : rest;
    const height = (f: number) => 15 * (-share * (f - phase) * 0.55 - Math.cos(f)) + 4;
    const px = 11;
    const cells = 48;
    const ground = Array.from({ length: cells + 1 }, (_, i) => { const f = phase + ((i / cells) * 2 - 1) * 9; return [(f - phase) * px, height(f)] as [number, number]; });
    for (let i = 0; i < cells; i += 1) {
      const [[x0, y0], [x1, y1]] = [ground[i], ground[i + 1]];
      const steep = clamp(0.5 - (y1 - y0) / (x1 - x0) * 0.25, 0.2, 1);
      view.face([[x0, y0, -24], [x1, y1, -24], [x1, y1, 24], [x0, y0, 24]], `rgb(${Math.round(30 + 40 * steep)},${Math.round(80 + 90 * steep)},${Math.round(130 + 110 * steep)})`, { bias: -60 });
      view.face([[x0, y0, 24], [x1, y1, 24], [x1, -78, 24], [x0, -78, 24]], '#1e3a5f', { bias: -30 });
    }
    view.ball([0, height(phase) + 6, 0], 8, rolling ? COLORS.warn : COLORS.barrier, { bias: 80 });
    view.paint(kit.layer);

    const back = retrapping(loop);
    const up = loop.slice(0, LOOP.points + 1);
    const down = loop.slice(LOOP.points);
    const { X, Y, curve } = graph(kit, [0, LOOP.top], [0, 300], [[0, '0'], [0.5, '50'], [1, '100'], [1.5, '150']], [[0, '0'], [150, '150'], [300, '300']], 'arus (% batas)', 'tegangan (µV)');
    kit.path(curve(up.map((p) => [p.share, UNIT * p.volts])), COLORS.left, 2.4);
    kit.path(curve(down.map((p) => [p.share, UNIT * p.volts])), COLORS.right, 1.6);
    marker(kit, X(share), Y(UNIT * volts));
    legend(kit, 0, 'biru: arus naik', '#7dd3fc');
    legend(kit, 1, 'hijau: arus turun', '#86efac');

    const falling = place > LOOP.points;
    const status = rolling ? (falling && share <= 1 ? 'Masih menggelinding walau arus sudah di bawah batas' : 'Bola menggelinding turun: ada tegangan') : falling ? 'Bola tertangkap lagi di satu lekukan: tegangan nol' : 'Bola tertahan di satu lekukan: tegangan nol';
    texts(kit, 'Bola di lereng bergelombang', `arus ${formatNumber(100 * share, 0)}%`, `arus sedang ${falling ? 'turun' : 'naik'}, V = ${formatNumber(UNIT * volts, 0)} µV`, status, 'Kemiringan = arus. Kamera ikut bola, lajunya diperlambat.', rolling ? COLORS.warn : COLORS.good);
    return {
      formulaHtml: `β<sub>c</sub> = 2π I<sub>c</sub> R² C / Φ₀ = <b>${formatNumber(beta, 1)}</b>`,
      items: [
        { label: 'Muncul saat arus naik di', value: 'sekitar 100', unit: '%' },
        { label: 'Hilang saat arus turun di', value: back > 0.99 ? 'sekitar 100' : `sekitar ${formatNumber(100 * back, 0)}`, unit: '%' },
        { label: 'Perilaku', value: back > 0.99 ? 'jalan naik dan turun sama' : 'punya ingatan (histeresis)' },
      ],
      note: 'Arus dinaikkan dari 0 sampai 150% lalu diturunkan lagi, perlahan sekali dibanding gerak bolanya. Batas dibaca per 2,5%. Laju gelinding hanya gambaran. Getaran panas diabaikan.',
    };
  };

  const steps = (v: Values, time: number): Readout => {
    const f = v.frequency * 1e9;
    const rf = v.power / 100;
    const volts = keep(`r${v.frequency}/${v.power}`, () => shapiro(f, rf));
    const unit = stepVoltage(f) * 1e6; // µV
    const place = (time / END) * STEPS.points;
    const share = (STEPS.top * place) / STEPS.points;
    const now = between(volts, place) * 1e6;
    const tall = 500; // µV, top of the picture and the graph
    const up = 100 / tall;
    const left = -100;
    const wide = 200 / STEPS.points;
    const level = (value: number) => { const n = Math.round(value / unit); return Math.abs(value / unit - n) < 0.01 ? n : -1; };
    for (let i = 0; i < STEPS.points; i += 1) {
      const value = Math.min(tall, volts[i] * 1e6);
      const n = level(volts[i] * 1e6);
      view.box([left + (i + 0.5) * wide, -45 + (value * up + 3) / 2, 0], [wide, value * up + 3, 40], n > 0 && rf > 0 ? COLORS.right : n === 0 ? COLORS.left : '#475569', { bias: i * 0.5 });
    }
    const here = left + place * wide;
    view.ball([here, -45 + Math.min(tall, now) * up + 11, 0], 6, COLORS.barrier, { bias: 200 });
    if (rf > 0) view.line(Array.from({ length: 45 }, (_, i): Vec3 => [here - 32 + (i * 64) / 44, 74 + 7 * Math.min(1, 0.3 + rf / 2) * Math.sin((i / 44) * 2 * Math.PI * (v.frequency / 25) - 5 * time), 0]), '#e879f9', 1.8, { bias: 220 });
    view.paint(kit.layer);
    kit.text(12, 252, 'hijau: anak tangga, ungu: gelombang mikro', 'k-muted');

    const { X, Y, curve } = graph(kit, [0, STEPS.top], [0, tall], [[0, '0'], [1, '100'], [2, '200']], [[0, '0'], ...[1, 2, 3, 4, 5, 6].filter((n) => n * unit < tall).map((n) => [n * unit, `${n}×`] as [number, string])], 'arus (% batas)', 'tegangan');
    for (const n of [1, 2, 3, 4, 5, 6]) if (n * unit < tall) kit.line(X(0), Y(n * unit), X(STEPS.top), Y(n * unit), '#475569', 1, '2 3');
    kit.path(curve(volts.map((x, i) => [(STEPS.top * i) / STEPS.points, Math.min(tall, x * 1e6)] as [number, number])), COLORS.left, 2.2);
    marker(kit, X(share), Y(Math.min(tall, now)));
    legend(kit, 0, `1× = ${formatNumber(unit, 2)} µV`);

    const n = level(now);
    const near = n >= 0 && level(volts[Math.floor(place)] * 1e6) === n && level(volts[Math.min(STEPS.points, Math.ceil(place))] * 1e6) === n;
    const status = rf === 0 ? 'Tanpa gelombang mikro: tidak ada anak tangga' : near && n > 0 ? `Terkunci di anak tangga ${n}: ${formatNumber(n * unit, 2)} µV` : near ? 'Tegangan nol: anak tangga 0' : 'Di antara dua anak tangga';
    const width = volts.filter((x) => level(x * 1e6) === 1).length;
    texts(kit, 'Anak tangga tegangan', `${v.frequency} GHz`, `arus ${formatNumber(100 * share, 0)}%, V = ${formatNumber(now, 2)} µV`, status, 'Arus dinaikkan perlahan dari 0 sampai 250% batas.', rf > 0 && near ? COLORS.good : COLORS.idle);
    return {
      formulaHtml: `V<sub>1</sub> = f / K<sub>J</sub> = ${v.frequency} GHz ÷ 483.597,85 GHz/V = <b>${formatNumber(unit, 2)} µV</b>`,
      items: [
        { label: 'Lebar anak tangga pertama', value: rf === 0 ? 'tidak ada' : `sekitar ${formatNumber((width * 100 * STEPS.top) / STEPS.points, 0)}`, unit: rf === 0 ? undefined : '% batas' },
        { label: 'Sambungan berderet untuk 1 V', value: formatNumber(Math.ceil(1 / (unit * 1e-6)), 0) },
      ],
      note: 'Sambungan contoh 100 µA dan 2 Ω, redaman kuat. Tinggi anak tangga hanya ditentukan frekuensi, sedangkan lebarnya berubah menurut kuat gelombang mikro. Getaran panas diabaikan. Gelombang mikro tidak digambar menurut skala.',
    };
  };

  const { scene, draw } = timed<Values>(kit, { topic: 'pendulum', current: 120, capacitance: 5, frequency: 70, power: 100 }, (v, t) => (v.topic === 'pendulum' ? pendulum : v.topic === 'slope' ? slope : steps)(v, t), (v) => (v.topic === 'pendulum' ? 6 : v.topic === 'slope' ? 7.5 : 5.2), orbit);
  return scene;
}
