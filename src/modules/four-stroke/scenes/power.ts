// Lanjut level: power from work per cycle, engine speed and number of cylinders. The cylinders stand in a row on one 3D crankshaft.
import { enginePower, ottoEfficiency } from '../../../core/physics/otto';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, floor } from '../../../core/picture3d';
import { animatedScene } from '../../../core/scene-kit';
import { stage } from '../../../core/stage3d';
import type { Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { bar, drum, pistonHeight, strokeOf } from './draw';

type V = { heat: number; ratio: number; rpm: number; cylinders: string };

const ROW = 290; // px, longest row of cylinders
const SPACING = 84; // px, largest distance between cylinders
const CRANK = 20;
const ROD = 56;
const PISTON = 16;
const HEAD = CRANK + ROD + PISTON / 2 + 5; // height of the inside of the cylinder head

export function createScene(host: HTMLElement): Scene<V> {
  const camera: Camera = { cx: 200, cy: 174, scale: 1.2, yaw: 0.22, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Beberapa silinder berjajar pada satu poros engkol bekerja bergantian', camera);
  const scene = animatedScene<V>(kit, { heat: 1000, ratio: 8, rpm: 3000, cylinders: '4' }, (v, time) => {
    const n = Number(v.cylinders);
    const work = ottoEfficiency(v.ratio) * v.heat;
    const power = enginePower(work, v.rpm, n);
    kit.clear();
    const pitch = Math.min(SPACING, ROW / n);
    const row = pitch * n;
    const radius = Math.min(32, pitch * 0.38);
    floor(view, -row / 2 - 4, row / 2 + 4, -CRANK - 9, 2 * CRANK + 24, '#334155');
    for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * pitch - row / 2;
      const phase = time * (v.rpm / 600) + i * ((4 * Math.PI) / n);
      const fire = strokeOf(phase) === 2;
      const wrist = pistonHeight(phase, CRANK, ROD);
      const pin: Vec3 = [x, CRANK * Math.cos(phase), CRANK * Math.sin(phase)];
      const web = radius * 0.32;
      // crankshaft: along the axis, out to the crank pin and back
      view.line([[x - pitch / 2, 0, 0], [x - web, 0, 0], [x - web, pin[1], pin[2]], [x + web, pin[1], pin[2]], [x + web, 0, 0], [x + pitch / 2, 0, 0]], '#64748b', 7, { bias: -300 });
      bar(view, [x, wrist, 0], pin, 6, '#e2e8f0', -200);
      drum(view, [x, wrist - PISTON / 2, 0], radius, PISTON, '#94a3b8', { bias: -100 });
      const top = wrist + PISTON / 2;
      drum(view, [x, top, 0], radius, HEAD - top, fire ? '#fb923c' : '#38bdf8', { opacity: fire ? 0.75 : 0.3 });
      // near edges of the glass cylinder
      for (const side of [camera.yaw, camera.yaw + Math.PI]) {
        const edge = (level: number): Vec3 => [x + radius * Math.cos(side), level, radius * Math.sin(side)];
        view.line([edge(26), edge(HEAD)], '#cbd5e1', 1.4, { bias: BEHIND / 2 });
      }
    }
    view.paint(kit.layer);
    kit.text(200, 260, `daya ${formatFixed(power / 1000, 1)} kW`, 'k-strong', 'middle');
    kit.text(200, 282, `${n} silinder, ${formatNumber(v.rpm, 0)} putaran per menit`, 'k-muted', 'middle');
    return {
      formulaHtml: `W = η Q = <b>${formatNumber(work, 0)} J</b> per siklus<br>P = W × (rpm/2/60) × silinder = <b>${formatFixed(power / 1000, 1)} kW</b>`,
      items: [
        { label: 'Usaha per siklus per silinder', value: formatNumber(work, 0), unit: 'J' },
        { label: 'Daya', value: formatFixed(power / 1000, 1), unit: 'kW' },
      ],
      note: 'Daya ideal; mesin nyata menghasilkan jauh lebih kecil. Gerak piston diperlambat.',
    };
  });
  const orbit = attachOrbit(svg, camera, () => scene.tick(0), { yaw: 0.35, pitch: [0.1, 0.45] });
  return {
    ...scene,
    reset() {
      orbit.reset();
      scene.reset();
    },
  };
}
