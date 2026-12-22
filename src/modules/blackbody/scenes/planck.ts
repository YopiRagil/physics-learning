// Menengah level: Planck curves at two temperatures, with a movable wavelength marker.
import { peakWavelength, planck, totalPower, VISIBLE } from '../../../core/physics/blackbody';
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

interface Values {
  temperature: number;
  other: number;
  wavelength: number;
}

const MAX_NM = 3000;
const X = (nm: number): number => 40 + (nm / MAX_NM) * 345;
const BASE = 245;
const HEIGHT = 195;
/** Spectral power in kW per square metre per nanometre. */
const power = (nm: number, t: number): number => planck(nm * 1e-9, t) * 1e-12;

export function createScene(host: HTMLElement): Scene<Values> {
  const kit = createKit(host, 'Kurva Planck untuk dua suhu dengan pita cahaya tampak');
  let v: Values = { temperature: 5800, other: 4500, wavelength: 500 };

  const draw = (): Readout => {
    const peakNm = (t: number) => peakWavelength(t) * 1e9;
    const top = Math.max(power(peakNm(v.temperature), v.temperature), power(peakNm(v.other), v.other));
    const Y = (value: number): number => BASE - (value / top) * HEIGHT;
    const curve = (t: number): string => {
      let d = '';
      for (let nm = 50; nm <= MAX_NM; nm += 10) d += `${d ? 'L' : 'M'} ${X(nm).toFixed(1)} ${Y(power(nm, t)).toFixed(1)} `;
      return d;
    };
    const here = power(v.wavelength, v.temperature);
    const peak = peakNm(v.temperature);

    kit.clear();
    for (let nm = VISIBLE.from * 1e9; nm < VISIBLE.to * 1e9; nm += 10) {
      const [r, g, b] = lightRgb(nm + 5);
      kit.rect(X(nm), BASE - HEIGHT, X(10) - X(0) + 0.3, HEIGHT, `rgba(${r}, ${g}, ${b}, 0.28)`, 'none', 0);
    }
    kit.line(40, BASE, 385, BASE, 'var(--c-stage-muted)', 1);
    kit.line(40, BASE - HEIGHT - 5, 40, BASE, 'var(--c-stage-muted)', 1);
    for (const nm of [0, 500, 1000, 1500, 2000, 2500, 3000]) kit.text(X(nm), BASE + 14, formatNumber(nm, 0), 'k-muted', 'middle');
    kit.text(212, BASE + 28, 'panjang gelombang λ (nm)', 'k-muted', 'middle');
    kit.text(40, 34, 'pancaran per nm', 'k-muted');
    kit.path(curve(v.other), '#60a5fa', 2);
    kit.path(curve(v.temperature), '#fb923c', 2.5);
    kit.line(X(v.wavelength), BASE - HEIGHT, X(v.wavelength), BASE, '#facc15', 1.5, '4 4');
    kit.circle(X(v.wavelength), Y(here), 5, '#facc15', '#0f172a');
    kit.line(260, 62, 280, 62, '#fb923c', 3);
    kit.text(286, 66, `T₁ = ${formatNumber(v.temperature, 0)} K`, 'k-text');
    kit.line(260, 80, 280, 80, '#60a5fa', 3);
    kit.text(286, 84, `T₂ = ${formatNumber(v.other, 0)} K`, 'k-text');
    kit.text(200, 16, `Puncak T₁ di ${formatNumber(peak, 0)} nm`, 'k-strong', 'middle');
    kit.text(200, 293, `Luas di bawah kurva T₁ = σT₁⁴ = ${formatSci(totalPower(v.temperature), 3)} W/m²`, 'k-text', 'middle');
    return {
      formulaHtml: `M<sub>λ</sub> = (2πhc² / λ<sup>5</sup>) × 1 / (e<sup>hc/λkT</sup> − 1) = <b>${formatNumber(here, 2)} kW/m² per nm</b>`,
      items: [
        { label: `Pancaran T₁ di ${formatNumber(v.wavelength, 0)} nm`, value: formatNumber(here, 2), unit: 'kW/m² per nm' },
        { label: 'Dibanding puncak kurva T₁', value: formatFixed((here / power(peak, v.temperature)) * 100, 1), unit: '%' },
        { label: 'Puncak T₁', value: formatNumber(peak, 1), unit: 'nm' },
        { label: 'Puncak T₂', value: formatNumber(peakNm(v.other), 1), unit: 'nm' },
        { label: 'Daya total T₁ dibanding T₂', value: formatNumber(totalPower(v.temperature) / totalPower(v.other), 2), unit: 'kali' },
      ],
      note: 'Skala tegak menyesuaikan puncak tertinggi. Kurva memanjang terus ke kanan melewati 3.000 nm.',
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
