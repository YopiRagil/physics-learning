// Lanjut level: ultrasound reflects partly at a boundary between two media.
import { SOUND_TISSUE, reflectance } from '../../../core/physics/echo';
import { formatFixed, formatNumber } from '../../../core/format';
import { BEHIND } from '../../../core/picture3d';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, shade, type Camera, type Vec3 } from '../../../core/view3d';

const BOUNDARIES: Record<string, { from: [string, number]; to: [string, number] }> = {
  fat: { from: ['lemak', 1.38], to: ['otot', 1.7] },
  bone: { from: ['otot', 1.7], to: ['tulang', 7.8] },
  air: { from: ['udara', 0.0004], to: ['kulit/otot', 1.7] },
};

const BLOCK = 176; // px, length of each block
const HEIGHT = 150;
const DEPTH = 70;

export function createScene(host: HTMLElement): Scene<{ boundary: string; frequency: number }> {
  const camera: Camera = { cx: 200, cy: 150, scale: 1, yaw: 0.2, pitch: 0.28 };
  const { kit, view, svg } = stage(host, 'Pulsa USG mengenai batas dua bahan: sebagian dipantulkan, sebagian diteruskan', camera);
  const orbit = attachOrbit(svg, camera, () => draw(), { yaw: 0.8, pitch: [0.1, 1] });
  let v = { boundary: 'fat', frequency: 5 };
  let phase = 0.3;

  const draw = (): Readout => {
    const { from, to } = BOUNDARIES[v.boundary];
    const r = reflectance(from[1], to[1]);
    const wavelength = (SOUND_TISSUE / (v.frequency * 1e6)) * 1000;
    const wave = (x: number, amplitude: number, color: string, y: number) => {
      if (amplitude < 0.5) return;
      const points = Array.from({ length: 61 }, (_, k): [number, number] => {
        const i = k - 30;
        return [x + i, y + amplitude * Math.sin(i * v.frequency * 0.12) * Math.exp(-(i * i) / 300)];
      });
      for (let k = 1; k < points.length; k++) {
        const [[x0, y0], [x1, y1]] = [points[k - 1], points[k]];
        view.face([[x0, y0, 11], [x1, y1, 11], [x1, y1, -11], [x0, y0, -11]], shade(color, 0.7 - 0.25 * Math.tanh(y1 - y0)));
      }
      view.line(points.map(([px, py]): Vec3 => [px, py, 11]), color, 1.8, { bias: 30 });
    };
    kit.clear();
    // two blocks that touch at x = 0: solid sides behind, see-through sides in front
    for (const [side, color, name] of [[-1, '#38bdf8', from[0]], [1, '#f87171', to[0]]] as const) {
      view.box([(side * BLOCK) / 2, 0, 0], [BLOCK, HEIGHT, DEPTH], color, { opacity: 0.3, bias: BEHIND });
      view.label([(side * BLOCK) / 2, HEIGHT / 2, DEPTH / 2], 'k-strong', name, { dy: 18 });
    }
    const edge: Vec3[] = [[0, -HEIGHT / 2, -DEPTH / 2], [0, HEIGHT / 2, -DEPTH / 2], [0, HEIGHT / 2, DEPTH / 2], [0, -HEIGHT / 2, DEPTH / 2]];
    view.face(edge, '#f8fafc', { opacity: 0.22, bias: BEHIND / 2 });
    view.line([...edge, edge[0]], '#e2e8f0', 1.2, { bias: BEHIND / 2 });
    if (phase < 0.5) wave(-160 + phase * 320, 32, '#38bdf8', 0);
    else {
      wave(-(phase - 0.5) * 320, 32 * Math.sqrt(r), '#f87171', 28);
      wave((phase - 0.5) * 320, 32 * Math.sqrt(1 - r), '#4ade80', -28);
    }
    view.paint(kit.layer);
    kit.text(200, 272, `dipantulkan ${formatFixed(r * 100, 1)}%, diteruskan ${formatFixed((1 - r) * 100, 1)}%`, 'k-strong', 'middle');
    kit.text(200, 292, `panjang gelombang di jaringan ${formatFixed(wavelength, 2)} mm`, 'k-text', 'middle');
    return {
      formulaHtml: `R = ((Z₂ − Z₁)/(Z₂ + Z₁))² = <b>${formatFixed(r * 100, 1)}%</b><br>λ = v/f = <b>${formatFixed(wavelength, 2)} mm</b>`,
      items: [
        { label: 'Intensitas dipantulkan', value: formatFixed(r * 100, 1), unit: '%' },
        { label: 'Panjang gelombang', value: formatFixed(wavelength, 2), unit: 'mm' },
        { label: 'Frekuensi', value: formatNumber(v.frequency, 0), unit: 'MHz' },
      ],
      note: 'Model sederhana untuk belajar, bukan panduan medis. Redaman diabaikan.',
    };
  };

  return {
    update(values) {
      v = values;
      return draw();
    },
    tick(dt) {
      phase = (phase + dt / 3) % 1;
      return draw();
    },
    reset() {
      phase = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
