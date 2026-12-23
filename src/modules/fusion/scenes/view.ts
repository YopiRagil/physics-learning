// Shared colours and the plasma ring for the fusion scenes.
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { proton: '#ef4444', neutron: '#94a3b8', wall: '#f59e0b', energy: '#38bdf8', plasma: '#e879f9', good: '#4ade80', bad: '#f87171', particle: '#facc15', field: '#60a5fa' };

/** Point on a ring: `around` is the angle the long way, `tube` the angle the short way. */
export const ringPoint = (major: number, minor: number, around: number, tube: number): Vec3 => {
  const r = major + minor * Math.cos(tube);
  return [r * Math.cos(around), minor * Math.sin(tube), r * Math.sin(around)];
};

export function ring(view: View3d, major: number, minor: number, color: string, opacity: number, bias = 0): void {
  const [n, m] = [32, 10];
  for (let i = 0; i < n; i += 1) {
    for (let k = 0; k < m; k += 1) {
      const p = (a: number, b: number) => ringPoint(major, minor, (2 * Math.PI * a) / n, (2 * Math.PI * b) / m);
      view.face([p(i, k), p(i + 1, k), p(i + 1, k + 1), p(i, k + 1)], color, { opacity, bias });
    }
  }
}

/** Nucleus drawn as a cluster of protons and neutrons. */
export function nucleus(view: View3d, [x, y, z]: Vec3, protons: number, neutrons: number, bias = 0): void {
  const total = protons + neutrons;
  const spread = total === 1 ? 0 : 4.4 * total ** (1 / 3);
  for (let i = 0; i < total; i += 1) {
    const u = total === 1 ? 0 : 1 - (2 * (i + 0.5)) / total;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - u * u);
    // protons spread evenly between the neutrons
    const isProton = Math.floor(((i + 1) * protons) / total) > Math.floor((i * protons) / total);
    view.ball([x + spread * r * Math.cos(a), y + spread * u, z + spread * r * Math.sin(a)], 7, isProton ? COLORS.proton : COLORS.neutron, { bias });
  }
}
