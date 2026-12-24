// Menengah level: a triangle on a sphere with an arrow carried round it, two flight routes, and a clock thrown upwards.
import { carry, clockGain, FREE_FALL_TOP, GLOBE, greatCircle, place, triangle, TRIP, tripGain, tripHeight, turned, type Vector } from '../../../core/physics/curved-spacetime';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, globe, inFront, lift, onGlobe, parallel, stage } from './view';

interface Values {
  topic: 'triangle' | 'flight' | 'clock';
  latitude: number; // degrees
  wide: number; // degrees of longitude
  top: number; // m
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const END = { triangle: 9, flight: 7, clock: 6 };
const PARTS = 40; // steps along one side
const TICK = 1e-16; // s, unit of the clock graph
const DEG = Math.PI / 180;
const latitudeOf = (p: Vector) => Math.asin(Math.max(-1, Math.min(1, p[1]))) / DEG;
const longitudeOf = (p: Vector) => Math.atan2(p[0], p[2]) / DEG;
const signed = (x: number, digits: number) => {
  const text = formatNumber(Math.abs(x), digits);
  return text === '0' ? text : `${x < 0 ? '−' : '+'}${text}`;
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.2, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Segitiga di bola dunia, dua rute penerbangan, atau jam yang dilempar ke atas', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.05, 1.2] });
  let v: Values = { topic: 'triangle', latitude: 0, wide: 90, top: 4.9 };
  let shape = triangle(0, 90);
  let trip = carry(shape.points, PARTS);
  let route: Vector[] = [];
  let played: number | null = null;

  const drawTriangle = (share: number): Omit<Readout, 'done'> => {
    const index = Math.round(share * 3 * PARTS);
    const now = trip[index];
    const home = trip[trip.length - 1];
    const back = share >= 1;
    const total = shape.excess + 180;
    kit.clear();
    globe(view, camera);
    // fill: strips between the pole and the lower side
    const low = trip.slice(PARTS, 2 * PARTS + 1).map((s) => s.at);
    for (let i = 0; i < PARTS; i += 4) {
      const [p, q] = [low[i], low[i + 4]];
      const [ps, qs] = [greatCircle([0, 1, 0], p, 6), greatCircle([0, 1, 0], q, 6)];
      for (let k = 0; k < 6; k += 1) {
        const corners = [ps[k], ps[k + 1], qs[k + 1], qs[k]].map((c) => lift(c));
        if (corners.every((c) => inFront(camera, c))) view.face(corners, COLORS.path, { opacity: 0.28, bias: 150, stroke: 'none' });
      }
    }
    onGlobe(view, camera, trip.map((s) => s.at), COLORS.path, 2.2);
    const arrow = (at: Vector, along: Vector, color: string, width: number, bias: number) => {
      const from = lift(at, 88);
      if (!inFront(camera, from)) return;
      view.arrow(from, [0, 1, 2].map((i) => from[i] + along[i] * 27) as unknown as Vec3, color, width, { bias });
      view.ball(from, 3, color, { bias });
    };
    arrow(trip[0].at, trip[0].arrow, '#ffffff', 2.5, 600);
    for (const k of [PARTS / 2, PARTS, 1.5 * PARTS, 2 * PARTS, 2.5 * PARTS]) if (k < index) arrow(trip[k].at, trip[k].arrow, '#9d4b73', 2, 500);
    arrow(now.at, now.arrow, COLORS.arrow, 3, 700);
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 90, 120, 'luas (juta km²)', 'kelebihan sudut (°)');
    kit.line(X(0), Y(0), X((120 * DEG * GLOBE ** 2) / 1e6), Y(120), COLORS.path, 2);
    kit.circle(X(shape.area / 1e6), Y(shape.excess), 4, '#ffffff', '#0f172a');
    kit.text(326, 240, 'putih: arah awal', 'k-muted', 'middle', '#ffffff');
    kit.text(326, 253, 'merah muda: arah kini', 'k-muted', 'middle', COLORS.arrow);

    const digits = shape.excess < 10 ? 2 : 1;
    kit.text(12, 18, 'Segitiga di bola dunia', 'k-strong');
    kit.text(388, 18, `jumlah sudut ${formatNumber(total, digits)}°`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `luas ${formatNumber(shape.area / 1e6, 2)} juta km²`, 'k-text');
    const status = back ? `Panah pulang dengan arah terputar ${formatNumber(shape.excess, digits)}°` : 'Panah dibawa berkeliling tanpa pernah diputar';
    kit.text(200, 272, status, 'k-strong', 'middle', back ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Tiap sisi adalah jalan terlurus. Seret untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `kelebihan = luas/R² = ${formatNumber(shape.area / 1e6, 2)}/${formatNumber(GLOBE ** 2 / 1e6, 2)} = ${formatNumber(shape.excess * DEG, 4)} rad = <b>${formatNumber(shape.excess, 2)}°</b>`,
      items: [
        { label: 'Sudut di kutub', value: formatNumber(shape.angles[0], 1), unit: '°' },
        { label: 'Dua sudut bawah, masing-masing', value: formatNumber(shape.angles[1], 1), unit: '°' },
        { label: 'Panah terputar setelah pulang', value: formatNumber(turned(trip[0].arrow, home.arrow), 2), unit: '°' },
      ],
      note: 'Sisi bawah adalah jalan terpendek antara dua sudut bawah, bukan garis lintang. Segitiga di kertas datar selalu berjumlah 180°.',
    };
  };

