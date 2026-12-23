// Menengah level: an object looks coloured because it reflects only some of the light that hits it.
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { disc, spotlight } from './view';

type V = { object: string; light: string };

/** Which of red, green, blue each light contains or each surface reflects (idealised). */
const PARTS: Record<string, { name: string; rgb: [boolean, boolean, boolean] }> = {
  white: { name: 'putih', rgb: [true, true, true] },
  red: { name: 'merah', rgb: [true, false, false] },
  green: { name: 'hijau', rgb: [false, true, false] },
  blue: { name: 'biru', rgb: [false, false, true] },
  yellow: { name: 'kuning', rgb: [true, true, false] },
  black: { name: 'hitam', rgb: [false, false, false] },
};
const BEAM = ['#ef4444', '#22c55e', '#3b82f6'];
const seen = (parts: boolean[]): string => {
  const found = Object.values(PARTS).find((p) => p.rgb.every((v, i) => v === parts[i]));
  return found ? found.name : parts[0] && parts[2] ? 'magenta' : 'sian';
};
const css = (parts: boolean[]): string => `rgb(${parts.map((v) => (v ? 235 : 0)).join(',')})`;

// World px, y up from the floor; the light travels in the plane z = 0.
const LAMP: Vec3 = [-140, 176, 0];
const EYE: Vec3 = [140, 176, 0];
const BLOCK = { width: 84, height: 56, depth: 60 };
const HIT: Vec3 = [0, BLOCK.height, 0];
const EDGE = '#94a3b8';

export function createScene(host: HTMLElement): Scene<V> {
  const camera: Camera = { cx: 200, cy: 234, scale: 1, yaw: 0.2, pitch: 0.3 };
  const { kit, view, svg } = stage(host, 'Cahaya mengenai benda, sebagian diserap dan sebagian dipantulkan ke mata', camera);
  const scene = animatedScene<V>(kit, { object: 'red', light: 'white' }, (v, time) => {
    const light = PARTS[v.light].rgb;
    const surface = PARTS[v.object].rgb;
    const out = light.map((on, i) => on && surface[i]);
    const name = seen(out);
    kit.clear();
    view.box([0, -3, 0], [336, 6, 100], '#334155', { bias: -1000 });
    spotlight(view, camera, LAMP, HIT, 0, css(light));
    view.label([LAMP[0], LAMP[1], 0], 'k-muted', `lampu ${PARTS[v.light].name}`, { dy: -22 });
    drawBlock(css(out));
    view.label([0, 0, BLOCK.depth / 2], 'k-muted', `benda ${PARTS[v.object].name}`, { dy: 16 });
    view.ball(EYE, 19, '#f1f5f9');
    const toHit = Math.hypot(HIT[0] - EYE[0], HIT[1] - EYE[1]);
    const gaze: Vec3 = [(0.62 * (HIT[0] - EYE[0])) / toHit, (0.62 * (HIT[1] - EYE[1])) / toHit, 0.78]; // turned a little to the viewer
    const pupil: Vec3 = [EYE[0] + gaze[0] * 16, EYE[1] + gaze[1] * 16, EYE[2] + gaze[2] * 16];
    view.face(disc(pupil, gaze, 8), '#0f172a', { bias: 20 });
    view.label(EYE, 'k-muted', 'mata', { dy: -26 });
    for (let c = 0; c < 3; c++) {
      if (!light[c]) continue;
      for (let i = 0; i < 3; i++) {
        const f = (time * 0.4 + i / 3 + c / 9) % 1;
        const lift = 4 - (c - 1) * 9;
        const between = (a: Vec3, b: Vec3, part: number): Vec3 => [a[0] + (b[0] - a[0]) * part, a[1] + (b[1] - a[1]) * part + lift, 0];
        if (f < 0.5) view.ball(between(LAMP, HIT, f * 2), 4, BEAM[c], { bias: 30 });
        else if (out[c]) view.ball(between(HIT, EYE, f * 2 - 1), 4, BEAM[c], { bias: 30 });
      }
    }
    view.paint(kit.layer);
    kit.text(200, 292, `Benda terlihat ${name}`, 'k-strong', 'middle');
    return {
      formulaHtml: `Yang sampai ke mata = warna lampu yang dipantulkan benda = <b>${name}</b>`,
      items: [
        { label: 'Lampu', value: PARTS[v.light].name },
        { label: 'Warna benda di cahaya putih', value: PARTS[v.object].name },
        { label: 'Terlihat', value: name },
      ],
      note: 'Model ideal dengan tiga warna. Pigmen asli memantulkan campuran panjang gelombang yang lebih rumit.',
    };
  });

  /** Block whose sides all have the exact colour that is seen; the grey edges show its shape. */
  function drawBlock(color: string): void {
    const [a, b, c] = [BLOCK.width / 2, BLOCK.height, BLOCK.depth / 2];
    const side = Math.sin(camera.yaw) > 0 ? -a : a;
    const near = Math.cos(camera.yaw) > 0 ? c : -c;
    view.face([[side, 0, -c], [side, b, -c], [side, b, c], [side, 0, c]], color, { stroke: EDGE });
    view.face([[-a, 0, near], [a, 0, near], [a, b, near], [-a, b, near]], color, { stroke: EDGE });
    view.face([[-a, b, -c], [a, b, -c], [a, b, c], [-a, b, c]], color, { stroke: EDGE });
  }

  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.4, pitch: [0.1, 0.5] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
