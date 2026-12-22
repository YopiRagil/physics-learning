// Lanjut level: ultrasound reflects partly at a boundary between two media.
import { SOUND_TISSUE, reflectance } from '../../../core/physics/echo';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const BOUNDARIES: Record<string, { from: [string, number]; to: [string, number] }> = {
  fat: { from: ['lemak', 1.38], to: ['otot', 1.7] },
  bone: { from: ['otot', 1.7], to: ['tulang', 7.8] },
  air: { from: ['udara', 0.0004], to: ['kulit/otot', 1.7] },
};

export function createScene(host: HTMLElement): Scene<{ boundary: string; frequency: number }> {
  const kit = createKit(host, 'Pulsa USG mengenai batas dua bahan: sebagian dipantulkan, sebagian diteruskan');
  let v = { boundary: 'fat', frequency: 5 };
  let phase = 0.3;

  const draw = (): Readout => {
    const { from, to } = BOUNDARIES[v.boundary];
    const r = reflectance(from[1], to[1]);
    const wavelength = (SOUND_TISSUE / (v.frequency * 1e6)) * 1000;
    const wave = (x: number, amplitude: number, color: string, y: number) => {
      if (amplitude < 0.5) return;
      let d = '';
      for (let i = -30; i <= 30; i++) d += `${i === -30 ? 'M' : 'L'} ${x + i} ${(y - amplitude * Math.sin(i * v.frequency * 0.12) * Math.exp(-(i * i) / 300)).toFixed(1)} `;
      kit.path(d, color, 2);
    };
    kit.clear();
    kit.rect(0, 50, 200, 200, 'rgba(56,189,248,0.15)', 'none', 0);
    kit.rect(200, 50, 200, 200, 'rgba(248,113,113,0.2)', 'none', 0);
    kit.text(100, 70, from[0], 'k-strong', 'middle');
    kit.text(300, 70, to[0], 'k-strong', 'middle');
    if (phase < 0.5) wave(40 + phase * 320, 32, '#38bdf8', 150);
    else {
      wave(200 - (phase - 0.5) * 320, 32 * Math.sqrt(r), '#f87171', 120);
      wave(200 + (phase - 0.5) * 320, 32 * Math.sqrt(1 - r), '#4ade80', 190);
    }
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
      draw();
    },
    destroy: kit.destroy,
  };
}
