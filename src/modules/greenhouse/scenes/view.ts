// Shared 3D picture of the greenhouse scenes: a piece of land under one slab of atmosphere (heights are not to scale).
import { BEHIND } from '../../../core/picture3d';
import type { Camera, OrbitLimits, View3d } from '../../../core/view3d';

export const CAMERA: Camera = { cx: 200, cy: 232, scale: 1, yaw: 0.1, pitch: 0.2 };
export const LIMITS: OrbitLimits = { yaw: 0.16, pitch: [0.1, 0.28] };
/** Height of the middle of the atmosphere slab above the land, px. */
export const AIR_Y = 124;
export const AIR_HEIGHT = 32;
const WIDTH = 356;
const DEPTH = 74;

export function drawLand(view: View3d, name: string): void {
  view.box([0, -13, 0], [WIDTH, 26, DEPTH], '#4d7c0f', { bias: BEHIND });
  view.label([0, -13, DEPTH / 2], 'k-strong', name, { dy: 4 });
  // a few trees and a house, only to show that this is the ground
  for (const [x, z] of [[-112, -20], [-80, -8], [96, -22], [160, -10]]) {
    view.cylinder([x, 0, z], 2, 9, '#92400e', { bias: -100 });
    view.ball([x, 14, z], 8, '#16a34a', { bias: -99 });
  }
  view.box([-22, 8, -16], [24, 16, 18], '#cbd5e1', { bias: -100 });
  view.prism([[-37, 16], [-7, 16], [-22, 27]], -16, 22, '#b91c1c', { bias: -99 });
}

export function drawAir(view: View3d, opacity: number, name: string): void {
  view.box([0, AIR_Y, 0], [WIDTH, AIR_HEIGHT, DEPTH], '#94a3b8', { opacity });
  view.label([-40, AIR_Y, DEPTH / 2], 'k-strong', name, { dy: 4 });
}
