// Lanjut level: broadcast frequency, wavelength and quarter-wave antenna.
import { radioWavelength } from '../../../core/physics/signals';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Scene } from '../../../core/types';

type V = { band: string; am: number; fm: number };

export function createScene(host: HTMLElement): Scene<V> {
  const kit = createKit(host, 'Menara pemancar memancarkan gelombang radio ke penerima');
  return animatedScene<V>(kit, { band: 'fm', am: 1000, fm: 100 }, (v, time) => {
    const fm = v.band === 'fm';
    const hertz = fm ? v.fm * 1e6 : v.am * 1e3;
    const wavelength = radioWavelength(hertz);
    const gap = fm ? 30 : 90;
    kit.clear();
    kit.line(60, 90, 40, 230, '#cbd5e1', 3);
    kit.line(60, 90, 80, 230, '#cbd5e1', 3);
    for (let r = (time * 60) % gap; r < 320; r += gap) kit.path(`M ${60 + r * 0.75} ${90 - r * 0.45} Q ${60 + r} 90 ${60 + r * 0.75} ${90 + r * 0.45}`, '#38bdf8', 1.5);
    kit.rect(345, 190, 36, 40, '#334155', '#94a3b8');
    kit.line(363, 190, 375, 150, '#e2e8f0', 2);
    kit.line(0, 232, 400, 232, '#a3e635', 2);
    kit.text(200, 262, `${fm ? `FM ${formatFixed(v.fm, 1)} MHz` : `AM ${v.am} kHz`}: λ = ${formatNumber(wavelength, 1)} m`, 'k-strong', 'middle');
    kit.text(200, 284, `antena seperempat gelombang ≈ ${formatNumber(wavelength / 4, 2)} m`, 'k-muted', 'middle');
    return {
      formulaHtml: `λ = c / f = <b>${formatNumber(wavelength, 2)} m</b><br>antena λ/4 = <b>${formatNumber(wavelength / 4, 2)} m</b>`,
      items: [
        { label: 'Panjang gelombang', value: formatNumber(wavelength, 2), unit: 'm' },
        { label: 'Antena seperempat gelombang', value: formatNumber(wavelength / 4, 2), unit: 'm' },
      ],
      note: 'Hanya slider pita yang dipilih dipakai. Jarak antarlingkaran tidak sesuai skala.',
    };
  });
}
