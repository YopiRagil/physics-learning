// Shared start of the 3D scenes: a kit with a 3D view on one layer, plus axes for a small graph beside the picture.
import { createKit } from './scene-kit';
import { createView3d, type Camera } from './view3d';

export function stage(host: HTMLElement, ariaLabel: string, camera: Camera) {
  const kit = createKit(host, ariaLabel);
  const view = createView3d(camera, (_layer, cls, x, y, content, anchor, fill) => kit.text(x, y, content, cls, anchor, fill));
  return { kit, view, svg: kit.layer.ownerSVGElement as SVGSVGElement };
}

export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Round number at or above `value` that splits into halves. */
export function niceMax(value: number): number {
  const power = 10 ** Math.floor(Math.log10(value));
  return ([1, 2, 3, 4, 6, 8, 10].find((step) => step * power >= value * 0.999) ?? 10) * power;
}

/** Axes from 0 to the maxima with marks at half and full, and the two mapping functions. */
export function axes(kit: ReturnType<typeof createKit>, box: Box, xMax: number, yMax: number, xName: string, yName: string, xMarks = true) {
  const X = (value: number) => box.x + (value / xMax) * box.width;
  const Y = (value: number) => box.y + box.height * (1 - value / yMax);
  const show = (value: number) => String(Number(value.toPrecision(3))).replace('.', ',');
  kit.path(`M ${box.x} ${box.y} V ${box.y + box.height} H ${box.x + box.width}`, 'var(--c-stage-muted)', 1);
  kit.text(box.x - 20, box.y - 12, yName, 'k-muted');
  for (const part of [0.5, 1]) {
    kit.text(box.x - 5, Y(yMax * part) + 3.5, show(yMax * part), 'k-muted', 'end');
    if (xMarks) kit.text(X(xMax * part), box.y + box.height + 14, show(xMax * part), 'k-muted', 'middle');
  }
  kit.text(box.x + box.width / 2, box.y + box.height + 28, xName, 'k-muted', 'middle');
  return { X, Y };
}
