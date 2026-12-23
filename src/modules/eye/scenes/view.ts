// Shared scene root, styles and 3D parts for the eye scenes (SVG, viewBox 0 0 400 300). The optical axes lie in one upright
// plane, given in stage px (x to the right, y down).
// The eye is a "reduced eye": one lens at a fixed 17 mm from the retina, drawn much larger than scale. Distances to the
// left of the eye use a logarithmic scale. Inside the eye the shift of the focal point from the retina is exaggerated
// (a fixed number of pixels per millimetre) so a shift of about 1 mm is visible; the shift itself comes from imageDistance().
import { formatFixed, formatNumber } from '../../../core/format';
import { RETINA_DISTANCE, lensPower } from '../../../core/physics/eye';
import { createPicture3d, type Picture3d } from '../../../core/picture3d';
import { mountSvgRoot } from '../../../core/svg';
import { shade, type Camera, type Vec3, type View3d } from '../../../core/view3d';

export const COLORS = {
  lens: '#7dd3fc',
  glasses: '#c4b5fd',
  ray: '#facc15',
  object: '#e2e8f0',
  image: '#fb923c',
  retina: '#f472b6',
  clear: '#4ade80',
  blurred: '#f87171',
};

const STYLE = `
.ey-text { fill: var(--c-stage-text); font: 11px var(--font-body); }
.ey-small { fill: var(--c-stage-text); font: 9.5px var(--font-body); }
.ey-muted { fill: var(--c-stage-muted); font: 9.5px var(--font-body); }
.ey-strong { fill: var(--c-stage-text); font: 700 11.5px var(--font-body); }
.ey-state { font: 700 12px var(--font-body); }
.ey-halo { paint-order: stroke; stroke: var(--c-stage); stroke-width: 3px; stroke-linejoin: round; }
`;

export function mountSvg(host: HTMLElement, ariaLabel: string): ReturnType<typeof mountSvgRoot> {
  return mountSvgRoot(host, ariaLabel, STYLE);
}

/** Signed dioptre text with an explicit sign and a true minus, e.g. '+60,8', '−2,00'; a value that rounds to zero shows unsigned zero. */
export function signedDiopter(power: number, digits = 2): string {
  if (Math.round(Math.abs(power) * 10 ** digits) === 0) return formatFixed(0, digits);
  return `${power > 0 ? '+' : '−'}${formatFixed(Math.abs(power), digits)}`;
}

/** Logarithmic distance scale: maps a distance in cm to an x position between x0 (minCm) and x1 (maxCm); x0 > x1 puts near objects on the right, next to the eye. */
export function logScale(minCm: number, maxCm: number, x0: number, x1: number): (cm: number) => number {
  const span = Math.log10(maxCm / minCm);
  return (cm: number) => {
    const clamped = Math.min(maxCm, Math.max(minCm, cm));
    return x0 + ((x1 - x0) * Math.log10(clamped / minCm)) / span;
  };
}

export interface EyeGeometry {
  /** x of the eye lens */
  lensX: number;
  /** x of the retina */
  retinaX: number;
  axisY: number;
  /** half-height of the eye lens */
  lensHalf: number;
  /** horizontal and vertical radii of the eyeball outline */
  rx: number;
  ry: number;
  /** drawn pixels per millimetre of focal shift from the retina (exaggerated) */
  pxPerMm: number;
}

/** x of the drawn focal point inside the eye for an image distance `imageMetres` behind the eye lens (shift exaggerated, clamped). */
export function focusX(g: EyeGeometry, imageMetres: number): number {
  const shift = (imageMetres - RETINA_DISTANCE) * 1000 * g.pxPerMm;
  return Math.min(g.retinaX + 50, Math.max(g.lensX + 18, g.retinaX + shift));
}

/** Legend square for a zone. */
export const zoneMark = (color: string): Record<string, string | number> => ({ x: 10, width: 9, height: 9, fill: color, 'fill-opacity': 0.25, stroke: color, 'stroke-width': 0.8 });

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

