// A turnable 3D picture inside a scene that also has flat SVG parts (status texts, graphs). The scene gives a draw function;
// redraw() clears the picture and paints it again, and dragging the stage turns it.
import { setSvgText, svgEl } from './svg';
import { attachOrbit, createView3d, shade, type Camera, type OrbitLimits, type Vec3, type View3d } from './view3d';

export interface Picture3d {
  /** The layer that holds the picture, to order it among the flat parts. */
  layer: SVGGElement;
  camera: Camera;
  redraw(): void;
  /** Returns to the first view; the caller redraws. */
  resetView(): void;
}

/** `haloClass` is the scene's own class for the dark outline behind labels. */
export function createPicture3d(svg: SVGSVGElement, camera: Camera, draw: (view: View3d) => void, haloClass: string, limits?: OrbitLimits): Picture3d {
  const layer = svgEl('g');
  svg.prepend(layer); // behind the flat parts, so a turned picture never covers a text or a graph
  const view = createView3d(camera, (target, cls, x, y, content, anchor = 'start', fill) => {
    const text = svgEl('text', { class: `${cls} ${haloClass}`, x: x.toFixed(1), y: y.toFixed(1), 'text-anchor': anchor });
    if (fill) text.style.fill = fill;
    setSvgText(text, content);
    target.append(text);
  });
  let ready = false;
  const redraw = () => {
    ready = true;
    layer.replaceChildren();
    draw(view);
    view.paint(layer);
  };
  const orbit = attachOrbit(svg, camera, () => ready && redraw(), limits);
  return { layer, camera, redraw, resetView: orbit.reset };
}

/** Always painted behind the things that stand on it. */
export const BEHIND = -10000;

/** Flat slab whose top is at height `top`, from x0 to x1 and `depth` deep around z. */
export function floor(view: View3d, x0: number, x1: number, top: number, depth: number, color: string, z = 0, thickness = 6): void {
  view.box([(x0 + x1) / 2, top - thickness / 2, z], [x1 - x0, thickness, depth], color, { bias: BEHIND });
}

/** Force arrow with its name at the tip; not drawn when shorter than `least` px. It stays in front of the solid it acts on. */
export function forceArrow(view: View3d, from: Vec3, direction: Vec3, length: number, color: string, name: string, cls: string, least = 4): void {
  if (length < least) return;
  const tip: Vec3 = [from[0] + direction[0] * length, from[1] + direction[1] * length, from[2] + direction[2] * length];
  view.arrow(from, tip, color, 4, { bias: 500 });
  const [dx, dy] = [direction[0] * 9, -direction[1] * 9 + 4];
  view.label(tip, cls, name, { dx, dy });
}

export type Plane = 'upright' | 'level';

/** Point at `radius` and `angle` (rad, counter-clockwise; on a level plane as seen from above) around `center`. */
export function around([x, y, z]: Vec3, radius: number, angle: number, plane: Plane = 'upright'): Vec3 {
  const [across, up] = [radius * Math.cos(angle), radius * Math.sin(angle)];
  return plane === 'upright' ? [x + across, y + up, z] : [x + across, y, z - up];
}

/** Points of an arc from angle a0 to a1; a full turn by default. */
export function arc(center: Vec3, radius: number, a0 = 0, a1 = 2 * Math.PI, plane: Plane = 'upright'): Vec3[] {
  const parts = Math.max(2, Math.ceil((Math.abs(a1 - a0) / (2 * Math.PI)) * 48));
  return Array.from({ length: parts + 1 }, (_, i) => around(center, radius, a0 + ((a1 - a0) * i) / parts, plane));
}

/** Coil spring between two points, with straight ends. */
export function spring(view: View3d, from: Vec3, to: Vec3, radius: number, turns: number, color: string, width = 2): void {
  const axis = to.map((value, i) => value - from[i]);
  const length = Math.hypot(...axis) || 1;
  const [ax, ay, az] = axis.map((value) => value / length);
  // two directions across the axis: one horizontal, one at right angles to both
  const flat = Math.hypot(ax, az);
  const side: Vec3 = flat < 1e-6 ? [1, 0, 0] : [-az / flat, 0, ax / flat];
  const other: Vec3 = [ay * side[2] - az * side[1], az * side[0] - ax * side[2], ax * side[1] - ay * side[0]];
  const end = Math.min(6, length * 0.1);
  const steps = turns * 14;
  const points: Vec3[] = [from];
  for (let i = 0; i <= steps; i += 1) {
    const along = end + ((length - 2 * end) * i) / steps;
    const angle = (2 * Math.PI * turns * i) / steps;
    const [c, s] = [radius * Math.cos(angle), radius * Math.sin(angle)];
    points.push([from[0] + ax * along + side[0] * c + other[0] * s, from[1] + ay * along + side[1] * c + other[1] * s, from[2] + az * along + side[2] * c + other[2] * s]);
  }
  points.push(to);
  view.line(points, color, width);
}

/** Flat ring on the ground (a circular road) between two radii. */
export function groundRing(view: View3d, center: Vec3, inner: number, outer: number, color: string, bias = BEHIND): void {
  const parts = 48;
  for (let i = 0; i < parts; i += 1) {
    const [a0, a1] = [(2 * Math.PI * i) / parts, (2 * Math.PI * (i + 1)) / parts];
    view.face([around(center, inner, a0, 'level'), around(center, outer, a0, 'level'), around(center, outer, a1, 'level'), around(center, inner, a1, 'level')], color, { bias });
  }
}

/** Box of [length, height, width] whose length points along `heading` (rad, counter-clockwise seen from above). */
export function headedBox(view: View3d, center: Vec3, [length, height, width]: Vec3, heading: number, color: string, bias = 0): void {
  const [c, s] = [Math.cos(heading), Math.sin(heading)];
  const p = (along: number, up: number, side: number): Vec3 => [
    center[0] + (along * length * c + side * width * s) / 2,
    center[1] + (up * height) / 2,
    center[2] + (-along * length * s + side * width * c) / 2,
  ];
  const sides: [Vec3[], number][] = [
    [[p(1, -1, -1), p(1, 1, -1), p(1, 1, 1), p(1, -1, 1)], 0.7],
    [[p(-1, -1, -1), p(-1, 1, -1), p(-1, 1, 1), p(-1, -1, 1)], 0.6],
    [[p(-1, -1, 1), p(1, -1, 1), p(1, 1, 1), p(-1, 1, 1)], 0.8],
    [[p(-1, -1, -1), p(1, -1, -1), p(1, 1, -1), p(-1, 1, -1)], 0.55],
    [[p(-1, 1, -1), p(1, 1, -1), p(1, 1, 1), p(-1, 1, 1)], 1.1],
  ];
  for (const [corners, light] of sides) view.face(corners, shade(color, light), { bias, stroke: shade(color, light * 0.75) });
}

/** Ring that grows and fades just after a hit; `u` runs from 0 to 1. */
export function flash(view: View3d, center: Vec3, u: number, color: string, plane: Plane = 'upright'): void {
  if (u <= 0 || u >= 1) return;
  view.line(arc(center, 6 + 22 * u, 0, 2 * Math.PI, plane), color, 3, { opacity: 1 - u, bias: 800 });
}
