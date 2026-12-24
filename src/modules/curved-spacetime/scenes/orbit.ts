// Lanjut level: an orbit from the full relativistic orbit equation whose nearest point keeps turning, and light passing the Sun.
import { advanceExact, advanceFormula, orbitAround, sunBending } from '../../../core/physics/curved-spacetime';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, stage } from './view';

interface Values {
  topic: 'orbit' | 'light';
  size: number; // p = a (1 - e^2) in Schwarzschild radii
  e: number;
  b: number; // solar radii
}

const GRAPH = { x: 276, y: 66, width: 108, height: 130 };
const END = { orbit: 14, light: 6 };
const TURNS = 4;
const TILT = 0.95; // rad, starting pitch
const DEG = Math.PI / 180;
const FAR = 100; // drawn distance of the farthest point
const SUN = 22; // drawn radius
const SHOWN = 8 * DEG; // drawn angle per arcsecond of bending
const SIZES = Array.from({ length: 19 }, (_, i) => 10 + 5 * i);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 128, cy: 146, scale: 1, yaw: 0.2, pitch: TILT };
  const { kit, view, svg } = stage(host, 'Orbit yang titik terdekatnya terus bergeser, atau cahaya bintang yang membelok di dekat Matahari', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.15, 1.45] });
  let v: Values = { topic: 'orbit', size: 20, e: 0.5, b: 1 };
  let track = orbitAround(20, 0.5, TURNS);
  let exact: number[] = [];
  let played: number | null = null;

  const drawOrbit = (share: number): Omit<Readout, 'done'> => {
    const { points, nearest } = track;
    const time = share * points[points.length - 1].time;
    let [low, high] = [0, points.length - 1];
    while (high - low > 1) {
      const middle = (low + high) >> 1;
      if (points[middle].time <= time) low = middle;
      else high = middle;
    }
    const part = Math.min(1, (time - points[low].time) / (points[high].time - points[low].time));
    const phi = points[low].phi + part * (points[high].phi - points[low].phi);
    const r = points[low].r + part * (points[high].r - points[low].r);
    const scale = (FAR * (1 - v.e)) / v.size;
    const on = (angle: number, radius: number): Vec3 => [radius * scale * Math.cos(angle), 0, -radius * scale * Math.sin(angle)];
    const passed = nearest.filter((n) => n > 0 && n <= phi + 1e-6);
    const advance = (nearest[1] - 2 * Math.PI) / DEG;
    const simple = advanceFormula(v.size) / DEG;

    kit.clear();
    for (const ring of [0.25, 0.5, 0.75, 1]) view.line(Array.from({ length: 49 }, (_, i) => on((i / 24) * Math.PI, (FAR * ring) / scale)), '#334155', 0.8, { bias: -900 });
    view.line(Array.from({ length: 73 }, (_, i) => on((i / 36) * Math.PI, v.size / (1 + v.e * Math.cos((i / 36) * Math.PI)))), '#94a3b8', 1.2, { dash: '4 3', bias: -300 });
    const trail: Vec3[] = [];
    for (let i = 0; i <= low; i += 10) trail.push(on(points[i].phi, points[i].r));
    trail.push(on(phi, r));
    if (trail.length > 1) view.line(trail, COLORS.first, 1.8, { bias: -100 });
    [0, ...passed].forEach((angle, i) => {
      const p = on(angle, v.size / (1 + v.e));
      view.line([[0, 0, 0], p], i ? COLORS.arrow : '#ffffff', 1.6, { bias: 50 });
      view.ball(p, 3, i ? COLORS.arrow : '#ffffff', { bias: 60 });
    });
    view.ball([0, 0, 0], Math.max(4, scale), '#f59e0b', { bias: 100 });
    view.ball(on(phi, r), 5.5, COLORS.second, { bias: 300 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 100, 80, 'ukuran orbit p (× rₛ)', 'geser per putaran (°)');
    const curve = (values: number[]) => `M ${values.map((y, i) => `${X(SIZES[i]).toFixed(1)} ${Y(y).toFixed(1)}`).join(' L ')}`;
    kit.path(curve(SIZES.map((p) => advanceFormula(p) / DEG)), COLORS.light, 1.3);
    kit.path(curve(exact), COLORS.arrow, 2.2);
    kit.circle(X(v.size), Y(advance), 4, COLORS.arrow, '#0f172a');
    kit.text(326, 240, 'merah muda: penuh', 'k-muted', 'middle', COLORS.arrow);
    kit.text(326, 253, 'kuning: rumus pendek', 'k-muted', 'middle', COLORS.light);

    kit.text(12, 18, 'Orbit yang tidak menutup', 'k-strong');
    kit.text(388, 18, `geser ${formatNumber(advance, 1)}° per putaran`, 'k-strong', 'end', COLORS.arrow);
    kit.text(12, 34, `titik terdekat sudah dilewati ${passed.length} kali`, 'k-text');
    const status = passed.length ? `Titik terdekat sudah bergeser ${formatNumber((passed[passed.length - 1] - 2 * Math.PI * passed.length) / DEG, 1)}°`
      : r > points[0].r * 1.02 ? 'Tunggu sampai benda kembali ke titik terdekat' : 'Benda mulai dari titik terdekat';
    kit.text(200, 272, status, 'k-strong', 'middle', passed.length ? COLORS.warn : COLORS.good);
    kit.text(200, 288, 'Putus-putus: orbit menurut Newton, selalu menutup.', 'k-muted', 'middle');
    return {
      formulaHtml: `Δφ ≈ 6πGM/(c²a(1 − e²)) = 3π rₛ/p = 3π/${formatNumber(v.size, 0)} = <b>${formatNumber(simple, 2)}°</b>, persamaan penuh: <b>${formatNumber(advance, 2)}°</b>`,
      items: [
        { label: 'Jarak terdekat', value: formatNumber(v.size / (1 + v.e), 1), unit: 'rₛ' },
        { label: 'Jarak terjauh', value: formatNumber(v.size / (1 - v.e), 1), unit: 'rₛ' },
        { label: 'Rumus kurang dari persamaan penuh', value: formatNumber(100 * (1 - simple / advance), 1), unit: '%' },
      ],
      note: 'Orbit ini sangat dekat dengan benda yang sangat padat agar gesernya terlihat. Merkurius berada sekitar 19 juta rₛ dari Matahari, jadi gesernya hanya 0,1 detik busur per putaran. Benda pusat digambar paling sedikit sebesar titik.',
    };
  };

  // the light path lies in a plane that faces the starting view
  const flat = (x: number, u: number): Vec3 => [x, u * Math.cos(TILT), -u * Math.sin(TILT)];

  const drawLight = (share: number): Omit<Readout, 'done'> => {
    const bend = sunBending(v.b);
    const base = -46;
    const near = v.b * SUN;
    // weak-field shape of the ray: the slope changes most near the Sun
    const ray = (amount: number) => (x: number): number => base + near - (amount / 2) * (x + Math.hypot(x, near) - near);
    const full = ray(bend * SHOWN);
    const half = ray((bend / 2) * SHOWN);
    const list = (f: (x: number) => number) => Array.from({ length: 41 }, (_, i) => -108 + (218 * i) / 40).map((x) => flat(x, f(x)));
    const slope = (full(110) - full(106)) / 4;
    const [star, earth] = [flat(-108, full(-108)), flat(110, full(110))];
    const seen = flat(-108, full(110) - slope * 218);
    kit.clear();
    for (let k = 0; k <= 4; k += 1) view.line([flat(-108, -76 + k * 38), flat(114, -76 + k * 38)], '#334155', 0.7, { bias: -900 });
    for (let k = -3; k <= 3; k += 1) view.line([flat(k * 38, -76), flat(k * 38, 76)], '#334155', 0.7, { bias: -900 });
    view.ball(flat(0, base), SUN, '#f59e0b', { bias: -50 });
    view.line(list(half), '#94a3b8', 1.4, { dash: '3 3', bias: 5 });
    view.line([earth, seen], COLORS.arrow, 1.2, { dash: '5 4', bias: 4 });
    view.line(list(full), COLORS.light, 2.2, { bias: 10 });
    view.ball(star, 4.5, '#ffffff', { bias: 20 });
    view.ball(seen, 4.5, COLORS.arrow, { bias: 20 });
    view.ball(earth, 7, COLORS.second, { bias: 20 });
    if (share < 1) view.ball(flat(-108 + 218 * share, full(-108 + 218 * share)), 4, '#ffffff', { bias: 40 });
    view.label(star, 'k-text', 'bintang', { dx: -6, dy: 18, anchor: 'start' });
    view.label(seen, 'k-text', 'tampak di sini', { dx: -6, dy: -9, anchor: 'start', fill: COLORS.arrow });
    view.label(earth, 'k-text', 'Bumi', { dy: 21 });
    view.paint(kit.layer);

    const { X, Y } = axes(kit, GRAPH, 5, 2, 'jarak lewat b (× R☉)', 'belokan (″)');
    const curve = (factor: number) => `M ${Array.from({ length: 41 }, (_, i) => 1 + i / 10).map((b) => `${X(b).toFixed(1)} ${Y(factor * sunBending(b)).toFixed(1)}`).join(' L ')}`;
    kit.path(curve(1), COLORS.light, 2.2);
    kit.path(curve(0.5), '#94a3b8', 1.4);
    kit.circle(X(v.b), Y(bend), 4, COLORS.light, '#0f172a');
    kit.text(326, 240, 'kuning: waktu dan ruang', 'k-muted', 'middle', COLORS.light);
    kit.text(326, 253, 'abu-abu: waktu saja', 'k-muted', 'middle');

    kit.text(12, 18, 'Cahaya lewat dekat Matahari', 'k-strong');
    kit.text(388, 18, `belok ${formatNumber(bend, 2)}″`, 'k-strong', 'end', COLORS.light);
    kit.text(12, 34, `lewat pada ${formatNumber(v.b, 1)} jari-jari Matahari dari pusat`, 'k-text');
    kit.text(200, 272, v.b === 1 ? 'Menyerempet tepi Matahari: belokan paling besar' : 'Makin jauh dari Matahari, belokannya makin kecil', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, 'Sudut belok digambar jauh lebih besar dari aslinya.', 'k-muted', 'middle');
    return {
      formulaHtml: `α = 4GM/(c²b) = 1,75″/${formatNumber(v.b, 1)} = <b>${formatNumber(bend, 2)}″</b>`,
      items: [
        { label: 'Bagian dari lengkungan waktu', value: formatNumber(bend / 2, 2), unit: '″' },
        { label: 'Bagian dari lengkungan ruang', value: formatNumber(bend / 2, 2), unit: '″' },
        { label: 'Belokan seluruhnya', value: formatNumber(bend, 2), unit: '″' },
      ],
      note: '1″ (detik busur) adalah 1/3.600 derajat. Titik putih hanya menunjukkan arah cahaya. Pembagian waktu dan ruang berlaku untuk koordinat yang biasa dipakai pada gravitasi lemah.',
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const share = (played ?? end) / end;
    return { ...(v.topic === 'orbit' ? drawOrbit(share) : drawLight(share)), done: played !== null && played >= end };
  };

  return {
    update(values) {
      if (values.e !== v.e || !exact.length) exact = SIZES.map((p) => advanceExact(p, values.e) / DEG);
      v = values;
      track = orbitAround(v.size, v.e, TURNS);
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
