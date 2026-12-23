// Dasar level: the four strokes in one cut-away 3D cylinder.
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { STROKES, drawCylinder, strokeOf } from './draw';

const WHAT = ['Piston turun, campuran udara dan bahan bakar masuk', 'Piston naik, campuran dimampatkan', 'Busi memantik, gas panas mendorong piston turun', 'Piston naik, gas sisa dibuang'];

export function createScene(host: HTMLElement): Scene<{ speed: number; start: string }> {
  const camera: Camera = { cx: 120, cy: 220, scale: 1.18, yaw: 0.3, pitch: 0.2 };
  const { kit, view, svg } = stage(host, 'Silinder mesin bensin empat langkah dengan piston, poros engkol, dan katup', camera);
  const scene = animatedScene(kit, { speed: 1, start: '0' }, ({ speed, start }, time) => {
    const angle = Number(start) * Math.PI + 0.5 * Math.PI + time * 2 * speed;
    const stroke = strokeOf(angle);
    kit.clear();
    drawCylinder(view, angle);
    view.paint(kit.layer);
    STROKES.forEach((name, i) => kit.text(240, 90 + i * 34, `${i + 1}. ${name}`, i === stroke ? 'k-strong' : 'k-muted', 'start', i === stroke ? '#facc15' : undefined));
    kit.text(200, 290, WHAT[stroke], 'k-text', 'middle');
    return {
      formulaHtml: `Langkah ${stroke + 1}: <b>${STROKES[stroke]}</b>. Satu siklus = 4 langkah = 2 putaran poros`,
      items: [{ label: 'Langkah', value: STROKES[stroke] }],
      note: 'Gerak diperlambat. Waktu buka katup dan pemantikan pada mesin asli sedikit berbeda.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { pitch: [0.1, 0.5] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
