// Dasar level: a ball is rolled from the centre of a frictionless turntable (radius R = 2 m) towards a red target mark on the
// edge. Left panel: seen from outside (inertial frame) the ball goes straight while the table and its mark turn underneath.
// Right panel: seen from the table (rotating frame) the same ball follows a curved path and misses the mark, to the right for a
// counter-clockwise table and to the left for a clockwise one. One run lasts until the ball reaches the edge (t = R/v), then the
// clock stops (Mulai/Ulang). Both tables are solids seen from above at a slant and turn together when dragged. Every position comes from inertialPosition and rotatingFramePosition in core/physics/coriolis.ts.
import {
  edgeTime,
  inertialPosition,
  rotatingFramePosition,
  rotatingPathLength,
  rpmToRadPerSec,
  turntableAngle,
  TURNTABLE_RADIUS,
} from '../../../core/physics/coriolis';
import { arc, around, BEHIND } from '../../../core/picture3d';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, createView3d, type Camera, type Vec3, type View3d } from '../../../core/view3d';
import { COLORS, clean, fixed, mountSvg, num, rich, sig } from './view';

export interface CarouselValues {
  /** Turntable speed, revolutions per minute. */
  rpm: number;
  /** Ball speed in the inertial frame, m/s. */
  speed: number;
  /** 'ccw' (counter-clockwise, positive omega) or 'cw'. */
  direction: string;
}

const R = TURNTABLE_RADIUS;
const SCALE = 42; // px per metre
const RIM = R * SCALE; // px
const CENTER: Vec3 = [0, 0, 0]; // middle of the table top
const BALL = 5; // px
const CY = 118;
const LEFT_CX = 100;
const RIGHT_CX = 300;
const MIN_REAL_SECONDS = 3; // a short run is slowed down so it lasts at least this long on screen
const SAMPLES = 100;

/** Degrees with at most one decimal. */
const deg = (rad: number): string => num((rad * 180) / Math.PI, 1);

