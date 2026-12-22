// Shared helpers for the humidity scenes.
import { createKit } from '../../../core/scene-kit';
import { createView3d, type Camera } from '../../../core/view3d';

export const COLORS = { vapour: '#7dd3fc', water: '#38bdf8', limit: '#f87171', point: '#facc15', cold: '#60a5fa', warm: '#fb923c', rock: '#57734a' };

/** Back and forth between -reach and +reach with period 2 in `phase`. */
export const bounce = (phase: number, reach: number): number => reach * (1 - 2 * Math.abs((((phase % 2) + 2) % 2) - 1));

/** Kit and 3D view that share one layer. */
export function stage(host: HTMLElement, ariaLabel: string, camera: Camera) {
  const kit = createKit(host, ariaLabel);
  const view = createView3d(camera, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill));
  return { kit, view, svg: kit.layer.ownerSVGElement as SVGSVGElement };
}