/** The solid parts of an eye scene. `pivotY` is the stage height the picture turns around. */
export function createEyeParts(view: View3d, camera: Camera, pivotY: number) {
  const at = (x: number, y: number, z = 0): Vec3 => [x - 200, pivotY - y, z];
  /** Circle across the axis at x. */
  const ring = (x: number, y: number, radius: number, parts = 32): Vec3[] =>
    Array.from({ length: parts }, (_, i) => {
      const angle = (2 * Math.PI * i) / parts;
      return at(x, y - radius * Math.cos(angle), radius * Math.sin(angle));
    });
  const closed = (points: Vec3[]) => [...points, points[0]];
  /** +1 when the right-hand sides of things face the camera, -1 for the left-hand sides. */
  const nearSide = () => (Math.sin(camera.yaw) > 0 ? -1 : 1);

  const parts = {
    at,

    /** A ray segment; dashed segments are back-extensions (virtual rays). */
    ray(x0: number, y0: number, x1: number, y1: number, dashed = false, color = COLORS.ray): void {
      view.line([at(x0, y0), at(x1, y1)], color, dashed ? 1.1 : 1.5, { bias: 50, ...(dashed ? { dash: '4 3', opacity: 0.8 } : {}) });
    },

    axis(x0: number, x1: number, y: number): void {
      view.line([at(x0, y), at(x1, y)], 'var(--c-stage-muted)', 1, { dash: '2 3', bias: 10 });
    },

    /** Solid ruler with the marks of a log scale on its near face. */
    ruler(toX: (cm: number) => number, ticks: number[], y: number, x0: number, x1: number, depth: number): void {
      view.box(at((x0 + x1) / 2, y + 3), [x1 - x0 + 16, 6, depth], '#475569', { bias: -1000 });
      const z = depth / 2;
      for (const t of ticks) {
        view.line([at(toX(t), y, z - 12), at(toX(t), y, z), at(toX(t), y + 6, z)], '#e2e8f0', 1, { bias: -500 });
        view.label(at(toX(t), y + 6, z), 'ey-muted', String(t), { dy: 11 });
      }
      view.label(at(x1 + 8, y + 6, z), 'ey-muted', 'cm', { dx: 5, dy: 11, anchor: 'start' });
    },

    /** See-through block of space that marks a range of distances; its two ends are outlined. */
    zone(x0: number, x1: number, top: number, bottom: number, depth: number, color: string): void {
      view.box(at((x0 + x1) / 2, (top + bottom) / 2), [x1 - x0, bottom - top, depth], color, { opacity: 0.17, bias: -800 });
      for (const x of [x0, x1]) view.line(closed([at(x, top, -depth / 2), at(x, top, depth / 2), at(x, bottom, depth / 2), at(x, bottom, -depth / 2)]), color, 0.8, { opacity: 0.8, bias: -700 });
    },

    /** Lens of clear glass: a positive bulge is convex, a negative one concave. The rays bend at its middle plane x. */
    lens(x: number, y: number, half: number, bulge: number, color: string): void {
      const edge = bulge > 0 ? 0 : -bulge + 1.5;
      const rims = [-1, 1].map((side) => ring(x + side * edge, y, half));
      const face = (side: number) => ring(x + side * (edge + bulge * 0.7), y, half * 0.55, 20);
      const near = nearSide();
      const solid = bulge > 0 ? [...rims[0], ...face(-1), ...face(1), at(x - bulge, y), at(x + bulge, y)] : rims.flat();
      view.face(outline(view, solid), color, { opacity: 0.24, bias: 20, stroke: 'none' });
      view.face(face(near), '#f8fafc', { opacity: 0.16, bias: 21, stroke: 'none' });
      for (const rim of bulge > 0 ? [rims[0]] : rims) view.line(closed(rim), color, 1.6, { bias: 22 });
    },

    /** See-through eyeball with the retina as a bowl at the back, the optic nerve, and the eye lens, whose bulge grows with the eye's power (dioptre). */
    eye(g: EyeGeometry, eyePower: number): void {
      const cx = (g.lensX + g.retinaX) / 2;
      const y = g.axisY;
      const slice = (part: number, rx: number) => ring(cx + rx * part, y, g.ry * Math.sqrt(1 - part * part));
      const slices = [-0.97, -0.85, -0.6, -0.3, 0, 0.3, 0.6, 0.85, 0.97].map((part) => slice(part, g.rx));
      const ball = outline(view, slices.flat());
      view.face(ball, '#e2e8f0', { opacity: 0.12, bias: -300, stroke: 'none' });
      view.line(closed(ball), COLORS.object, 1.3, { bias: -290 });
      view.line(closed(slices[4]), COLORS.object, 0.8, { opacity: 0.35, bias: -280 });
      const nerve = [ring(g.retinaX + 2, y + 3, 5, 12), ring(g.retinaX + 24, y + 9, 4.5, 12)];
      view.face(outline(view, nerve.flat()), '#d6a77a', { bias: -400, stroke: shade('#d6a77a', 0.6) });

      const depth = g.retinaX - cx;
      const bowl = [0.785, 0.88, 0.96].map((part) => slice(part, depth));
      view.face(outline(view, bowl.flat()), COLORS.retina, { opacity: 0.4, bias: -200, stroke: 'none' });
      for (const band of bowl) view.line(closed(band), COLORS.retina, band === bowl[0] ? 2 : 0.8, { bias: -190 });
      const relaxed = lensPower(RETINA_DISTANCE);
      parts.lens(g.lensX, y, g.lensHalf, Math.min(14, 5 + Math.max(0, eyePower - relaxed) * 0.9), COLORS.lens);
    },

    /**
     * Rays inside the eye: from the lens at heights ±h toward the focal point at fx, ending on the retina, plus the central ray.
     * The light spot on the retina is a disc (a point when the rays meet on the retina).
     */
    eyeRays(g: EyeGeometry, h: number, fx: number): void {
      const { lensX: lx, retinaX: rx, axisY: ay } = g;
      parts.ray(lx, ay, rx, ay);
      if (Math.abs(fx - rx) < 0.5) {
        for (const s of [-1, 1]) parts.ray(lx, ay + s * h, rx, ay);
        view.ball(at(rx, ay), 3, COLORS.clear, { bias: 80 });
        return;
      }
      const spot = (h * Math.abs(rx - fx)) / (fx - lx);
      for (const s of [-1, 1]) {
        if (fx < rx) {
          // rays cross before the retina and spread again
          parts.ray(lx, ay + s * h, fx, ay);
          parts.ray(fx, ay, rx, ay - s * spot);
        } else {
          // the retina stops the rays before they meet; dashed lines show where they would meet
          parts.ray(lx, ay + s * h, rx, ay + s * spot);
          parts.ray(rx, ay + s * spot, fx, ay, true);
        }
      }
      view.face(ring(rx, ay, spot, 20), COLORS.blurred, { opacity: 0.85, bias: 45 });
      view.line([at(rx, ay - spot), at(rx, ay + spot)], COLORS.blurred, 3, { bias: 46 });
    },

    /** Virtual image: an open circle, for no light really comes from there. */
    image(x: number, y: number): void {
      view.line(
        Array.from({ length: 17 }, (_, i) => at(x + 4 * Math.cos((i * Math.PI) / 8), y + 4 * Math.sin((i * Math.PI) / 8))),
        COLORS.image, 1.6, { bias: 80 },
      );
    },

    /** 'jelas' or 'kabur' at a place on the picture. */
    state(x: number, y: number, clear: boolean): void {
      view.label(at(x, y), 'ey-state', clear ? 'jelas' : 'kabur', { fill: clear ? COLORS.clear : COLORS.blurred });
    },
  };
  return parts;
}