export function createScene(host: HTMLElement): Scene<CarouselValues> {
  const { root, svg } = mountSvg(
    host,
    'Dua gambar meja putar yang sama: kiri dilihat dari luar, bola bergerak lurus sementara meja berputar; kanan dilihat dari atas meja yang ikut berputar, lintasan bola melengkung',
  );
  // static parts: headings and the two table outlines
  rich(svg, 'co-strong', LEFT_CX, 16, 'Dari luar (kerangka diam)', 'middle');
  rich(svg, 'co-small', LEFT_CX, 28, 'bola lurus, meja berputar di bawahnya', 'middle');
  rich(svg, 'co-strong', RIGHT_CX, 16, 'Dari atas meja (ikut berputar)', 'middle');
  rich(svg, 'co-small', RIGHT_CX, 28, 'meja diam, lintasan bola melengkung', 'middle');

  const layer = svgEl('g');
  svg.append(layer);
  const camera: Camera = { cx: LEFT_CX, cy: CY, scale: 1, yaw: 0, pitch: 0.7 };
  const rightCamera: Camera = { ...camera, cx: RIGHT_CX };
  const outside = createView3d(camera, rich);
  const onTable = createView3d(rightCamera, rich);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.4, 1.2] });

  /** The turntable on its foot, turned by `angle`, with spokes and the target flag (at +x when the angle is 0). */
  function table(view: View3d, angle: number): void {
    view.cylinder([0, -62, 0], 44, 6, '#475569', { bias: 3 * BEHIND });
    view.cylinder([0, -56, 0], 12, 44, '#475569', { bias: 2 * BEHIND });
    view.cylinder([0, -14, 0], RIM, 14, COLORS.tableEdge, { bias: BEHIND, top: '#26344b' });
    for (let k = 0; k < 8; k++) view.line([CENTER, around(CENTER, RIM, angle + (k * Math.PI) / 4, 'level')], COLORS.spoke, 1, { bias: BEHIND / 2 });
    view.cylinder(CENTER, 2.5, 2, COLORS.tableEdge, { bias: BEHIND / 3 });
    // target mark on the edge, straight ahead of the throw at t = 0
    const foot = around(CENTER, RIM, angle, 'level');
    const lift = (y: number, out = 0): Vec3 => [foot[0] + out * Math.cos(angle), y, foot[2] - out * Math.sin(angle)];
    view.line([foot, lift(24)], COLORS.target, 2.5);
    view.face([lift(24), lift(19, 11), lift(14)], COLORS.target);
    view.ball(foot, 3, COLORS.target);
  }

  let values: CarouselValues = { rpm: 15, speed: 2, direction: 'ccw' };
  let omega = 0;
  let tEdge = 1;
  let rate = 1;
  let t = 0;

  function setup(): void {
    const w = rpmToRadPerSec(Math.max(0, values.rpm));
    omega = values.direction === 'cw' ? -w : w;
    tEdge = edgeTime(values.speed);
    rate = tEdge / Math.max(tEdge, MIN_REAL_SECONDS);
  }

  /** Point of the table (m, in either frame) on its top, `lift` px above it. */
  const spot = ({ x, y }: { x: number; y: number }, lift = 0.5): Vec3 => [x * SCALE, lift, -y * SCALE];

  /** Path of the ball over the table until `time`. */
  function curve(time: number): Vec3[] {
    const count = Math.max(1, Math.ceil((SAMPLES * time) / tEdge));
    return Array.from({ length: count + 1 }, (_, i) => spot(rotatingFramePosition(values.speed, omega, (time * i) / count)));
  }

  function draw(): void {
    const time = Math.min(t, tEdge);
    const finished = t >= tEdge;
    const angle = turntableAngle(omega, time);
    layer.replaceChildren();

    Object.assign(rightCamera, { yaw: camera.yaw, pitch: camera.pitch });
    const flat = BEHIND / 4; // lines painted on the table, under everything that stands on it
    const aim = [spot({ x: 0, y: 0 }), spot({ x: R, y: 0 })];

    // ---- left: inertial frame
    table(outside, angle);
    outside.line(aim, COLORS.ghost, 1, { dash: '3 3', bias: flat });
    const pi = inertialPosition(values.speed, time);
    if (pi.x > 0) outside.line([aim[0], spot(pi)], COLORS.straight, 2.5, { bias: flat + 1 });
    outside.ball(spot(pi, BALL), BALL, COLORS.ball, { bias: 20 });
    // direction of rotation: an arc arrow outside the rim
    if (omega !== 0) {
      const [from, to] = omega > 0 ? [-2.18, -1] : [-0.96, -2.14];
      const radius = RIM + 9;
      outside.line(arc(CENTER, radius, from, to, 'level'), COLORS.rotation, 2);
      outside.arrow(around(CENTER, radius, to, 'level'), around(CENTER, radius, to + 0.1 * Math.sign(omega), 'level'), COLORS.rotation, 2);
    }
    outside.paint(layer);
    const turning = omega === 0 ? 'meja diam (0 rpm)' : omega > 0 ? 'meja berlawanan arah jarum jam' : 'meja searah jarum jam';
    rich(layer, 'co-small', LEFT_CX, 238, turning, 'middle', COLORS.rotation);

    // ---- right: rotating frame
    table(onTable, 0);
    onTable.line(aim, COLORS.ghost, 1, { dash: '3 3', bias: flat });
    onTable.line(curve(tEdge), COLORS.ghost, 1.2, { dash: '3 3', opacity: 0.7, bias: flat });
    if (time > 0) onTable.line(curve(time), COLORS.path, 2.5, { bias: flat + 1 });
    const pr = rotatingFramePosition(values.speed, omega, time);
    onTable.ball(spot(pr, BALL), BALL, COLORS.ball, { bias: 20 });
    if (finished && omega !== 0) onTable.line(arc(spot(pr), 10, 0, 2 * Math.PI, 'level'), COLORS.ball, 1.5, { bias: 10 });
    onTable.label([RIM, 24, 0], 'co-small', 'tujuan', { dy: -5, fill: COLORS.target });
    onTable.paint(layer);
    const turn = omega === 0 ? 'tidak membelok' : omega > 0 ? 'membelok ke kanan' : 'membelok ke kiri';
    rich(layer, 'co-small', RIGHT_CX, 238, `bola ${turn}`, 'middle', COLORS.path);

    // ---- bottom line: time and angle
    rich(layer, 'co-text', 200, 256, `t = ${fixed(time, 3)} s dari ${fixed(tEdge, 3)} s,  meja sudah berputar ${deg(Math.abs(angle))}°`, 'middle');
    rich(layer, 'co-small', 200, 272, `R = ${num(R, 0)} m,  v = ${fixed(values.speed, 1)} m/s,  ${num(values.rpm, 0)} rpm = ${sig(Math.abs(omega))} rad/s`, 'middle');
    if (finished) rich(layer, 'co-small', 200, 286, 'Bola sampai di tepi. Tekan Mulai untuk mengulang.', 'middle', COLORS.ball);
  }

  function readout(): Readout {
    const time = Math.min(t, tEdge);
    const done = t >= tEdge;
    const angle = turntableAngle(omega, time);
    const total = turntableAngle(omega, tEdge);
    const now = rotatingFramePosition(values.speed, omega, time);
    const end = rotatingFramePosition(values.speed, omega, tEdge);
    const arc = R * Math.abs(total);
    const pathOnTable = rotatingPathLength(values.speed, omega, tEdge);
    const pathOutside = inertialPosition(values.speed, tEdge).x;
    const pair = (p: { x: number; y: number }) => `${num(clean(p.x, R), 3)}; ${num(clean(p.y, R), 3)}`;
    const dirText = omega > 0 ? 'berlawanan arah jarum jam' : omega < 0 ? 'searah jarum jam' : 'meja diam';
    const turn = omega === 0 ? 'tidak membelok (lurus)' : omega > 0 ? 'ke kanan' : 'ke kiri';
    const rateText =
      rate < 0.95 ? ` Waktu pada layar berjalan ${num(1 / rate, 1)} kali lebih lambat dari waktu sebenarnya supaya gerakannya mudah diikuti.` : '';
    let note =
      'Dari luar, tidak ada gaya mendatar pada bola (meja licin), jadi bola bergerak lurus dengan laju tetap. Meja berputar di bawahnya, sehingga dilihat dari atas meja lintasannya melengkung. Meja berlawanan arah jarum jam membuat bola tampak membelok ke kanan, searah jarum jam ke kiri.' +
      (Math.abs(total) >= 2 * Math.PI - 1e-9 ? ' Meja berputar satu putaran atau lebih selama bola meluncur, jadi titik tiba bisa dekat lagi dengan tanda tujuan (tepat di tanda bila putarannya bulat).' : '') +
      rateText;
    if (time === 0) note = `Tekan Mulai untuk meluncurkan bola. ${note}`;
    if (done) note = `Selesai: bola sampai di tepi. ${note}`;
    return {
      formulaHtml:
        `t = R / v = ${num(R, 0)} / ${fixed(values.speed, 1)} = <b>${fixed(tEdge, 3)} s</b>,  ω = 2π × ${num(values.rpm, 0)} / 60 = <b>${sig(Math.abs(omega))} rad/s</b>` +
        `<br>sudut putar meja = ω t = ${sig(Math.abs(omega))} × ${fixed(tEdge, 3)} = ${sig(Math.abs(total))} rad = <b>${deg(Math.abs(total))}°</b>,  busur tepi = R ω t = <b>${sig(arc)} m</b>` +
        `<br>posisi di kerangka meja: (x; y) = (r cos(−ωt); r sin(−ωt)), r = v t`,
      items: [
        { label: 'Arah putar meja', value: dirText },
        { label: 'Laju putar meja (ω)', value: sig(Math.abs(omega)), unit: 'rad/s' },
        { label: 'Laju bola (v)', value: fixed(values.speed, 1), unit: 'm/s' },
        { label: 'Waktu sampai tepi (t = R/v)', value: fixed(tEdge, 3), unit: 's' },
        { label: 'Waktu berjalan', value: fixed(time, 3), unit: 's' },
        { label: 'Sudut putar meja sejauh ini', value: `${deg(Math.abs(angle))}°` },
        { label: 'Posisi bola sekarang di kerangka meja (x; y)', value: pair(now), unit: 'm' },
        { label: 'Sudut putar meja sampai bola di tepi (ωt)', value: `${deg(Math.abs(total))}°` },
        { label: 'Titik tiba di kerangka meja (x; y)', value: pair(end), unit: 'm' },
        { label: 'Arah belok di atas meja', value: turn },
        { label: 'Busur tepi meja selama bola meluncur (R ω t)', value: sig(arc), unit: 'm' },
        { label: 'Panjang lintasan dilihat dari meja', value: sig(pathOnTable), unit: 'm' },
        { label: 'Panjang lintasan dilihat dari luar', value: sig(pathOutside), unit: 'm' },
      ],
      note,
      done,
    };
  }

  return {
    update(next: CarouselValues) {
      values = next;
      t = 0;
      setup();
      draw();
      return readout();
    },
    tick(dt: number) {
      if (t < tEdge) {
        t = Math.min(tEdge, t + dt * rate);
        draw();
      }
      return readout();
    },
    reset() {
      t = 0;
      orbit.reset();
      draw();
    },
    destroy() {
      root.remove();
    },
  };
}
