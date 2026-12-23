// Menengah level: Planck curves at two temperatures as solid slabs on a board, with a movable wavelength marker and the two glowing
// bodies. The front area of a slab is the total power.
import { glowRgb, peakWavelength, planck, totalPower, VISIBLE } from '../../../core/physics/blackbody';
import { lightRgb } from '../../../core/color';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera, type Vec3 } from '../../../core/view3d';
import { board, glowBall, ribbon } from './view';

interface Values {
  temperature: number;
  other: number;
  wavelength: number;
}

const MAX_NM = 3000;
const X = (nm: number): number => -160 + (nm / MAX_NM) * 345;
const HEIGHT = 185;
const BACK = -20; // front of the board
const MIDDLE = 0; // between the slab of T2 and the slab of T1
const FRONT = 20;
/** Spectral power in kW per square metre per nanometre. */
const power = (nm: number, t: number): number => planck(nm * 1e-9, t) * 1e-12;

export function createScene(host: HTMLElement): Scene<Values> {
  const camera: Camera = { cx: 200, cy: 238, scale: 1, yaw: 0.14, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kurva Planck untuk dua suhu sebagai lempeng padat dengan pita cahaya tampak, dan dua benda yang berpijar', camera);
  const orbit = attachOrbit(svg, camera, () => void draw(), { yaw: 0.12, pitch: [0.1, 0.4] });
  let v: Values = { temperature: 5800, other: 4500, wavelength: 500 };

  const draw = (): Readout => {
    const peakNm = (t: number) => peakWavelength(t) * 1e9;
    const top = Math.max(power(peakNm(v.temperature), v.temperature), power(peakNm(v.other), v.other));
    const Y = (value: number): number => (value / top) * HEIGHT;
    const slab = (t: number, back: number, front: number, color: string, bias: number) => {
      const curve: [number, number][] = [];
      for (let nm = 50; nm <= MAX_NM; nm += nm < 1200 ? 25 : 60) curve.push([X(nm), Y(power(nm, t))]);
      view.face([[X(50), 0, front], ...curve.map(([x, y]): Vec3 => [x, y, front]), [X(MAX_NM), 0, front]], color, { opacity: 0.3, bias: bias + 20 });
      ribbon(view, curve, back, front, color, bias);
    };
    const here = power(v.wavelength, v.temperature);
    const peak = peakNm(v.temperature);

    kit.clear();
    board(view, X(0), X(MAX_NM), 0, HEIGHT + 8, BACK);
    for (let nm = VISIBLE.from * 1e9; nm < VISIBLE.to * 1e9; nm += 20) {
      const [r, g, b] = lightRgb(nm + 10);
      const [x0, x1] = [X(nm), X(nm + 20)];
      view.face([[x0, 0, BACK], [x1, 0, BACK], [x1, HEIGHT, BACK], [x0, HEIGHT, BACK]], `rgb(${r}, ${g}, ${b})`, { opacity: 0.4, stroke: 'none', bias: -5000 });
    }
    view.box([(X(0) + X(MAX_NM)) / 2, -2, (BACK + FRONT) / 2], [X(MAX_NM) - X(0), 4, FRONT - BACK], '#475569', { bias: -4000 });
    for (const nm of [0, 500, 1000, 1500, 2000, 2500, 3000]) view.label([X(nm), 0, FRONT], 'k-muted', formatNumber(nm, 0), { dy: 17 });
    slab(v.other, BACK, MIDDLE, '#60a5fa', 0);
    slab(v.temperature, MIDDLE, FRONT, '#fb923c', 1000);
    const mark = X(v.wavelength);
    view.line([[mark, 0, FRONT], [mark, HEIGHT, FRONT], [mark, HEIGHT, BACK]], '#facc15', 1.5, { dash: '4 4', bias: 3000 });
    view.ball([mark, Y(here), FRONT], 5, '#facc15', { bias: 3100 });
    ([[v.temperature, 'T₁', '#fb923c', 62], [v.other, 'T₂', '#60a5fa', 142]] as const).forEach(([t, name, color, x]) => {
      const [r, g, b] = glowRgb(t);
      glowBall(view, camera, [x, 158, 6], 15, `rgb(${r}, ${g}, ${b})`);
      view.label([x, 158, 6], 'k-text', `${name} = ${formatNumber(t, 0)} K`, { dy: 30, fill: color });
    });
    view.label([X(1500), 0, FRONT], 'k-muted', 'panjang gelombang λ (nm)', { dy: 34 });
    view.paint(kit.layer);
    kit.text(14, 34, 'pancaran per nm', 'k-muted');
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
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
