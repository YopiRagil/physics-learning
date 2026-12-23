// Dasar level: a ray enters a straight step-index fibre from air and is either guided in a zig-zag or leaks into the cladding.
// The fibre is a see-through 3D rod; the ray lies in the upright plane through its axis. This view exaggerates the slope (vertical stretch, stated on screen); the lower view of one reflection has true angles.
import { formatFixed } from '../../../core/format';
import { acceptanceAngle, criticalAngle } from '../../../core/physics/fiber';
import { atInterface } from '../../../core/physics/optics';
import { animatedScene } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, createFiberKit, fibre, lightRay, type FiberKit } from './view';

interface Values {
  angle: number;
  core: number;
  cladding: string;
}
type Point = [number, number];

const DEG = Math.PI / 180;
const STRETCH = 3;
const LEFT = 100;
const RIGHT = 344;
const AXIS = 122;
const CORE = 24;
const CLAD = 48;
const AIR_RAY = 70;
/** Drawn speed of the light dot, px/s. */
const DOT_SPEED = 90;
/** Lower view: the reflection point on the boundary. */
const HIT: Point = [200, 224];

const toPath = (points: Point[]): string => points.map(([x, y], i) => `${i ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)}`).join(' ');

/** Point at distance s along a polyline. */
function pointAt(points: Point[], s: number): Point {
  let rest = s;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const length = Math.hypot(x1 - x0, y1 - y0);
    if (rest <= length && length > 0) return [x0 + ((x1 - x0) * rest) / length, y0 + ((y1 - y0) * rest) / length];
    rest -= length;
  }
  return points[points.length - 1];
}

/** Drawn slope (px up per px along) of a ray `angle` degrees from the fibre axis. */
const slope = (angle: number): number => STRETCH * Math.tan(angle * DEG);

/** Polyline of the ray inside the fibre. `leakAngle` is the angle from the axis in the cladding, or null when guided. */
function insidePath(inner: number, leakAngle: number | null): { points: Point[]; bounces: number; leaks: boolean } {
  const points: Point[] = [[LEFT, AXIS]];
  const m = slope(inner);
  if (m === 0) return { points: [...points, [RIGHT, AXIS]], bounces: 0, leaks: false };
  let x = LEFT;
  let y = AXIS;
  let up = true;
  let bounces = 0;
  for (;;) {
    const edge = up ? AXIS - CORE : AXIS + CORE;
    const next = x + Math.abs(edge - y) / m;
    if (next > RIGHT) {
      points.push([RIGHT, y + (up ? -1 : 1) * (RIGHT - x) * m]);
      return { points, bounces, leaks: false };
    }
    x = next;
    y = edge;
    points.push([x, y]);
    if (leakAngle !== null) {
      const mc = slope(leakAngle);
      const run = mc > 0 ? Math.min(RIGHT - x, (CLAD - CORE) / mc) : RIGHT - x;
      points.push([x + run, y - run * mc]);
      return { points, bounces, leaks: true };
    }
    bounces += 1;
    up = !up;
  }
}

/** Two decimals, or three when the incidence and critical angles would otherwise look equal on screen. */
function angleDigits(incidence: number, critical: number | null): number {
  return critical !== null && formatFixed(incidence, 2) === formatFixed(critical, 2) ? 3 : 2;
}

