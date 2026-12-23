// Shared scene root, styles and 3D parts for the optical-instruments scenes (SVG, viewBox 0 0 400 300).
// Lenses, rays and images are schematic: thin ideal lenses, paraxial rays, small-angle approximation. Everything on the optical
// axis lies in one upright plane, given in stage px (x to the right, y down); rays are clipped to the stage in that plane.
import { createPicture3d, type Picture3d } from '../../../core/picture3d';
import { mountSvgRoot, svgEl } from '../../../core/svg';
import { shade, type Camera, type OrbitLimits, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  lens: '#7dd3fc',
  ray1: '#facc15',
  ray2: '#4ade80',
  ray3: '#f472b6',
  object: '#e2e8f0',
  image: '#fb923c',
  focus: '#cbd5e1',
  moon: '#fde68a',
};

const STYLE = `
.oi-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.oi-small { fill: var(--c-stage-text); font: 9.5px var(--font-body); }
.oi-muted { fill: var(--c-stage-muted); font: 10px var(--font-body); }
.oi-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.oi-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/**
 * Clips the segment (x0,y0)-(x1,y1) to the stage rectangle (Liang-Barsky), or returns null when nothing is left.
 */
export function clipSegment(x0: number, y0: number, x1: number, y1: number, pad = 3): [number, number, number, number] | null {
  const dx = x1 - x0;
  const dy = y1 - y0;
  let t0 = 0;
  let t1 = 1;
  const edges: [number, number][] = [[-dx, x0 - pad], [dx, 400 - pad - x0], [-dy, y0 - pad], [dy, 300 - pad - y0]];
  for (const [p, q] of edges) {
    if (p === 0) {
      if (q < 0) return null;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return null;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return null;
        if (r < t1) t1 = r;
      }
    }
  }
  return [x0 + t0 * dx, y0 + t0 * dy, x0 + t1 * dx, y0 + t1 * dy];
}

type Point = { x: number; y: number };

/** Outline of a set of world points as the camera sees them (convex hull). */
function outline(view: View3d, points: Vec3[]): Vec3[] {
  const seen = points.map((p) => ({ p, at: view.at(p) })).sort((a, b) => a.at.x - b.at.x || a.at.y - b.at.y);
  const cross = (o: Point, a: Point, b: Point) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const half = (list: typeof seen) => {
    const kept: typeof seen = [];
    for (const item of list) {
      while (kept.length > 1 && cross(kept[kept.length - 2].at, kept[kept.length - 1].at, item.at) <= 0) kept.pop();
      kept.push(item);
    }
    return kept.slice(0, -1);
  };
  return [...half(seen), ...half([...seen].reverse())].map((item) => item.p);
}

/** Parts of an optical bench. Positions are stage px in the plane of the optical axis, `z` px toward the viewer. */
export function createBench(view: View3d, camera: Camera, axisY: number, benchY: number) {
  const at = (x: number, y: number, z = 0): Vec3 => [x - 200, axisY - y, z];
  /** Circle across the axis at x. */
  const ring = (x: number, y: number, radius: number, parts = 32): Vec3[] =>
    Array.from({ length: parts }, (_, i) => {
      const angle = (2 * Math.PI * i) / parts;
      return at(x, y - radius * Math.cos(angle), radius * Math.sin(angle));
    });
  const post = (x: number, top: number) => {
    view.cylinder(at(x, benchY), 7, 4, '#64748b', { bias: -400 });
    view.line([at(x, benchY - 4), at(x, top)], '#94a3b8', 2.5, { bias: -300 });
  };

  return {
    at,
    post,

    /** The rail that carries everything, and the optical axis. */
    rail(depth = 44): void {
      view.box(at(200, benchY + 3), [388, 6, depth], '#334155', { bias: -1000 });
      view.line([at(4, axisY), at(396, axisY)], 'var(--c-stage-muted)', 1, { bias: -200 });
    },

    /** Convex glass lens on a post; its middle plane, where the rays bend, is at x. */
    lens(x: number, half: number, bulge: number, name: string): void {
      post(x, axisY + half);
      const rim = ring(x, axisY, half);
      const [left, right] = [-1, 1].map((side) => [...ring(x + side * bulge * 0.7, axisY, half * 0.55, 20), at(x + side * bulge, axisY)]);
      const near = Math.sin(camera.yaw) > 0 ? left : right;
      view.face(outline(view, [...rim, ...left, ...right]), COLORS.lens, { opacity: 0.2, bias: -20, stroke: 'none' });
      view.face(near.slice(0, 20), '#e0f2fe', { opacity: 0.14, bias: -15, stroke: 'none' });
      view.line([...rim, rim[0]], COLORS.lens, 1.8, { bias: -10 });
      view.label(at(x, axisY - half), 'oi-text', name, { dy: -7 });
    },

    /** A ray clipped to the stage; dashed segments are virtual (back-extensions). */
    ray(color: string, x0: number, y0: number, x1: number, y1: number, dashed = false): void {
      const seg = clipSegment(x0, y0, x1, y1);
      if (seg) view.line([at(seg[0], seg[1]), at(seg[2], seg[3])], color, dashed ? 1.2 : 1.7, { bias: 50, ...(dashed ? { dash: '4 3', opacity: 0.8 } : {}) });
    },

    /** Solid arrow standing on the axis at x, with its tip at tipY; an image is only an outline, for no solid thing is there. */
    standing(x: number, tipY: number, color: string, image = false): void {
      const length = Math.abs(tipY - axisY);
      const dir = tipY < axisY ? -1 : 1;
      const head = Math.min(9, length * 0.45);
      const neck = tipY - dir * head;
      const base = ring(x, axisY, 0).slice(0, 1);
      const cone = Array.from({ length: 16 }, (_, i): Vec3 => {
        const angle = (2 * Math.PI * i) / 16;
        return at(x + head * 0.5 * Math.cos(angle), neck, head * 0.5 * Math.sin(angle));
      });
      const hull = outline(view, [...cone, at(x, tipY)]);
      if (image) {
        view.line([base[0], at(x, neck)], color, 2.4, { dash: '3 2', bias: 60 });
        view.face(hull, color, { opacity: 0.35, bias: 61, stroke: color });
        view.line([...hull, hull[0]], color, 1, { bias: 62 });
        return;
      }
      view.line([base[0], at(x, neck)], shade(color, 0.8), 4, { bias: 60 });
      view.face(hull, color, { bias: 61, stroke: shade(color, 0.6) });
      view.face(cone, shade(color, 0.65), { bias: Math.sin(camera.pitch) * dir > 0 ? 62 : 60.5 });
    },

    /** Small focal-point mark on the axis; nothing when it falls outside the stage. */
    focus(x: number, label: string, below = true): void {
      if (x < 6 || x > 394) return;
      view.ball(at(x, axisY), 2.6, COLORS.focus, { bias: 70 });
      if (label) view.label(at(x, axisY), 'oi-small', label, { dy: below ? 14 : -7 });
    },

    /** Eyeball on the axis that looks along the axis toward the lenses. */
    eye(x: number): void {
      view.ball(at(x, axisY), 11, '#f1f5f9', { bias: 5 });
      view.face(ring(x - 8.5, axisY, 6.5, 20), '#60a5fa', { bias: 20 });
      view.face(ring(x - 9.5, axisY, 3.2, 14), '#0f172a', { bias: 21 });
    },

    /** Dashed length between two places at height y, with a label on the line or beside one of its ends. */
    length(x0: number, x1: number, y: number, label = '', place: 'on' | 'left' | 'right' = 'on'): void {
      const z = 17;
      // a label on the line gets a gap, so that no dash runs through the text
      const middle = (x0 + x1) / 2;
      const gap = label && place === 'on' ? Math.min((x1 - x0) / 2, label.length * 2.8 + 3) : 0;
      for (const [a, b] of [[x0, middle - gap], [middle + gap, x1]]) view.line([at(a, y, z), at(b, y, z)], 'var(--c-stage-muted)', 1, { dash: '3 3', bias: 80 });
      for (const x of [x0, x1]) view.line([at(x, y - 4, z), at(x, y + 4, z)], 'var(--c-stage-muted)', 1, { bias: 80 });
      if (!label) return;
      if (place === 'on') view.label(at(middle, y, z), 'oi-muted', label, { dy: 3.5 });
      else view.label(at(place === 'left' ? x0 : x1, y, z), 'oi-muted', label, place === 'left' ? { dx: -5, dy: 3.5, anchor: 'end' } : { dx: 5, dy: 3.5, anchor: 'start' });
    },
  };
}

export type Bench = ReturnType<typeof createBench>;

/** Turnable picture of a bench; the turn is limited so that it never runs over the texts below it. */
export function benchPicture(svg: SVGSVGElement, axisY: number, benchY: number, draw: (bench: Bench, view: View3d) => void, pitch = 0.16, limits: OrbitLimits = { yaw: 0.32, pitch: [0.05, 0.3] }): Picture3d {
  const camera: Camera = { cx: 200, cy: axisY, scale: 1, yaw: 0.22, pitch };
  return createPicture3d(svg, camera, (view) => draw(createBench(view, camera, axisY, benchY), view), 'oi-halo', limits);
}

/** Sets the content of an SVG <text>, drawing every `_xx` (lowercase letters) as a subscript, e.g. 'f_ob = 100 cm'. */
export function setSubText(el: SVGTextElement, text: string): SVGTextElement {
  el.replaceChildren();
  const parts = text.split(/_([a-z]+)/);
  parts.forEach((part, i) => {
    if (i % 2 === 0) {
      if (part) el.append(svgEl('tspan', { dy: i === 0 ? 0 : -3 }, part.replace(/^ /, '\u00a0')));
    } else {
      el.append(svgEl('tspan', { 'font-size': '75%', dy: 3 }, part));
    }
  });
  return el;
}