  const drawFlight = (share: number): Omit<Readout, 'done'> => {
    const flown = share * shape.parallel;
    const same = v.latitude === 0;
    const short = Math.min(1, flown / shape.short);
    const [west, east] = [-v.wide / 2, v.wide / 2];
    kit.clear();
    globe(view, camera);
    onGlobe(view, camera, parallel(v.latitude, west, east), COLORS.first, same ? 5 : 2.4);
    onGlobe(view, camera, route, COLORS.path, 2.4, 320);
    for (const [l, name] of [[west, 'A'], [east, 'B']] as const) {
      const p = lift(place(v.latitude, l));
      if (!inFront(camera, p)) continue;
      view.ball(p, 3.5, '#ffffff', { bias: 400 });
      view.label(p, 'k-strong', name, { dy: 16 });
    }
    const slow = place(v.latitude, west + v.wide * share);
    const quick = route[Math.round(short * (route.length - 1))];
    for (const [p, color] of [[slow, COLORS.first], [quick, COLORS.path]] as const) {
      const q = lift(p, 90);
      if (inFront(camera, q)) view.ball(q, 5.5, color, { bias: 600 });
    }
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 120, 90, 'bujur dari A (°)', 'lintang (°)');
    kit.line(X(0), Y(v.latitude), X(v.wide), Y(v.latitude), COLORS.first, same ? 4 : 2);
    kit.path(`M ${route.map((p) => `${X(longitudeOf(p) - west).toFixed(1)} ${Y(latitudeOf(p)).toFixed(1)}`).join(' L ')}`, COLORS.path, 2);
    kit.circle(X(v.wide * share), Y(v.latitude), 3.5, COLORS.first);
    kit.circle(X(longitudeOf(quick) - west), Y(latitudeOf(quick)), 3.5, COLORS.path);
    kit.text(326, 240, 'hijau: lingkaran besar', 'k-muted', 'middle', COLORS.path);
    kit.text(326, 253, 'jingga: garis lintang', 'k-muted', 'middle', COLORS.first);

    const saved = shape.parallel - shape.short;
    const savedText = formatNumber(saved, saved < 10 ? 1 : 0);
    kit.text(12, 18, 'Dua rute dari A ke B', 'k-strong');
    kit.text(388, 18, same ? 'sama panjang' : `hemat ${savedText} km`, 'k-strong', 'end', COLORS.path);
    kit.text(12, 34, `hijau ${formatNumber(shape.short, 0)} km, jingga ${formatNumber(shape.parallel, 0)} km`, 'k-text');
    const status = same ? 'Khatulistiwa sendiri adalah jalan terlurus'
      : short >= 1 ? 'Rute hijau tiba lebih dulu, padahal di peta melengkung' : 'Kedua pesawat terbang dengan laju yang sama';
    kit.text(200, 272, status, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Grafik kanan adalah peta datar dari kedua rute.', 'k-muted', 'middle');
    return {
      formulaHtml: `lintang: R cos φ Δλ = ${formatNumber(shape.parallel, 0)} km, lingkaran besar: <b>${formatNumber(shape.short, 0)} km</b>`,
      items: [
        { label: 'Rute lingkaran besar', value: formatNumber(shape.short, 0), unit: 'km' },
        { label: 'Rute garis lintang', value: formatNumber(shape.parallel, 0), unit: 'km' },
        { label: 'Lintang tertinggi rute hijau', value: formatNumber(latitudeOf(route[40]), 1), unit: '°' },
      ],
      note: `Bumi dianggap bola berjari-jari ${formatNumber(GLOBE, 0)} km. Angin, cuaca, dan wilayah terlarang diabaikan.`,
    };
  };

