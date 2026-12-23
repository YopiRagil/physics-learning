// Menengah level: centre of mass of a uniform L-shaped plate made of two rectangles.
import { plateCentre } from '../../../core/physics/center-of-mass';
import { formatFixed, formatNumber } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';

interface Values {
  width: number;
  height: number;
  foot: number;
  thickness: number;
}

const SCALE = 8;
const ORIGIN = -150; // px, lower left corner of the plate from the middle of the picture
const DEPTH = 26; // px, thickness of the plate
const AXIS = '#94a3b8';
/** Point of the middle plane of the plate, cm from its lower left corner. */
const at = (x: number, y: number): Vec3 => [ORIGIN + x * SCALE, y * SCALE, 0];

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 234, scale: 1, yaw: 0.22, pitch: 0.18 };
  const { kit, view, svg } = stage(host, 'Pelat berbentuk L yang dibagi dua persegi panjang, dengan titik berat masing-masing dan titik berat gabungan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.5, pitch: [0.08, 0.4] });
  let v: Values = { width: 4, height: 20, foot: 12, thickness: 4 };

  const draw = (): Readout => {
    const { areaColumn, areaFoot, x, y, inside } = plateCentre(v.width, v.height, v.foot, v.thickness);
    const one = { x: v.width / 2, y: v.height / 2 };
    const two = { x: v.width + v.foot / 2, y: v.thickness / 2 };
    kit.clear();
    view.line([at(0, 0), at(40, 0)], AXIS, 1, { bias: -500 });
    view.line([at(0, 0), at(0, 25)], AXIS, 1, { bias: -500 });
    view.label(at(40, 0), 'k-muted', 'x', { dx: 7, dy: 4 });
    view.label(at(0, 25), 'k-muted', 'y', { dy: -5 });
    for (const cm of [10, 20, 30]) {
      view.line([at(cm, 0), at(cm, -0.5)], AXIS, 1, { bias: 200 });
      view.label(at(cm, 0), 'k-muted', String(cm), { dy: 16 });
    }
    for (const cm of [10, 20]) {
      view.line([at(0, cm), at(-0.5, cm)], AXIS, 1, { bias: 200 });
      view.label(at(0, cm), 'k-muted', String(cm), { dx: -11, dy: 4, anchor: 'end' });
    }
    // the three centres lie in the middle of the thickness, so they are drawn through the plate
    view.box(at(one.x, one.y), [v.width * SCALE, v.height * SCALE, DEPTH], '#3b82f6', { opacity: 0.85 });
    view.box(at(two.x, two.y), [v.foot * SCALE, v.thickness * SCALE, DEPTH], '#14b8a6', { opacity: 0.85 });
    view.line([at(one.x, one.y), at(two.x, two.y)], '#e2e8f0', 1.5, { dash: '4 4', bias: 300 });
    view.ball(at(one.x, one.y), 4.5, '#93c5fd', { bias: 310 });
    view.ball(at(two.x, two.y), 4.5, '#5eead4', { bias: 310 });
    view.ball(at(x, y), 7, '#facc15', { bias: 320 });
    view.label(at(x, y), 'k-strong', `titik berat (${formatFixed(x, 2)}; ${formatFixed(y, 2)})`, { dx: 12, dy: -4, anchor: 'start' });
    view.label(at(v.width, v.height), 'k-text', `A₁ = ${formatNumber(areaColumn, 0)} cm²`, { dx: 10, dy: 10, anchor: 'start' });
    view.label(at(two.x, 0), 'k-text', `A₂ = ${formatNumber(areaFoot, 0)} cm²`, { dy: 32 });
    view.paint(kit.layer);
    kit.text(200, 290, inside ? 'Titik berat ada di dalam pelat' : 'Titik berat ada di luar bahan pelat', 'k-strong', 'middle');
    return {
      formulaHtml: `x₀ = (A₁x₁ + A₂x₂) / (A₁ + A₂) = <b>${formatFixed(x, 2)} cm</b><br>y₀ = (A₁y₁ + A₂y₂) / (A₁ + A₂) = <b>${formatFixed(y, 2)} cm</b>`,
      items: [
        { label: 'Bagian tegak: luas; titik berat', value: `${formatNumber(areaColumn, 0)} cm²; (${formatNumber(one.x, 1)}; ${formatNumber(one.y, 1)}) cm` },
        { label: 'Bagian kaki: luas; titik berat', value: `${formatNumber(areaFoot, 0)} cm²; (${formatNumber(two.x, 1)}; ${formatNumber(two.y, 1)}) cm` },
        { label: 'x₀', value: formatFixed(x, 2), unit: 'cm' },
        { label: 'y₀', value: formatFixed(y, 2), unit: 'cm' },
      ],
      note: 'Pelat dianggap sama tebal dan sejenis, sehingga massa tiap bagian sebanding dengan luasnya. Titik berat gabungan selalu ada di garis yang menghubungkan kedua titik berat bagian.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick: draw,
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
