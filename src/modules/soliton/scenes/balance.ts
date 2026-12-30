// Menengah level: the shape of one solitary wave, what happens with only one of its two effects, and an exact two-wave collision.
import { BREAK_RATIO, fullWidth, kappa, longWaveSpeed, shifts, solitary, spreading, spreadTime, steepened, steepTime, twoSolitons, waveSpeed } from '../../../core/physics/soliton';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, graph, lane, legend, scaleBar, stage, texts } from './view';

interface Values {
  topic: 'shape' | 'effects' | 'crash';
  effect: 'both' | 'spread' | 'steep';
  depth: number; // m
  height: number; // m
  tall: number; // cm
  low: number; // cm
}

const END = 10; // s on screen
const ROUGH = 0.4; // above this height-to-depth ratio the simple formula is only a rough guide
const metres = (x: number) => `${formatNumber(x, x < 1 ? 1 : 0)} m`;
const seconds = (t: number) => `${formatNumber(t, Math.abs(t) < 10 ? 1 : 0)} detik`;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 158, scale: 1, yaw: 0.25, pitch: 0.4 };
  const { kit, view, svg } = stage(host, 'Bentuk satu soliton air, pengaruh yang melebarkan dan menegakkannya, atau dua soliton yang bertabrakan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.3, pitch: [0.2, 0.9] });
  let v: Values = { topic: 'shape', effect: 'both', depth: 1, height: 0.3, tall: 40, low: 10 };
  let played: number | null = null;
  let crests: { t: number; high: number; low: number | null }[] = [];
  let crestKey = '';

  const shape = (time: number): Readout => {
    const [h, a] = [v.depth, v.height];
    const k = kappa(h, a);
    const ratio = a / h;
    const width = fullWidth(h, a);
    const reach = 7 * h;
    const c = waveSpeed(h, a);
    const breaking = ratio >= BREAK_RATIO;
    const slow = 3 / (2 * reach / c); // crossing takes about 3 s of screen time
    const centre = ((((time * c * slow) / (2 * reach) + 0.5) % 1) - 0.5) * 2 * reach * 0.86;
    const px = 100 / reach;
    // same scale up and along: nothing is exaggerated here
    const up = 108 / reach;
    lane(view, (u) => up * solitary(a, k, u * reach - centre), [-26, 26], breaking ? COLORS.warn : COLORS.water, 0, up * h);
    const mid = (centre / reach) * 108;
    const half = (width / 2) * px * 1.08;
    if (!breaking) view.line([[Math.max(-108, mid - half), up * a + 16, 26], [Math.min(108, mid + half), up * a + 16, 26]], COLORS.tall, 2.2, { bias: 300 });
    if (!breaking) view.label([mid, up * a + 16, 26], 'k-text', `${formatNumber(width, 1)} m`, { dy: -7, fill: COLORS.tall });
    scaleBar(view, 2 * reach, -up * h - 14, 26, metres);
    view.paint(kit.layer);

    const { X, Y, curve } = graph(kit, [0, 1], [0, 10 * h], [[0, '0'], [0.5, '0,5'], [1, '1']], [[0, '0'], [5 * h, formatNumber(5 * h, 1)], [10 * h, formatNumber(10 * h, 1)]], 'tinggi ÷ kedalaman', 'lebar gundukan (m)');
    const line = (from: number, to: number) => curve(Array.from({ length: 25 }, (_, i) => { const r = from + ((to - from) * i) / 24; return [r, fullWidth(h, r * h)] as [number, number]; }));
    kit.path(line(0.045, BREAK_RATIO), COLORS.water, 2.4);
    kit.line(X(BREAK_RATIO), Y(0), X(BREAK_RATIO), Y(10 * h), COLORS.warn, 1.2, '4 3');
    if (!breaking) kit.circle(X(ratio), Y(width), 4, '#ffffff', '#0f172a');
    legend(kit, 0, 'jingga: pecah, ± 0,78', COLORS.warn);

    const status = breaking ? 'Terlalu tinggi: gundukan seperti ini sudah pecah' : ratio > ROUGH ? 'Sempit dan tinggi: rumus ini mulai kasar' : 'Makin tinggi, makin sempit dan makin cepat';
    texts(kit, `Tinggi ${formatNumber(a, 2)} m di air ${formatNumber(h, 2)} m`, breaking ? 'pecah' : `${formatNumber(c, 2)} m/s`, `tinggi ÷ kedalaman = ${formatNumber(ratio, 2)}`, status, 'Tinggi, lebar, dan kedalaman digambar dengan skala yang sama.', breaking || ratio > ROUGH ? COLORS.warn : COLORS.good, breaking ? COLORS.warn : COLORS.tall);
    return {
      formulaHtml: `η = a sech²(κx), κ = √(3a / 4h³) = <b>${formatNumber(k, 3)} per m</b>`,
      items: [
        { label: 'Lebar di setengah tinggi', value: breaking ? 'tidak berlaku' : formatNumber(width, 1), unit: breaking ? '' : 'm' },
        { label: 'Laju gelombang rendah √(gh)', value: formatNumber(longWaveSpeed(h), 2), unit: 'm/s' },
        { label: 'Laju soliton', value: breaking ? 'tidak berlaku' : formatNumber(c, 2), unit: breaking ? '' : 'm/s' },
      ],
      note: `Gerak di layar tidak menurut skala waktu. Batas pecah sekitar 0,78 berasal dari hitungan lama untuk dasar yang datar; di atas ${formatNumber(ROUGH, 1)} rumus sederhana ini hanya perkiraan.`,
    };
  };

  const effects = (time: number): Readout => {
    const [h, a] = [v.depth, v.height];
    const k = kappa(h, a);
    const breaking = a / h >= BREAK_RATIO;
    const front = steepTime(h, a);
    const total = v.effect === 'steep' ? 1.25 * front : 0.8 * spreadTime(h, k);
    const wanted = (total * time) / END;
    const t = v.effect === 'steep' ? Math.min(wanted, front) : wanted;
    const reach = 9 / k;
    const extra = ((longWaveSpeed(h) * a) / (2 * h)) * t; // soliton, in the frame of the long-wave speed
    let surface: (x: number) => number;
    if (v.effect === 'both') surface = (x) => solitary(a, k, x - extra);
    else if (v.effect === 'spread') { const f = spreading(h, k, t, false); surface = (x) => a * f(x); }
    else {
      const pts = Array.from({ length: 161 }, (_, i) => steepened(h, a, t, ((i - 80) / 80) * 1.4 * reach));
      surface = (x) => { let i = 1; while (i < pts.length - 1 && pts[i][0] < x) i += 1; const [p, q] = [pts[i - 1], pts[i]]; const u = Math.min(1, Math.max(0, (x - p[0]) / Math.max(1e-9, q[0] - p[0]))); return p[1] + (q[1] - p[1]) * u; };
    }
    const TOP = 44; // px
    const begin = 2 / k;
    lane(view, (u) => (TOP / a) * surface(u * reach + begin), [-26, 26], v.effect === 'both' ? COLORS.water : v.effect === 'spread' ? COLORS.weak : COLORS.warn, 0);
    scaleBar(view, 2 * reach, -38, 26, metres);
    view.label([-70, 44, -26], 'k-muted', 'arah jalan →');
    view.paint(kit.layer);

    const unit = 1 / k;
    const { curve } = graph(kit, [-7, 7], [-0.5, 1], [[-7, `−${formatNumber(7 * unit, 0)}`], [0, '0'], [7, formatNumber(7 * unit, 0)]], [[-0.5, '−50'], [0, '0'], [0.5, '50'], [1, '100']], 'tempat (m)', 'tinggi (% semula)');
    const shot = (f: (x: number) => number) => curve(Array.from({ length: 71 }, (_, i) => { const x = -7 + i * 0.2; return [x, f(x * unit)] as [number, number]; }));
    kit.path(shot((x) => solitary(1, k, x)), '#94a3b8', 1.2);
    kit.path(shot((x) => surface(x) / a), v.effect === 'both' ? COLORS.water : v.effect === 'spread' ? COLORS.weak : COLORS.warn, 2.4);
    legend(kit, 0, 'abu-abu: bentuk awal');

    const stood = v.effect === 'steep' && wanted >= front;
    const early = v.effect === 'steep' ? wanted < 0.3 * front : time < 1;
    const status = breaking ? 'Setinggi ini sudah pecah: rumusnya tidak berlaku' : v.effect === 'both' ? 'Dua pengaruh seimbang: bentuknya tetap' : early ? 'Baru mulai: bentuknya masih mirip' : v.effect === 'spread' ? 'Hanya menyebar: melebar dan meninggalkan riak' : stood ? 'Sisi depan sudah tegak: rumus ini berhenti di sini' : 'Hanya menegak: puncak berlari mendahului kakinya';
    const name = { both: 'Keduanya bekerja', spread: 'Hanya penyebaran', steep: 'Hanya penegakan' }[v.effect];
    texts(kit, name, seconds(t), `tinggi ${formatNumber(a, 2)} m, kedalaman ${formatNumber(h, 2)} m`, status, 'Kamera ikut laju gelombang rendah √(gh). Tinggi dilebihkan.', breaking || v.effect !== 'both' ? COLORS.warn : COLORS.good, COLORS.idle);
    return {
      formulaHtml: v.effect === 'both' ? 'η<sub>t</sub> + c₀η<sub>x</sub> + <b>(3c₀/2h) η η<sub>x</sub></b> + <b>(c₀h²/6) η<sub>xxx</sub></b> = 0' : v.effect === 'spread' ? 'η<sub>t</sub> + c₀η<sub>x</sub> + <b>(c₀h²/6) η<sub>xxx</sub></b> = 0' : 'η<sub>t</sub> + c₀η<sub>x</sub> + <b>(3c₀/2h) η η<sub>x</sub></b> = 0',
      items: [
        { label: 'Sisi depan tegak setelah (bila hanya menegak)', value: formatNumber(front, 1), unit: 'detik' },
        { label: 'Waktu khas penyebaran', value: formatNumber(spreadTime(h, k), 0), unit: 'detik' },
        { label: 'Waktu air yang ditayangkan', value: formatNumber(total, total < 10 ? 1 : 0), unit: 'detik' },
      ],
      note: 'Hanya penyebaran dan hanya penegakan adalah percobaan pikiran. Di air sungguhan keduanya selalu bekerja bersama.',
    };
  };

  const crash = (time: number): Readout => {
    const [h, a, b] = [v.depth, v.tall / 100, v.low / 100];
    const [ka, kb] = [kappa(h, a), kappa(h, b)];
    const c0 = longWaveSpeed(h);
    const closing = (c0 * (a - b)) / (2 * h);
    const span = 18 / kb / closing; // s of water time, from well apart to well apart
    const t = span * (time / END - 0.5);
    const mean = (c0 * (a + b)) / (4 * h);
    const reach = 13 / kb;
    const F = twoSolitons(h, a, b, t);
    const move = shifts(h, a, b);
    const TOP = 44;
    lane(view, (u) => (TOP / a) * F(u * reach + mean * t), [-26, 26], COLORS.water, 0);
    scaleBar(view, 2 * reach, -38, 26, metres);
    view.label([-70, 50, -26], 'k-muted', 'arah jalan →');
    view.paint(kit.layer);

    const key = `${h} ${a} ${b}`;
    if (key !== crestKey) {
      crestKey = key;
      crests = Array.from({ length: 61 }, (_, i) => {
        const s = span * (i / 60 - 0.5);
        const f = twoSolitons(h, a, b, s);
        const from = Math.min(c0 * a / (2 * h) * s, c0 * b / (2 * h) * s) - 2 * move.back;
        const to = Math.max(c0 * a / (2 * h) * s, c0 * b / (2 * h) * s) + 2 * move.back;
        const n = 500;
        const y = Array.from({ length: n + 1 }, (_, j) => f(from + ((to - from) * j) / n));
        const tops: { x: number; y: number }[] = [];
        for (let j = 1; j < n; j += 1) if (y[j] >= y[j - 1] && y[j] > y[j + 1]) {
          const part = (y[j - 1] - y[j + 1]) / (2 * (y[j - 1] - 2 * y[j] + y[j + 1])); // parabola through three points
          tops.push({ x: from + ((to - from) * (j + part)) / n, y: y[j] });
        }
        tops.sort((p, q) => q.y - p.y);
        // offset from the track each wave would follow without the other
        return { t: s, high: tops[0].x - (c0 * a / (2 * h)) * s + move.ahead / 2, low: tops[1] ? tops[1].x - (c0 * b / (2 * h)) * s - move.back / 2 : null };
      });
    }
    const size = Math.ceil((move.back * 1.15) / 2) * 2;
    const { X, Y, curve } = graph(kit, [0, span], [-size, size], [[0, '0'], [span, formatNumber(span, 0)]], [[-size, `−${size}`], [0, '0'], [size, String(size)]], 'waktu (detik)', 'geseran puncak (m)');
    kit.line(X(0), Y(0), X(span), Y(0), '#64748b', 1, '3 3');
    const track = (pick: (c: (typeof crests)[number]) => number | null, color: string) => {
      let run: [number, number][] = [];
      const flush = () => { if (run.length > 1) kit.path(curve(run), color, 2.2); run = []; };
      for (const c of crests) { const y = pick(c); if (y === null || Math.abs(y) > size || Math.abs(y - (run.at(-1)?.[1] ?? y)) > size / 2) flush(); if (y !== null && Math.abs(y) <= size) run.push([c.t + span / 2, y]); }
      flush();
    };
    track((c) => c.low, COLORS.low);
    track((c) => c.high, COLORS.tall);
    kit.line(X(t + span / 2), Y(-size), X(t + span / 2), Y(size), '#e2e8f0', 1);
    legend(kit, 0, 'kuning: yang tinggi', COLORS.tall);
    legend(kit, 1, 'hijau: yang rendah', COLORS.low);

    const near = Math.abs(t) * closing < 1.6 / kb;
    const status = near ? 'Bertemu: tingginya bukan jumlah dari keduanya' : t < 0 ? 'Yang tinggi mengejar dari belakang' : 'Keduanya utuh lagi, hanya tempatnya bergeser';
    texts(kit, 'Dua gundukan bertabrakan', seconds(t + span / 2), `tinggi ${v.tall} cm dan ${v.low} cm, kedalaman ${formatNumber(h, 2)} m`, status, 'Kamera ikut laju rata-rata. Tinggi dilebihkan.', near ? COLORS.warn : COLORS.good, COLORS.idle);
    return {
      formulaHtml: `geseran = (1/κ) ln[(κ₁ + κ₂)/(κ₁ − κ₂)]: maju <b>${formatNumber(move.ahead, 1)} m</b>, mundur <b>${formatNumber(move.back, 1)} m</b>`,
      items: [
        { label: 'Yang tinggi terdorong maju', value: formatNumber(move.ahead, 1), unit: 'm' },
        { label: 'Yang rendah tertinggal', value: formatNumber(move.back, 1), unit: 'm' },
        { label: 'Tinggi puncak sekarang', value: formatNumber(100 * peakNow(F, reach, mean * t), 1), unit: 'cm' },
      ],
      note: `Memakai penyelesaian tepat persamaan KdV. Seluruhnya ${formatNumber(span, 0)} detik, ditayangkan dalam 10 detik.`,
    };
  };
  const peakNow = (f: (x: number) => number, reach: number, shift: number) => { let top = 0; for (let i = 0; i <= 600; i += 1) top = Math.max(top, f((i / 300 - 1) * reach + shift)); return top; };

  const draw = (): Readout => {
    kit.clear();
    const readout = v.topic === 'shape' ? shape(played ?? 0) : v.topic === 'effects' ? effects(played ?? (v.effect === 'steep' ? 5 : 6)) : crash(played ?? 2.5);
    return { ...readout, done: played !== null && played >= END };
  };

  return {
    update(values) { v = values; played = null; return draw(); },
    tick(dt) { if (played === null || played >= END) played = 0; played = Math.min(END, played + dt); return draw(); },
    reset() { played = null; orbit.reset(); draw(); },
    destroy: kit.destroy,
  };
}
