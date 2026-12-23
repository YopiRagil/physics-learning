// Menengah level: water in a vessel on a hotplate next to its heating curve. The dot runs along the curve up to the chosen heat;
// the vessel shows how much is ice, water or steam at that moment (equal heights for equal mass, an illustration).
import { heatingState } from '../../../core/physics/states';
import { formatFixed, formatNumber } from '../../../core/format';
import { stage } from '../../../core/stage3d';
import type { Readout, Scene } from '../../../core/types';
import { attachOrbit, type Camera } from '../../../core/view3d';
import { spot, vessel } from './view';

const MAX = 3100; // kJ/kg
const X = (q: number): number => 180 + (q / MAX) * 205;
const Y = (t: number): number => 240 - ((t + 20) / 160) * 210;
const NAMES = { es: 'es memanas', melebur: 'es melebur', air: 'air memanas', mendidih: 'air mendidih', uap: 'uap memanas' };
const GLASS = { radius: 48, height: 130, full: 95 };

export function createScene(host: HTMLElement): Scene<{ heat: number; mass: number }> {
  const camera: Camera = { cx: 72, cy: 226, scale: 1, yaw: 0, pitch: 0.25 };
  const { kit, view, svg } = stage(host, 'Air dalam gelas di atas pemanas dan kurva pemanasannya: suhu terhadap kalor yang diterima, dengan dua bagian datar', camera);
  let values = { heat: 1500, mass: 1 };
  let shown = 0;

  /** Ice floats on the water; steam fills the space above. */
  const drawVessel = ({ phase, share }: ReturnType<typeof heatingState>, q: number): void => {
    const ice = phase === 'es' ? 1 : phase === 'melebur' ? 1 - share : 0;
    const steam = phase === 'uap' ? 1 : phase === 'mendidih' ? share : 0;
    const water = (1 - ice - steam) * GLASS.full;
    vessel(view, camera, [0, 0, 0], GLASS.radius, GLASS.height);
    if (water > 0.5) view.cylinder([0, 0, 0], GLASS.radius - 1, water, '#38bdf8', { opacity: 0.6, bias: -400 });
    if (ice > 0.01) view.cylinder([0, water, 0], GLASS.radius - 4, ice * GLASS.full, '#bae6fd', { top: '#f0f9ff', bias: -300 });
    if (phase === 'mendidih') {
      for (let i = 0; i < 9; i++) {
        const { x, z, share: start } = spot(i, GLASS.radius - 10);
        view.ball([x, ((q / 60 + start) % 1) * Math.max(0, water - 6) + 3, z], 3.5, '#e0f2fe', { opacity: 0.6 });
      }
    }
    for (let i = 0; i < Math.round(steam * 16); i++) {
      const { x, z, share: place } = spot(i, GLASS.radius - 8);
      view.ball([x, water + 8 + place * (GLASS.height - water - 14), z], 5, '#cbd5e1', { opacity: 0.5 });
    }
    view.paint(kit.layer);
  };

  const draw = (): Readout => {
    const q = Math.min(shown, values.heat);
    const state = heatingState(q * 1000);
    let d = '';
    for (let k = 0; k <= MAX; k += 10) d += `${k ? 'L' : 'M'} ${X(k).toFixed(1)} ${Y(heatingState(k * 1000).celsius).toFixed(1)} `;
    kit.clear();
    drawVessel(state, q);
    for (const t of [-20, 0, 100, 120]) {
      kit.line(180, Y(t), 385, Y(t), 'var(--c-stage-muted)', 0.4, '3 3');
      kit.text(174, Y(t) + 4, `${t}`, 'k-muted', 'end');
    }
    kit.line(180, 240, 385, 240, 'var(--c-stage-muted)', 1);
    kit.text(150, 14, 'Suhu (°C)', 'k-muted');
    kit.text(385, 256, 'Kalor per kg (kJ/kg)', 'k-muted', 'end');
    kit.path(d, '#64748b', 2);
    kit.circle(X(q), Y(state.celsius), 6, '#facc15');
    const extra = state.phase === 'melebur' || state.phase === 'mendidih' ? ` (${formatFixed(state.share * 100, 0)}% sudah berubah)` : '';
    kit.text(200, 275, `${formatFixed(state.celsius, 1)} °C: ${NAMES[state.phase]}${extra}`, 'k-strong', 'middle');
    kit.text(200, 292, 'Pada bagian datar, suhu tetap walaupun kalor terus masuk.', 'k-muted', 'middle');
    return {
      formulaHtml: `Q = m × (kalor per kg) = ${formatNumber(values.mass, 1)} kg × ${formatNumber(q, 0)} kJ/kg = <b>${formatNumber(values.mass * q, 0)} kJ</b>`,
      items: [
        { label: 'Suhu', value: formatFixed(state.celsius, 1), unit: '°C' },
        { label: 'Keadaan', value: NAMES[state.phase] },
        { label: 'Kalor yang sudah diterima', value: formatNumber(values.mass * q, 0), unit: 'kJ' },
      ],
      note: 'Air pada tekanan 1 atm, mulai dari es −20 °C. Kalor yang terbuang ke lingkungan diabaikan.',
      done: shown >= values.heat,
    };
  };

  const orbit = attachOrbit(svg, camera, () => draw(), { pitch: [0.1, 0.6] });

  return {
    update(next) {
      values = next;
      shown = next.heat;
      return draw();
    },
    tick(dt) {
      if (shown >= values.heat) shown = 0;
      shown += dt * 350;
      return draw();
    },
    reset() {
      shown = 0;
      orbit.reset();
      draw();
    },
    destroy: kit.destroy,
  };
}
