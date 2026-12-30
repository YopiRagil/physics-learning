// Shared colours, a wire with moving electrons and a lamp for the battery scenes.
import type { Scene, SceneContext } from '../../../core/types';
import type { Vec3, View3d } from '../../../core/view3d';

export { axes, niceMax, stage } from '../../../core/stage3d';

export const COLORS = { electron: '#38bdf8', plus: '#f87171', good: '#4ade80', warn: '#fb923c', bad: '#f87171', curve: '#facc15', wire: '#94a3b8', ion: '#fb923c' };

/** Point at a share (0 to 1) of the length of a path. */
export function along(path: Vec3[], share: number): Vec3 {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i][0], p[1] - path[i][1], p[2] - path[i][2]));
  let rest = Math.min(1, Math.max(0, share)) * lengths.reduce((a, b) => a + b, 0);
  let i = 0;
  while (i < lengths.length - 1 && rest > lengths[i]) {
    rest -= lengths[i];
    i += 1;
  }
  const f = lengths[i] === 0 ? 0 : rest / lengths[i];
  const [a, b] = [path[i], path[i + 1]];
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
}

/** Wire with `count` electrons; `shift` counts electron spacings moved from the first point to the last. */
export function wire(view: View3d, path: Vec3[], shift: number, count = 10, bias = 0): void {
  view.line(path, COLORS.wire, 2.4, { bias });
  for (let i = 0; i < count; i += 1) view.ball(along(path, ((((i + shift) % count) + count) % count) / count), 3.2, COLORS.electron, { bias: bias + 20 });
}

/** Lamp whose glow follows its power (W). */
export function lamp(view: View3d, at: Vec3, power: number, bias = 0): void {
  const glow = Math.min(1, power / 4) ** 0.5;
  view.ball(at, 14 + 16 * glow, '#facc15', { opacity: 0.08 + 0.3 * glow, bias: bias - 1 });
  view.ball(at, 10, glow > 0.7 ? '#fde047' : glow > 0.35 ? '#ca8a04' : '#713f12', { bias });
}

type Factory = (host: HTMLElement, context: SceneContext) => Scene;
/** One level with several experiments: the scene of the chosen `topic` is on the stage, the others do not exist. */
export function byTopic(scenes: Record<string, Factory>) {
  return (host: HTMLElement, context: SceneContext): Scene => {
    let topic = Object.keys(scenes)[0];
    let scene = scenes[topic](host, context);
    return {
      update(values) {
        if (values.topic !== topic && scenes[values.topic]) {
          scene.destroy();
          topic = values.topic;
          scene = scenes[topic](host, context);
        }
        return scene.update(values);
      },
      tick: (dt) => scene.tick(dt),
      reset: () => scene.reset(),
      destroy: () => scene.destroy(),
    };
  };
}

const IONS = 24;
/** Resting place of ion i between the layers; side -1 graphite, +1 oxide. */
const slot = (i: number, side: number): Vec3 => [side * (38 + 13 * (i % 4)), -30 + 20 * (Math.floor(i / 4) % 3) + 10, i < 12 ? 14 : -14];
/** Graphite and oxide layers with the lithium ions shared out for a charge of 0 to 1. */
export function lithiumCell(view: View3d, charge: number): void {
  for (let i = 0; i < 4; i += 1) {
    const y = -30 + 20 * i;
    const sheet = (x0: number, x1: number, color: string) =>
      view.face([[x0, y, -26], [x1, y, -26], [x1, y, 26], [x0, y, 26]], color, { opacity: 0.75, stroke: '#0f172a', bias: y * 0.4 });
    sheet(-86, -30, '#64748b');
    sheet(30, 86, '#7c3aed');
  }
  view.face([[0, -36, -28], [0, 36, -28], [0, 36, 28], [0, -36, 28]], '#e2e8f0', { opacity: 0.18, bias: 10 });
  const moved = (1 - charge) * IONS;
  for (let i = 0; i < IONS; i += 1) {
    const p = Math.min(1, Math.max(0, (moved - i) / 2 + (i < 2 ? 0 : 0.5)));
    const f = p * p * (3 - 2 * p);
    const [a, b] = [slot(i, -1), slot(i, 1)];
    view.ball([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f + 6 * Math.sin(Math.PI * f), a[2] + (b[2] - a[2]) * f], 4, COLORS.ion, { bias: 20 });
  }
}
