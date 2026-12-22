// Menengah level, 3D: an aircraft in level supersonic flight to the left at altitude H. The Mach cone (true half-angle, one scale for
// all directions) meets the ground in a hyperbola whose tip lies a distance d behind the aircraft. The run starts with the aircraft
// at the right, passes over a listener and ends when the cone reaches that listener: only then is the boom heard. Before it is
// played the picture shows that last moment. The scale adapts so that the triangle fits; a scale bar shows it.
// Every number comes from sonicBoom() in core/physics/mach.ts.
import { sonicBoom } from '../../../core/physics/mach';
import { formatNumber } from '../../../core/format';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, cleanMach, distanceParts, fixed, mountSvg, px, rich, sig4 } from './view';

export interface BoomValues {
  mach: number;
  /** Altitude, m. */
  altitude: number;
  /** Air temperature, deg C. */
  temperature: number;
}

/** World frame in stage px: x to the right, y up from the ground, z toward the viewer; x = 0 is the middle of the stage. */
const GROUND = { left: -194, right: 192, half: 60 };
/** Where the aircraft starts and where it is when the boom reaches the listener. */
const START_X = 176;
const END_X = -116;
const MAX_HEIGHT = 128;
const MAX_DISTANCE = 252;
const RAYS = 32;
/** Length of the run, s. */
const RUN = 9;
/** Scale bar lengths to choose from, m. */
const BAR_LENGTHS = [200, 500, 1000, 2000, 5000, 10000];