export type EyeParts = ReturnType<typeof createEyeParts>;

/** Turnable picture; the turn is limited so that it never runs over the texts below it. */
export function eyePicture(svg: SVGSVGElement, pivotY: number, draw: (parts: EyeParts, view: View3d) => void): Picture3d {
  const camera: Camera = { cx: 200, cy: pivotY, scale: 1, yaw: 0.2, pitch: 0.12 };
  return createPicture3d(svg, camera, (view) => draw(createEyeParts(view, camera, pivotY), view), 'ey-halo', { yaw: 0.24, pitch: [0.04, 0.2] });
}

/** Where the focal point inside the eye lies, as learner text. */
export function focusPlace(imageMetres: number): string {
  if (Math.abs(imageMetres - RETINA_DISTANCE) < 1e-7) return 'tepat di retina';
  return imageMetres < RETINA_DISTANCE ? 'di depan retina' : 'di belakang retina';
}

/** Image distance inside the eye in mm (2 decimals). */
export function mmText(imageMetres: number): string {
  return formatFixed(imageMetres * 1000, 2);
}

/**
 * Signed image distance of a glasses lens (from imageDistance, m) as learner text in cm: a negative value is a virtual image in
 * front of the lens, a positive one a real image behind it, Infinity an image at infinity.
 */
export function imageText(imageMetres: number): { signed: string; place: string } {
  if (!Number.isFinite(imageMetres)) return { signed: 'tak hingga', place: 'di tak hingga (benda di titik fokus)' };
  const cm = formatNumber(Math.abs(imageMetres) * 100, 1);
  return imageMetres < 0
    ? { signed: `−${cm} cm`, place: `maya, ${cm} cm di depan lensa` }
    : { signed: `${cm} cm`, place: `nyata, ${cm} cm di belakang lensa` };
}
