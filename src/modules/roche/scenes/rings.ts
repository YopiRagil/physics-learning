// Dasar level: pieces of Saturn's rings, each on its own orbit, and a loose ice moon that comes too close.
import { FLUID, orbitPeriod, orbitRate, orbitSpeed, RINGS, rocheLimit, SATURN, stretch } from '../../../core/physics/roche';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { band, chance, circle, COLORS, dot, frame, onPlane, planetBall, plot, stage, steps } from './view';

interface Values {
  topic: 'rings' | 'tear';
  piece: number; // thousands of km
  moon: number; // thousands of km
}

const END = { rings: 14, tear: 21 };
const HOURS = 3; // of real time per second on screen
const RATE = HOURS * 3600;
const OUTER = 135; // thousands of km, the piece to compare with
const ICE = 800; // kg/m^3, example: loose, porous ice
const LIMIT = rocheLimit(SATURN, ICE, FLUID) / 1e6;
const HOLD = 2; // s, before the moon comes apart
const SIZE = 7; // drawn radius of the moon

const PIECES = Array.from({ length: 84 }, (_, k) => {
  const ring = RINGS[k % 3];
  return { a: ring.from + (ring.to - ring.from) * chance(k), start: 2 * Math.PI * chance(k + 500) };
});
/** Lumps of the moon: places in a ball of radius 1. */
const LUMPS: Vec3[] = Array.from({ length: 200 }, (_, k): Vec3 => [2 * chance(3 * k) - 1, 2 * chance(3 * k + 1) - 1, 2 * chance(3 * k + 2) - 1]).filter((p) => Math.hypot(...p) <= 1).slice(0, 60);

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 148, scale: 1, yaw: 0.2, pitch: 0.55 };
  const { kit, view, svg } = stage(host, 'Saturnus dengan cincin dari bongkahan es yang mengorbit sendiri-sendiri, atau bulan es yang tercerai karena terlalu dekat', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.2, 1.4] });
  let v: Values = { topic: 'rings', piece: 90, moon: 100 };
  let played: number | null = null;

  const drawRings = (t: number): Omit<Readout, 'done'> => {
    const k = 0.8;
    const angle = (a: number) => orbitRate(SATURN, a * 1e6) * RATE * t;
    kit.clear();
    planetBall(view, camera, (SATURN.radius / 1e6) * k, SATURN.color);
    for (const ring of RINGS) band(view, ring.from * k, ring.to * k, ring.color, 0.5);
    for (const p of PIECES) dot(view, onPlane(p.a * k, p.start + angle(p.a)), 1.9, COLORS.ice, 0.5);
    const near = onPlane(v.piece * k, angle(v.piece));
    const far = onPlane(OUTER * k, angle(OUTER));
    view.ball(near, 5, COLORS.piece, { bias: 3 });
    view.ball(far, 5, COLORS.far, { bias: 3 });
    view.paint(kit.layer);

    const map = frame(kit, [70, 140], [10, 30], [[70, '70'], [105, '105'], [140, '140']], [[10, '10'], [20, '20'], [30, '30']], 'jarak (ribu km)', 'laju (km/s)');
    const speed = (a: number) => orbitSpeed(SATURN, a * 1e6) / 1000;
    const whole = speed(105) / 105;
    plot(kit, map, steps(70, 140), (a) => whole * a, COLORS.dim, 1.2);
    plot(kit, map, steps(70, 140), speed, COLORS.path);
    kit.circle(map.X(OUTER), map.Y(speed(OUTER)), 4, COLORS.far, '#0f172a');
    kit.circle(map.X(v.piece), map.Y(speed(v.piece)), 4, COLORS.piece, '#0f172a');
    kit.text(330, 240, 'hijau: bongkahan', 'k-muted', 'middle', COLORS.path);
    kit.text(330, 253, 'abu-abu: andai padat', 'k-muted', 'middle');

    const [mine, other] = [v.piece, OUTER].map((a) => orbitPeriod(SATURN, a * 1e6) / 3600);
    const turns = (t * HOURS) / mine;
    const rest = (t * HOURS) / other;
    kit.text(12, 18, 'Cincin Saturnus', 'k-strong');
    kit.text(388, 18, `kuning ${formatNumber(mine, 1)} jam`, 'k-strong', 'end', COLORS.piece);
    kit.text(12, 34, `${formatNumber(v.piece, 0)} ribu km, sudah ${formatNumber(turns, 1)} putaran`, 'k-text');
    const same = v.piece === OUTER;
    kit.text(200, 272, same ? 'Jaraknya sama, jadi lajunya juga sama' : `Yang dalam lebih cepat: ${formatNumber(turns, 1)} lawan ${formatNumber(rest, 1)} putaran`, 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, `Titik: bongkahan es, sangat diperbesar. 1 detik di layar = ${HOURS} jam.`, 'k-muted', 'middle');
    return {
      formulaHtml: `v = √(G M / r) = <b>${formatNumber(speed(v.piece), 1)}</b> km/s`,
      items: [
        { label: 'Satu putaran bongkahan kuning', value: formatNumber(mine, 1), unit: 'jam' },
        { label: 'Satu putaran bongkahan merah muda', value: formatNumber(other, 1), unit: 'jam' },
        { label: 'Laju bongkahan merah muda', value: formatNumber(speed(OUTER), 1), unit: 'km/s' },
      ],
      note: 'Hanya cincin utama C, B, dan A yang digambar, dengan 84 titik. Jumlah bongkahan sebenarnya tidak terhitung. Bongkahan merah muda tetap di 135 ribu km. Saturnus digambar bulat, padahal sedikit pepat.',
    };
  };

  const drawTear = (t: number): Omit<Readout, 'done'> => {
    const k = 0.58;
    const torn = v.moon < LIMIT;
    const since = Math.max(0, t - HOLD);
    const long = stretch(v.moon, LIMIT);
    const turn = orbitRate(SATURN, v.moon * 1e6) * RATE * t;
    const start = orbitRate(SATURN, v.moon * 1e6) * RATE * HOLD;
    const rate = (r: number) => orbitRate(SATURN, (r / k) * 1e6) * RATE;
    kit.clear();
    planetBall(view, camera, (SATURN.radius / 1e6) * k, SATURN.color);
    circle(view, v.moon * k, '#64748b', 0.8);
    circle(view, LIMIT * k, COLORS.warn, 1.4, '4 3');
    // the long side points at the planet; the short sides shrink so that the volume stays the same
    const [a, b] = [SIZE * long ** (2 / 3), SIZE / long ** (1 / 3)];
    for (const [x, y, z] of LUMPS) {
      const r = v.moon * k + x * a;
      const side = (z * b) / (v.moon * k);
      const angle = torn && since > 0 ? start + side + rate(r) * since : turn + side;
      dot(view, onPlane(r, angle, y * b * (torn ? Math.exp(-since / 3) : 1)), torn && since > 0 ? 2.6 : 3.4, COLORS.ice, 1);
    }
    view.label(onPlane(LIMIT * k, -Math.PI / 2), 'k-text', 'batas Roche', { dy: 14, fill: COLORS.warn });
    view.paint(kit.layer);

    const map = frame(kit, [60, 200], [1, 2.2], [[100, '100'], [200, '200']], [[1, '1'], [1.5, '1,5'], [2, '2']], 'jarak (ribu km)', 'panjang / lebar bulan');
    plot(kit, map, steps(LIMIT, 200), (d) => stretch(d, LIMIT), COLORS.path);
    kit.line(map.X(LIMIT), 66, map.X(LIMIT), 196, COLORS.warn, 1.2, '4 3');
    kit.text(map.X(LIMIT) - 5, 120, 'tercerai', 'k-muted', 'end', COLORS.warn);
    kit.circle(map.X(v.moon), torn ? 190 : map.Y(long), 4, '#ffffff', '#0f172a');
    kit.text(330, 240, `batas ${formatNumber(LIMIT, 0)} ribu km`, 'k-muted', 'middle', COLORS.warn);

    const edge = LUMPS.map(([x]) => v.moon * k + x * a);
    const wrapped = (rate(Math.min(...edge)) - rate(Math.max(...edge))) * since >= 2 * Math.PI;
    kit.text(12, 18, 'Bulan es yang longgar', 'k-strong');
    kit.text(388, 18, torn ? (since > 0 ? 'tercerai' : 'ditarik memanjang') : 'tetap utuh', 'k-strong', 'end', torn ? COLORS.warn : COLORS.good);
    kit.text(12, 34, `jarak ${formatNumber(v.moon, 0)} ribu km dari pusat Saturnus`, 'k-text');
    const status = !torn ? (long > 1.3 ? 'Di luar batas: lonjong, tetapi tetap utuh' : 'Jauh di luar batas: hampir bulat dan utuh')
      : since === 0 ? 'Terlalu dekat: sisi dekatnya ditarik jauh lebih kuat'
      : wrapped ? 'Bongkahannya sudah melingkar menjadi cincin' : 'Bagian dalam mendahului, bagian luar tertinggal';
    kit.text(200, 272, status, 'k-strong', 'middle', torn ? COLORS.warn : COLORS.good);
    kit.text(200, 288, `Bulan digambar terlalu besar. 1 detik di layar = ${HOURS} jam.`, 'k-muted', 'middle');
    return {
      formulaHtml: torn ? `${formatNumber(v.moon, 0)} ribu km &lt; ${formatNumber(LIMIT, 0)} ribu km: <b>di dalam batas Roche</b>` : `${formatNumber(v.moon, 0)} ribu km &gt; ${formatNumber(LIMIT, 0)} ribu km: <b>di luar batas Roche</b>`,
      items: [
        { label: 'Batas Roche', value: formatNumber(LIMIT, 0), unit: 'ribu km' },
        { label: 'Satu putaran', value: formatNumber(orbitPeriod(SATURN, v.moon * 1e6) / 3600, 1), unit: 'jam' },
        { label: 'Panjang dibagi lebar', value: torn ? 'tidak bertahan' : formatNumber(long, 1) },
      ],
      note: 'Bulan contoh ini tumpukan es berongga (800 kg/m³) tanpa kekuatan. Lonjongnya perkiraan. Bulan sungguhan jauh lebih kecil daripada gambar, jadi cincinnya terbentuk jauh lebih lambat dan tabrakan antarbongkahan ikut berperan.',
    };
  };

  const draw = (): Readout => {
    const end = END[v.topic];
    const t = played ?? (v.topic === 'tear' && v.moon < LIMIT ? 0 : 5);
    return { ...(v.topic === 'rings' ? drawRings(t) : drawTear(t)), done: played !== null && played >= end };
  };

  return {
    update(values) {
      v = values;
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
