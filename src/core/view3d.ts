// A small 3D view drawn as SVG: orthographic camera, boxes, wheels, prisms, vertical cylinders, arrows, balls and labels, painted from back to
// front. No library. World axes: x to the right, y up, z toward the viewer (before the camera turns). An orthographic camera
// keeps equal lengths along one direction equal on screen, so scales along an axis stay honest; with yaw = 0 lengths along x are
// not foreshortened at all. The learner can drag to turn the picture (attachOrbit).
import { arrowPoints, svgEl } from './svg';

export type Vec3 = readonly [number, number, number];

export interface Camera {
  /** Screen position of the world origin. */
  cx: number;
  cy: number;
  scale: number;
  /** Turn about the vertical axis, rad. */
  yaw: number;
  /** Tilt: 0 looks horizontally, pi/2 looks straight down, rad. */
  pitch: number;
}

export interface Projected {
  x: number;
  y: number;
  /** Larger is nearer to the viewer. */
  depth: number;
}

type Anchor = 'start' | 'middle' | 'end';
type DrawText = (layer: SVGElement, cls: string, x: number, y: number, content: string, anchor?: Anchor, fill?: string) => unknown;

export interface PaintOptions {
  opacity?: number;
  /** Added to the depth, to force a thing in front of (+) or behind (-) the rest. */
  bias?: number;
}

export interface LineOptions extends PaintOptions {
  dash?: string;
}

const LABEL_MARGIN = 6;

export function project(camera: Camera, [x, y, z]: Vec3): Projected {
  const across = x * Math.cos(camera.yaw) + z * Math.sin(camera.yaw);
  const toward = -x * Math.sin(camera.yaw) + z * Math.cos(camera.yaw);
  const up = y * Math.cos(camera.pitch) - toward * Math.sin(camera.pitch);
  return {
    x: camera.cx + camera.scale * across,
    y: camera.cy - camera.scale * up,
    depth: y * Math.sin(camera.pitch) + toward * Math.cos(camera.pitch),
  };
}

/** A "#rrggbb" color made darker (factor < 1) or lighter (factor > 1). */
export function shade(hex: string, factor: number): string {
  const n = Number.parseInt(hex.slice(1), 16);
  const part = (shift: number) => Math.min(255, Math.round(((n >> shift) & 255) * factor));
  return `rgb(${part(16)},${part(8)},${part(0)})`;
}