  const drawClock = (share: number): Omit<Readout, 'done'> => {
    const gain = tripGain(v.top, share);
    const whole = tripGain(v.top);
    const height = tripHeight(v.top, share);
    const free = Math.abs(v.top - FREE_FALL_TOP) < 0.05;
    const at = (s: number, h: number, z = 0): Vec3 => [-88 + 176 * s, -76 + h * 14.5, z];
    const path = (top: number, to: number) => Array.from({ length: 33 }, (_, i) => at((i / 32) * to, tripHeight(top, (i / 32) * to)));
    kit.clear();
    for (let k = 0; k < 5; k += 1) view.face([at(0, 2 * k, -16), at(1, 2 * k, -16), at(1, 2 * k + 2, -16), at(0, 2 * k + 2, -16)], ['#1e293b', '#25344c', '#2c405e', '#334b70', '#3a5783'][k], { bias: -600, stroke: 'none' });
    view.box([0, -79, 0], [176, 6, 32], COLORS.earth, { bias: -500 });
    for (const h of [0, 5, 10]) {
      view.line([at(0, h, -16), at(1, h, -16)], '#94a3b8', 0.7, { bias: -400, dash: '2 3' });
      view.label(at(0, h, -16), 'k-muted', `${h} m`, { dx: -4, dy: 3, anchor: 'end' });
    }
    view.line(path(FREE_FALL_TOP, 1), COLORS.path, 1.6, { dash: '4 3', bias: -100 });
    if (v.top > 0) view.line(path(v.top, share), COLORS.first, 2.6, { bias: 20 });
    const clock = (p: Vec3, color: string, bias: number) => {
      const ring = Array.from({ length: 21 }, (_, i): Vec3 => [p[0] + 9 * Math.sin((i / 10) * Math.PI), p[1] + 9 * Math.cos((i / 10) * Math.PI), p[2]]);
      view.face(ring, '#f8fafc', { bias, stroke: 'none' });
      view.line(ring, color, 2.4, { bias: bias + 1 });
      const turn = share * 2 * Math.PI;
      view.line([p, [p[0] + 7 * Math.sin(turn), p[1] + 7 * Math.cos(turn), p[2]]], '#0f172a', 1.8, { bias: bias + 2 });
    };
    clock(at(share, 0.62, 14), COLORS.second, 100);
    clock(at(share, height + 0.62), COLORS.first, 60);
    view.label([0, -82, 16], 'k-text', 'waktu berjalan ke kanan', { dy: 18 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 10, 4, 'tinggi lemparan (m)', 'jam unggul (10⁻¹⁶ s)');
    kit.path(`M ${Array.from({ length: 40 }, (_, i) => (i / 39) * 9.8).map((h) => `${X(h).toFixed(1)} ${Y(tripGain(h).total / TICK).toFixed(1)}`).join(' L ')}`, COLORS.path, 2);
    kit.circle(X(v.top), Y(whole.total / TICK), 4, COLORS.first, '#0f172a');
    kit.text(326, 240, 'jingga: jam dilempar', 'k-muted', 'middle', COLORS.first);
    kit.text(326, 253, 'biru: jam di lantai', 'k-muted', 'middle', COLORS.second);

    kit.text(12, 18, 'Jam yang dilempar ke atas', 'k-strong');
    kit.text(388, 18, `selisih ${signed(gain.total / TICK, 2)} × 10⁻¹⁶ s`, 'k-strong', 'end', COLORS.first);
    kit.text(12, 34, `tinggi ${formatFixed(height, 1)} m, waktu ${formatFixed(share * TRIP, 1)} s`, 'k-text');
    const status = free ? 'Lemparan bebas: jamnya mencatat waktu paling lama'
      : v.top === 0 ? 'Jam tetap di lantai: tidak ada yang unggul'
      : v.top < FREE_FALL_TOP ? 'Terlalu rendah: kurang untung dari ketinggian' : 'Terlalu tinggi: rugi karena harus bergerak cepat';
    kit.text(200, 272, status, 'k-strong', 'middle', free ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Garis hijau: jalan bola yang benar-benar bebas.', 'k-muted', 'middle');
    return {
      formulaHtml: `laju jam naik gh/c² = 9,81 × ${formatNumber(v.top, 1)}/c² = <b>${formatSci(clockGain(v.top), 2)}</b> di titik tertinggi`,
      items: [
        { label: 'Untung karena tinggi', value: signed(whole.height / TICK, 2), unit: '× 10⁻¹⁶ s' },
        { label: 'Rugi karena bergerak', value: signed(whole.motion / TICK, 2), unit: '× 10⁻¹⁶ s' },
        { label: 'Selisih setelah 2 s', value: signed(whole.total / TICK, 2), unit: '× 10⁻¹⁶ s' },
      ],
      note: 'Setiap lemparan berangkat dan kembali dalam 2 s. Selain lemparan bebas, jam harus dibawa oleh tangan atau mesin. Jarum kedua jam tampak sama karena bedanya terlalu kecil untuk digambar.',
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const share = (played ?? end) / end;
    const readout = v.topic === 'triangle' ? drawTriangle(share) : v.topic === 'flight' ? drawFlight(share) : drawClock(played === null ? 0.5 : share);
    return { ...readout, done: played !== null && played >= end };
  };

  return {
    update(values) {
      v = values;
      shape = triangle(v.latitude, v.wide);
      trip = carry(shape.points, PARTS);
      route = greatCircle(shape.points[1], shape.points[2], 80);
      played = null;
      return draw();
    },
    tick(dt) {
      const end = END[v.topic];
      if (played === null || played >= end) played = 0;
      played = Math.min(end, played + dt);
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
