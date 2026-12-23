// Dasar level: thrust against weight.
import { GRAVITY, thrust } from '../../../core/physics/rocket';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND, floor } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { drawRocket } from './draw';

const GROUND = -92; // px, below the middle of the rocket
const RING = -36; // px, top of the launch stand

export function createScene(host: HTMLElement): Scene<{ flow: number; exhaust: number; mass: number }> {
  const camera: Camera = { cx: 185, cy: 146, scale: 1, yaw: 0.2, pitch: 0.22 };
  const { kit, view, svg } = stage(host, 'Roket dengan panah gaya dorong ke atas dan gaya berat ke bawah', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.1, 0.8] });
  let v = { flow: 100, exhaust: 3000, mass: 20 };
  let time = 0;

  const draw = (): Readout => {
    const force = thrust(v.flow, v.exhaust);
    const weight = v.mass * 1000 * GRAVITY;
    const net = force - weight;
    const acceleration = Math.max(0, net) / (v.mass * 1000);
    const scale = 90 / Math.max(force, weight);
    kit.clear();
    if (net > 0) {
      // streaks around the rocket stream down past it
      const shift = (time * 20 * Math.min(4, acceleration)) % 24;
      for (let i = 0; i < 24; i += 1) {
        const angle = i * 2.4;
        const radius = 75 + (i % 3) * 25;
        const y = 116 - (i % 10) * 24 - shift;
        const [x, z] = [radius * Math.cos(angle), radius * Math.sin(angle)];
        view.line([[x, y, z], [x, y + 12, z]], '#475569', 2);
      }
    } else {
      floor(view, -90, 90, GROUND, 120, '#3f6212');
      view.box([0, GROUND + 1.5, 0], [70, 3, 60], '#475569', { bias: BEHIND / 2 });
      for (const x of [-20, 20]) for (const z of [-20, 20]) view.box([x, (GROUND + RING) / 2, z], [5, RING - GROUND, 5], '#94a3b8');
      for (const side of [-20, 20]) {
        view.box([side, RING - 2, 0], [6, 5, 46], '#94a3b8');
        view.box([0, RING - 2, side], [46, 5, 6], '#94a3b8');
      }
    }
    drawRocket(view, camera, [0, 0, 0], 18 + force / 40000, time);
    // the arrows stay at the right side of the rocket however the picture is turned
    const beside = (y: number): Vec3 => [46 * Math.cos(camera.yaw), y, 46 * Math.sin(camera.yaw)];
    view.arrow(beside(10), beside(10 + force * scale), '#4ade80', 5, { bias: 500 });
    view.label(beside(10 + force * scale), 'k-text', `dorong ${formatNumber(force / 1000, 0)} kN`, { dx: 10, dy: 10, anchor: 'start' });
    view.arrow(beside(-10), beside(-10 - weight * scale), '#f87171', 5, { bias: 500 });
    view.label(beside(-10 - weight * scale), 'k-text', `berat ${formatNumber(weight / 1000, 0)} kN`, { dx: 10, anchor: 'start' });
    view.paint(kit.layer);
    kit.text(200, 290, net > 0 ? `Terangkat, percepatan ${formatFixed(acceleration, 2)} m/s²` : 'Dorongan belum melebihi berat: roket diam', 'k-strong', 'middle');
    return {
      formulaHtml: `F = ṁ × v<sub>e</sub> = ${v.flow} × ${v.exhaust} = <b>${formatNumber(force / 1000, 0)} kN</b><br>a = (F − m g) / m`,
      items: [
        { label: 'Gaya dorong (F)', value: formatNumber(force / 1000, 0), unit: 'kN' },
        { label: 'Berat (m g)', value: formatNumber(weight / 1000, 1), unit: 'kN' },
        { label: 'Percepatan saat lepas landas', value: formatFixed(acceleration, 2), unit: 'm/s²' },
      ],
      note: 'Gas disemburkan ke bawah, roket didorong ke atas (hukum III Newton).',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      time += dt;
      return draw();
    },
    reset() {
      time = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
