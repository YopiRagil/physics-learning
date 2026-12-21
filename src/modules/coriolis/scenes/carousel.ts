// Dasar level: a ball is rolled from the centre of a frictionless turntable (radius R = 2 m) towards a red target mark on the
// edge. Left panel: seen from outside (inertial frame) the ball goes straight while the table and its mark turn underneath.
// Right panel: seen from the table (rotating frame) the same ball follows a curved path and misses the mark, to the right for a
// counter-clockwise table and to the left for a clockwise one. One run lasts until the ball reaches the edge (t = R/v), then the
// clock stops (Mulai/Ulang). Every position comes from inertialPosition and rotatingFramePosition in core/physics/coriolis.ts.
import {
  edgeTime,
  inertialPosition,
  rotatingFramePosition,
  rotatingPathLength,
  rpmToRadPerSec,
  turntableAngle,
  TURNTABLE_RADIUS,
} from '../../../core/physics/coriolis';
import { svgEl } from '../../../core/svg';
import type { Readout, Scene } from '../../../core/types';
import { COLORS, arrow, clean, fixed, mountSvg, num, pathData, px, rich, sig } from './view';

export interface CarouselValues {
  /** Turntable speed, revolutions per minute. */
  rpm: number;
  /** Ball speed in the inertial frame, m/s. */
  speed: number;
  /** 'ccw' (counter-clockwise, positive omega) or 'cw'. */
  direction: string;
}

const R = TURNTABLE_RADIUS;
const SCALE = 38; // px per metre
const CY = 138;
const LEFT_CX = 100;
const RIGHT_CX = 300;
const MIN_REAL_SECONDS = 3; // a short run is slowed down so it lasts at least this long on screen
const SAMPLES = 160;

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

  /** Draws a table (disc, spokes, target flag at +x) into a group centred at (cx, CY). */
  function table(cx: number): SVGGElement {
    const g = svgEl('g');
    g.append(svgEl('circle', { cx, cy: CY, r: R * SCALE, fill: COLORS.table, stroke: COLORS.tableEdge, 'stroke-width': 2 }));
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      g.append(svgEl('line', { x1: cx, y1: CY, x2: px(cx + R * SCALE * Math.cos(a)), y2: px(CY - R * SCALE * Math.sin(a)), stroke: COLORS.spoke, 'stroke-width': 1 }));
    }
    // target mark on the edge, straight ahead of the throw at t = 0
    g.append(svgEl('line', { x1: px(cx + R * SCALE), y1: CY, x2: px(cx + R * SCALE), y2: CY - 14, stroke: COLORS.target, 'stroke-width': 2 }));
    g.append(svgEl('polygon', { points: `${px(cx + R * SCALE)},${CY - 14} ${px(cx + R * SCALE + 9)},${CY - 10.5} ${px(cx + R * SCALE)},${CY - 7}`, fill: COLORS.target }));
    g.append(svgEl('circle', { cx: px(cx + R * SCALE), cy: CY, r: 3, fill: COLORS.target }));
    g.append(svgEl('circle', { cx, cy: CY, r: 2.5, fill: COLORS.tableEdge }));
    return g;
  }

  const leftTable = table(LEFT_CX);
  const rightTable = table(RIGHT_CX);
  svg.append(leftTable, rightTable);
  const layer = svgEl('g');
  svg.append(layer);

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

  function rotatingPoint(time: number): { x: number; y: number } {
    const p = rotatingFramePosition(values.speed, omega, time);
    return { x: RIGHT_CX + p.x * SCALE, y: CY - p.y * SCALE };
  }

  function curve(time: number): string {
    const count = Math.max(1, Math.ceil((SAMPLES * time) / tEdge));
    const pts = [];
    for (let i = 0; i <= count; i++) pts.push(rotatingPoint((time * i) / count));
    return pathData(pts);
  }

  function draw(): void {
    const time = Math.min(t, tEdge);
    const finished = t >= tEdge;
    const angle = turntableAngle(omega, time);
    leftTable.setAttribute('transform', `rotate(${(-(angle * 180) / Math.PI).toFixed(2)} ${LEFT_CX} ${CY})`);
    layer.replaceChildren();

    // ---- left: inertial frame
    const edgeX = LEFT_CX + R * SCALE;
    layer.append(svgEl('line', { class: 'co-guide', x1: LEFT_CX, y1: CY, x2: px(edgeX), y2: CY }));
    const pi = inertialPosition(values.speed, time);
    const bx = LEFT_CX + pi.x * SCALE;
    if (pi.x > 0) layer.append(svgEl('line', { class: 'co-curve', x1: LEFT_CX, y1: CY, x2: px(bx), y2: CY, stroke: COLORS.straight }));
    layer.append(svgEl('circle', { cx: px(bx), cy: CY, r: 5, fill: COLORS.ball, stroke: '#0f172a', 'stroke-width': 1.2 }));
    // direction of rotation: an arc arrow outside the rim
    if (omega !== 0) {
      const rr = R * SCALE + 9;
      const a0 = (-125 * Math.PI) / 180;
      const a1 = (-55 * Math.PI) / 180;
      const [from, to] = omega > 0 ? [a0, a1] : [a1, a0];
      const pts = [];
      for (let i = 0; i <= 20; i++) {
        const a = from + ((to - from) * i) / 20;
        pts.push({ x: LEFT_CX + rr * Math.cos(a), y: CY - rr * Math.sin(a) });
      }
      layer.append(svgEl('path', { d: pathData(pts), fill: 'none', stroke: COLORS.rotation, 'stroke-width': 2 }));
      const end = pts[pts.length - 1];
      const prev = pts[pts.length - 3];
      arrow(layer, prev.x, prev.y, end.x + (end.x - prev.x) * 1.5, end.y + (end.y - prev.y) * 1.5, COLORS.rotation, 2);
      rich(layer, 'co-small', LEFT_CX, CY + rr + 13, omega > 0 ? 'meja berlawanan arah jarum jam' : 'meja searah jarum jam', 'middle', COLORS.rotation);
    } else {
      rich(layer, 'co-small', LEFT_CX, CY + R * SCALE + 22, 'meja diam (0 rpm)', 'middle', COLORS.rotation);
    }

    // ---- right: rotating frame
    layer.append(svgEl('line', { class: 'co-guide', x1: RIGHT_CX, y1: CY, x2: px(RIGHT_CX + R * SCALE), y2: CY }));
    layer.append(svgEl('path', { class: 'co-ghost', d: curve(tEdge) }));
    if (time > 0) layer.append(svgEl('path', { class: 'co-curve', d: curve(time), stroke: COLORS.path }));
    const pr = rotatingPoint(time);
    layer.append(svgEl('circle', { cx: px(pr.x), cy: px(pr.y), r: 5, fill: COLORS.ball, stroke: '#0f172a', 'stroke-width': 1.2 }));
    if (finished && omega !== 0) layer.append(svgEl('circle', { cx: px(pr.x), cy: px(pr.y), r: 9, fill: 'none', stroke: COLORS.ball, 'stroke-width': 1.5 }));
    rich(layer, 'co-small', RIGHT_CX + R * SCALE + 4, CY - 18, 'tujuan', 'end', COLORS.target);
    const turn = omega === 0 ? 'tidak membelok' : omega > 0 ? 'membelok ke kanan' : 'membelok ke kiri';
    rich(layer, 'co-small', RIGHT_CX, CY + R * SCALE + 22, `bola ${turn}`, 'middle', COLORS.path);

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
      draw();
    },
    destroy() {
      root.remove();
    },
  };
}
