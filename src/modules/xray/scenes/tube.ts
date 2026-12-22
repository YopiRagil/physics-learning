// Menengah level: an X-ray tube and its spectrum, with the shortest wavelength set by the voltage.
import { TARGETS, type Target, wavelengthNm } from '../../../core/physics/xray';
import { formatFixed, formatNumber } from '../../../core/format';
import { animatedScene, createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const MAX_KEV = 150;
const X = (keV: number): number => 40 + (keV / MAX_KEV) * 340;
const BASE = 250;
const HEIGHT = 105;

/** Shape only: a falling continuous spectrum that ends at the tube voltage, with the soft part removed by the tube window. */
const continuous = (keV: number, voltage: number): number => (keV >= voltage ? 0 : ((voltage - keV) / MAX_KEV) * Math.exp(-((6 / keV) ** 2)));

export function createScene(host: HTMLElement): Scene<{ target: Target; voltage: number }> {
  const kit = createKit(host, 'Tabung sinar-X dengan elektron yang menumbuk target, dan grafik spektrum sinar-X');

  return animatedScene(kit, { target: 'w' as Target, voltage: 100 }, ({ target, voltage }, time): Readout => {
    const metal = TARGETS[target];
    const lines = voltage > metal.edge;
    const shortest = wavelengthNm(voltage) * 1000;

    kit.clear();
    kit.path('M 50 22 H 250 Q 268 22 268 40 V 84 Q 268 102 250 102 H 50 Q 32 102 32 84 V 40 Q 32 22 50 22 Z', '#64748b', 1.5);
    kit.rect(40, 50, 12, 24, '#f87171');
    kit.path('M 214 36 L 236 36 L 236 88 L 190 88 Z', '#cbd5e1', 1.5, '#64748b');
    kit.text(56, 38, 'katode (−)', 'k-text');
    kit.text(262, 14, 'anode (+)', 'k-text', 'end');
    for (let i = 0; i < 9; i++) {
      // Constant force: the distance grows with the square of the time.
      const phase = (time * 0.7 + i / 9) % 1;
      kit.circle(54 + 146 * phase * phase, 56 + (i % 3) * 6, 3, '#60a5fa');
    }
    for (let ray = 0; ray < 3; ray++) {
      let d = '';
      const angle = (100 + ray * 14) * (Math.PI / 180);
      for (let s = 0; s <= 44; s += 1) {
        const side = 2.5 * Math.sin((s - time * 40) * 0.6);
        const x = 202 + s * Math.cos(angle) - side * Math.sin(angle);
        const y = 66 + s * Math.sin(angle) + side * Math.cos(angle);
        d += `${d ? 'L' : 'M'} ${x.toFixed(1)} ${y.toFixed(1)} `;
      }
      kit.path(d, '#facc15', 1.5);
    }
    kit.text(212, 116, 'sinar-X', 'k-text');
    kit.text(280, 48, `${voltage} kV`, 'k-strong');
    kit.text(280, 64, 'target:', 'k-muted');
    kit.text(280, 78, metal.name, 'k-text');

    let d = '';
    for (let keV = 1; keV <= voltage; keV += 0.5) d += `${d ? 'L' : 'M'} ${X(keV).toFixed(1)} ${(BASE - HEIGHT * 0.7 * continuous(keV, voltage)).toFixed(1)} `;
    kit.line(40, BASE, 380, BASE, 'var(--c-stage-muted)', 1);
    kit.path(`${d} L ${X(voltage).toFixed(1)} ${BASE}`, '#60a5fa', 2.5);
    if (lines) {
      const strength = Math.min(1, (voltage - metal.edge) / metal.edge + 0.35);
      for (const [keV, height] of [[metal.alpha, 0.55], [metal.beta, 0.22]] as const) {
        const foot = BASE - HEIGHT * 0.7 * continuous(keV, voltage);
        kit.line(X(keV), foot, X(keV), Math.max(128, foot - HEIGHT * height * strength), '#fb923c', 2.5);
      }
    }
    for (const keV of [0, 25, 50, 75, 100, 125, 150]) kit.text(X(keV), BASE + 14, String(keV), 'k-muted', 'middle');
    kit.text(210, BASE + 27, 'energi foton (keV)', 'k-muted', 'middle');
    kit.text(38, 130, 'intensitas (bentuk saja)', 'k-muted');
    kit.text(200, 293, lines ? `Garis Kα dan Kβ muncul (oranye), energi terbesar ${voltage} keV` : `Tegangan belum cukup untuk garis K, energi terbesar ${voltage} keV`, 'k-strong', 'middle');
    return {
      formulaHtml: `λ<sub>min</sub> = hc / (eV) = <b>${formatFixed(shortest, 2)} pm</b>`,
      items: [
        { label: 'Energi kinetik elektron = energi foton terbesar', value: formatNumber(voltage, 0), unit: 'keV' },
        { label: 'Panjang gelombang terpendek', value: formatFixed(shortest, 2), unit: 'pm' },
        { label: 'Tegangan minimum untuk garis K', value: formatNumber(metal.edge, 2), unit: 'kV' },
        { label: 'Garis Kα', value: lines ? `${formatNumber(metal.alpha, 2)} keV (${formatNumber(wavelengthNm(metal.alpha) * 1000, 1)} pm)` : 'tidak muncul' },
        { label: 'Garis Kβ', value: lines ? `${formatNumber(metal.beta, 2)} keV (${formatNumber(wavelengthNm(metal.beta) * 1000, 1)} pm)` : 'tidak muncul' },
      ],
      note: 'Tinggi kurva dan garis hanya ilustrasi. Batas energi dan letak garis dihitung dari data. Garis Kα sebenarnya terdiri dari dua garis yang berdekatan; di sini hanya Kα₁.',
    };
  });
}
