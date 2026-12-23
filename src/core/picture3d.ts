// A turnable 3D picture inside a scene that also has flat SVG parts (status texts, graphs). The scene gives a draw function;
// redraw() clears the picture and paints it again, and dragging the stage turns it.
import { setSvgText, svgEl } from './svg';
import { attachOrbit, createView3d, type Camera, type OrbitLimits, type Vec3, type View3d } from './view3d';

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
  svg.append(layer);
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