export function createScene(host: HTMLElement): Scene<BoomValues> {
  const { root, svg } = mountSvg(host, 'Pesawat supersonik terbang mendatar ke kiri dengan kerucut Mach yang menyentuh tanah di belakangnya, tempat pendengar mendengar dentuman sonik');
  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: 200, cy: 204, scale: 1, yaw: 0, pitch: 0.32 };
  const view = createView3d(camera, rich);
  const orbit = attachOrbit(svg, camera, () => render());

  /** Aircraft with its nose to the left at (x, h, 0); `opacity` below 1 marks an earlier position. */
  function aircraft(x: number, h: number, opacity = 1): void {
    const flat = (points: [number, number][]) => points.map(([dx, z]): Vec3 => [x + dx, h, z]);
    view.face(flat([[8, 0], [22, 15], [27, 15], [24, 0], [27, -15], [22, -15]]), '#94a3b8', { opacity, bias: 40 });
    view.line([[x, h, 0], [x + 29, h, 0]], COLORS.aircraft, 5, { opacity, bias: 41 });
    view.face([[x + 19, h + 2, 0], [x + 28, h + 12, 0], [x + 31, h + 12, 0], [x + 29, h, 0]], '#cbd5e1', { opacity, bias: 42 });
  }

  /** Lower half of the cone with its apex at (x, h, 0), cut off by the ground and by the sides of the ground strip. */
  function cone(x: number, h: number, alpha: number): void {
    const [cos, sin] = [Math.cos(alpha), Math.sin(alpha)];
    const rim = Array.from({ length: RAYS + 1 }, (_, i): Vec3 => {
      const turn = Math.PI / 2 + (Math.PI * i) / RAYS;
      const [up, side] = [sin * Math.cos(turn), sin * Math.sin(turn)];
      const length = Math.min(
        (GROUND.right - x) / cos,
        up < -1e-9 ? h / -up : Infinity,
        Math.abs(side) > 1e-9 ? GROUND.half / Math.abs(side) : Infinity,
      );
      return [x + length * cos, h + length * up, length * side];
    });
    for (let i = 0; i < RAYS; i += 1) view.face([[x, h, 0], rim[i], rim[i + 1]], COLORS.cone, { opacity: 0.13, bias: 20, stroke: 'none' });
    view.line([[x, h, 0], rim[RAYS / 2]], COLORS.cone, 2.2, { bias: 30 });
  }
  let readout: Readout;
  let values: BoomValues;
  let time: number | null = null; // s since Mulai; null shows the finished picture

  const render = (): Readout => {
    const mach = cleanMach(values.mach);
    const { altitude } = values;
    const boom = sonicBoom(mach, altitude, values.temperature);
    const m = fixed(mach, 1);
    const c = fixed(boom.soundSpeed, 1);
    const v = fixed(boom.speed, 1);
    const h = formatNumber(altitude, 0);
    const temp = fixed(values.temperature, 0);
    const angle = fixed(boom.angle, 2);
    const d = distanceParts(boom.distanceBehind);
    const t = fixed(boom.delay, 2);
    layer.replaceChildren();

    const scale = Math.min(MAX_HEIGHT / altitude, MAX_DISTANCE / boom.distanceBehind); // px per m
    const alpha = (boom.angle * Math.PI) / 180;
    const height = altitude * scale;
    const behind = boom.distanceBehind * scale;
    const listenerX = END_X + behind;
    const progress = time === null ? 1 : Math.min(1, time / RUN);
    const arrived = progress === 1;
    const x = START_X + (END_X - START_X) * progress;
    const sinceOverhead = (listenerX - x) / scale / boom.speed; // s

    rich(layer, 'mc-strong', 8, 15, `M = ${m}, udara ${temp} °C`);
    rich(layer, 'mc-text', 8, 31, `c = ${c} m/s,  v = M c = ${v} m/s`);
    rich(layer, 'mc-strong', 392, 15, arrived ? 'DUAR! Dentuman terdengar' : sinceOverhead < 0 ? 'pesawat mendekat, belum terdengar' : 'pesawat sudah lewat, masih hening', 'end', arrived ? COLORS.cone : COLORS.listener);

    // ground strip; the part already swept by the cone is highlighted up to the hyperbola where the cone meets the ground
    const { left, right, half } = GROUND;
    view.face([[left, 0, -half], [right, 0, -half], [right, 0, half], [left, 0, half]], '#334155', { bias: -1000 });
    const trace: Vec3[] = [];
    for (let z = -half; z <= half; z += 4) trace.push([Math.min(right, x + Math.hypot(height, z) / Math.tan(alpha)), 0, z]);
    if (x + behind < right) {
      view.face([...trace, [right, 0, half], [right, 0, -half]], COLORS.swept, { bias: -900, opacity: 0.45 });
      view.line(trace, COLORS.cone, 2.2, { bias: -800 });
    }

    // flight path, altitude, cone and its half-angle
    view.line([[x, height, 0], [right, height, 0]], '#94a3b8', 1, { dash: '3 3' });
    view.line([[x, height, 0], [x, 0, 0]], '#94a3b8', 1, { dash: '3 3' });
    view.label([x, height / 2, 0], 'mc-text', `H = ${h} m`, { dx: -6, anchor: 'end' });
    cone(x, height, alpha);
    if (x < 60) {
      const arc = Array.from({ length: 13 }, (_, i): Vec3 => [x + 44 * Math.cos((alpha * i) / 12), height - 44 * Math.sin((alpha * i) / 12), 0]);
      view.line(arc, COLORS.cone, 1.3, { bias: 60 });
      view.label([x + 52 * Math.cos(alpha / 2), height - 52 * Math.sin(alpha / 2), 0], 'mc-strong', `α = ${fixed(boom.angle, 2)}°`, { dy: 4, anchor: 'start', fill: COLORS.cone });
    }
    view.arrow([x - 6, height, 0], [x - 38, height, 0], COLORS.aircraft, 3, { bias: 50 });
    if (sinceOverhead > 0 && listenerX - x > 34) {
      aircraft(listenerX, height, 0.35);
      view.label([listenerX + 6, height, 0], 'mc-muted', `${fixed(sinceOverhead, 2)} s yang lalu`, { dy: -18 });
    }
    aircraft(x, height);

    // listener
    view.line([[listenerX, 0, 0], [listenerX, 9, 0]], COLORS.listener, 6, { bias: 60 });
    view.ball([listenerX, 14, 0], 3.8, COLORS.listener, { bias: 61 });
    view.label([listenerX, 14, 0], 'mc-muted', 'pendengar', { dy: -10, fill: COLORS.listener });

    // distance d along the near edge of the ground strip
    if (x + behind < right) {
      view.line([[x, 0, half], [x + behind, 0, half]], COLORS.distance, 1.8, { bias: 100 });
      for (const end of [x, x + behind]) view.line([[end, 0, half - 9], [end, 0, half + 9]], COLORS.distance, 1.6, { bias: 100 });
      view.label([x + behind / 2, 0, half], 'mc-strong', `d = ${d.value} ${d.unit}`, { dy: 15, fill: COLORS.distance });
    }
    view.paint(layer);
    if (arrived) {
      const ear = view.at([listenerX, 14, 0]);
      for (const r of [9, 15, 21]) layer.append(svgEl('circle', { cx: px(ear.x), cy: px(ear.y), r, fill: 'none', stroke: COLORS.cone, 'stroke-width': 1.6, opacity: px(1.2 - r / 25) }));
    }

    // scale bar
    const bar = [...BAR_LENGTHS].reverse().find((length) => length * scale <= 90) ?? BAR_LENGTHS[0];
    layer.append(svgEl('line', { x1: 8, x2: px(8 + bar * scale), y1: 260, y2: 260, stroke: COLORS.aircraft, 'stroke-width': 2 }));
    rich(layer, 'mc-small', 8 + bar * scale + 5, 263, `${formatNumber(bar / 1000, 1)} km (skala menyesuaikan)`);

    rich(layer, 'mc-small', 200, 278, 'Tanah kuning: sudah dilewati dentuman, yang ikut bergerak bersama pesawat.', 'middle');
    rich(layer, 'mc-small', 200, 290, 'Hanya separuh bawah kerucut yang digambar. Geser gambar untuk memutar.', 'middle');

    readout = {
      formulaHtml:
        `c = 331,3 √(1 + T/273,15) = <b>${c} m/s</b>,  v = M c = <b>${v} m/s</b>` +
        `<br>sin α = 1 / M = 1 / ${m} → α = <b>${angle}°</b>` +
        `<br>d = H √(M<sup>2</sup> − 1) = ${h} m × √(${m}<sup>2</sup> − 1) = <b>${d.value} ${d.unit}</b>` +
        `<br>t = d / (M c) = ${sig4(boom.distanceBehind)} m / ${v} m/s = <b>${t} s</b>`,
      items: [
        { label: 'Laju bunyi di udara (c)', value: c, unit: 'm/s' },
        { label: 'Laju pesawat (v = M c)', value: v, unit: 'm/s' },
        { label: 'Setengah sudut kerucut Mach (α)', value: angle, unit: '°' },
        { label: 'Jarak kerucut di tanah di belakang pesawat (d)', value: d.value, unit: d.unit },
        { label: 'Selang waktu dentuman setelah pesawat lewat di atas (t)', value: t, unit: 's' },
      ],
      note: 'Dentuman terus ada selama pesawat terbang supersonik, bukan hanya saat pesawat melewati laju bunyi. Dalam model ini, setiap pendengar di bawah lintasan mendengarnya ketika kerucut melewatinya. Model memakai satu suhu udara untuk seluruh ketinggian, jadi garis kerucut lurus; di udara nyata laju bunyi berubah dengan ketinggian dan kerucutnya melengkung. Pada M sedikit di atas 1, pembelokan bunyi oleh lapisan udara bahkan bisa membuat dentuman tidak sampai ke tanah.',
    };
    return { ...readout, done: time !== null && arrived };
  };

  return {
    update(next: BoomValues) {
      values = next;
      time = null;
      return render();
    },
    tick(dt) {
      time = (time ?? 0) + dt;
      return render();
    },
    reset() {
      time = null;
      orbit.reset();
      if (values) render();
    },
    destroy() {
      root.remove();
    },
  };
}
