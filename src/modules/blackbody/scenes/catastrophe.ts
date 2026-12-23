// Lanjut level: the classical Rayleigh-Jeans formula against Planck's law on logarithmic axes, drawn as solid ribbons on a board.
import { BOLTZMANN_CONSTANT, ELEMENTARY_CHARGE } from '../../../core/physics/constants';
import { peakWavelength, planck, rayleighJeans, reducedEnergy } from '../../../core/physics/blackbody';
import { formatFixed, formatNumber, formatSci } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { board, ribbon } from './view';

const FROM = 0.1;
const TO = 20;
const X = (um: number): number => -165 + (Math.log10(um / FROM) / Math.log10(TO / FROM)) * 340;
const TOP = 200; // height of the board
const BACK = -20; // front of the board
const MIDDLE = 0; // between the classical ribbon and the ribbon of Planck
const FRONT = 20;
/** Decades shown above and below the peak of the Planck curve. */
const ABOVE = 3;
const BELOW = 5;

const show = (value: number): string => (value !== 0 && (value < 0.01 || value >= 1e5) ? formatSci(value, 3) : formatNumber(value, value < 10 ? 3 : 1));

export function createScene(host: HTMLElement): Scene<{ temperature: number; wavelength: number }> {
  const camera: Camera = { cx: 200, cy: 238, scale: 1, yaw: 0.14, pitch: 0.24 };
  const { kit, view, svg } = stage(host, 'Kurva Planck dan rumus klasik Rayleigh-Jeans sebagai pita padat pada sumbu logaritmik', camera);
  const orbit = attachOrbit(svg, camera, () => void draw(), { yaw: 0.12, pitch: [0.1, 0.4] });
  let v = { temperature: 5000, wavelength: 0.5 };

  const draw = (): Readout => {
    const t = v.temperature;
    const reference = Math.log10(planck(peakWavelength(t), t));
    const Y = (value: number): number => ((Math.log10(value) - reference + BELOW) / (ABOVE + BELOW)) * TOP;
    /** The part of a curve that lies on the board, cut exactly at its edges. */
    const curve = (f: (wavelength: number, temperature: number) => number): [number, number][] => {
      const points: [number, number][] = [];
      let last: [number, number] | null = null;
      for (let i = 0; i <= 80; i++) {
        const um = FROM * (TO / FROM) ** (i / 80);
        const value = f(um * 1e-6, t);
        const next: [number, number] = [X(um), value > 0 ? Y(value) : -1e4];
        const inside = ([, y]: [number, number]) => y >= 0 && y <= TOP;
        if (last && inside(last) !== inside(next)) {
          const outer = inside(last) ? next : last;
          const edge = outer[1] < 0 ? 0 : TOP;
          points.push([last[0] + ((next[0] - last[0]) * (edge - last[1])) / (next[1] - last[1]), edge]);
        }
        if (inside(next)) points.push(next);
        last = next;
      }
      return points;
    };
    const metres = v.wavelength * 1e-6;
    const quantum = planck(metres, t) * 1e-12;
    const classical = rayleighJeans(metres, t) * 1e-12;
    const x = reducedEnergy(metres, t);
    const thermal = (BOLTZMANN_CONSTANT * t) / ELEMENTARY_CHARGE;

    kit.clear();
    board(view, X(FROM), X(TO), 0, TOP, BACK);
    view.face([[X(0.38), 0, BACK], [X(0.78), 0, BACK], [X(0.78), TOP, BACK], [X(0.38), TOP, BACK]], '#fde68a', { opacity: 0.2, stroke: 'none', bias: -5000 });
    view.label([(X(0.38) + X(0.78)) / 2, 6, BACK], 'k-muted', 'tampak');
    view.box([(X(FROM) + X(TO)) / 2, -2, (BACK + FRONT) / 2], [X(TO) - X(FROM), 4, FRONT - BACK], '#475569', { bias: -4000 });
    for (const um of [0.1, 0.3, 1, 3, 10, 20]) view.label([X(um), 0, FRONT], 'k-muted', formatNumber(um, 1), { dy: 17 });
    ribbon(view, curve(rayleighJeans), BACK, MIDDLE, '#f87171');
    ribbon(view, curve(planck), MIDDLE, FRONT, '#4ade80', 1000);
    const mark = X(v.wavelength);
    view.line([[mark, 0, FRONT], [mark, TOP, FRONT], [mark, TOP, BACK]], '#facc15', 1.5, { dash: '4 4', bias: 3000 });
    for (const [value, color, z] of [[rayleighJeans(metres, t), '#f87171', MIDDLE], [planck(metres, t), '#4ade80', FRONT]] as const) {
      const y = Y(value);
      if (y >= 0 && y <= TOP) view.ball([mark, y, z], 5, color, { bias: 3100 + z });
    }
    view.label([X(1.4), 0, FRONT], 'k-muted', 'panjang gelombang λ (µm), skala log', { dy: 34 });
    view.paint(kit.layer);
    kit.text(14, 20, 'pancaran (skala log)', 'k-muted');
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
    reset() {
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