/** Collects shapes for one frame; paint() sorts them by depth and adds them to a layer, labels on top. */
export function createView3d(camera: Camera, drawText: DrawText) {
  let shapes: { depth: number; el: SVGElement }[] = [];
  let labels: ((layer: SVGElement) => void)[] = [];
  const at = (p: Vec3) => project(camera, p);
  const add = (el: SVGElement, points: Projected[], { opacity, bias = 0 }: PaintOptions) => {
    if (opacity !== undefined) el.setAttribute('opacity', String(opacity));
    shapes.push({ el, depth: points.reduce((sum, p) => sum + p.depth, 0) / points.length + bias });
  };
  const list = (points: Projected[]) => points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  function face(corners: Vec3[], fill: string, options: PaintOptions & { stroke?: string } = {}): void {
    const points = corners.map(at);
    add(svgEl('polygon', { points: list(points), fill, stroke: options.stroke ?? fill, 'stroke-width': 0.6, 'stroke-linejoin': 'round' }), points, options);
  }

  function line(path: Vec3[], color: string, width = 1.5, options: LineOptions = {}): void {
    if (path.length < 2) return;
    const points = path.map(at);
    const attrs: Record<string, string | number> = { points: list(points), fill: 'none', stroke: color, 'stroke-width': width, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' };
    if (options.dash) attrs['stroke-dasharray'] = options.dash;
    add(svgEl('polyline', attrs), points, options);
  }

  /** Does a side with this outward direction face the camera? */
  const faces = ([x, y, z]: Vec3) => (z * Math.cos(camera.yaw) - x * Math.sin(camera.yaw)) * Math.cos(camera.pitch) + y * Math.sin(camera.pitch) >= 0;

  /** Box around `center` with full side lengths `size`, turned by `turn` rad (counter-clockwise) about the z axis; only the
   *  three sides facing the camera are drawn. */
  function box(center: Vec3, size: Vec3, color: string, options: PaintOptions & { turn?: number } = {}): void {
    const [a, b, c] = [size[0] / 2, size[1] / 2, size[2] / 2];
    const cos = Math.cos(options.turn ?? 0);
    const sin = Math.sin(options.turn ?? 0);
    const corner = (dx: number, dy: number, dz: number): Vec3 => [center[0] + dx * cos - dy * sin, center[1] + dx * sin + dy * cos, center[2] + dz];
    const sx = faces([cos, sin, 0]) ? a : -a;
    const sy = faces([-sin, cos, 0]) ? b : -b;
    const sz = faces([0, 0, 1]) ? c : -c;
    // the three visible faces never overlap each other, so they share the depth of the box
    const depth = at(center).depth + (options.bias ?? 0);
    const g = svgEl('g');
    if (options.opacity !== undefined) g.setAttribute('opacity', String(options.opacity));
    const side = (corners: Vec3[], factor: number) => g.append(svgEl('polygon', { points: list(corners.map(at)), fill: shade(color, factor), stroke: shade(color, factor * 0.75), 'stroke-width': 0.6, 'stroke-linejoin': 'round' }));
    side([corner(sx, -b, -c), corner(sx, b, -c), corner(sx, b, c), corner(sx, -b, c)], 0.6);
    side([corner(-a, -b, sz), corner(a, -b, sz), corner(a, b, sz), corner(-a, b, sz)], 0.8);
    side([corner(-a, sy, -c), corner(a, sy, -c), corner(a, sy, c), corner(-a, sy, c)], sy > 0 ? 1.1 : 0.45);
    shapes.push({ el: g, depth });
  }

  /** Wheel with its axis along z, `turn` rad counter-clockwise; the spokes show the turning. */
  function wheel(center: Vec3, radius: number, thickness: number, color: string, options: PaintOptions & { turn?: number } = {}): void {
    const g = svgEl('g');
    const half = faces([0, 0, 1]) ? thickness / 2 : -thickness / 2;
    const rim = (angle: number, r: number, dz: number): Vec3 => [center[0] + r * Math.cos(angle), center[1] + r * Math.sin(angle), center[2] + dz];
    const parts = 24;
    for (let i = 0; i < parts; i += 1) {
      const a0 = (2 * Math.PI * i) / parts;
      const a1 = (2 * Math.PI * (i + 1)) / parts;
      if (!faces([Math.cos((a0 + a1) / 2), Math.sin((a0 + a1) / 2), 0])) continue;
      const fill = shade(color, 0.55 + 0.2 * Math.sin((a0 + a1) / 2));
      g.append(svgEl('polygon', { points: list([rim(a0, radius, half), rim(a1, radius, half), rim(a1, radius, -half), rim(a0, radius, -half)].map(at)), fill, stroke: fill, 'stroke-width': 0.6 }));
    }
    const disc = Array.from({ length: parts }, (_, i) => at(rim((2 * Math.PI * i) / parts, radius, half)));
    g.append(svgEl('polygon', { points: list(disc), fill: shade(color, 0.8), stroke: shade(color, 0.5), 'stroke-width': 0.8 }));
    for (let i = 0; i < 3; i += 1) {
      const angle = (options.turn ?? 0) + (i * Math.PI) / 3;
      g.append(svgEl('polyline', { points: list([at(rim(angle, radius * 0.8, half)), at(rim(angle + Math.PI, radius * 0.8, half))]), stroke: shade(color, 0.45), 'stroke-width': 1.6, fill: 'none' }));
    }
    shapes.push({ el: g, depth: at(center).depth + (options.bias ?? 0) });
  }

  /** Prism: the convex polygon `corners` (often a triangle) lies in the xy plane and is `depth` thick, centred on z. */
  function prism(corners: [number, number][], z: number, depth: number, color: string, options: PaintOptions = {}): void {
    const g = svgEl('g');
    if (options.opacity !== undefined) g.setAttribute('opacity', String(options.opacity));
    const half = faces([0, 0, 1]) ? depth / 2 : -depth / 2;
    const mean = (k: 0 | 1) => corners.reduce((sum, corner) => sum + corner[k], 0) / corners.length;
    const mid: Vec3 = [mean(0), mean(1), z];
    const side = (points: Vec3[], factor: number) => g.append(svgEl('polygon', { points: list(points.map(at)), fill: shade(color, factor), stroke: shade(color, factor * 0.75), 'stroke-width': 0.6, 'stroke-linejoin': 'round' }));
    corners.forEach(([x0, y0], i) => {
      const [x1, y1] = corners[(i + 1) % corners.length];
      let normal: Vec3 = [y1 - y0, x0 - x1, 0];
      if (normal[0] * (x0 - mid[0]) + normal[1] * (y0 - mid[1]) < 0) normal = [-normal[0], -normal[1], 0];
      if (!faces(normal)) return;
      const up = normal[1] / Math.hypot(normal[0], normal[1]);
      side([[x0, y0, z - depth / 2], [x1, y1, z - depth / 2], [x1, y1, z + depth / 2], [x0, y0, z + depth / 2]], 0.65 + 0.45 * Math.max(0, up));
    });
    side(corners.map(([x, y]): Vec3 => [x, y, z + half]), 0.8);
    shapes.push({ el: g, depth: at(mid).depth + (options.bias ?? 0) });
  }

  /** Vertical cylinder standing on `base`; the near half of the wall and the top are drawn. */
  function cylinder(base: Vec3, radius: number, height: number, color: string, options: PaintOptions & { top?: string } = {}): void {
    const [x, y, z] = base;
    const g = svgEl('g');
    if (options.opacity !== undefined) g.setAttribute('opacity', String(options.opacity));
    const facets = 14;
    const wall = (angle: number, level: number): Vec3 => [x + radius * Math.cos(angle), y + level, z + radius * Math.sin(angle)];
    const start = camera.yaw; // the near half runs from the right edge to the left edge as seen by the camera
    for (let i = 0; i < facets; i += 1) {
      const a0 = start + (Math.PI * i) / facets;
      const a1 = start + (Math.PI * (i + 1)) / facets;
      const fill = shade(color, 0.6 + 0.5 * Math.sin((Math.PI * (i + 0.5)) / facets));
      g.append(svgEl('polygon', { points: list([wall(a0, 0), wall(a1, 0), wall(a1, height), wall(a0, height)].map(at)), fill, stroke: fill, 'stroke-width': 0.6 }));
    }
    const rim: Vec3[] = Array.from({ length: 28 }, (_, i) => wall((2 * Math.PI * i) / 28, height));
    g.append(svgEl('polygon', { points: list(rim.map(at)), fill: options.top ?? shade(color, 1.15), stroke: shade(color, 0.7), 'stroke-width': 0.8 }));
    shapes.push({ el: g, depth: at([x, y + height / 2, z]).depth + (options.bias ?? 0) });
  }

  function arrow(from: Vec3, to: Vec3, color: string, thickness = 3.5, options: LineOptions = {}): void {
    const a = at(from);
    const b = at(to);
    const points = arrowPoints(a.x, a.y, b.x, b.y, thickness);
    if (!points) return;
    // a dashed arrow (outline only) marks a fictitious quantity
    const look: Record<string, string | number> = options.dash
      ? { points, fill: color, 'fill-opacity': 0.15, stroke: color, 'stroke-width': 1.5, 'stroke-dasharray': options.dash }
      : { points, fill: color };
    add(svgEl('polygon', look), [a, b], options);
  }

  /** `squash` flattens the ball: its height becomes (1 - squash) and its width (1 + squash / 2) times the radius. */
  function ball(center: Vec3, radius: number, color: string, options: PaintOptions & { squash?: number } = {}): void {
    const p = at(center);
    if (options.squash) {
      const [rx, ry] = [radius * (1 + options.squash / 2), radius * (1 - options.squash)];
      const flat = svgEl('g');
      flat.append(
        svgEl('ellipse', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), rx: rx.toFixed(1), ry: ry.toFixed(1), fill: shade(color, 0.85), stroke: '#0f172a', 'stroke-width': 0.8 }),
        svgEl('ellipse', { cx: (p.x - rx * 0.3).toFixed(1), cy: (p.y - ry * 0.35).toFixed(1), rx: (rx * 0.4).toFixed(1), ry: (ry * 0.4).toFixed(1), fill: '#ffffff', 'fill-opacity': 0.55 }),
      );
      add(flat, [p], options);
      return;
    }
    const g = svgEl('g');
    g.append(
      svgEl('circle', { cx: p.x.toFixed(1), cy: p.y.toFixed(1), r: radius, fill: shade(color, 0.85), stroke: '#0f172a', 'stroke-width': 0.8 }),
      svgEl('circle', { cx: (p.x - radius * 0.3).toFixed(1), cy: (p.y - radius * 0.35).toFixed(1), r: (radius * 0.4).toFixed(1), fill: '#ffffff', 'fill-opacity': 0.55 }),
    );
    add(g, [p], options);
  }

  /** Text at a world point plus a screen offset, always on top and kept on the stage. */
  function label(p: Vec3, cls: string, text: string, { dx = 0, dy = 0, anchor = 'middle' as Anchor, fill = undefined as string | undefined } = {}): void {
    const q = at(p);
    const width = text.replace(/[_{}]/g, '').length * 6;
    const left = anchor === 'start' ? 0 : anchor === 'middle' ? width / 2 : width;
    const x = Math.min(400 - LABEL_MARGIN - (width - left), Math.max(LABEL_MARGIN + left, q.x + dx));
    labels.push((layer) => drawText(layer, cls, x, q.y + dy, text, anchor, fill));
  }

  function paint(layer: SVGElement): void {
    shapes.sort((a, b) => a.depth - b.depth);
    layer.append(...shapes.map((s) => s.el));
    for (const draw of labels) draw(layer);
    shapes = [];
    labels = [];
  }

  return { at, face, line, box, wheel, prism, cylinder, arrow, ball, label, paint };
}

