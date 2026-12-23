// Solid parts of a logic circuit on an upright board. Places are given in stage px like a flat schematic (x to the right, y down)
// plus z px in front of the board; `middle` is the stage point about which the picture turns.
import { BEHIND } from '../../../core/picture3d';
import type { Bit } from '../../../core/physics/digital-logic';
import { shade, type Vec3, type View3d } from '../../../core/view3d';
import { levelColor, type Pt } from './view';

/** Height of the wires and of the middle of the parts above the board, px. */
const LIFT = 8;

export function createBoard(view: View3d, middle: Pt) {
  const at = (x: number, y: number, z = LIFT): Vec3 => [x - middle[0], middle[1] - y, z];

  function wire(points: Pt[], color = '#94a3b8'): void {
    const path = points.map(([x, y]) => at(x, y));
    view.line(path, shade(color, 0.6), 4.2, { bias: -120 });
    view.line(path, shade(color, 1.15), 1.8, { bias: -119 });
  }

  return {
    at,
    wire,
    slab(x0: number, y0: number, x1: number, y1: number): void {
      view.box(at((x0 + x1) / 2, (y0 + y1) / 2, -3), [x1 - x0, y1 - y0, 6], '#14463a', { bias: BEHIND });
    },
    block(x: number, y: number, [width, height, depth]: Vec3, color: string, bias = 0): void {
      view.box(at(x, y), [width, height, depth], color, { bias });
    },
    /** Solid with the given outline, `depth` thick. */
    solid(outline: Pt[], depth: number, color: string): void {
      view.prism(outline.map(([x, y]): Pt => [x - middle[0], middle[1] - y]), LIFT, depth, color);
    },
    /** Small block that shows one bit in the color of its level. */
    bit(x: number, y: number, bit: Bit, size = 16): void {
      view.box(at(x, y), [size, size, 12], levelColor(bit), { bias: 30 });
      view.label(at(x, y, LIFT + 6), 'dl-bit', String(bit), { dy: 4, fill: bit === 1 ? '#0f172a' : '#f8fafc' });
    },
    ball(x: number, y: number, radius: number, color: string): void {
      view.ball(at(x, y), radius, color, { bias: 20 });
    },
    /** Ground symbol hanging below (x, y). */
    ground(x: number, y: number): void {
      [16, 10, 4].forEach((width, i) => view.box(at(x, y + 4 * i), [width, 2, 8], '#cbd5e1'));
    },
    label(x: number, y: number, cls: string, text: string, anchor: 'start' | 'middle' | 'end' = 'middle', fill?: string): void {
      view.label(at(x, y), `${cls} dl-halo`, text, { anchor, fill });
    },
  };
}
