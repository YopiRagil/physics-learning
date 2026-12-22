// Menengah level: the heating curve of water. The dot runs along the curve up to the chosen heat.
import { heatingState } from '../../../core/physics/states';
import { formatFixed, formatNumber } from '../../../core/format';
import { createKit } from '../../../core/scene-kit';
import type { Readout, Scene } from '../../../core/types';

const MAX = 3100; // kJ/kg
const X = (q: number): number => 50 + (q / MAX) * 330;
const Y = (t: number): number => 240 - ((t + 20) / 160) * 210;
const NAMES = { es: 'es memanas', melebur: 'es melebur', air: 'air memanas', mendidih: 'air mendidih', uap: 'uap memanas' };

export function createScene(host: HTMLElement): Scene<{ heat: number; mass: number }> {
  const kit = createKit(host, 'Kurva pemanasan air: suhu terhadap kalor yang diterima, dengan dua bagian datar');
  let values = { heat: 1500, mass: 1 };
  let shown = 0;

  const draw = (): Readout => {
    const q = Math.min(shown, values.heat);
    const state = heatingState(q * 1000);
    let d = '';
    for (let k = 0; k <= MAX; k += 10) d += `${k ? 'L' : 'M'} ${X(k).toFixed(1)} ${Y(heatingState(k * 1000).celsius).toFixed(1)} `;
    kit.clear();
    for (const t of [-20, 0, 100, 120]) {
      kit.line(50, Y(t), 380, Y(t), 'var(--c-stage-muted)', 0.4, '3 3');
      kit.text(44, Y(t) + 4, `${t}`, 'k-muted', 'end');
    }
    kit.line(50, 240, 380, 240, 'var(--c-stage-muted)', 1);
    kit.text(8, 18, 'Suhu (°C)', 'k-muted');
    kit.text(380, 256, 'Kalor per kg (kJ/kg)', 'k-muted', 'end');
    kit.path(d, '#64748b', 2);
    kit.circle(X(q), Y(state.celsius), 6, '#facc15');
    const extra = state.phase === 'melebur' || state.phase === 'mendidih' ? ` (${formatFixed(state.share * 100, 0)}% sudah berubah)` : '';
    kit.text(215, 275, `${formatFixed(state.celsius, 1)} °C: ${NAMES[state.phase]}${extra}`, 'k-strong', 'middle');
    kit.text(215, 292, 'Pada bagian datar, suhu tetap walaupun kalor terus masuk.', 'k-muted', 'middle');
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
      draw();
    },
    destroy: kit.destroy,
  };
}
