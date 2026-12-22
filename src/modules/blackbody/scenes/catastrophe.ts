// Lanjut level: the classical Rayleigh-Jeans formula against Planck's law on logarithmic axes.
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { peakWavelength, planck, rayleighJeans, reducedEnergy } from '../../../core/physics/blackbody';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const FROM = 0.1;
const TO = 20;
const X = (um: number): number => 40 + (Math.log10(um / FROM) / Math.log10(TO / FROM)) * 340;
const TOP = 30;
const BOTTOM = 240;
/** Decades shown above and below the peak of the Planck curve. */
const ABOVE = 3;
const BELOW = 5;

const show = (value: number): string => (value !== 0 && (value < 0.01 || value >= 1e5) ? formatSci(value, 3) : formatNumber(value, value < 10 ? 3 : 1));

export function createScene(host: HTMLElement): Scene<{ temperature: number; wavelength: number }> {
  const kit = createKit(host, 'Kurva Planck dan rumus klasik Rayleigh-Jeans pada sumbu logaritmik');
  let v = { temperature: 5000, wavelength: 0.5 };

  const draw = (): Readout => {
    const t = v.temperature;
    const reference = Math.log10(planck(peakWavelength(t), t));
    const Y = (value: number): number => TOP + ((ABOVE - (Math.log10(value) - reference)) / (ABOVE + BELOW)) * (BOTTOM - TOP);
    const curve = (f: (wavelength: number, temperature: number) => number): string => {
      let d = '';
      for (let i = 0; i <= 200; i++) {
        const um = FROM * (TO / FROM) ** (i / 200);
        const y = Y(f(um * 1e-6, t));
        if (y >= TOP && y <= BOTTOM) d += `${d ? 'L' : 'M'} ${X(um).toFixed(1)} ${y.toFixed(1)} `;
      }
      return d;
    };
    const metres = v.wavelength * 1e-6;
    const quantum = planck(metres, t) * 1e-12;
    const classical = rayleighJeans(metres, t) * 1e-12;
    const x = reducedEnergy(metres, t);
    const thermal = (BOLTZMANN_CONSTANT * t) / ELEMENTARY_CHARGE;

    kit.clear();
    kit.rect(X(0.38), TOP, X(0.78) - X(0.38), BOTTOM - TOP, 'rgba(253, 230, 138, 0.16)', 'none', 0);
    kit.text((X(0.38) + X(0.78)) / 2, BOTTOM - 6, 'tampak', 'k-muted', 'middle');
    kit.line(40, BOTTOM, 380, BOTTOM, 'var(--c-stage-muted)', 1);
    kit.line(40, TOP, 40, BOTTOM, 'var(--c-stage-muted)', 1);
    for (const um of [0.1, 0.3, 1, 3, 10, 20]) kit.text(X(um), BOTTOM + 14, formatNumber(um, 1), 'k-muted', 'middle');
    kit.text(210, BOTTOM + 28, 'panjang gelombang λ (µm), skala log', 'k-muted', 'middle');
    kit.text(40, 20, 'pancaran (skala log)', 'k-muted');
    kit.path(curve(rayleighJeans), '#f87171', 2.5);
    kit.path(curve(planck), '#4ade80', 2.5);
    kit.line(X(v.wavelength), TOP, X(v.wavelength), BOTTOM, '#facc15', 1.5, '4 4');
    for (const [value, colour] of [[planck(metres, t), '#4ade80'], [rayleighJeans(metres, t), '#f87171']] as const) {
      const y = Y(value);
      if (y >= TOP && y <= BOTTOM) kit.circle(X(v.wavelength), y, 5, colour, '#0f172a');
    }
    kit.line(216, 48, 236, 48, '#f87171', 3);
    kit.text(242, 52, 'klasik (Rayleigh–Jeans)', 'k-text');
    kit.line(216, 66, 236, 66, '#4ade80', 3);
    kit.text(242, 70, 'Planck (sesuai percobaan)', 'k-text');
    kit.text(200, 292, `Rumus klasik ${show(classical / quantum)} kali nilai Planck`, 'k-strong', 'middle');
    return {
      formulaHtml: `M<sub>klasik</sub> / M<sub>Planck</sub> = (e<sup>x</sup> − 1) / x = <b>${show(classical / quantum)}</b>, x = hc / λkT = <b>${formatFixed(x, 3)}</b>`,
      items: [
        { label: 'Planck', value: show(quantum), unit: 'kW/m² per nm' },
        { label: 'Klasik (Rayleigh–Jeans)', value: show(classical), unit: 'kW/m² per nm' },
        { label: 'Energi satu kuanta (hf)', value: formatNumber(x * thermal, 3), unit: 'eV' },
        { label: 'Energi termal (kT)', value: formatNumber(thermal, 3), unit: 'eV' },
        { label: 'Energi rata-rata menurut Planck', value: show((x * thermal) / Math.expm1(x)), unit: 'eV' },
      ],
      note: 'Bila hf jauh lebih kecil daripada kT, kedua rumus hampir sama. Bila hf jauh lebih besar, kuanta itu hampir tidak pernah terpancar.',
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
