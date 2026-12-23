// Menengah level: any repeating wave is a sum of sines; adding harmonics turns a sine into a square.
import { ideal, powerShare, series, type Shape, sumOf } from '../../../core/physics/timbre';
import { formatFixed, formatNumber } from '../../../core/format';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { COLORS, HARMONIC, stage } from './view';

interface Values {
  shape: Shape;
  count: number;
}

const NAMES: Record<Shape, string> = { square: 'gelombang kotak', saw: 'gelombang gergaji', triangle: 'gelombang segitiga' };
const FORMULAS: Record<Shape, string> = {
  square: 'y = (4/π) [sin θ + (1/3) sin 3θ + (1/5) sin 5θ + …]',
  saw: 'y = (2/π) [sin θ − (1/2) sin 2θ + (1/3) sin 3θ − …]',
  triangle: 'y = (8/π<sup>2</sup>) [sin θ − (1/9) sin 3θ + (1/25) sin 5θ − …]',
};

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 124, cy: 142, scale: 1, yaw: 0.3, pitch: 0.62 };
  const { kit, view, svg } = stage(host, 'Gelombang sinus berderet ke belakang dan jumlahnya di depan, serta batang kekuatan tiap harmonik', camera);
  const orbit = attachOrbit(svg, camera, () => draw());
  let v: Values = { shape: 'square', count: 3 };
  let time = 0;

  const draw = (): Readout => {
    const terms = series(v.shape, v.count);
    const share = powerShare(v.shape, terms);
    const last = terms[terms.length - 1].n;
    let peak = 0;
    for (let i = 0; i <= 2000; i += 1) peak = Math.max(peak, sumOf(terms, (i * Math.PI) / 1000));
    const slide = time * 0.8;

    kit.clear();
    const wide = 86;
    const phase = (x: number) => ((x + wide) / wide) * 2 * Math.PI - slide;
    const row = (z: number, of: (p: number) => number, points: number) => Array.from({ length: points + 1 }, (_, i): Vec3 => {
      const x = -wide + (2 * wide * i) / points;
      return [x, 28 * of(phase(x)), z];
    });
    const shown = terms.slice(0, 8);
    shown.forEach(({ n, height }, i) => {
      const z = 8 - i * 12;
      view.line([[-wide, 0, z], [wide, 0, z]], COLORS.muted, 0.6, { bias: -200 - i });
      view.line(row(z, (p) => height * Math.sin(n * p), Math.min(200, 40 + 14 * n)), HARMONIC[i], 1.8, { bias: -100 - i });
    });
    const front = 62;
    view.line([[-wide, 0, front], [wide, 0, front]], COLORS.muted, 0.6, { bias: 90 });
    view.line(row(front, (p) => ideal(v.shape, p), 200), COLORS.plain, 1.2, { dash: '3 3', bias: 100 });
    view.line(row(front, (p) => sumOf(terms, p), 260), COLORS.tone, 2.6, { bias: 120 });
    view.paint(kit.layer);

    kit.path('M 276 66 V 196 H 388', 'var(--c-stage-muted)', 1);
    kit.text(256, 54, 'kekuatan harmonik', 'k-muted');
    const X = (n: number) => 279 + ((n - 1) / 28) * 105;
    terms.forEach(({ n, height }, i) => kit.line(X(n), 196, X(n), 196 - Math.abs(height) * 100, HARMONIC[i % 8], 3));
    for (const n of [1, 15, 29]) kit.text(X(n), 210, String(n), 'k-muted', 'middle');
    kit.text(332, 224, 'harmonik ke-', 'k-muted', 'middle');

    kit.text(12, 18, v.count === 1 ? 'Satu gelombang sinus' : `Jumlah ${formatNumber(v.count, 0)} gelombang sinus`, 'k-strong', 'start', COLORS.tone);
    kit.text(388, 18, NAMES[v.shape], 'k-strong', 'end');
    kit.text(12, 34, `daya yang sudah terkumpul ${formatFixed(share * 100, 1)}%`, 'k-text');
    kit.text(200, 272, v.shape === 'triangle' ? 'Tanpa loncatan, sedikit harmonik sudah cukup' : v.count < 4 ? 'Tambah harmonik supaya tepinya makin tajam' : 'Puncak kecil di dekat loncatan tidak pernah hilang', 'k-strong', 'middle', COLORS.good);
    kit.text(200, 288, `Depan: jumlahnya. Belakang: penyusunnya${v.count > 8 ? ' (8 pertama)' : ''}.`, 'k-muted', 'middle');
    return {
      formulaHtml: FORMULAS[v.shape],
      items: [
        { label: 'Harmonik tertinggi', value: `ke-${last}` },
        { label: 'Puncak jumlahnya', value: formatFixed(peak, 2) },
        { label: 'Daya yang terkumpul', value: formatFixed(share * 100, 1), unit: '%' },
      ],
      note: 'Tinggi gelombang tujuan adalah 1. Garis putus-putus menunjukkan bentuk yang didekati.',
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
