// Dasar level: a body that floats or sinks with the air in its lungs, and strokes that push water back.
import { BODY, bodyDensity, drift, evenAir, netLift, PUSH, strokes, TISSUE, WATERS, type WaterKey } from '../../../core/physics/swimming';
import { STANDARD_GRAVITY } from '../../../core/physics/constants';
import { formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { axes, COLORS, drawPool, drawSwimmer, niceMax, stage } from './view';

interface Values {
  show: string;
  water: string;
  air: number; // L
  force: number; // N
  rate: number; // strokes per minute
}

const G = { x: 276, y: 66, width: 108, height: 130 };
const PLAY = 10;
const SCALE = 52; // px per m
const POOL = 1.4; // m
const SINK = 1.2; // m, deepest place of the body

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 122, scale: 1, yaw: -0.35, pitch: 0.26 };
  const { kit, view, svg } = stage(host, 'Perenang di kolam: mengapung atau tenggelam menurut isi paru-paru, atau mendorong air ke belakang untuk maju, dengan grafik', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { show: 'swim', water: 'fresh', air: 5.5, force: 100, rate: 60 };
  let played: number | null = null;

  const floating = (): Readout => {
    const water = WATERS[v.water as WaterKey] ?? WATERS.fresh;
    const density = bodyDensity(v.air);
    const net = netLift(v.air, water.density);
    const even = evenAir(water.density);
    const up = net > 0;
    const path = drift(v.air, water.density, 0.6, SINK, PLAY);
    const depth = played === null ? (up ? 0 : SINK) : path[Math.min(path.length - 1, Math.floor(played * 20))];
    const time = played ?? 0;
    const y = -5 - depth * SCALE;
    const out = up ? (1 - density / water.density) * 100 : 0;

    drawPool(view, -POOL * SCALE - 8, 0, time);
    const body = drawSwimmer(view, { origin: [0, y, 0], at: 0.86, tilt: 0, scale: SCALE, arms: [-2.8, -2.8], kick: 0 });
    const r = 4 + v.air * 0.9;
    for (const z of [-4, 4]) view.ball(body.on(0.44, 0.04, z), r * 0.75, '#bae6fd', { bias: 60, opacity: 0.8 });
    const chest = body.on(0.5);
    const hip = body.on(0.8);
    view.arrow([chest[0], chest[1] + 5, 0], [chest[0], chest[1] + 5 + 36, 0], COLORS.lift, 4.5, { bias: 300 });
    view.arrow([hip[0], hip[1] - 5, 0], [hip[0], hip[1] - 5 - 36, 0], COLORS.weight, 4.5, { bias: 300 });
    view.paint(kit.layer);

    // own axes: the density starts at 960
    const X = (air: number) => G.x + ((air - 1) / 5) * G.width;
    const Y = (d: number) => G.y + G.height * (1 - (d - 960) / 100);
    kit.path(`M ${G.x} ${G.y} V ${G.y + G.height} H ${G.x + G.width}`, 'var(--c-stage-muted)', 1);
    kit.text(G.x - 20, G.y - 12, 'massa jenis (kg/m³)', 'k-muted');
    for (const d of [960, 1000, 1050]) kit.text(G.x - 4, Y(d) + 3.5, String(d), 'k-muted', 'end');
    for (const air of [1, 3.5, 6]) kit.text(X(air), 210, formatNumber(air, 1), 'k-muted', 'middle');
    kit.text(330, 224, 'udara di paru-paru (L)', 'k-muted', 'middle');
    kit.line(G.x, Y(water.density), G.x + G.width, Y(water.density), COLORS.lift, 1.4, '4 3');
    kit.path(`M ${[1, 2, 3, 4, 5, 6].map((air) => `${X(air).toFixed(1)} ${Y(bodyDensity(air)).toFixed(1)}`).join(' L ')}`, COLORS.cap, 2);
    kit.circle(X(v.air), Y(density), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, `putus-putus: ${water.name}`, 'k-muted', 'middle');

    kit.text(12, 18, up ? 'Mengapung' : 'Tenggelam', 'k-strong');
    kit.text(388, 18, `badan ${formatNumber(density, 0)} kg/m³`, 'k-strong', 'end', up ? COLORS.good : COLORS.warn);
    kit.text(12, 34, up ? `terendam penuh, gaya apung lebih ${formatNumber(net, 1)} N` : `terendam penuh, berat lebih ${formatNumber(-net, 1)} N`, 'k-text');
    kit.text(200, 272, `Badan lebih ${up ? 'ringan' : 'berat'} daripada air sebanyak itu: ${up ? (depth === 0 ? 'mengapung' : 'naik') : depth === SINK ? 'diam di dasar' : 'turun'}`, 'k-strong', 'middle', up ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: gaya apung. Merah: berat. Bola muda: paru-paru.', 'k-muted', 'middle');
    return {
      formulaHtml: `massa jenis badan = m / V = ${formatNumber(BODY.mass, 0)} kg / ${formatNumber(TISSUE * 1000 + v.air, 1)} L = <b>${formatNumber(density, 0)} kg/m³</b>`,
      items: [
        { label: 'Berat', value: formatNumber(BODY.mass * STANDARD_GRAVITY, 0), unit: 'N' },
        { label: 'Gaya apung saat terendam penuh', value: formatNumber(BODY.mass * STANDARD_GRAVITY + net, 0), unit: 'N' },
        up ? { label: 'Bagian badan di atas air', value: formatNumber(out, 1), unit: '%' } : { label: 'Udara agar mulai mengapung', value: formatNumber(even, 1), unit: 'L' },
      ],
      note: 'Badan contoh 70 kg. Orang lain bisa lebih mudah atau lebih sulit mengapung, tergantung lemak, otot, dan tulangnya. Paru-paru dianggap tidak menciut di kedalaman.',
      done: played !== null && played >= PLAY,
    };
  };

  const swimming = (): Readout => {
    const water = WATERS[v.water as WaterKey] ?? WATERS.fresh;
    const run = strokes(v.force, v.rate, water.density, PLAY);
    const time = played ?? PLAY;
    const at = Math.min(run.speed.length - 1, Math.round(time * 50));
    const [speed, distance] = [run.speed[at], run.distance[at]];
    const period = 60 / v.rate;
    const number = Math.floor(time / period + 1e-9);
    const phase = played === null ? 0.24 : time - number * period;
    const pushing = phase < PUSH;
    const part = Math.min(1, phase / PUSH);
    const [active, other] = [-Math.PI * part, Math.PI * (1 - part)];
    const arms: [number, number] = number % 2 === 0 ? [active, other] : [other, active];
    const long = strokes(v.force, v.rate, water.density, 30);
    const per = Math.round(period * 50);
    const last = Math.floor(long.distance.length / per) * per - 1;
    const reach = long.distance[last] - long.distance[last - per];

    drawPool(view, -POOL * SCALE - 8, distance * SCALE, time);
    const body = drawSwimmer(view, { origin: [-6, -5, 0], at: 0.86, tilt: 0, scale: SCALE, arms, kick: 0.09 * Math.sin(time * 14) });
    const hand = body.hands[number % 2];
    if (pushing) {
      const size = 14 + 24 * (v.force / 200);
      view.arrow(hand, [hand[0] - size, hand[1], hand[2]], COLORS.lift, 4.5, { bias: 300 });
      const head = body.on(0);
      view.arrow([head[0] + 3, head[1] + 1, 0], [head[0] + 3 + size, head[1] + 1, 0], COLORS.push, 4.5, { bias: 300 });
    }
    // water thrown back by the last push
    for (let i = 0; i < 9; i += 1) {
      const p: Vec3 = [hand[0] - (pushing ? 4 : 26) - ((i * 7 + phase * 60) % 34), Math.min(-4, (pushing ? hand[1] : -12) - 5 + ((i * 5) % 12)), hand[2] + ((i * 3) % 9) - 4];
      if (p[0] > -96) view.ball(p, 1.7, '#bae6fd', { bias: 250, opacity: 0.8 });
    }
    view.paint(kit.layer);

    const top = niceMax(Math.max(...run.speed) * 1.1);
    const { X, Y } = axes(kit, G, PLAY, top, 'waktu (s)', 'laju (m/s)');
    kit.path(`M ${run.speed.filter((_, i) => i % 5 === 0).map((s, i) => `${X(i / 10).toFixed(1)} ${Y(s).toFixed(1)}`).join(' L ')}`, COLORS.push, 1.8);
    kit.circle(X(time), Y(speed), 4.5, '#ffffff', '#0f172a');
    kit.text(326, 240, 'naik tiap tangan mendorong', 'k-muted', 'middle');

    kit.text(12, 18, `Laju ${formatNumber(speed, 2)} m/s`, 'k-strong');
    kit.text(388, 18, `${formatNumber(reach / period, 2)} m/s rata-rata`, 'k-strong', 'end', COLORS.good);
    kit.text(12, 34, `sudah maju ${formatNumber(distance, 1)} m dalam ${formatNumber(time, 1)} s`, 'k-text');
    kit.text(200, 272, pushing ? 'Air didorong ke belakang, badan terdorong ke depan' : 'Meluncur: tidak ada dorongan, air memperlambat badan', 'k-strong', 'middle', pushing ? COLORS.good : COLORS.warn);
    kit.text(200, 288, 'Biru: gaya pada air. Hijau: gaya pada perenang, sama besar.', 'k-muted', 'middle');
    return {
      formulaHtml: `gaya pada air = gaya pada perenang = <b>${formatNumber(v.force, 0)} N</b>, arahnya berlawanan`,
      items: [
        { label: 'Jarak tiap kayuhan', value: formatNumber(reach, 2), unit: 'm' },
        { label: 'Jeda antarkayuhan', value: formatNumber(period, 2), unit: 's' },
        { label: 'Waktu untuk 25 m pada laju rata-rata', value: formatNumber((25 * period) / reach, 0), unit: 's' },
      ],
      note: 'Tiap kayuhan dianggap mendorong 0,5 s dengan gaya tetap. Dorongan kaki tidak dihitung. Laju rata-rata dan jarak tiap kayuhan diambil setelah lajunya mapan.',
      done: played !== null && played >= PLAY,
    };
  };

  const draw = (): Readout => {
    kit.clear();
    return v.show === 'float' ? floating() : swimming();
  };

  return {
    update(values) {
      v = values;
      played = null;
      return draw();
    },
    tick(dt) {
      if (played === null || played >= PLAY) played = 0;
      played = Math.min(PLAY, played + dt);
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
