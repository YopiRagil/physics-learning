// Lanjut level: a circular loop against a teardrop (clothoid) loop of the same height, and the g-force along both.
import { clothoid, extendTrack, GRAVITY, pointAt, ride, seatForce, type RideSample, type TrackPoint } from '../../../core/physics/roller-coaster';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { COLORS, drawCar, drawGround, drawTrack, placed, stage, type Place } from './view';

type Shape = 'clothoid' | 'circle';

interface Values {
  height: number;
  speed: number;
  shape: Shape;
}

const FLAT = 5; // m of level track before and after the loop
const GRAPH = { x: 266, y: 66, width: 118, height: 150 };
const SHAPE_COLORS: Record<Shape, string> = { clothoid: '#38bdf8', circle: '#facc15' };
const NAMES: Record<Shape, string> = { clothoid: 'tetesan air', circle: 'lingkaran' };

function build(shape: Shape, height: number): { track: TrackPoint[]; loop: number } {
  const level = extendTrack([{ s: 0, x: 0, y: 0, angle: 0, curvature: 0 }], FLAT, () => 0, 20);
  if (shape === 'circle') {
    const loop = Math.PI * height;
    return { track: extendTrack(extendTrack(level, loop, () => 2 / height, 400), FLAT, () => 0, 20), loop };
  }
  const { rate, half } = clothoid(height);
  return { track: extendTrack(extendTrack(level, 2 * half, (s) => rate * (s < half ? s : 2 * half - s), 400), FLAT, () => 0, 20), loop: 2 * half };
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 122, cy: 226, scale: 1, yaw: 0.25, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Kereta melewati loop, dan grafik gaya g sepanjang loop untuk bentuk lingkaran dan bentuk tetesan air', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { height: 20, speed: 25, shape: 'clothoid' };
  let track: TrackPoint[] = [];
  let loop = 1;
  let run: RideSample[] = [];
  let place: Place = { scale: 1, x0: 0, side: () => 0 };
  let curves: Record<Shape, { part: number; g: number }[]> = { clothoid: [], circle: [] };
  let time = 0;

  /** g-force along the first pass of a loop, as far as the car gets. */
  const profile = (shape: Shape) => {
    const made = build(shape, v.height);
    const points: { part: number; g: number }[] = [];
    for (let i = 0; i <= 160; i += 1) {
      const p = pointAt(made.track, FLAT + 1e-6 + (made.loop - 2e-6) * (i / 160));
      const speed2 = v.speed ** 2 - 2 * GRAVITY * p.y;
      if (speed2 < 0) break;
      const curvature = shape === 'circle' ? 2 / v.height : p.curvature;
      points.push({ part: i / 160, g: seatForce(Math.sqrt(speed2), curvature, p.angle) });
    }
    return points;
  };

  const draw = (): Readout => {
    const now = run[Math.min(run.length - 1, Math.round(time / 0.01))];
    const end = run[run.length - 1].time;
    const spot = pointAt(track, now.s);
    const part = (now.s - FLAT) / loop;
    const inLoop = part >= 0 && part <= 1;
    const curvature = !inLoop ? 0 : v.shape === 'circle' ? 2 / v.height : spot.curvature;
    const g = seatForce(now.speed, curvature, spot.angle);
    const topSpeed2 = v.speed ** 2 - 2 * GRAVITY * v.height;
    const curve = curves[v.shape];
    const most = Math.max(...curve.map((p) => p.g));
    const reaches = topSpeed2 > 0;
    const topG = reaches ? curve[80].g : 0;

    kit.clear();
    drawGround(view, -112, 112, 30);
    drawTrack(view, track, place, { supports: false });
    const at = drawCar(view, placed(place, spot, 6, spot.angle), spot.angle);
    view.label(at, 'k-strong', `${formatFixed(g, 1)} g`, { dy: -18, fill: SHAPE_COLORS[v.shape] });
    view.paint(kit.layer);

    const high = Math.max(4, Math.ceil(Math.max(...curves.circle.map((p) => p.g), ...curves.clothoid.map((p) => p.g)) / 2) * 2);
    const low = -2;
    const X = (p: number) => GRAPH.x + p * GRAPH.width;
    const Y = (value: number) => GRAPH.y + (GRAPH.height * (high - value)) / (high - low);
    kit.path(`M ${GRAPH.x} ${GRAPH.y} V ${GRAPH.y + GRAPH.height}`, 'var(--c-stage-muted)', 1);
    kit.line(GRAPH.x, Y(0), GRAPH.x + GRAPH.width, Y(0), 'var(--c-stage-muted)', 1);
    kit.text(GRAPH.x - 18, GRAPH.y - 10, 'gaya g', 'k-muted');
    for (const mark of [low, 0, high / 2, high]) kit.text(GRAPH.x - 5, Y(mark) + 3.5, formatNumber(mark, 0), 'k-muted', 'end');
    kit.text(X(0), GRAPH.y + GRAPH.height + 14, 'masuk', 'k-muted');
    kit.text(X(0.5), GRAPH.y + GRAPH.height + 14, 'puncak', 'k-muted', 'middle');
    kit.text(X(1), GRAPH.y + GRAPH.height + 14, 'keluar', 'k-muted', 'end');
    kit.line(X(0.5), GRAPH.y, X(0.5), GRAPH.y + GRAPH.height, '#334155', 1, '2 3');
    for (const shape of ['circle', 'clothoid'] as const) {
      const chosen = shape === v.shape;
      const d = `M ${curves[shape].map((p) => `${X(p.part).toFixed(1)} ${Y(p.g).toFixed(1)}`).join(' L ')}`;
      kit.path(d, SHAPE_COLORS[shape], chosen ? 2.4 : 1);
    }
    if (inLoop) kit.circle(X(part), Y(g), 4, '#ffffff', '#0f172a');
    kit.line(258, 30, 274, 30, SHAPE_COLORS.clothoid, v.shape === 'clothoid' ? 2.4 : 1);
    kit.text(278, 34, 'tetesan', 'k-text');
    kit.line(324, 30, 340, 30, SHAPE_COLORS.circle, v.shape === 'circle' ? 2.4 : 1);
    kit.text(344, 34, 'lingkaran', 'k-text');

    kit.text(12, 18, `Loop ${NAMES[v.shape]}, ${v.height} m`, 'k-strong');
    kit.text(12, 34, `${formatFixed(Math.abs(now.speed), 1)} m/s`, 'k-text');
    kit.text(200, 272, reaches ? `Gaya terbesar ${formatFixed(most, 1)} g, di puncak ${formatFixed(topG, 1)} g` : 'Kurang cepat: kereta berhenti lalu mundur', 'k-strong', 'middle', reaches ? SHAPE_COLORS[v.shape] : COLORS.heat);
    kit.text(200, 288, 'Garis tebal: bentuk yang dipilih. Geser gambar untuk memutar.', 'k-muted', 'middle');
    return {
      formulaHtml: `gaya g = v² / (g R) + cos θ; di dasar lingkaran = v₀² / (g R) + 1 = <b>${formatFixed(curves.circle[0].g, 2)} g</b>`,
      items: [
        { label: 'Gaya terbesar, tetesan air', value: formatFixed(Math.max(...curves.clothoid.map((p) => p.g)), 2), unit: 'g' },
        { label: 'Gaya terbesar, lingkaran', value: formatFixed(Math.max(...curves.circle.map((p) => p.g)), 2), unit: 'g' },
        { label: 'Gaya di puncak, bentuk dipilih', value: reaches ? formatFixed(topG, 2) : 'tidak sampai', unit: reaches ? 'g' : '' },
        { label: 'Kelajuan di puncak', value: reaches ? formatFixed(Math.sqrt(topSpeed2), 2) : 'tidak sampai', unit: reaches ? 'm/s' : '' },
        { label: 'Jari-jari lengkung di puncak: tetesan; lingkaran', value: `${formatFixed(1 / (clothoid(v.height).rate * clothoid(v.height).half), 1)}; ${formatFixed(v.height / 2, 1)}`, unit: 'm' },
      ],
      note: 'Tanpa gesekan. Kereta dikunci pada rel, jadi nilai negatif berarti penumpang ditahan sabuk pengaman. 1 g adalah gaya kursi saat duduk diam.',
      done: time >= end,
    };
  };

  return {
    update(values) {
      v = values;
      ({ track, loop } = build(v.shape, v.height));
      run = ride(track, v.speed, 0, 30);
      const xs = track.map((p) => p.x);
      const [left, right] = [Math.min(...xs), Math.max(...xs)];
      // one scale for both shapes (the teardrop is the wider one), so that their sizes can be compared
      const widest = build('clothoid', v.height).track;
      place = { scale: Math.min(150 / v.height, 212 / widest[widest.length - 1].x), x0: (left + right) / 2, side: (s) => 12 * (1 - 2 * Math.min(1, Math.max(0, (s - FLAT) / loop))) };
      curves = { clothoid: profile('clothoid'), circle: profile('circle') };
      time = 0;
      return draw();
    },
    tick(dt) {
      const end = run[run.length - 1].time;
      if (time >= end) time = 0;
      time = Math.min(end, time + dt);
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
