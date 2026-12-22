// Menengah level: centre of mass of a uniform L-shaped plate made of two rectangles.
import { plateCentre } from '../../../core/physics/center-of-mass';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

interface Values {
  width: number;
  height: number;
  foot: number;
  thickness: number;
}

const SCALE = 8;
const X = (cm: number): number => 50 + cm * SCALE;
const Y = (cm: number): number => 235 - cm * SCALE;

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createKit(host, 'Pelat berbentuk L yang dibagi dua persegi panjang, dengan titik berat masing-masing dan titik berat gabungan');
  let v: Values = { width: 4, height: 20, foot: 12, thickness: 4 };

  const draw = (): Readout => {
    const { areaColumn, areaFoot, x, y, inside } = plateCentre(v.width, v.height, v.foot, v.thickness);
    const one = { x: v.width / 2, y: v.height / 2 };
    const two = { x: v.width + v.foot / 2, y: v.thickness / 2 };
    kit.clear();
    kit.line(X(0), Y(0), 380, Y(0), 'var(--c-stage-muted)', 1);
    kit.line(X(0), Y(0), X(0), Y(26), 'var(--c-stage-muted)', 1);
    kit.text(384, Y(0) + 4, 'x', 'k-muted');
    kit.text(X(0), Y(26) - 5, 'y', 'k-muted', 'middle');
    for (const cm of [10, 20, 30]) kit.text(X(cm), Y(0) + 14, String(cm), 'k-muted', 'middle');
    for (const cm of [10, 20]) kit.text(X(0) - 6, Y(cm) + 4, String(cm), 'k-muted', 'end');
    kit.rect(X(0), Y(v.height), v.width * SCALE, v.height * SCALE, '#1e40af', '#93c5fd', 0);
    kit.rect(X(v.width), Y(v.thickness), v.foot * SCALE, v.thickness * SCALE, '#0f766e', '#5eead4', 0);
    kit.line(X(one.x), Y(one.y), X(two.x), Y(two.y), '#e2e8f0', 1.5, '4 4');
    kit.circle(X(one.x), Y(one.y), 4, '#93c5fd', '#0f172a');
    kit.circle(X(two.x), Y(two.y), 4, '#5eead4', '#0f172a');
    kit.circle(X(x), Y(y), 7, '#facc15', '#0f172a');
    kit.text(X(x) + 12, Y(y) - 4, `titik berat (${formatFixed(x, 2)}; ${formatFixed(y, 2)})`, 'k-strong');
    kit.text(X(0) + v.width * SCALE + 6, Y(v.height) + 12, `A₁ = ${formatNumber(areaColumn, 0)} cm²`, 'k-text');
    kit.text(X(v.width + v.foot / 2), Y(0) + 28, `A₂ = ${formatNumber(areaFoot, 0)} cm²`, 'k-text', 'middle');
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
    reset: () => void draw(),
    destroy: kit.destroy,
  };
}