export type View3d = ReturnType<typeof createView3d>;

const RAD_PER_PX = 0.01;
const PITCH_MIN = 0.1;
const PITCH_MAX = 1.45;

/** How far the learner may turn a picture that has a graph next to it, so it never covers that graph. */
export interface OrbitLimits {
  /** Largest turn to either side of the first view, rad. */
  yaw?: number;
  /** Lowest and highest tilt, rad. */
  pitch?: [number, number];
}

/**
 * Lets the learner turn the picture by dragging it. A sideways swipe turns it on a touch screen; an up-down swipe still scrolls
 * the page. reset() returns to the first view.
 */
export function attachOrbit(svg: SVGSVGElement, camera: Camera, redraw: () => void, limits: OrbitLimits = {}): { reset(): void } {
  const maxTurn = limits.yaw ?? Infinity;
  const [low, high] = limits.pitch ?? [PITCH_MIN, PITCH_MAX];
  const first = { yaw: camera.yaw, pitch: camera.pitch };
  let last: { id: number; x: number; y: number } | null = null;
  svg.style.touchAction = 'pan-y';
  svg.style.cursor = 'grab';
  svg.style.userSelect = 'none';
  svg.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    last = { id: event.pointerId, x: event.clientX, y: event.clientY };
    svg.setPointerCapture(event.pointerId);
    svg.style.cursor = 'grabbing';
  });
  svg.addEventListener('pointermove', (event) => {
    if (!last || event.pointerId !== last.id) return;
    camera.yaw = Math.min(first.yaw + maxTurn, Math.max(first.yaw - maxTurn, camera.yaw + (event.clientX - last.x) * RAD_PER_PX));
    camera.pitch = Math.min(high, Math.max(low, camera.pitch + (event.clientY - last.y) * RAD_PER_PX));
    last = { ...last, x: event.clientX, y: event.clientY };
    redraw();
  });
  const stop = () => {
    last = null;
    svg.style.cursor = 'grab';
  };
  svg.addEventListener('pointerup', stop);
  svg.addEventListener('pointercancel', stop);
  return {
    reset() {
      Object.assign(camera, first);
    },
  };
}

/** A small car on the road point (x, 0, z), seen from the side; `facing` is +1 to the right and -1 to the left. */
export function addCar(view: View3d, x: number, z: number, color: string, facing: 1 | -1 = 1): void {
  view.box([x, 8.5, z], [42, 9, 16], color, { bias: 1 });
  view.box([x - 3 * facing, 16.5, z], [22, 7, 14], '#cbd5e1', { bias: 2 });
  for (const dx of [-12, 12]) view.ball([x + dx, 4, z + 8], 4, '#334155', { bias: 6 });
}