function drawBoundary(kit: FiberKit, incidence: number, critical: number | null, refracted: number | null, sameIndex: boolean): void {
  const [hx, hy] = HIT;
  const digits = angleDigits(incidence, critical);
  const ray = (angle: number, length: number, side: -1 | 1, below: boolean): Point => [
    hx + side * length * Math.sin(angle * DEG),
    hy + (below ? 1 : -1) * length * Math.cos(angle * DEG),
  ];
  kit.text(200, 200, 'Di batas inti–selubung (sudut sesuai skala)', 'k-text', 'middle');
  kit.rect(20, 206, 360, hy - 206, 'rgba(148,163,184,0.22)', 'none', 0);
  kit.rect(20, hy, 360, 70, 'rgba(56,189,248,0.28)', 'none', 0);
  kit.line(20, hy, 380, hy, COLORS.boundary, 1);
  kit.text(24, 218, 'selubung', 'k-muted');
  kit.text(24, 289, 'inti', 'k-muted');
  if (incidence >= 90) {
    kit.styled(`M 60 ${hy + 24} L 340 ${hy + 24}`, 'fo-ray', COLORS.ray);
    kit.text(200, 272, 'Sinar sejajar sumbu, tidak mengenai batas', 'k-text', 'middle');
    return;
  }
  kit.line(hx, 208, hx, hy + 22, '#94a3b8', 1, '3 3');
  if (critical !== null) {
    const [cx, cy] = ray(critical, 125, -1, true);
    kit.line(cx, cy, hx, hy, COLORS.guide, 1.5, '4 3');
  }
  kit.styled(toPath([ray(incidence, 150, -1, true), HIT]), 'fo-ray', COLORS.ray);
  if (refracted === null) kit.styled(toPath([HIT, ray(incidence, 150, 1, true)]), 'fo-ray', COLORS.ray);
  else {
    // Keep the leaking ray inside the thin strip of cladding.
    const length = Math.min(150, 17 / Math.max(1e-6, Math.cos(refracted * DEG)));
    kit.styled(toPath([HIT, ray(refracted, length, 1, false)]), 'fo-ray', COLORS.leak);
  }
  kit.text(hx, 268, `sudut datang ${formatFixed(incidence, digits)}°`, 'k-text', 'middle', COLORS.ray);
  kit.text(hx, 284, sameIndex || critical === null ? 'tidak ada sudut kritis' : `sudut kritis ${formatFixed(critical, digits)}°`, 'k-text', 'middle', '#c4b5fd');
}

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 194, cy: AXIS, scale: 1, yaw: 0.16, pitch: 0.2 };
  const kit = createFiberKit(host, 'Sinar masuk dari udara ke serat optik lalu terpantul zig-zag di inti atau bocor ke selubung', camera);
  const { view } = kit;
  const scene = animatedScene<Values>(kit, { angle: 10, core: 1.48, cladding: '1.46' }, ({ angle, core, cladding }, time) => {
    const clad = Number(cladding);
    const sameIndex = core <= clad;
    const acceptance = acceptanceAngle(core, clad);
    const guided = !sameIndex && angle <= acceptance;
    const inner = atInterface(1, core, angle).refracted ?? 0;
    const incidence = 90 - inner;
    const critical = sameIndex ? null : criticalAngle(core, clad);
    // A ray along the axis (incidence 90 degrees) never reaches the boundary.
    const refracted = angle === 0 ? null : atInterface(core, clad, incidence).refracted;
    const digits = angleDigits(incidence, critical);
    const { points, bounces, leaks } = insidePath(inner, guided || refracted === null ? null : 90 - refracted);

    const airSlope = slope(angle);
    const dx = AIR_RAY / Math.hypot(1, airSlope);
    const start: Point = [LEFT - dx, AXIS + dx * airSlope];
    const coneSlope = slope(acceptance);
    const coneDx = 62 / Math.hypot(1, coneSlope);

    kit.clear();
    const status = sameIndex ? 'Tidak memandu: n₁ = n₂' : guided ? 'Terpandu di dalam inti' : 'Bocor ke selubung';
    kit.text(200, 18, status, 'k-strong', 'middle', guided ? COLORS.good : COLORS.leak);
    kit.text(200, 35, `sudut masuk ${angle}°, sudut terima ${formatFixed(acceptance, 2)}°`, 'k-text', 'middle');
    kit.text(200, 51, `gambar serat: kemiringan sinar diperbesar ${STRETCH} kali`, 'k-muted', 'middle');

    const [x0, x1] = [LEFT - 200, RIGHT - 200];
    fibre(view, x0, x1, CLAD, CORE);
    view.label([x1 - 8, -(CORE + 16), 0], 'k-muted', `selubung n₂ = ${formatFixed(clad, 2)}`, { anchor: 'end' });
    view.label([x1, 0, 0], 'k-text', 'inti', { dx: 17, dy: -3, anchor: 'start' });
    view.label([x1, 0, 0], 'k-muted', `n₁ = ${formatFixed(core, 2)}`, { dx: 17, dy: 11, anchor: 'start' });
    if (!sameIndex) {
      // cone of all directions that the fibre can guide
      const wide = coneDx * coneSlope;
      const rim = Array.from({ length: 25 }, (_, i): Vec3 => [x0 - coneDx, wide * Math.sin((Math.PI * i) / 12), wide * Math.cos((Math.PI * i) / 12)]);
      for (let i = 1; i < rim.length; i += 1) view.face([[x0, 0, 0], rim[i - 1], rim[i]], COLORS.cone, { opacity: 0.13, bias: -300 });
      view.line(rim, COLORS.cone, 1.2, { opacity: 0.8, bias: -290 });
    }
    view.line([[-180, 0, 0], [x0, 0, 0]], '#94a3b8', 1, { dash: '3 3' });

    const route: Point[] = [start, ...points];
    const ray = (part: Point[], color: string) => lightRay(view, part.map(([x, y]): Point => [x - 200, AXIS - y]), color);
    ray(leaks ? route.slice(0, 3) : route, COLORS.ray);
    if (leaks) ray(route.slice(2), COLORS.leak);
    const total = route.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - route[i - 1][0], p[1] - route[i - 1][1]) : 0), 0);
    const [dotX, dotY] = pointAt(route, (time * DOT_SPEED) % total);
    view.ball([dotX - 200, AXIS - dotY, 0], 5.5, '#fde047', { bias: 400 });
    view.paint(kit.layer);
    kit.text(12, 74, 'udara', 'k-muted');
    kit.text(12, 88, `θ = ${angle}°`, 'k-text');

    drawBoundary(kit, incidence, critical, guided ? null : refracted, sameIndex);

    const notes: string[] = [];
    if (sameIndex) notes.push('Indeks bias inti dan selubung sama, jadi bagi cahaya tidak ada batas yang memantulkan. Serat ini tidak memandu cahaya.');
    else if (!guided) notes.push('Sudut datang di batas lebih kecil dari sudut kritis, jadi sinar menembus ke selubung. Bagian yang masih terpantul melemah pada setiap pantulan dan tidak digambar.');
    else if (angle === 0) notes.push('Sinar sejajar sumbu bergerak lurus di tengah inti tanpa memantul.');
    else if (bounces === 0) notes.push('Sinar sangat landai, sehingga pantulan pertamanya berada di luar potongan serat yang digambar.');
    else notes.push('Sudut datang di batas lebih besar dari sudut kritis, jadi sinar terpantul sempurna berulang-ulang.');
    notes.push('Gerak titik cahaya sangat diperlambat.');

    return {
      formulaHtml: [
        `sin θ<sub>dalam</sub> = sin θ / n₁ = sin ${angle}° / ${formatFixed(core, 2)} → θ<sub>dalam</sub> = <b>${formatFixed(inner, 2)}°</b>`,
        sameIndex
          ? 'n₁ = n₂: sudut kritis tidak ada'
          : `sin θ<sub>c</sub> = n₂ / n₁ = ${formatFixed(clad, 2)} / ${formatFixed(core, 2)} → θ<sub>c</sub> = <b>${formatFixed(critical ?? 90, digits)}°</b>`,
      ].join('<br>'),
      items: [
        { label: 'Sudut di dalam inti (dari sumbu)', value: formatFixed(inner, 2), unit: '°' },
        { label: 'Sudut datang di batas (dari normal)', value: formatFixed(incidence, digits), unit: '°' },
        sameIndex || critical === null
          ? { label: 'Sudut kritis', value: 'tidak ada' }
          : { label: 'Sudut kritis', value: formatFixed(critical, digits), unit: '°' },
        { label: 'Sudut terima di udara', value: formatFixed(acceptance, 2), unit: '°' },
        { label: 'Keadaan sinar', value: sameIndex ? 'Tidak memandu' : guided ? 'Terpandu' : 'Bocor' },
      ],
      note: notes.join(' '),
    };
  });
  const orbit = attachOrbit(kit.svg, camera, () => scene.tick(0), { yaw: 0.25, pitch: [0.1, 0.34] });
  return {
    ...scene,
    // A slider change restarts the light dot from the air side, as the Scene contract asks.
    update(next) {
      scene.reset();
      return scene.update(next);
    },
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
